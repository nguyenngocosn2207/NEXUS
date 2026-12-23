using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.DTOs;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Controllers;

/// <summary>
/// Customer directory & contact management (filed by city/area and registration year per SRS).
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CustomersController : ControllerBase
{
    private readonly NexusDbContext _db;

    public CustomersController(NexusDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] string? cityCode, [FromQuery] int? year)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var q = _db.Customers.Include(c => c.City).AsQueryable();
        if (role == "Customer")
            q = q.Where(c => c.CustomerId == userId);

        if (!string.IsNullOrWhiteSpace(cityCode)) q = q.Where(c => c.CityCode == cityCode);
        if (year.HasValue) q = q.Where(c => c.RegisteredYear == year.Value);
        if (!string.IsNullOrWhiteSpace(search))
            q = q.Where(c => c.FullName.Contains(search) || c.ContactNumber.Contains(search) || c.Email.Contains(search));

        return Ok(await q.OrderByDescending(c => c.CustomerId).Select(c => new
        {
            c.CustomerId, c.CityCode, CityName = c.City != null ? c.City.CityName : "",
            c.FullName, c.CustomerType, c.CompanyName, c.Address, c.AddressProofRef,
            c.ContactNumber, c.Email, c.Username, c.RegisteredYear, c.CreatedAt
        }).ToListAsync());
    }

    [Authorize(Roles = "Admin,Retail")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] RegisterCustomerRequest req)
    {
        if (await _db.Customers.AnyAsync(c => c.Username == req.Username))
            return BadRequest(new { message = "Username đã tồn tại." });

        var cust = new Customer
        {
            FullName = req.FullName,
            CityCode = req.CityCode,
            CustomerType = string.IsNullOrWhiteSpace(req.CustomerType) ? "Individual" : req.CustomerType,
            CompanyName = req.CompanyName,
            Address = req.Address,
            AddressProofRef = req.AddressProofRef,
            ContactNumber = req.ContactNumber,
            Email = req.Email,
            Username = req.Username,
            PasswordHash = DbInitializer.HashPassword(string.IsNullOrWhiteSpace(req.Password) ? "123456" : req.Password),
            RegisteredYear = DateTime.UtcNow.Year
        };
        _db.Customers.Add(cust);
        await _db.SaveChangesAsync();
        return Ok(new { cust.CustomerId, cust.FullName, cust.Username, cust.CityCode });
    }

    [Authorize(Roles = "Admin,Retail")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCustomerRequest req)
    {
        var cust = await _db.Customers.FindAsync(id);
        if (cust == null) return NotFound(new { message = "Không tìm thấy khách hàng." });

        cust.FullName = req.FullName;
        cust.CityCode = req.CityCode;
        cust.CustomerType = string.IsNullOrWhiteSpace(req.CustomerType) ? "Individual" : req.CustomerType;
        cust.CompanyName = req.CompanyName;
        cust.Address = req.Address;
        cust.AddressProofRef = req.AddressProofRef;
        cust.ContactNumber = req.ContactNumber;
        cust.Email = req.Email;

        await _db.SaveChangesAsync();
        return Ok(new { cust.CustomerId, cust.FullName, cust.CityCode, cust.CustomerType });
    }
}
