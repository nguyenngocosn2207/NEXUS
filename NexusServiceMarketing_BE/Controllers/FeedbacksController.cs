using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.DTOs;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Controllers;

/// <summary>
/// Collects and displays Customer Feedback per SRS Functional Requirements.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FeedbacksController : ControllerBase
{
    private readonly NexusDbContext _db;

    public FeedbacksController(NexusDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var q = _db.Feedbacks.Include(f => f.Customer).AsQueryable();
        if (role == "Customer") q = q.Where(f => f.CustomerId == userId);

        return Ok(await q.OrderByDescending(f => f.SubmittedAt).Select(f => new
        {
            f.FeedbackId,
            f.CustomerId,
            CustomerName = f.Customer != null ? f.Customer.FullName : "",
            f.AccountId,
            f.Rating,
            f.Comments,
            f.SubmittedAt
        }).ToListAsync());
    }

    [Authorize(Roles = "Customer")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateFeedbackRequest req)
    {
        var customerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var fb = new Feedback
        {
            CustomerId = customerId,
            AccountId = req.AccountId,
            Rating = Math.Clamp(req.Rating, 1, 5),
            Comments = req.Comments
        };
        _db.Feedbacks.Add(fb);
        await _db.SaveChangesAsync();
        return Ok(fb);
    }
}
