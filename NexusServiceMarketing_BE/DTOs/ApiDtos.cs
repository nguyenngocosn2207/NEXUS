namespace NexusServiceMarketing_BE.DTOs;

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

// --- INVENTORY & VENDORS ---
public record CreateVendorRequest(string VendorName, string ContactPerson, string Phone, string Email, string Address);
public record UpdateVendorRequest(string VendorName, string ContactPerson, string Phone, string Email, string Address);
public record CreateProductRequest(int VendorId, string ProductName, string Category, decimal UnitPrice, decimal ReplacementCost, int StockQuantity, string? Description);
public record UpdateProductRequest(string ProductName, string Category, decimal UnitPrice, decimal ReplacementCost, int StockQuantity, string? Description);
public record CreatePurchaseRequest(int VendorId, int ProductId, int Quantity, string PaymentStatus);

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

// --- CONNECTIONS & EQUIPMENTS ---
public record ActivateConnectionRequest(
    string OrderId,
    string? LandlineAccountId,
    int? ProductId,
    string? SerialNumber
);

public record UpdateConnectionStatusRequest(string Status);
public record ChangePlanRequest(int NewPlanId);
public record AssignEquipmentRequest(int ProductId, string SerialNumber);
public record UpdateEquipmentConditionRequest(string ConditionStatus, decimal? ReplacementFee);

// --- BILLING & PAYMENTS ---
public record GenerateBillRequest(
    string AccountId,
    DateTime BillingPeriodStart,
    DateTime BillingPeriodEnd,
    decimal CallUsageAmount,
    decimal EquipmentCharge,
    bool IncludeSecurityDeposit,
    DateTime DueDate
);

public record RecordPaymentRequest(
    int BillId,
    decimal AmountPaid,
    string PaymentMethod,
    int? ShopId
);

// --- FEEDBACK ---
public record CreateFeedbackRequest(string? AccountId, int Rating, string Comments);
