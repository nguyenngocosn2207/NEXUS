using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Services;

/// <summary>
/// Implements core SRS business rules:
/// 1. 11-char Order ID: [D/T/B] + 10-digit sequential number (e.g., D0000000001)
/// 2. 16-char Account ID: [D/B/T] + [3-digit CityCode] + [12-digit sequential number]
/// 3. Bulk & Corporate Discount lookup (10-15: 25%, 16-25: 50%, 26-50: 75%, >50: 100%)
/// 4. Postpaid Bill calculation with 12.24% Government Service Tax
/// </summary>
public class NexusBusinessService
{
    public const decimal ServiceTaxRatePercent = 12.24m;
    private readonly NexusDbContext _db;

    public NexusBusinessService(NexusDbContext db)
    {
        _db = db;
    }

    /// <summary>Generates the next unique 11-character Order ID for the given service type.</summary>
    public async Task<string> GenerateOrderIdAsync(string typeCode)
    {
        var prefix = typeCode.Trim().ToUpperInvariant()[..1];
        var lastId = await _db.Orders
            .Where(o => o.OrderId.StartsWith(prefix))
            .OrderByDescending(o => o.OrderId)
            .Select(o => o.OrderId)
            .FirstOrDefaultAsync();

        long nextSeq = 1;
        if (!string.IsNullOrEmpty(lastId) && lastId.Length == 11 && long.TryParse(lastId[1..], out var parsed))
        {
            nextSeq = parsed + 1;
        }
        return $"{prefix}{nextSeq:D10}";
    }

    /// <summary>Generates the next unique 16-character Account ID: [D/B/T] + [3-digit CityCode] + [12-digit serial].</summary>
    public async Task<string> GenerateAccountIdAsync(string typeCode, string cityCode)
    {
        var prefix = $"{typeCode.Trim().ToUpperInvariant()[..1]}{cityCode.Trim().PadLeft(3, '0')[..3]}";
        var lastId = await _db.Connections
            .Where(c => c.AccountId.StartsWith(prefix))
            .OrderByDescending(c => c.AccountId)
            .Select(c => c.AccountId)
            .FirstOrDefaultAsync();

        long nextSeq = 1;
        if (!string.IsNullOrEmpty(lastId) && lastId.Length == 16 && long.TryParse(lastId[4..], out var parsed))
        {
            nextSeq = parsed + 1;
        }
        return $"{prefix}{nextSeq:D12}";
    }

    /// <summary>Finds matching active Bulk/Corporate discount scheme based on order quantity.</summary>
    public async Task<DiscountScheme?> FindDiscountSchemeAsync(int quantity)
    {
        return await _db.DiscountSchemes
            .Where(d => d.IsActive && quantity >= d.MinConnections && (d.MaxConnections == null || quantity <= d.MaxConnections))
            .OrderByDescending(d => d.DiscountPercent)
            .FirstOrDefaultAsync();
    }

    /// <summary>Calculates 12.24% Service Tax and total bill amount per SRS Financial rules.</summary>
    public (decimal TaxAmount, decimal TotalAmount) CalculateBillTotals(
        decimal rentalAmount,
        decimal callUsageAmount,
        decimal equipmentCharge,
        decimal securityDepositAmt,
        decimal discountAmount,
        decimal previousDueAmount)
    {
        var taxableSubtotal = Math.Max(0m, rentalAmount + callUsageAmount + equipmentCharge + securityDepositAmt - discountAmount);
        var taxAmount = Math.Round(taxableSubtotal * (ServiceTaxRatePercent / 100m), 2, MidpointRounding.AwayFromZero);
        var total = taxableSubtotal + taxAmount + previousDueAmount;
        return (taxAmount, total);
    }
}
