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
/// Handles authentication for all 4 internal Employee roles (Admin, Retail, Technical, Accounts)
/// as well as Customer self-service login & registration.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly NexusDbContext _db;
    private readonly JwtService _jwt;

    public AuthController(NexusDbContext db, JwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest req)
    {
        var hash = DbInitializer.HashPassword(req.Password);

        // Try Employee login first unless explicitly Customer
        if (!string.Equals(req.UserType, "Customer", StringComparison.OrdinalIgnoreCase))
        {
            var emp = await _db.Employees.FirstOrDefaultAsync(e => e.Username == req.Username && e.IsActive);
            if (emp != null && emp.PasswordHash == hash)
            {
                var token = _jwt.GenerateToken(emp.EmployeeId, emp.Username, emp.FullName, emp.Role, "Employee", emp.ShopId);
                return Ok(new AuthResponse(token, emp.EmployeeId, emp.Username, emp.FullName, emp.Role, "Employee", emp.ShopId));
            }
        }

        // Try Customer login
        if (!string.Equals(req.UserType, "Employee", StringComparison.OrdinalIgnoreCase))
        {
            var cust = await _db.Customers.FirstOrDefaultAsync(c => c.Username == req.Username);
            if (cust != null && cust.PasswordHash == hash)
            {
                var token = _jwt.GenerateToken(cust.CustomerId, cust.Username, cust.FullName, "Customer", "Customer", null);
                return Ok(new AuthResponse(token, cust.CustomerId, cust.Username, cust.FullName, "Customer", "Customer", null));
            }
        }

        return Unauthorized(new { message = "Sai tên đăng nhập hoặc mật khẩu." });
    }

    [HttpPost("register-customer")]
    public async Task<ActionResult<AuthResponse>> RegisterCustomer([FromBody] RegisterCustomerRequest req)
    {
        if (await _db.Customers.AnyAsync(c => c.Username == req.Username) ||
            await _db.Employees.AnyAsync(e => e.Username == req.Username))
        {
            return BadRequest(new { message = "Tên đăng nhập đã tồn tại." });
        }

        if (!await _db.Cities.AnyAsync(c => c.CityCode == req.CityCode))
        {
            return BadRequest(new { message = "Mã thành phố không hợp lệ." });
        }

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
            PasswordHash = DbInitializer.HashPassword(req.Password),
            RegisteredYear = DateTime.UtcNow.Year
        };

        _db.Customers.Add(cust);
        await _db.SaveChangesAsync();

        var token = _jwt.GenerateToken(cust.CustomerId, cust.Username, cust.FullName, "Customer", "Customer", null);
        return Ok(new AuthResponse(token, cust.CustomerId, cust.Username, cust.FullName, "Customer", "Customer", null));
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        return Ok(new
        {
            userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!),
            username = User.Identity?.Name,
            fullName = User.FindFirstValue("fullName"),
            role = User.FindFirstValue(ClaimTypes.Role),
            userType = User.FindFirstValue("userType"),
            shopId = int.TryParse(User.FindFirstValue("shopId"), out var s) ? s : (int?)null
        });
    }
}
