namespace NexusServiceMarketing_BE.DTOs;

// ============================================================================
// TV 2 — CUSTOMERS, ORDERS & FEASIBILITY
// ============================================================================

// --- CUSTOMERS ---
public record RegisterCustomerRequest(
    string FullName,
    string CityCode,
    string CustomerType,
    string? CompanyName,
    string Address,
    string? AddressProofRef,
    string ContactNumber,
    string Email,
    string Username,
    string Password
);

public record UpdateCustomerRequest(
    string FullName,
    string CityCode,
    string CustomerType,
    string? CompanyName,
    string Address,
    string? AddressProofRef,
    string ContactNumber,
    string Email
);

// --- ORDERS & FEASIBILITY ---
public record CreateOrderRequest(
    int CustomerId,
    int? ShopId,
    int PlanId,
    int Quantity,
    string? ExistingLandlineId,
    string? ApplicationFormRef
);

public record FeasibilityUpdateRequest(
    bool LandlineFeasible,
    bool InternetFeasible,
    string? Remarks
);
