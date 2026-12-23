using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.DTOs;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Controllers;

/// <summary>
/// Tariff Plan catalog. Publicly readable; Admin performs insert, update, delete, and search.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PlansController : ControllerBase
{
    private readonly NexusDbContext _db;

    public PlansController(NexusDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetPlans([FromQuery] string? typeCode, [FromQuery] string? search, [FromQuery] bool includeInactive = false)
    {
        var q = _db.Plans.Include(p => p.ConnectionType).AsQueryable();
        if (!includeInactive) q = q.Where(p => p.IsActive);
        if (!string.IsNullOrWhiteSpace(typeCode)) q = q.Where(p => p.TypeCode == typeCode.ToUpper());
        if (!string.IsNullOrWhiteSpace(search)) q = q.Where(p => p.PlanName.Contains(search) || (p.Description != null && p.Description.Contains(search)));

        var data = await q.OrderBy(p => p.TypeCode).ThenBy(p => p.RentalCharge).Select(p => new
        {
            p.PlanId, p.TypeCode,
            TypeName = p.ConnectionType != null ? p.ConnectionType.TypeName : "",
            SecurityDeposit = p.ConnectionType != null ? p.ConnectionType.SecurityDeposit : 0m,
            p.PlanName, p.PlanCategory, p.SpeedKbps, p.IncludedHours, p.ValidityMonths,
            p.RentalCharge, p.LocalCallRate, p.StdCallRate, p.MobileMsgRate, p.Description, p.IsActive
        }).ToListAsync();

        return Ok(data);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreatePlan([FromBody] PlanRequest req)
    {
        var plan = new Plan
        {
            TypeCode = req.TypeCode.ToUpper(),
            PlanName = req.PlanName,
            PlanCategory = req.PlanCategory,
            SpeedKbps = req.SpeedKbps,
            IncludedHours = req.IncludedHours,
            ValidityMonths = req.ValidityMonths,
            RentalCharge = req.RentalCharge,
            LocalCallRate = req.LocalCallRate,
            StdCallRate = req.StdCallRate,
            MobileMsgRate = req.MobileMsgRate,
            Description = req.Description,
            IsActive = req.IsActive
        };
        _db.Plans.Add(plan);
        await _db.SaveChangesAsync();
        return Ok(plan);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdatePlan(int id, [FromBody] PlanRequest req)
    {
        var plan = await _db.Plans.FindAsync(id);
        if (plan == null) return NotFound();

        plan.TypeCode = req.TypeCode.ToUpper();
        plan.PlanName = req.PlanName;
        plan.PlanCategory = req.PlanCategory;
        plan.SpeedKbps = req.SpeedKbps;
        plan.IncludedHours = req.IncludedHours;
        plan.ValidityMonths = req.ValidityMonths;
        plan.RentalCharge = req.RentalCharge;
        plan.LocalCallRate = req.LocalCallRate;
        plan.StdCallRate = req.StdCallRate;
        plan.MobileMsgRate = req.MobileMsgRate;
        plan.Description = req.Description;
        plan.IsActive = req.IsActive;

        await _db.SaveChangesAsync();
        return Ok(plan);
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeletePlan(int id)
    {
        var plan = await _db.Plans.FindAsync(id);
        if (plan == null) return NotFound();
        plan.IsActive = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Đã vô hiệu hóa gói cước." });
    }
}
