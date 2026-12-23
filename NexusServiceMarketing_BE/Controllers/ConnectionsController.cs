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
/// Manages active customer connections (16-char Account ID), activation from feasible orders,
/// status transitions (Active / TemporarilyInactive / PermanentlyInactive), plan changes,
/// equipment issuance/replacement, and public/customer account tracking.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ConnectionsController : ControllerBase
{
    private readonly NexusDbContext _db;
    private readonly NexusBusinessService _biz;

    public ConnectionsController(NexusDbContext db, NexusBusinessService biz)
    {
        _db = db;
        _biz = biz;
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetConnections(
        [FromQuery] string? accountId,
        [FromQuery] string? customerName,
        [FromQuery] string? typeCode,
        [FromQuery] string? contactNumber,
        [FromQuery] string? status,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var q = _db.Connections
            .Include(c => c.Customer).ThenInclude(cu => cu!.City)
            .Include(c => c.Plan)
            .Include(c => c.ConnectionType)
            .Include(c => c.Equipments).ThenInclude(e => e.Product)
            .Include(c => c.Bills).ThenInclude(b => b.Payments)
            .AsQueryable();

        if (role == "Customer") q = q.Where(c => c.CustomerId == userId);
        if (!string.IsNullOrWhiteSpace(accountId)) q = q.Where(c => c.AccountId.Contains(accountId.Trim()));
        if (!string.IsNullOrWhiteSpace(customerName)) q = q.Where(c => c.Customer != null && c.Customer.FullName.Contains(customerName.Trim()));
        if (!string.IsNullOrWhiteSpace(typeCode)) q = q.Where(c => c.TypeCode == typeCode.Trim().ToUpper());
        if (!string.IsNullOrWhiteSpace(contactNumber)) q = q.Where(c => c.Customer != null && c.Customer.ContactNumber.Contains(contactNumber.Trim()));
        if (!string.IsNullOrWhiteSpace(status)) q = q.Where(c => c.Status == status);
        if (fromDate.HasValue) q = q.Where(c => c.ActivationDate >= fromDate.Value);
        if (toDate.HasValue) q = q.Where(c => c.ActivationDate <= toDate.Value.AddDays(1));

        var list = await q.OrderByDescending(c => c.ActivationDate).ToListAsync();
        var result = list.Select(c =>
        {
            var totalBilled = c.Bills.Sum(b => b.TotalAmount);
            var totalPaid = c.Bills.SelectMany(b => b.Payments).Sum(p => p.AmountPaid);
            return new
            {
                c.AccountId,
                c.OrderId,
                c.CustomerId,
                CustomerName = c.Customer?.FullName ?? "",
                ContactNumber = c.Customer?.ContactNumber ?? "",
                CityCode = c.Customer?.CityCode ?? "",
                CityName = c.Customer?.City?.CityName ?? "",
                c.TypeCode,
                TypeName = c.ConnectionType?.TypeName ?? "",
                c.PlanId,
                PlanName = c.Plan?.PlanName ?? "",
                RentalCharge = c.Plan?.RentalCharge ?? 0m,
                c.LandlineAccountId,
                c.Status,
                c.ActivationDate,
                c.DeactivationDate,
                TotalBilled = totalBilled,
                TotalPaid = totalPaid,
                DueAmount = Math.Max(0m, totalBilled - totalPaid),
                Equipments = c.Equipments.Select(e => new
                {
                    e.ConnEquipId, e.ProductId, ProductName = e.Product?.ProductName ?? "",
                    e.SerialNumber, e.ConditionStatus, e.ReplacementFee, e.IssuedDate
                })
            };
        });

        return Ok(result);
    }

    /// <summary>Public/Customer Connection & Due Amount Lookup using 16-char Account ID.</summary>
    [HttpGet("track/{accountId}")]
    public async Task<IActionResult> TrackConnection(string accountId)
    {
        var c = await _db.Connections
            .Include(x => x.Customer).ThenInclude(cu => cu!.City)
            .Include(x => x.Plan)
            .Include(x => x.ConnectionType)
            .Include(x => x.Equipments).ThenInclude(e => e.Product)
            .Include(x => x.Bills).ThenInclude(b => b.Payments)
            .FirstOrDefaultAsync(x => x.AccountId == accountId.Trim().ToUpper());

        if (c == null) return NotFound(new { message = "Không tìm thấy kết nối với Account ID này." });

        var totalBilled = c.Bills.Sum(b => b.TotalAmount);
        var totalPaid = c.Bills.SelectMany(b => b.Payments).Sum(p => p.AmountPaid);

        return Ok(new
        {
            c.AccountId,
            c.OrderId,
            CustomerName = c.Customer?.FullName,
            ContactNumber = c.Customer?.ContactNumber,
            Address = c.Customer?.Address,
            CityName = c.Customer?.City?.CityName,
            c.TypeCode,
            TypeName = c.ConnectionType?.TypeName,
            PlanName = c.Plan?.PlanName,
            c.LandlineAccountId,
            c.Status,
            c.ActivationDate,
            TotalBilled = totalBilled,
            TotalPaid = totalPaid,
            DueAmount = Math.Max(0m, totalBilled - totalPaid),
            Equipments = c.Equipments.Select(e => new
            {
                e.ConnEquipId, ProductName = e.Product?.ProductName, e.SerialNumber, e.ConditionStatus, e.ReplacementFee
            }),
            Bills = c.Bills.OrderByDescending(b => b.GeneratedAt).Select(b => new
            {
                b.BillId, b.BillingPeriodStart, b.BillingPeriodEnd, b.RentalAmount, b.CallUsageAmount,
                b.EquipmentCharge, b.DiscountAmount, b.ServiceTaxAmount, b.TotalAmount,
                PaidAmount = b.Payments.Sum(p => p.AmountPaid),
                DueAmount = Math.Max(0m, b.TotalAmount - b.Payments.Sum(p => p.AmountPaid)),
                b.BillStatus, b.DueDate
            })
        });
    }

    /// <summary>
    /// Technical staff provisions a new 16-char Account ID from a Feasible/Approved Order.
    /// Enforces SRS rule: Dial-Up ('D') requires an active Nexus Landline ('T') connection.
    /// </summary>
    [Authorize(Roles = "Admin,Technical")]
    [HttpPost("activate")]
    public async Task<IActionResult> ActivateConnection([FromBody] ActivateConnectionRequest req)
    {
        var order = await _db.Orders
            .Include(o => o.Customer)
            .FirstOrDefaultAsync(o => o.OrderId == req.OrderId);

        if (order == null) return NotFound(new { message = "Không tìm thấy đơn hàng." });
        if (order.FeasibilityStatus != "Feasible")
            return BadRequest(new { message = "Chỉ được kích hoạt đơn đã khảo sát đạt yêu cầu (Feasible)." });

        string? landlineId = string.IsNullOrWhiteSpace(req.LandlineAccountId) ? order.ExistingLandlineId : req.LandlineAccountId.Trim().ToUpper();
        if (order.TypeCode == "D")
        {
            if (string.IsNullOrWhiteSpace(landlineId))
                return BadRequest(new { message = "Kết nối Dial-Up bắt buộc phải có Account ID điện thoại cố định (Landline 'T') của Nexus." });

            var hasLandline = await _db.Connections.AnyAsync(c => c.AccountId == landlineId && c.TypeCode == "T" && c.Status == "Active");
            if (!hasLandline)
                return BadRequest(new { message = $"Không tìm thấy kết nối Landline đang hoạt động với mã {landlineId}." });
        }

        var empId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var cityCode = order.Customer?.CityCode ?? "001";
        var accountId = await _biz.GenerateAccountIdAsync(order.TypeCode, cityCode);

        var conn = new Connection
        {
            AccountId = accountId,
            OrderId = order.OrderId,
            CustomerId = order.CustomerId,
            TypeCode = order.TypeCode,
            PlanId = order.PlanId,
            LandlineAccountId = order.TypeCode == "D" ? landlineId : null,
            ActivatedByEmpId = empId,
            Status = "Active"
        };
        _db.Connections.Add(conn);

        // Optional equipment assignment from stock
        if (req.ProductId.HasValue)
        {
            var prod = await _db.Products.FindAsync(req.ProductId.Value);
            if (prod == null || prod.StockQuantity <= 0)
                return BadRequest(new { message = "Thiết bị không tồn tại hoặc đã hết tồn kho." });

            prod.StockQuantity -= 1;
            _db.ConnectionEquipments.Add(new ConnectionEquipment
            {
                AccountId = accountId,
                ProductId = prod.ProductId,
                SerialNumber = string.IsNullOrWhiteSpace(req.SerialNumber) ? $"NX-{prod.ProductId}-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}" : req.SerialNumber.Trim(),
                ConditionStatus = "Active"
            });
        }

        order.OrderStatus = "Connected";
        await _db.SaveChangesAsync();

        return Ok(new
        {
            conn.AccountId,
            conn.OrderId,
            conn.TypeCode,
            conn.Status,
            message = $"Kích hoạt thành công! Mã tài khoản (Account ID): {conn.AccountId}"
        });
    }

    [Authorize(Roles = "Admin,Technical")]
    [HttpPut("{accountId}/status")]
    public async Task<IActionResult> UpdateStatus(string accountId, [FromBody] UpdateConnectionStatusRequest req)
    {
        var conn = await _db.Connections.FirstOrDefaultAsync(c => c.AccountId == accountId);
        if (conn == null) return NotFound();

        var allowed = new[] { "Active", "TemporarilyInactive", "PermanentlyInactive" };
        if (!allowed.Contains(req.Status))
            return BadRequest(new { message = "Trạng thái không hợp lệ (Active, TemporarilyInactive, PermanentlyInactive)." });

        conn.Status = req.Status;
        conn.DeactivationDate = req.Status == "Active" ? null : DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(new { conn.AccountId, conn.Status, conn.DeactivationDate });
    }

    [Authorize(Roles = "Admin,Retail,Customer")]
    [HttpPut("{accountId}/plan")]
    public async Task<IActionResult> ChangePlan(string accountId, [FromBody] ChangePlanRequest req)
    {
        var conn = await _db.Connections.FirstOrDefaultAsync(c => c.AccountId == accountId);
        if (conn == null) return NotFound();

        var plan = await _db.Plans.FirstOrDefaultAsync(p => p.PlanId == req.NewPlanId && p.TypeCode == conn.TypeCode && p.IsActive);
        if (plan == null) return BadRequest(new { message = "Gói cước mới không hợp lệ hoặc khác loại kết nối." });

        conn.PlanId = plan.PlanId;
        await _db.SaveChangesAsync();
        return Ok(new { conn.AccountId, conn.PlanId, PlanName = plan.PlanName });
    }

    [Authorize(Roles = "Admin,Technical")]
    [HttpPost("{accountId}/equipment")]
    public async Task<IActionResult> AssignEquipment(string accountId, [FromBody] AssignEquipmentRequest req)
    {
        var conn = await _db.Connections.FirstOrDefaultAsync(c => c.AccountId == accountId);
        if (conn == null) return NotFound();

        var prod = await _db.Products.FindAsync(req.ProductId);
        if (prod == null || prod.StockQuantity <= 0)
            return BadRequest(new { message = "Thiết bị không có sẵn trong kho." });

        prod.StockQuantity -= 1;
        var ce = new ConnectionEquipment
        {
            AccountId = accountId,
            ProductId = prod.ProductId,
            SerialNumber = req.SerialNumber.Trim(),
            ConditionStatus = "Active"
        };
        _db.ConnectionEquipments.Add(ce);
        await _db.SaveChangesAsync();
        return Ok(ce);
    }

    [Authorize(Roles = "Admin,Technical")]
    [HttpPut("equipment/{connEquipId:int}/condition")]
    public async Task<IActionResult> UpdateEquipmentCondition(int connEquipId, [FromBody] UpdateEquipmentConditionRequest req)
    {
        var ce = await _db.ConnectionEquipments.Include(e => e.Product).FirstOrDefaultAsync(e => e.ConnEquipId == connEquipId);
        if (ce == null) return NotFound();

        ce.ConditionStatus = req.ConditionStatus;
        if (req.ConditionStatus is "Spoiled" or "Replaced")
        {
            ce.ReplacementFee = req.ReplacementFee ?? ce.Product?.ReplacementCost ?? 0m;
        }
        await _db.SaveChangesAsync();
        return Ok(ce);
    }
}
