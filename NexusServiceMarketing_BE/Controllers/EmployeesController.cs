using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.DTOs;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Controllers;

/// <summary>
/// Employee management maintained solely by Admin per SRS.
/// Covers Admin, Retail, Technical, and Accounts staff.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class EmployeesController : ControllerBase
{
    private readonly NexusDbContext _db;

    public EmployeesController(NexusDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await _db.Employees.Include(e => e.Shop).OrderBy(e => e.EmployeeId).Select(e => new
        {
            e.EmployeeId, e.FullName, e.Role, e.Username, e.Phone, e.Email,
            e.ShopId, ShopName = e.Shop != null ? e.Shop.ShopName : "Văn phòng chính",
            e.IsActive, e.CreatedAt
        }).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeRequest req)
    {
        if (await _db.Employees.AnyAsync(e => e.Username == req.Username))
            return BadRequest(new { message = "Username đã tồn tại." });

        var emp = new Employee
        {
            FullName = req.FullName,
            Role = req.Role,
            Username = req.Username,
            PasswordHash = DbInitializer.HashPassword(req.Password),
            Phone = req.Phone,
            Email = req.Email,
            ShopId = req.ShopId
        };
        _db.Employees.Add(emp);
        await _db.SaveChangesAsync();
        return Ok(new { emp.EmployeeId, emp.FullName, emp.Role, emp.Username, emp.ShopId });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeRequest req)
    {
        var emp = await _db.Employees.FindAsync(id);
        if (emp == null) return NotFound();

        emp.FullName = req.FullName;
        emp.Role = req.Role;
        emp.Phone = req.Phone;
        emp.Email = req.Email;
        emp.ShopId = req.ShopId;
        emp.IsActive = req.IsActive;
        await _db.SaveChangesAsync();
        return Ok(new { emp.EmployeeId, emp.FullName, emp.Role, emp.IsActive });
    }
}
