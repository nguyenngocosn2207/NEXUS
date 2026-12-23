using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace NexusServiceMarketing_BE.Models;

/// <summary>
/// Represents a city within the service territory.
/// The 3-digit CityCode is used as digits 2..4 of the 16-character Account ID.
/// </summary>
public class City
{
    [Key, MaxLength(3)]
    public string CityCode { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string CityName { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Territory { get; set; } = string.Empty;

    public ICollection<RetailShop> RetailShops { get; set; } = new List<RetailShop>();
    public ICollection<Customer> Customers { get; set; } = new List<Customer>();
}

/// <summary>
/// Represents a Nexus Retail Outlet where customers inquire, place orders, and pay bills.
/// </summary>
public class RetailShop
{
    [Key]
    public int ShopId { get; set; }

    [Required, MaxLength(3)]
    public string CityCode { get; set; } = string.Empty;
    public City? City { get; set; }

    [Required, MaxLength(120)]
    public string ShopName { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string Address { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
}

/// <summary>
/// Internal staff user across 4 SRS roles: Admin, Retail, Technical, Accounts.
/// Maintained solely by Admin.
/// </summary>
public class Employee
{
    [Key]
    public int EmployeeId { get; set; }

    public int? ShopId { get; set; }
    public RetailShop? Shop { get; set; }

    [Required, MaxLength(120)]
    public string FullName { get; set; } = string.Empty;

    /// <summary>Allowed values: Admin, Retail, Technical, Accounts</summary>
    [Required, MaxLength(20)]
    public string Role { get; set; } = "Retail";

    [Required, MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string PasswordHash { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    [Required, MaxLength(120)]
    public string Email { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// Customer profile supporting both Individual and Corporate (Bulk scheme) subscribers.
/// </summary>
public class Customer
{
    [Key]
    public int CustomerId { get; set; }

    [Required, MaxLength(3)]
    public string CityCode { get; set; } = string.Empty;
    public City? City { get; set; }

    [Required, MaxLength(120)]
    public string FullName { get; set; } = string.Empty;

    /// <summary>Individual or Corporate</summary>
    [Required, MaxLength(20)]
    public string CustomerType { get; set; } = "Individual";

    [MaxLength(150)]
    public string? CompanyName { get; set; }

    [Required, MaxLength(255)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(255)]
    public string? AddressProofRef { get; set; }

    [Required, MaxLength(20)]
    public string ContactNumber { get; set; } = string.Empty;

    [Required, MaxLength(120)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string PasswordHash { get; set; } = string.Empty;

    public int RegisteredYear { get; set; } = DateTime.UtcNow.Year;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// Connection category lookup: D (Dial-Up $325), B (Broadband $500), T (Landline $250).
/// </summary>
public class ConnectionType
{
    [Key, MaxLength(1)]
    public string TypeCode { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string TypeName { get; set; } = string.Empty;

    [Column(TypeName = "decimal(10,2)")]
    public decimal SecurityDeposit { get; set; }

    [MaxLength(255)]
    public string? Description { get; set; }
}

/// <summary>
/// Tariff plan maintained (CRUD) by Admin across Dial-Up, Broadband, and Landline.
/// </summary>
public class Plan
{
    [Key]
    public int PlanId { get; set; }

    [Required, MaxLength(1)]
    public string TypeCode { get; set; } = string.Empty;
    public ConnectionType? ConnectionType { get; set; }

    [Required, MaxLength(120)]
    public string PlanName { get; set; } = string.Empty;

    /// <summary>Hourly, Unlimited, Local, STD</summary>
    [Required, MaxLength(20)]
    public string PlanCategory { get; set; } = "Monthly";

    public int? SpeedKbps { get; set; }
    public int? IncludedHours { get; set; }
    public int ValidityMonths { get; set; } = 1;

    [Column(TypeName = "decimal(10,2)")]
    public decimal RentalCharge { get; set; }

    [Column(TypeName = "decimal(8,2)")]
    public decimal? LocalCallRate { get; set; }

    [Column(TypeName = "decimal(8,2)")]
    public decimal? StdCallRate { get; set; }

    [Column(TypeName = "decimal(8,2)")]
    public decimal? MobileMsgRate { get; set; }

    [MaxLength(500)]
    public string? Description { get; set; }

    public bool IsActive { get; set; } = true;
}

/// <summary>
/// Bulk / Corporate discount tiers applied to advance & security deposit.
/// 10-15: 25%, 16-25: 50%, 26-50: 75%, >50: 100%.
/// </summary>
public class DiscountScheme
{
    [Key]
    public int SchemeId { get; set; }

    [Required, MaxLength(100)]
    public string SchemeName { get; set; } = string.Empty;

    public int MinConnections { get; set; }
    public int? MaxConnections { get; set; }

    [Column(TypeName = "decimal(5,2)")]
    public decimal DiscountPercent { get; set; }

    public bool IsActive { get; set; } = true;
}

/// <summary>
/// Product manufacturing vendor (Modems, Routers, Telephones).
/// </summary>
public class Vendor
{
    [Key]
    public int VendorId { get; set; }

    [Required, MaxLength(120)]
    public string VendorName { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string ContactPerson { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    [Required, MaxLength(120)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(255)]
    public string Address { get; set; } = string.Empty;
}

/// <summary>
/// Equipment catalog and stock quantity maintained by Admin & Technical staff.
/// </summary>
public class Product
{
    [Key]
    public int ProductId { get; set; }

    public int VendorId { get; set; }
    public Vendor? Vendor { get; set; }

    [Required, MaxLength(120)]
    public string ProductName { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string Category { get; set; } = "Router";

    [Column(TypeName = "decimal(10,2)")]
    public decimal UnitPrice { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal ReplacementCost { get; set; }

    public int StockQuantity { get; set; }

    [MaxLength(255)]
    public string? Description { get; set; }
}

/// <summary>
/// Equipment procurement order placed by Admin to a Vendor.
/// </summary>
public class VendorPurchase
{
    [Key]
    public int PurchaseId { get; set; }

    public int VendorId { get; set; }
    public Vendor? Vendor { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    public int OrderedByAdminId { get; set; }
    public Employee? OrderedByAdmin { get; set; }

    public int Quantity { get; set; }

    [Column(TypeName = "decimal(12,2)")]
    public decimal TotalAmount { get; set; }

    public DateTime PurchaseDate { get; set; } = DateTime.UtcNow;

    /// <summary>Pending or Paid</summary>
    [Required, MaxLength(20)]
    public string PaymentStatus { get; set; } = "Pending";
}

/// <summary>
/// Connection order with unique 11-char OrderId (D/T/B + 10 sequential digits).
/// Tracks Technical feasibility check for both landline and internet.
/// </summary>
public class Order
{
    [Key, MaxLength(11)]
    public string OrderId { get; set; } = string.Empty;

    public int CustomerId { get; set; }
    public Customer? Customer { get; set; }

    public int? ShopId { get; set; }
    public RetailShop? Shop { get; set; }

    [Required, MaxLength(1)]
    public string TypeCode { get; set; } = string.Empty;
    public ConnectionType? ConnectionType { get; set; }

    public int PlanId { get; set; }
    public Plan? Plan { get; set; }

    public int? SchemeId { get; set; }
    public DiscountScheme? Scheme { get; set; }

    public int? PlacedByEmpId { get; set; }
    public Employee? PlacedByEmp { get; set; }

    public int? TechEmpId { get; set; }
    public Employee? TechEmp { get; set; }

    public int Quantity { get; set; } = 1;

    /// <summary>If Dial-Up customer already owns a Nexus Landline Account ID</summary>
    [MaxLength(16)]
    public string? ExistingLandlineId { get; set; }

    /// <summary>Pending, Feasible, NotFeasible</summary>
    [Required, MaxLength(20)]
    public string FeasibilityStatus { get; set; } = "Pending";

    public bool? LandlineFeasible { get; set; }
    public bool? InternetFeasible { get; set; }

    [MaxLength(500)]
    public string? FeasibilityRemarks { get; set; }

    /// <summary>Pending, Approved, Connected, Rejected</summary>
    [Required, MaxLength(20)]
    public string OrderStatus { get; set; } = "Pending";

    [MaxLength(255)]
    public string? ApplicationFormRef { get; set; }

    public DateTime OrderDate { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// Provisioned connection with unique 16-char AccountId:
/// [D/B/T] + [3-digit CityCode] + [12-digit sequential serial].
/// </summary>
public class Connection
{
    [Key, MaxLength(16)]
    public string AccountId { get; set; } = string.Empty;

    [Required, MaxLength(11)]
    public string OrderId { get; set; } = string.Empty;
    public Order? Order { get; set; }

    public int CustomerId { get; set; }
    public Customer? Customer { get; set; }

    [Required, MaxLength(1)]
    public string TypeCode { get; set; } = string.Empty;
    public ConnectionType? ConnectionType { get; set; }

    public int PlanId { get; set; }
    public Plan? Plan { get; set; }

    /// <summary>Compulsory Nexus Landline AccountId when TypeCode == 'D' (Dial-Up)</summary>
    [MaxLength(16)]
    public string? LandlineAccountId { get; set; }
    public Connection? LandlineAccount { get; set; }

    public int ActivatedByEmpId { get; set; }
    public Employee? ActivatedByEmp { get; set; }

    /// <summary>Active, TemporarilyInactive, PermanentlyInactive</summary>
    [Required, MaxLength(25)]
    public string Status { get; set; } = "Active";

    public DateTime ActivationDate { get; set; } = DateTime.UtcNow;
    public DateTime? DeactivationDate { get; set; }

    public ICollection<ConnectionEquipment> Equipments { get; set; } = new List<ConnectionEquipment>();
    public ICollection<Bill> Bills { get; set; } = new List<Bill>();
}

/// <summary>
/// Equipment/materials issued to a customer connection, including spoiled/replacement fees.
/// </summary>
public class ConnectionEquipment
{
    [Key]
    public int ConnEquipId { get; set; }

    [Required, MaxLength(16)]
    public string AccountId { get; set; } = string.Empty;
    public Connection? Connection { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    [Required, MaxLength(80)]
    public string SerialNumber { get; set; } = string.Empty;

    public DateTime IssuedDate { get; set; } = DateTime.UtcNow;

    /// <summary>Active, Spoiled, Replaced, Returned</summary>
    [Required, MaxLength(20)]
    public string ConditionStatus { get; set; } = "Active";

    [Column(TypeName = "decimal(10,2)")]
    public decimal ReplacementFee { get; set; }
}

/// <summary>
/// Postpaid bill generated exclusively by Accounts Department (includes 12.24% Service Tax).
/// </summary>
public class Bill
{
    [Key]
    public int BillId { get; set; }

    [Required, MaxLength(16)]
    public string AccountId { get; set; } = string.Empty;
    public Connection? Connection { get; set; }

    public int PlanId { get; set; }
    public Plan? Plan { get; set; }

    public int GeneratedByEmpId { get; set; }
    public Employee? GeneratedByEmp { get; set; }

    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal RentalAmount { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal CallUsageAmount { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal EquipmentCharge { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal SecurityDepositAmt { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal DiscountAmount { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal PreviousDueAmount { get; set; }

    [Column(TypeName = "decimal(5,2)")]
    public decimal ServiceTaxRate { get; set; } = 12.24m;

    [Column(TypeName = "decimal(10,2)")]
    public decimal ServiceTaxAmount { get; set; }

    [Column(TypeName = "decimal(12,2)")]
    public decimal TotalAmount { get; set; }

    /// <summary>Unpaid, Partial, Paid</summary>
    [Required, MaxLength(20)]
    public string BillStatus { get; set; } = "Unpaid";

    public DateTime DueDate { get; set; }
    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}

/// <summary>
/// Payment record collected at a Retail Shop or Accounts Office, tracking Paid and Due amounts.
/// </summary>
public class Payment
{
    [Key]
    public int PaymentId { get; set; }

    public int BillId { get; set; }
    public Bill? Bill { get; set; }

    public int ReceivedByEmpId { get; set; }
    public Employee? ReceivedByEmp { get; set; }

    public int? ShopId { get; set; }
    public RetailShop? Shop { get; set; }

    [Required, MaxLength(40)]
    public string ReceiptNumber { get; set; } = string.Empty;

    [Column(TypeName = "decimal(12,2)")]
    public decimal AmountPaid { get; set; }

    [Column(TypeName = "decimal(12,2)")]
    public decimal RemainingDue { get; set; }

    [Required, MaxLength(30)]
    public string PaymentMethod { get; set; } = "Cash";

    public DateTime PaymentDate { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// Customer feedback collected regarding connection & service quality.
/// </summary>
public class Feedback
{
    [Key]
    public int FeedbackId { get; set; }

    public int CustomerId { get; set; }
    public Customer? Customer { get; set; }

    [MaxLength(16)]
    public string? AccountId { get; set; }

    public int Rating { get; set; } = 5;

    [Required, MaxLength(1000)]
    public string Comments { get; set; } = string.Empty;

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
}
