namespace NexusServiceMarketing_BE.DTOs;

// ============================================================================
// TV 4 — BILLING, PAYMENTS & FEEDBACK
// ============================================================================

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
