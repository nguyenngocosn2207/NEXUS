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
/// Manages Connection Orders (11-char Order ID: D/T/B + 10 digits), Bulk Discount assignment,
/// Advanced Search, Public Order Tracking, and Technical Feasibility Check updates.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly NexusDbContext _db;
    private readonly NexusBusinessService _biz;

    public OrdersController(NexusDbContext db, NexusBusinessService biz)
    {
        _db = db;
        _biz = biz;
    }

    /// <summary>
    /// Advanced Search per SRS: filter by OrderId, Customer Name, TypeCode, ContactNumber, Date Range, Status.
    /// </summary>
    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetOrders(
        [FromQuery] string? orderId,
        [FromQuery] string? customerName,
        [FromQuery] string? typeCode,
        [FromQuery] string? contactNumber,
        [FromQuery] string? status,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var q = _db.Orders
            .Include(o => o.Customer).ThenInclude(c => c!.City)
            .Include(o => o.Plan)
            .Include(o => o.ConnectionType)
            .Include(o => o.Scheme)
            .Include(o => o.Shop)
            .AsQueryable();

        if (role == "Customer") q = q.Where(o => o.CustomerId == userId);
        if (!string.IsNullOrWhiteSpace(orderId)) q = q.Where(o => o.OrderId.Contains(orderId.Trim()));
        if (!string.IsNullOrWhiteSpace(customerName)) q = q.Where(o => o.Customer != null && o.Customer.FullName.Contains(customerName.Trim()));
        if (!string.IsNullOrWhiteSpace(typeCode)) q = q.Where(o => o.TypeCode == typeCode.Trim().ToUpper());
        if (!string.IsNullOrWhiteSpace(contactNumber)) q = q.Where(o => o.Customer != null && o.Customer.ContactNumber.Contains(contactNumber.Trim()));
        if (!string.IsNullOrWhiteSpace(status)) q = q.Where(o => o.OrderStatus == status || o.FeasibilityStatus == status);
        if (fromDate.HasValue) q = q.Where(o => o.OrderDate >= fromDate.Value);
        if (toDate.HasValue) q = q.Where(o => o.OrderDate <= toDate.Value.AddDays(1));

        var list = await q.OrderByDescending(o => o.OrderDate).Select(o => new
        {
            o.OrderId,
            o.CustomerId,
            CustomerName = o.Customer != null ? o.Customer.FullName : "",
            ContactNumber = o.Customer != null ? o.Customer.ContactNumber : "",
            CityCode = o.Customer != null ? o.Customer.CityCode : "",
            CityName = o.Customer != null && o.Customer.City != null ? o.Customer.City.CityName : "",
            o.ShopId,
            ShopName = o.Shop != null ? o.Shop.ShopName : "Online",
            o.TypeCode,
            TypeName = o.ConnectionType != null ? o.ConnectionType.TypeName : "",
            SecurityDeposit = o.ConnectionType != null ? o.ConnectionType.SecurityDeposit : 0m,
            o.PlanId,
            PlanName = o.Plan != null ? o.Plan.PlanName : "",
            RentalCharge = o.Plan != null ? o.Plan.RentalCharge : 0m,
            o.Quantity,
            DiscountPercent = o.Scheme != null ? o.Scheme.DiscountPercent : 0m,
            SchemeName = o.Scheme != null ? o.Scheme.SchemeName : null,
            o.ExistingLandlineId,
            o.FeasibilityStatus,
            o.LandlineFeasible,
            o.InternetFeasible,
            o.FeasibilityRemarks,
            o.OrderStatus,
            o.ApplicationFormRef,
            o.OrderDate
        }).ToListAsync();

        return Ok(list);
    }

    /// <summary>Public/Customer Order Status Lookup using unique 11-char Order ID.</summary>
    [HttpGet("track/{orderId}")]
    public async Task<IActionResult> TrackOrder(string orderId)
    {
        var o = await _db.Orders
            .Include(x => x.Customer).ThenInclude(c => c!.City)
            .Include(x => x.Plan)
            .Include(x => x.ConnectionType)
            .Include(x => x.Scheme)
            .FirstOrDefaultAsync(x => x.OrderId == orderId.Trim().ToUpper());

        if (o == null) return NotFound(new { message = "Không tìm thấy đơn hàng với Order ID này." });

        var connections = await _db.Connections
            .Where(c => c.OrderId == o.OrderId)
            .Select(c => new { c.AccountId, c.Status, c.ActivationDate })
            .ToListAsync();

        return Ok(new
        {
            o.OrderId,
            CustomerName = o.Customer?.FullName,
            ContactNumber = o.Customer?.ContactNumber,
            CityName = o.Customer?.City?.CityName,
            o.TypeCode,
            TypeName = o.ConnectionType?.TypeName,
            PlanName = o.Plan?.PlanName,
            o.Quantity,
            DiscountPercent = o.Scheme?.DiscountPercent ?? 0m,
            o.FeasibilityStatus,
            o.LandlineFeasible,
            o.InternetFeasible,
            o.FeasibilityRemarks,
            o.OrderStatus,
            o.OrderDate,
            Connections = connections
        });
    }

    /// <summary>
    /// Places a new connection order, generating an 11-char Order ID ([D/T/B] + 10 digits)
    /// and auto-matching Bulk/Corporate Discount tiers when Quantity >= 10.
    /// </summary>
    [Authorize(Roles = "Admin,Retail,Customer")]
    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest req)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var customerId = role == "Customer" ? userId : req.CustomerId;
        var customer = await _db.Customers.FindAsync(customerId);
        if (customer == null) return BadRequest(new { message = "Khách hàng không tồn tại." });

        var plan = await _db.Plans.Include(p => p.ConnectionType).FirstOrDefaultAsync(p => p.PlanId == req.PlanId && p.IsActive);
        if (plan == null) return BadRequest(new { message = "Gói cước không hợp lệ." });

        var qty = Math.Max(1, req.Quantity);
        var scheme = await _biz.FindDiscountSchemeAsync(qty);
        var orderId = await _biz.GenerateOrderIdAsync(plan.TypeCode);

        int? shopId = req.ShopId;
        if (role == "Retail" && !shopId.HasValue && int.TryParse(User.FindFirstValue("shopId"), out var empShop))
            shopId = empShop;

        var order = new Order
        {
            OrderId = orderId,
            CustomerId = customerId,
            ShopId = shopId,
            TypeCode = plan.TypeCode,
            PlanId = plan.PlanId,
            SchemeId = scheme?.SchemeId,
            PlacedByEmpId = role == "Customer" ? null : userId,
            Quantity = qty,
            ExistingLandlineId = req.ExistingLandlineId,
            ApplicationFormRef = string.IsNullOrWhiteSpace(req.ApplicationFormRef) ? $"APP-{DateTime.UtcNow.Year}-{orderId[^4..]}" : req.ApplicationFormRef,
            FeasibilityStatus = "Pending",
            OrderStatus = "Pending"
        };

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            order.OrderId,
            order.TypeCode,
            PlanName = plan.PlanName,
            order.Quantity,
            DiscountPercent = scheme?.DiscountPercent ?? 0m,
            SchemeName = scheme?.SchemeName,
            order.FeasibilityStatus,
            order.OrderStatus,
            message = $"Đã tạo đơn hàng thành công! Mã đơn: {order.OrderId}"
        });
    }

    /// <summary>
    /// Technical staff updates feasibility check results (distance, server capacity).
    /// For Dial-Up without an existing Nexus landline, both landline and internet must be feasible.
    /// </summary>
    [Authorize(Roles = "Admin,Technical")]
    [HttpPut("{orderId}/feasibility")]
    public async Task<IActionResult> UpdateFeasibility(string orderId, [FromBody] FeasibilityUpdateRequest req)
    {
        var order = await _db.Orders.FirstOrDefaultAsync(o => o.OrderId == orderId);
        if (order == null) return NotFound(new { message = "Không tìm thấy đơn hàng." });

        var techEmpId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        order.TechEmpId = techEmpId;
        order.LandlineFeasible = req.LandlineFeasible;
        order.InternetFeasible = req.InternetFeasible;
        order.FeasibilityRemarks = req.Remarks;

        bool overallFeasible = order.TypeCode switch
        {
            "T" => req.LandlineFeasible,
            "B" => req.InternetFeasible,
            // Dial-Up: if already holding Nexus landline, only internet feasibility is required; otherwise both
            "D" => !string.IsNullOrWhiteSpace(order.ExistingLandlineId)
                ? req.InternetFeasible
                : (req.LandlineFeasible && req.InternetFeasible),
            _ => req.InternetFeasible
        };

        order.FeasibilityStatus = overallFeasible ? "Feasible" : "NotFeasible";
        order.OrderStatus = overallFeasible ? "Approved" : "Rejected";

        await _db.SaveChangesAsync();
        return Ok(new
        {
            order.OrderId,
            order.FeasibilityStatus,
            order.OrderStatus,
            order.LandlineFeasible,
            order.InternetFeasible,
            order.FeasibilityRemarks
        });
    }
}
