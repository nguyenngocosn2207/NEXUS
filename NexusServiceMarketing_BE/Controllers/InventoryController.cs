using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.DTOs;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Controllers;

/// <summary>
/// Manages Vendors, Equipment/Product Stock (Modems, Routers), and Vendor Purchase Orders.
/// Admin maintains Vendors & Purchases; Admin + Technical maintain Product/Equipment stock.
/// </summary>
[ApiController]
[Route("api/inventory")]
[Authorize]
public class InventoryController : ControllerBase
{
    private readonly NexusDbContext _db;

    public InventoryController(NexusDbContext db) => _db = db;

    [HttpGet("vendors")]
    public async Task<IActionResult> GetVendors() =>
        Ok(await _db.Vendors.OrderBy(v => v.VendorId).ToListAsync());

    [Authorize(Roles = "Admin")]
    [HttpPost("vendors")]
    public async Task<IActionResult> CreateVendor([FromBody] CreateVendorRequest req)
    {
        var vendor = new Vendor
        {
            VendorName = req.VendorName, ContactPerson = req.ContactPerson,
            Phone = req.Phone, Email = req.Email, Address = req.Address
        };
        _db.Vendors.Add(vendor);
        await _db.SaveChangesAsync();
        return Ok(vendor);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("vendors/{id:int}")]
    public async Task<IActionResult> UpdateVendor(int id, [FromBody] UpdateVendorRequest req)
    {
        var vendor = await _db.Vendors.FindAsync(id);
        if (vendor == null) return NotFound(new { message = "Không tìm thấy nhà cung cấp." });

        vendor.VendorName = req.VendorName;
        vendor.ContactPerson = req.ContactPerson;
        vendor.Phone = req.Phone;
        vendor.Email = req.Email;
        vendor.Address = req.Address;
        await _db.SaveChangesAsync();
        return Ok(vendor);
    }

    [HttpGet("products")]
    public async Task<IActionResult> GetProducts() =>
        Ok(await _db.Products.Include(p => p.Vendor).OrderBy(p => p.ProductId).Select(p => new
        {
            p.ProductId, p.VendorId, VendorName = p.Vendor != null ? p.Vendor.VendorName : "",
            p.ProductName, p.Category, p.UnitPrice, p.ReplacementCost, p.StockQuantity, p.Description
        }).ToListAsync());

    [Authorize(Roles = "Admin,Technical")]
    [HttpPost("products")]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductRequest req)
    {
        var product = new Product
        {
            VendorId = req.VendorId, ProductName = req.ProductName, Category = req.Category,
            UnitPrice = req.UnitPrice, ReplacementCost = req.ReplacementCost,
            StockQuantity = req.StockQuantity, Description = req.Description
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        return Ok(product);
    }

    [Authorize(Roles = "Admin,Technical")]
    [HttpPut("products/{id:int}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] UpdateProductRequest req)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null) return NotFound();

        product.ProductName = req.ProductName;
        product.Category = req.Category;
        product.UnitPrice = req.UnitPrice;
        product.ReplacementCost = req.ReplacementCost;
        product.StockQuantity = req.StockQuantity;
        product.Description = req.Description;
        await _db.SaveChangesAsync();
        return Ok(product);
    }

    [Authorize(Roles = "Admin,Technical,Accounts")]
    [HttpGet("purchases")]
    public async Task<IActionResult> GetPurchases() =>
        Ok(await _db.VendorPurchases
            .Include(vp => vp.Vendor).Include(vp => vp.Product).Include(vp => vp.OrderedByAdmin)
            .OrderByDescending(vp => vp.PurchaseDate)
            .Select(vp => new
            {
                vp.PurchaseId, vp.VendorId, VendorName = vp.Vendor != null ? vp.Vendor.VendorName : "",
                vp.ProductId, ProductName = vp.Product != null ? vp.Product.ProductName : "",
                AdminName = vp.OrderedByAdmin != null ? vp.OrderedByAdmin.FullName : "",
                vp.Quantity, vp.TotalAmount, vp.PurchaseDate, vp.PaymentStatus
            }).ToListAsync());

    [Authorize(Roles = "Admin")]
    [HttpPost("purchases")]
    public async Task<IActionResult> CreatePurchase([FromBody] CreatePurchaseRequest req)
    {
        var product = await _db.Products.FindAsync(req.ProductId);
        if (product == null) return NotFound(new { message = "Không tìm thấy thiết bị." });

        var adminId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var purchase = new VendorPurchase
        {
            VendorId = req.VendorId,
            ProductId = req.ProductId,
            OrderedByAdminId = adminId,
            Quantity = req.Quantity,
            TotalAmount = product.UnitPrice * req.Quantity,
            PaymentStatus = string.IsNullOrWhiteSpace(req.PaymentStatus) ? "Pending" : req.PaymentStatus
        };

        // Replenish available equipment stock
        product.StockQuantity += req.Quantity;

        _db.VendorPurchases.Add(purchase);
        await _db.SaveChangesAsync();
        return Ok(purchase);
    }
}
