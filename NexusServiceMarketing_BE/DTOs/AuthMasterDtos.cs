namespace NexusServiceMarketing_BE.DTOs;

// ============================================================================
// TV 1 — AUTH, MASTER DATA, EMPLOYEES & PLANS
// ============================================================================

// --- AUTH ---
public record LoginRequest(string Username, string Password, string? UserType = null);

public record AuthResponse(
    string Token,
    int UserId,
    string Username,
    string FullName,
    string Role,
    string UserType,
    int? ShopId
);

// --- MASTER DATA & EMPLOYEES ---
public record CreateCityRequest(string CityCode, string CityName, string Territory);
public record CreateShopRequest(string CityCode, string ShopName, string Address, string Phone);
public record UpdateShopRequest(string CityCode, string ShopName, string Address, string Phone, bool IsActive);

public record CreateEmployeeRequest(
    string FullName,
    string Role,
    string Username,
    string Password,
    string Phone,
    string Email,
    int? ShopId
);

public record UpdateEmployeeRequest(
    string FullName,
    string Role,
    string Phone,
    string Email,
    int? ShopId,
    bool IsActive
);

// --- PLANS ---
public record PlanRequest(
    string TypeCode,
    string PlanName,
    string PlanCategory,
    int? SpeedKbps,
    int? IncludedHours,
    int ValidityMonths,
    decimal RentalCharge,
    decimal? LocalCallRate,
    decimal? StdCallRate,
    decimal? MobileMsgRate,
    string? Description,
    bool IsActive = true
);
