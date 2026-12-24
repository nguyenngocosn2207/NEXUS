namespace NexusServiceMarketing_BE.DTOs;

// ============================================================================
// TV 3 — CONNECTIONS, EQUIPMENTS, INVENTORY & VENDORS
// ============================================================================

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

// --- INVENTORY & VENDORS ---
public record CreateVendorRequest(string VendorName, string ContactPerson, string Phone, string Email, string Address);
public record UpdateVendorRequest(string VendorName, string ContactPerson, string Phone, string Email, string Address);
public record CreateProductRequest(int VendorId, string ProductName, string Category, decimal UnitPrice, decimal ReplacementCost, int StockQuantity, string? Description);
public record UpdateProductRequest(string ProductName, string Category, decimal UnitPrice, decimal ReplacementCost, int StockQuantity, string? Description);
public record CreatePurchaseRequest(int VendorId, int ProductId, int Quantity, string PaymentStatus);
