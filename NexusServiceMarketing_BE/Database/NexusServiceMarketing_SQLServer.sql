/* ============================================================================
   NEXUS SERVICE MARKETING SYSTEM - SQL SERVER DATABASE SCRIPT (DDL + SEED)
   Matches the 16-entity 3NF ERD and Aptech eProject SRS Specification:
     - Connection Types & Security Deposits: Dial-Up ($325), Broadband ($500), Landline ($250)
     - 11-char Order ID: [D/T/B] + 10 sequential digits (e.g., D0000000001)
     - 16-char Account ID: [D/B/T] + [3-digit CityCode] + [12-digit serial]
     - Bulk/Corporate Discount Schemes: 10-15 (25%), 16-25 (50%), 26-50 (75%), >50 (100%)
     - Service Tax: 12.24% applied on total generated bill
   ============================================================================ */

IF DB_ID('NexusServiceMarketingDB') IS NULL
BEGIN
    CREATE DATABASE NexusServiceMarketingDB;
END
GO

USE NexusServiceMarketingDB;
GO

-- 1. CITIES (3-digit city code used in 16-char Account ID)
IF OBJECT_ID('dbo.Cities', 'U') IS NULL
CREATE TABLE dbo.Cities (
    CityCode   CHAR(3)       NOT NULL PRIMARY KEY,
    CityName   NVARCHAR(100) NOT NULL,
    Territory  NVARCHAR(100) NOT NULL
);
GO

-- 2. RETAIL SHOPS
IF OBJECT_ID('dbo.RetailShops', 'U') IS NULL
CREATE TABLE dbo.RetailShops (
    ShopId    INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    CityCode  CHAR(3)           NOT NULL REFERENCES dbo.Cities(CityCode),
    ShopName  NVARCHAR(120)     NOT NULL,
    Address   NVARCHAR(255)     NOT NULL,
    Phone     NVARCHAR(20)      NOT NULL,
    IsActive  BIT               NOT NULL DEFAULT 1
);
GO

-- 3. EMPLOYEES (4 Roles: Admin, Retail, Technical, Accounts)
IF OBJECT_ID('dbo.Employees', 'U') IS NULL
CREATE TABLE dbo.Employees (
    EmployeeId   INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    ShopId       INT               NULL REFERENCES dbo.RetailShops(ShopId),
    FullName     NVARCHAR(120)     NOT NULL,
    Role         NVARCHAR(20)      NOT NULL CHECK (Role IN ('Admin', 'Retail', 'Technical', 'Accounts')),
    Username     NVARCHAR(50)      NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255)     NOT NULL,
    Phone        NVARCHAR(20)      NOT NULL,
    Email        NVARCHAR(120)     NOT NULL,
    IsActive     BIT               NOT NULL DEFAULT 1,
    CreatedAt    DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- 4. CUSTOMERS (Individual & Corporate)
IF OBJECT_ID('dbo.Customers', 'U') IS NULL
CREATE TABLE dbo.Customers (
    CustomerId       INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    CityCode         CHAR(3)           NOT NULL REFERENCES dbo.Cities(CityCode),
    FullName         NVARCHAR(120)     NOT NULL,
    CustomerType     NVARCHAR(20)      NOT NULL DEFAULT 'Individual' CHECK (CustomerType IN ('Individual', 'Corporate')),
    CompanyName      NVARCHAR(150)     NULL,
    Address          NVARCHAR(255)     NOT NULL,
    AddressProofRef  NVARCHAR(255)     NULL,
    ContactNumber    NVARCHAR(20)      NOT NULL,
    Email            NVARCHAR(120)     NOT NULL,
    Username         NVARCHAR(50)      NOT NULL UNIQUE,
    PasswordHash     NVARCHAR(255)     NOT NULL,
    RegisteredYear   INT               NOT NULL DEFAULT YEAR(GETDATE()),
    CreatedAt        DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- 5. CONNECTION TYPES (D = Dial-Up, B = Broadband, T = Landline)
IF OBJECT_ID('dbo.ConnectionTypes', 'U') IS NULL
CREATE TABLE dbo.ConnectionTypes (
    TypeCode        CHAR(1)        NOT NULL PRIMARY KEY CHECK (TypeCode IN ('D', 'B', 'T')),
    TypeName        NVARCHAR(50)   NOT NULL,
    SecurityDeposit DECIMAL(10,2)  NOT NULL,
    Description     NVARCHAR(255)  NULL
);
GO

-- 6. PLANS (Managed dynamically by Admin)
IF OBJECT_ID('dbo.Plans', 'U') IS NULL
CREATE TABLE dbo.Plans (
    PlanId          INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    TypeCode        CHAR(1)           NOT NULL REFERENCES dbo.ConnectionTypes(TypeCode),
    PlanName        NVARCHAR(120)     NOT NULL,
    PlanCategory    NVARCHAR(20)      NOT NULL CHECK (PlanCategory IN ('Hourly', 'Unlimited', 'Local', 'STD')),
    SpeedKbps       INT               NULL,
    IncludedHours   INT               NULL,
    ValidityMonths  INT               NOT NULL,
    RentalCharge    DECIMAL(10,2)     NOT NULL,
    LocalCallRate   DECIMAL(8,2)      NULL,
    StdCallRate     DECIMAL(8,2)      NULL,
    MobileMsgRate   DECIMAL(8,2)      NULL,
    Description     NVARCHAR(500)     NULL,
    IsActive        BIT               NOT NULL DEFAULT 1
);
GO

-- 7. DISCOUNT SCHEMES (Bulk & Corporate Schemes)
IF OBJECT_ID('dbo.DiscountSchemes', 'U') IS NULL
CREATE TABLE dbo.DiscountSchemes (
    SchemeId        INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    SchemeName      NVARCHAR(100)     NOT NULL,
    MinConnections  INT               NOT NULL,
    MaxConnections  INT               NULL,
    DiscountPercent DECIMAL(5,2)      NOT NULL,
    IsActive        BIT               NOT NULL DEFAULT 1
);
GO

-- 8. VENDORS (Equipment manufacturers)
IF OBJECT_ID('dbo.Vendors', 'U') IS NULL
CREATE TABLE dbo.Vendors (
    VendorId       INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    VendorName     NVARCHAR(120)     NOT NULL,
    ContactPerson  NVARCHAR(100)     NOT NULL,
    Phone          NVARCHAR(20)      NOT NULL,
    Email          NVARCHAR(120)     NOT NULL,
    Address        NVARCHAR(255)     NOT NULL
);
GO

-- 9. PRODUCTS / EQUIPMENTS (Modem, Router, Telephone Stock)
IF OBJECT_ID('dbo.Products', 'U') IS NULL
CREATE TABLE dbo.Products (
    ProductId        INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    VendorId         INT               NOT NULL REFERENCES dbo.Vendors(VendorId),
    ProductName      NVARCHAR(120)     NOT NULL,
    Category         NVARCHAR(50)      NOT NULL,
    UnitPrice        DECIMAL(10,2)     NOT NULL,
    ReplacementCost  DECIMAL(10,2)     NOT NULL,
    StockQuantity    INT               NOT NULL DEFAULT 0,
    Description      NVARCHAR(255)     NULL
);
GO

-- 10. VENDOR PURCHASES (Purchasal lists & Vendor payment lists)
IF OBJECT_ID('dbo.VendorPurchases', 'U') IS NULL
CREATE TABLE dbo.VendorPurchases (
    PurchaseId        INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    VendorId          INT               NOT NULL REFERENCES dbo.Vendors(VendorId),
    ProductId         INT               NOT NULL REFERENCES dbo.Products(ProductId),
    OrderedByAdminId  INT               NOT NULL REFERENCES dbo.Employees(EmployeeId),
    Quantity          INT               NOT NULL,
    TotalAmount       DECIMAL(12,2)     NOT NULL,
    PurchaseDate      DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME(),
    PaymentStatus     NVARCHAR(20)      NOT NULL DEFAULT 'Pending' CHECK (PaymentStatus IN ('Pending', 'Paid'))
);
GO

-- 11. ORDERS (11-char OrderId: D/T/B + 10 sequential digits)
IF OBJECT_ID('dbo.Orders', 'U') IS NULL
CREATE TABLE dbo.Orders (
    OrderId              VARCHAR(11)   NOT NULL PRIMARY KEY,
    CustomerId           INT           NOT NULL REFERENCES dbo.Customers(CustomerId),
    ShopId               INT           NULL REFERENCES dbo.RetailShops(ShopId),
    TypeCode             CHAR(1)       NOT NULL REFERENCES dbo.ConnectionTypes(TypeCode),
    PlanId               INT           NOT NULL REFERENCES dbo.Plans(PlanId),
    SchemeId             INT           NULL REFERENCES dbo.DiscountSchemes(SchemeId),
    PlacedByEmpId        INT           NULL REFERENCES dbo.Employees(EmployeeId),
    TechEmpId            INT           NULL REFERENCES dbo.Employees(EmployeeId),
    Quantity             INT           NOT NULL DEFAULT 1,
    ExistingLandlineId   VARCHAR(16)   NULL,
    FeasibilityStatus    NVARCHAR(20)  NOT NULL DEFAULT 'Pending' CHECK (FeasibilityStatus IN ('Pending', 'Feasible', 'NotFeasible')),
    LandlineFeasible     BIT           NULL,
    InternetFeasible     BIT           NULL,
    FeasibilityRemarks   NVARCHAR(500) NULL,
    OrderStatus          NVARCHAR(20)  NOT NULL DEFAULT 'Pending' CHECK (OrderStatus IN ('Pending', 'Approved', 'Connected', 'Rejected')),
    ApplicationFormRef   NVARCHAR(255) NULL,
    OrderDate            DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- 12. CONNECTIONS (16-char AccountId: [D/B/T] + [3-digit CityCode] + [12-digit serial])
IF OBJECT_ID('dbo.Connections', 'U') IS NULL
CREATE TABLE dbo.Connections (
    AccountId          VARCHAR(16)   NOT NULL PRIMARY KEY,
    OrderId            VARCHAR(11)   NOT NULL REFERENCES dbo.Orders(OrderId),
    CustomerId         INT           NOT NULL REFERENCES dbo.Customers(CustomerId),
    TypeCode           CHAR(1)       NOT NULL REFERENCES dbo.ConnectionTypes(TypeCode),
    PlanId             INT           NOT NULL REFERENCES dbo.Plans(PlanId),
    LandlineAccountId  VARCHAR(16)   NULL REFERENCES dbo.Connections(AccountId),
    ActivatedByEmpId   INT           NOT NULL REFERENCES dbo.Employees(EmployeeId),
    Status             NVARCHAR(25)  NOT NULL DEFAULT 'Active' CHECK (Status IN ('Active', 'TemporarilyInactive', 'PermanentlyInactive')),
    ActivationDate     DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    DeactivationDate   DATETIME2     NULL
);
GO

-- 13. CONNECTION EQUIPMENTS (Materials provided to customer + spoiled/replacement tracking)
IF OBJECT_ID('dbo.ConnectionEquipments', 'U') IS NULL
CREATE TABLE dbo.ConnectionEquipments (
    ConnEquipId      INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    AccountId        VARCHAR(16)       NOT NULL REFERENCES dbo.Connections(AccountId),
    ProductId        INT               NOT NULL REFERENCES dbo.Products(ProductId),
    SerialNumber     NVARCHAR(80)      NOT NULL UNIQUE,
    IssuedDate       DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME(),
    ConditionStatus  NVARCHAR(20)      NOT NULL DEFAULT 'Active' CHECK (ConditionStatus IN ('Active', 'Spoiled', 'Replaced', 'Returned')),
    ReplacementFee   DECIMAL(10,2)     NOT NULL DEFAULT 0
);
GO

-- 14. BILLS (Postpaid billing generated exclusively by Accounts Dept; Service Tax 12.24%)
IF OBJECT_ID('dbo.Bills', 'U') IS NULL
CREATE TABLE dbo.Bills (
    BillId              INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    AccountId           VARCHAR(16)       NOT NULL REFERENCES dbo.Connections(AccountId),
    PlanId              INT               NOT NULL REFERENCES dbo.Plans(PlanId),
    GeneratedByEmpId    INT               NOT NULL REFERENCES dbo.Employees(EmployeeId),
    BillingPeriodStart  DATE              NOT NULL,
    BillingPeriodEnd    DATE              NOT NULL,
    RentalAmount        DECIMAL(10,2)     NOT NULL DEFAULT 0,
    CallUsageAmount     DECIMAL(10,2)     NOT NULL DEFAULT 0,
    EquipmentCharge     DECIMAL(10,2)     NOT NULL DEFAULT 0,
    SecurityDepositAmt  DECIMAL(10,2)     NOT NULL DEFAULT 0,
    DiscountAmount      DECIMAL(10,2)     NOT NULL DEFAULT 0,
    PreviousDueAmount   DECIMAL(10,2)     NOT NULL DEFAULT 0,
    ServiceTaxRate      DECIMAL(5,2)      NOT NULL DEFAULT 12.24,
    ServiceTaxAmount    DECIMAL(10,2)     NOT NULL DEFAULT 0,
    TotalAmount         DECIMAL(12,2)     NOT NULL DEFAULT 0,
    BillStatus          NVARCHAR(20)      NOT NULL DEFAULT 'Unpaid' CHECK (BillStatus IN ('Unpaid', 'Partial', 'Paid')),
    DueDate             DATE              NOT NULL,
    GeneratedAt         DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- 15. PAYMENTS (Collected by Retail Outlet or Accounts Office)
IF OBJECT_ID('dbo.Payments', 'U') IS NULL
CREATE TABLE dbo.Payments (
    PaymentId        INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    BillId           INT               NOT NULL REFERENCES dbo.Bills(BillId),
    ReceivedByEmpId  INT               NOT NULL REFERENCES dbo.Employees(EmployeeId),
    ShopId           INT               NULL REFERENCES dbo.RetailShops(ShopId),
    ReceiptNumber    NVARCHAR(40)      NOT NULL UNIQUE,
    AmountPaid       DECIMAL(12,2)     NOT NULL,
    RemainingDue     DECIMAL(12,2)     NOT NULL,
    PaymentMethod    NVARCHAR(30)      NOT NULL DEFAULT 'Cash',
    PaymentDate      DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- 16. FEEDBACKS (Customer feedback)
IF OBJECT_ID('dbo.Feedbacks', 'U') IS NULL
CREATE TABLE dbo.Feedbacks (
    FeedbackId   INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    CustomerId   INT               NOT NULL REFERENCES dbo.Customers(CustomerId),
    AccountId    VARCHAR(16)       NULL,
    Rating       INT               NOT NULL CHECK (Rating BETWEEN 1 AND 5),
    Comments     NVARCHAR(1000)    NOT NULL,
    SubmittedAt  DATETIME2         NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

/* ============================================================================
   SEED INITIAL DATA (EXACT SRS TARIFFS, DEPOSITS & DISCOUNT TIERS)
   ============================================================================ */
IF NOT EXISTS (SELECT 1 FROM dbo.Cities)
BEGIN
    INSERT INTO dbo.Cities (CityCode, CityName, Territory) VALUES
    ('001', N'Hà Nội', N'Miền Bắc'),
    ('002', N'TP. Hồ Chí Minh', N'Miền Nam'),
    ('003', N'Đà Nẵng', N'Miền Trung');
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.ConnectionTypes)
BEGIN
    INSERT INTO dbo.ConnectionTypes (TypeCode, TypeName, SecurityDeposit, Description) VALUES
    ('D', N'Dial-Up Connection', 325.00, N'Internet qua đường dây điện thoại cố định (bắt buộc dùng Landline của Nexus)'),
    ('B', N'Broadband Connection', 500.00, N'Internet băng thông rộng tốc độ cao qua Modem/Router'),
    ('T', N'Landline Connection', 250.00, N'Dịch vụ điện thoại cố định (Local & STD)');
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.DiscountSchemes)
BEGIN
    INSERT INTO dbo.DiscountSchemes (SchemeName, MinConnections, MaxConnections, DiscountPercent, IsActive) VALUES
    (N'Corporate Tier 1 (10-15 Connections)', 10, 15, 25.00, 1),
    (N'Corporate Tier 2 (16-25 Connections)', 16, 25, 50.00, 1),
    (N'Corporate Tier 3 (26-50 Connections)', 26, 50, 75.00, 1),
    (N'Enterprise Unlimited (>50 Connections)', 51, NULL, 100.00, 1);
END
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Plans)
BEGIN
    -- Dial-Up Plans (exact SRS figures)
    INSERT INTO dbo.Plans (TypeCode, PlanName, PlanCategory, SpeedKbps, IncludedHours, ValidityMonths, RentalCharge, Description) VALUES
    ('D', N'Dial-Up Hourly 10 Hrs',      'Hourly',    NULL, 10, 1,  50.00,  N'10 giờ sử dụng, hiệu lực 1 tháng'),
    ('D', N'Dial-Up Hourly 30 Hrs',      'Hourly',    NULL, 30, 3,  130.00, N'30 giờ sử dụng, hiệu lực 3 tháng'),
    ('D', N'Dial-Up Hourly 60 Hrs',      'Hourly',    NULL, 60, 6,  260.00, N'60 giờ sử dụng, hiệu lực 6 tháng'),
    ('D', N'Dial-Up Unlimited 28Kbps Monthly',   'Unlimited', 28, NULL, 1, 75.00,  N'Không giới hạn 28Kbps theo tháng'),
    ('D', N'Dial-Up Unlimited 28Kbps Quarterly', 'Unlimited', 28, NULL, 3, 150.00, N'Không giới hạn 28Kbps theo quý'),
    ('D', N'Dial-Up Unlimited 56Kbps Monthly',   'Unlimited', 56, NULL, 1, 100.00, N'Không giới hạn 56Kbps theo tháng'),
    ('D', N'Dial-Up Unlimited 56Kbps Quarterly', 'Unlimited', 56, NULL, 3, 180.00, N'Không giới hạn 56Kbps theo quý');

    -- Broadband Plans (exact SRS figures)
    INSERT INTO dbo.Plans (TypeCode, PlanName, PlanCategory, SpeedKbps, IncludedHours, ValidityMonths, RentalCharge, Description) VALUES
    ('B', N'Broadband Hourly 30 Hrs',              'Hourly',    NULL, 30, 1, 175.00, N'30 giờ sử dụng, hiệu lực 1 tháng'),
    ('B', N'Broadband Hourly 60 Hrs',              'Hourly',    NULL, 60, 6, 315.00, N'60 giờ sử dụng, hiệu lực 6 tháng'),
    ('B', N'Broadband Unlimited 64Kbps Monthly',   'Unlimited', 64,  NULL, 1, 225.00, N'Không giới hạn 64Kbps theo tháng'),
    ('B', N'Broadband Unlimited 64Kbps Quarterly', 'Unlimited', 64,  NULL, 3, 400.00, N'Không giới hạn 64Kbps theo quý'),
    ('B', N'Broadband Unlimited 128Kbps Monthly',  'Unlimited', 128, NULL, 1, 350.00, N'Không giới hạn 128Kbps theo tháng'),
    ('B', N'Broadband Unlimited 128Kbps Quarterly','Unlimited', 128, NULL, 3, 445.00, N'Không giới hạn 128Kbps theo quý');

    -- Landline Plans (Local & STD, exact SRS call rates; Yearly STD seeded at $750 since SRS left blank)
    INSERT INTO dbo.Plans (TypeCode, PlanName, PlanCategory, ValidityMonths, RentalCharge, LocalCallRate, StdCallRate, MobileMsgRate, Description) VALUES
    ('T', N'Landline Local Unlimited Yearly', 'Local', 12, 75.00,  0.55, NULL, NULL, N'Thuê bao năm $75 + 55 cents/phút nội hạt'),
    ('T', N'Landline Local Monthly',          'Local', 1,  35.00,  0.75, NULL, NULL, N'Thuê bao tháng $35 + 75 cents/phút nội hạt'),
    ('T', N'Landline STD Monthly',            'STD',   1,  125.00, 0.70, 2.25, 1.00, N'Thuê bao tháng $125; Local 70c, STD $2.25, SMS $1.00/phút'),
    ('T', N'Landline STD Half-Yearly',        'STD',   6,  420.00, 0.60, 2.00, 1.15, N'Thuê bao 6 tháng $420; Local 60c, STD $2.00, SMS $1.15/phút'),
    ('T', N'Landline STD Yearly',             'STD',   12, 750.00, 0.60, 1.75, 1.25, N'Thuê bao năm $750; Local 60c, STD $1.75, SMS $1.25/phút');
END
GO
