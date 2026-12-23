using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.DTOs;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Controllers;

/// <summary>
/// Manages lookup/master data (Cities, Retail Shops, Connection Types, Bulk Discount Schemes)
/// and provides executive dashboard metrics.
/// </summary>
[ApiController]
[Route("api/master")]
public class MasterDataController : ControllerBase
{
    private readonly NexusDbContext _db;

    public MasterDataController(NexusDbContext db) => _db = db;

    [HttpGet("cities")]
    public async Task<IActionResult> GetCities() =>
        Ok(await _db.Cities.OrderBy(c => c.CityCode).ToListAsync());

    [Authorize(Roles = "Admin")]
    [HttpPost("cities")]
    public async Task<IActionResult> CreateCity([FromBody] CreateCityRequest req)
    {
        var code = req.CityCode.Trim().PadLeft(3, '0')[..3];
        if (await _db.Cities.AnyAsync(c => c.CityCode == code))
            return BadRequest(new { message = "Mã thành phố đã tồn tại." });

        var city = new City { CityCode = code, CityName = req.CityName, Territory = req.Territory };
        _db.Cities.Add(city);
        await _db.SaveChangesAsync();
        return Ok(city);
    }

    [HttpGet("shops")]
    public async Task<IActionResult> GetShops() =>
        Ok(await _db.RetailShops.Include(s => s.City).OrderBy(s => s.ShopId).Select(s => new
        {
            s.ShopId, s.CityCode, CityName = s.City != null ? s.City.CityName : "",
            s.ShopName, s.Address, s.Phone, s.IsActive
        }).ToListAsync());

    [Authorize(Roles = "Admin")]
    [HttpPost("shops")]
    public async Task<IActionResult> CreateShop([FromBody] CreateShopRequest req)
    {
        var shop = new RetailShop { CityCode = req.CityCode, ShopName = req.ShopName, Address = req.Address, Phone = req.Phone };
        _db.RetailShops.Add(shop);
        await _db.SaveChangesAsync();
        return Ok(shop);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("shops/{id:int}")]
    public async Task<IActionResult> UpdateShop(int id, [FromBody] UpdateShopRequest req)
    {
        var shop = await _db.RetailShops.FindAsync(id);
        if (shop == null) return NotFound(new { message = "Không tìm thấy cửa hàng." });

        shop.CityCode = req.CityCode;
        shop.ShopName = req.ShopName;
        shop.Address = req.Address;
        shop.Phone = req.Phone;
        shop.IsActive = req.IsActive;
        await _db.SaveChangesAsync();
        return Ok(shop);
    }

    [HttpGet("connection-types")]
    public async Task<IActionResult> GetConnectionTypes() =>
        Ok(await _db.ConnectionTypes.OrderBy(t => t.TypeCode).ToListAsync());

    [HttpGet("discount-schemes")]
    public async Task<IActionResult> GetDiscountSchemes() =>
        Ok(await _db.DiscountSchemes.Where(d => d.IsActive).OrderBy(d => d.MinConnections).ToListAsync());

    [Authorize]
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard()
    {
        var totalCustomers = await _db.Customers.CountAsync();
        var totalOrders = await _db.Orders.CountAsync();
        var pendingOrders = await _db.Orders.CountAsync(o => o.FeasibilityStatus == "Pending");
        var approvedOrders = await _db.Orders.CountAsync(o => o.FeasibilityStatus == "Feasible" && o.OrderStatus != "Connected");
        var rejectedOrders = await _db.Orders.CountAsync(o => o.FeasibilityStatus == "NotFeasible");
        var activeConnections = await _db.Connections.CountAsync(c => c.Status == "Active");
        var inactiveConnections = await _db.Connections.CountAsync(c => c.Status != "Active");
        var spoiledEquipments = await _db.ConnectionEquipments.CountAsync(e => e.ConditionStatus == "Spoiled");
        var totalBilled = await _db.Bills.SumAsync(b => (decimal?)b.TotalAmount) ?? 0m;
        var totalCollected = await _db.Payments.SumAsync(p => (decimal?)p.AmountPaid) ?? 0m;
        var unpaidBills = await _db.Bills.CountAsync(b => b.BillStatus != "Paid");
        var lowStockProducts = await _db.Products.CountAsync(p => p.StockQuantity < 15);
        var totalFeedbacks = await _db.Feedbacks.CountAsync();
        var totalShops = await _db.RetailShops.CountAsync(s => s.IsActive);
        var totalEmployees = await _db.Employees.CountAsync(e => e.IsActive);
        var totalPlans = await _db.Plans.CountAsync(p => p.IsActive);

        return Ok(new
        {
            totalCustomers,
            totalOrders,
            pendingOrders,
            approvedOrders,
            rejectedOrders,
            activeConnections,
            inactiveConnections,
            spoiledEquipments,
            totalBilled,
            totalCollected,
            outstandingDue = Math.Max(0m, totalBilled - totalCollected),
            unpaidBills,
            lowStockProducts,
            totalFeedbacks,
            totalShops,
            totalEmployees,
            totalPlans
        });
    }
}
