using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.DTOs;
using NexusServiceMarketing_BE.Models;
using NexusServiceMarketing_BE.Services;

namespace NexusServiceMarketing_BE.Controllers;

/// <summary>
/// Postpaid Billing & Payment processing:
/// - Bills generated exclusively by Accounts Department (with 12.24% Service Tax & Bulk Discount).
/// - Payments recorded by Retail Outlet employees or Accounts Department.
/// </summary>
[ApiController]
[Route("api/billing")]
[Authorize]
public class BillingController : ControllerBase
{
    private readonly NexusDbContext _db;
    private readonly NexusBusinessService _biz;

    public BillingController(NexusDbContext db, NexusBusinessService biz)
    {
        _db = db;
        _biz = biz;
    }

    [HttpGet("bills")]
    public async Task<IActionResult> GetBills([FromQuery] string? accountId)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var q = _db.Bills
            .Include(b => b.Connection).ThenInclude(c => c!.Customer)
            .Include(b => b.Plan)
            .Include(b => b.GeneratedByEmp)
            .Include(b => b.Payments)
            .AsQueryable();

        if (role == "Customer") q = q.Where(b => b.Connection != null && b.Connection.CustomerId == userId);
        if (!string.IsNullOrWhiteSpace(accountId)) q = q.Where(b => b.AccountId.Contains(accountId.Trim()));

        var bills = await q.OrderByDescending(b => b.GeneratedAt).ToListAsync();
        return Ok(bills.Select(b =>
        {
            var paid = b.Payments.Sum(p => p.AmountPaid);
            return new
            {
                b.BillId,
                b.AccountId,
                CustomerName = b.Connection?.Customer?.FullName ?? "",
                PlanName = b.Plan?.PlanName ?? "",
                GeneratedBy = b.GeneratedByEmp?.FullName ?? "",
                b.BillingPeriodStart,
                b.BillingPeriodEnd,
                b.RentalAmount,
                b.CallUsageAmount,
                b.EquipmentCharge,
                b.SecurityDepositAmt,
                b.DiscountAmount,
                b.PreviousDueAmount,
                b.ServiceTaxRate,
                b.ServiceTaxAmount,
                b.TotalAmount,
                PaidAmount = paid,
                DueAmount = Math.Max(0m, b.TotalAmount - paid),
                b.BillStatus,
                b.DueDate,
                b.GeneratedAt
            };
        }));
    }

    /// <summary>
    /// Generates a postpaid bill for an active connection (Accounts Dept & Admin only).
    /// Automatically computes Security Deposit discount (from Bulk Scheme), previous due, and 12.24% Service Tax.
    /// </summary>
    [Authorize(Roles = "Admin,Accounts")]
    [HttpPost("bills")]
    public async Task<IActionResult> GenerateBill([FromBody] GenerateBillRequest req)
    {
        var conn = await _db.Connections
            .Include(c => c.Plan)
            .Include(c => c.ConnectionType)
            .Include(c => c.Order).ThenInclude(o => o!.Scheme)
            .Include(c => c.Bills).ThenInclude(b => b.Payments)
            .FirstOrDefaultAsync(c => c.AccountId == req.AccountId.Trim().ToUpper());

        if (conn == null) return NotFound(new { message = "Không tìm thấy kết nối." });

        var empId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var rental = conn.Plan?.RentalCharge ?? 0m;
        var deposit = req.IncludeSecurityDeposit ? (conn.ConnectionType?.SecurityDeposit ?? 0m) : 0m;

        // Corporate/Bulk discount applies to advance/rental & security deposit
        var discountPct = conn.Order?.Scheme?.DiscountPercent ?? 0m;
        var discountAmt = req.IncludeSecurityDeposit && discountPct > 0
            ? Math.Round((rental + deposit) * (discountPct / 100m), 2, MidpointRounding.AwayFromZero)
            : 0m;

        // Carry forward unpaid balance from prior bills if any
        var previousDue = conn.Bills
            .Where(b => b.BillStatus != "Paid")
            .Sum(b => Math.Max(0m, b.TotalAmount - b.Payments.Sum(p => p.AmountPaid)));

        var (taxAmt, totalAmt) = _biz.CalculateBillTotals(
            rental, req.CallUsageAmount, req.EquipmentCharge, deposit, discountAmt, previousDue);

        var bill = new Bill
        {
            AccountId = conn.AccountId,
            PlanId = conn.PlanId,
            GeneratedByEmpId = empId,
            BillingPeriodStart = req.BillingPeriodStart.Date,
            BillingPeriodEnd = req.BillingPeriodEnd.Date,
            RentalAmount = rental,
            CallUsageAmount = req.CallUsageAmount,
            EquipmentCharge = req.EquipmentCharge,
            SecurityDepositAmt = deposit,
            DiscountAmount = discountAmt,
            PreviousDueAmount = previousDue,
            ServiceTaxRate = NexusBusinessService.ServiceTaxRatePercent,
            ServiceTaxAmount = taxAmt,
            TotalAmount = totalAmt,
            BillStatus = totalAmt <= 0 ? "Paid" : "Unpaid",
            DueDate = req.DueDate.Date
        };

        _db.Bills.Add(bill);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            bill.BillId,
            bill.AccountId,
            bill.RentalAmount,
            bill.CallUsageAmount,
            bill.EquipmentCharge,
            bill.SecurityDepositAmt,
            bill.DiscountAmount,
            bill.PreviousDueAmount,
            bill.ServiceTaxRate,
            bill.ServiceTaxAmount,
            bill.TotalAmount,
            bill.BillStatus
        });
    }

    [HttpGet("payments")]
    public async Task<IActionResult> GetPayments()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var q = _db.Payments
            .Include(p => p.Bill).ThenInclude(b => b!.Connection).ThenInclude(c => c!.Customer)
            .Include(p => p.ReceivedByEmp)
            .Include(p => p.Shop)
            .AsQueryable();

        if (role == "Customer") q = q.Where(p => p.Bill != null && p.Bill.Connection != null && p.Bill.Connection.CustomerId == userId);

        return Ok(await q.OrderByDescending(p => p.PaymentDate).Select(p => new
        {
            p.PaymentId,
            p.BillId,
            AccountId = p.Bill != null ? p.Bill.AccountId : "",
            CustomerName = p.Bill != null && p.Bill.Connection != null && p.Bill.Connection.Customer != null ? p.Bill.Connection.Customer.FullName : "",
            ReceivedBy = p.ReceivedByEmp != null ? p.ReceivedByEmp.FullName : "",
            ShopName = p.Shop != null ? p.Shop.ShopName : "Văn phòng Kế toán",
            p.ReceiptNumber,
            p.AmountPaid,
            p.RemainingDue,
            p.PaymentMethod,
            p.PaymentDate
        }).ToListAsync());
    }

    /// <summary>Records customer bill payment at a Retail Outlet or Accounts Office.</summary>
    [Authorize(Roles = "Admin,Retail,Accounts")]
    [HttpPost("payments")]
    public async Task<IActionResult> RecordPayment([FromBody] RecordPaymentRequest req)
    {
        var bill = await _db.Bills.Include(b => b.Payments).FirstOrDefaultAsync(b => b.BillId == req.BillId);
        if (bill == null) return NotFound(new { message = "Không tìm thấy hóa đơn." });
        if (req.AmountPaid <= 0) return BadRequest(new { message = "Số tiền thanh toán phải lớn hơn 0." });

        var alreadyPaid = bill.Payments.Sum(p => p.AmountPaid);
        var currentDue = Math.Max(0m, bill.TotalAmount - alreadyPaid);
        if (currentDue <= 0) return BadRequest(new { message = "Hóa đơn này đã thanh toán đủ." });

        var newRemaining = Math.Max(0m, currentDue - req.AmountPaid);
        var empId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        int? shopId = req.ShopId;
        if (!shopId.HasValue && int.TryParse(User.FindFirstValue("shopId"), out var empShop))
            shopId = empShop;

        var seq = await _db.Payments.CountAsync() + 1;
        var payment = new Payment
        {
            BillId = bill.BillId,
            ReceivedByEmpId = empId,
            ShopId = shopId,
            ReceiptNumber = $"RCP-{DateTime.UtcNow.Year}-{seq:D5}",
            AmountPaid = req.AmountPaid,
            RemainingDue = newRemaining,
            PaymentMethod = string.IsNullOrWhiteSpace(req.PaymentMethod) ? "Cash" : req.PaymentMethod
        };

        bill.BillStatus = newRemaining <= 0.01m ? "Paid" : "Partial";

        _db.Payments.Add(payment);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            payment.PaymentId,
            payment.ReceiptNumber,
            payment.AmountPaid,
            payment.RemainingDue,
            BillStatus = bill.BillStatus
        });
    }
}
