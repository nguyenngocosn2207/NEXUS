using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Data;

/// <summary>
/// Automatically creates the SQL Server database schema and seeds complete SRS demo data
/// (Cities, Shops, 4 Employee Roles, Sample Customers, Tariffs, Discount Schemes,
/// Vendors, Equipment Stock, Sample Orders, Connections, Bills, Payments, Feedbacks).
/// </summary>
public static class DbInitializer
{
    /// <summary>Simple deterministic SHA-256 password hash for demo/eProject accounts.</summary>
    public static string HashPassword(string plain)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes("NEXUS_SALT_" + plain));
        return Convert.ToHexString(bytes);
    }

    public static void Initialize(NexusDbContext db)
    {
        // If an earlier schema version had EF shadow columns (e.g. Bills.ConnectionAccountId), recreate cleanly
        try
        {
            var hasLegacyShadowCol = db.Database
                .SqlQueryRaw<int>("SELECT CASE WHEN COL_LENGTH('dbo.Bills', 'ConnectionAccountId') IS NOT NULL THEN 1 ELSE 0 END AS [Value]")
                .AsEnumerable()
                .FirstOrDefault();
            if (hasLegacyShadowCol == 1)
            {
                db.Database.EnsureDeleted();
            }
        }
        catch
        {
            // Database does not exist yet — EnsureCreated below will create it
        }

        db.Database.EnsureCreated();

        if (db.Cities.Any()) return;

        // 1. Cities (3-digit code for 16-char Account ID)
        var cities = new[]
        {
            new City { CityCode = "001", CityName = "Hà Nội", Territory = "Miền Bắc" },
            new City { CityCode = "002", CityName = "TP. Hồ Chí Minh", Territory = "Miền Nam" },
            new City { CityCode = "003", CityName = "Đà Nẵng", Territory = "Miền Trung" }
        };
        db.Cities.AddRange(cities);
        db.SaveChanges();

        // 2. Retail Shops
        var shops = new[]
        {
            new RetailShop { CityCode = "001", ShopName = "Nexus Retail Cầu Giấy", Address = "128 Xuân Thủy, Cầu Giấy, Hà Nội", Phone = "024-3800-1101" },
            new RetailShop { CityCode = "002", ShopName = "Nexus Retail Quận 1", Address = "55 Nguyễn Huệ, Quận 1, TP.HCM", Phone = "028-3900-2201" },
            new RetailShop { CityCode = "003", ShopName = "Nexus Retail Hải Châu", Address = "72 Lê Duẩn, Hải Châu, Đà Nẵng", Phone = "0236-3700-3301" }
        };
        db.RetailShops.AddRange(shops);
        db.SaveChanges();

        // 3. Employees (all 4 SRS roles — password for all demo accounts is "123456")
        var defaultHash = HashPassword("123456");
        var employees = new[]
        {
            new Employee { FullName = "Nguyễn Quản Trị", Role = "Admin",     Username = "admin",    PasswordHash = defaultHash, Phone = "0901000001", Email = "admin@nexus.com",    ShopId = null },
            new Employee { FullName = "Trần Bán Hàng",   Role = "Retail",    Username = "retail",   PasswordHash = defaultHash, Phone = "0901000002", Email = "retail@nexus.com",   ShopId = shops[0].ShopId },
            new Employee { FullName = "Lê Kỹ Thuật",     Role = "Technical", Username = "tech",     PasswordHash = defaultHash, Phone = "0901000003", Email = "tech@nexus.com",     ShopId = shops[0].ShopId },
            new Employee { FullName = "Phạm Kế Toán",    Role = "Accounts",  Username = "accounts", PasswordHash = defaultHash, Phone = "0901000004", Email = "accounts@nexus.com", ShopId = null }
        };
        db.Employees.AddRange(employees);
        db.SaveChanges();

        // 4. Connection Types & Security Deposits (exact SRS figures)
        db.ConnectionTypes.AddRange(
            new ConnectionType { TypeCode = "D", TypeName = "Dial-Up Connection",   SecurityDeposit = 325m, Description = "Internet quay số qua đường dây điện thoại cố định (bắt buộc Landline Nexus)" },
            new ConnectionType { TypeCode = "B", TypeName = "Broadband Connection", SecurityDeposit = 500m, Description = "Internet băng thông rộng tốc độ cao qua Modem/Router" },
            new ConnectionType { TypeCode = "T", TypeName = "Landline Connection",  SecurityDeposit = 250m, Description = "Điện thoại cố định Local & STD" }
        );
        db.SaveChanges();

        // 5. Bulk / Corporate Discount Schemes (exact SRS tiers)
        var schemes = new[]
        {
            new DiscountScheme { SchemeName = "Corporate Tier 1 (10-15)", MinConnections = 10, MaxConnections = 15, DiscountPercent = 25m },
            new DiscountScheme { SchemeName = "Corporate Tier 2 (16-25)", MinConnections = 16, MaxConnections = 25, DiscountPercent = 50m },
            new DiscountScheme { SchemeName = "Corporate Tier 3 (26-50)", MinConnections = 26, MaxConnections = 50, DiscountPercent = 75m },
            new DiscountScheme { SchemeName = "Enterprise (>50)",         MinConnections = 51, MaxConnections = null, DiscountPercent = 100m }
        };
        db.DiscountSchemes.AddRange(schemes);
        db.SaveChanges();

        // 6. All 18 Tariff Plans from SRS
        var plans = new[]
        {
            // Dial-Up
            new Plan { TypeCode = "D", PlanName = "Dial-Up Hourly 10 Hrs",                PlanCategory = "Hourly",    IncludedHours = 10, ValidityMonths = 1, RentalCharge = 50m,  Description = "10 giờ / hiệu lực 1 tháng" },
            new Plan { TypeCode = "D", PlanName = "Dial-Up Hourly 30 Hrs",                PlanCategory = "Hourly",    IncludedHours = 30, ValidityMonths = 3, RentalCharge = 130m, Description = "30 giờ / hiệu lực 3 tháng" },
            new Plan { TypeCode = "D", PlanName = "Dial-Up Hourly 60 Hrs",                PlanCategory = "Hourly",    IncludedHours = 60, ValidityMonths = 6, RentalCharge = 260m, Description = "60 giờ / hiệu lực 6 tháng" },
            new Plan { TypeCode = "D", PlanName = "Dial-Up Unlimited 28Kbps Monthly",     PlanCategory = "Unlimited", SpeedKbps = 28, ValidityMonths = 1, RentalCharge = 75m,  Description = "Không giới hạn 28Kbps theo tháng" },
            new Plan { TypeCode = "D", PlanName = "Dial-Up Unlimited 28Kbps Quarterly",   PlanCategory = "Unlimited", SpeedKbps = 28, ValidityMonths = 3, RentalCharge = 150m, Description = "Không giới hạn 28Kbps theo quý" },
            new Plan { TypeCode = "D", PlanName = "Dial-Up Unlimited 56Kbps Monthly",     PlanCategory = "Unlimited", SpeedKbps = 56, ValidityMonths = 1, RentalCharge = 100m, Description = "Không giới hạn 56Kbps theo tháng" },
            new Plan { TypeCode = "D", PlanName = "Dial-Up Unlimited 56Kbps Quarterly",   PlanCategory = "Unlimited", SpeedKbps = 56, ValidityMonths = 3, RentalCharge = 180m, Description = "Không giới hạn 56Kbps theo quý" },

            // Broadband
            new Plan { TypeCode = "B", PlanName = "Broadband Hourly 30 Hrs",              PlanCategory = "Hourly",    IncludedHours = 30, ValidityMonths = 1, RentalCharge = 175m, Description = "30 giờ / hiệu lực 1 tháng" },
            new Plan { TypeCode = "B", PlanName = "Broadband Hourly 60 Hrs",              PlanCategory = "Hourly",    IncludedHours = 60, ValidityMonths = 6, RentalCharge = 315m, Description = "60 giờ / hiệu lực 6 tháng" },
            new Plan { TypeCode = "B", PlanName = "Broadband Unlimited 64Kbps Monthly",   PlanCategory = "Unlimited", SpeedKbps = 64,  ValidityMonths = 1, RentalCharge = 225m, Description = "Không giới hạn 64Kbps theo tháng" },
            new Plan { TypeCode = "B", PlanName = "Broadband Unlimited 64Kbps Quarterly", PlanCategory = "Unlimited", SpeedKbps = 64,  ValidityMonths = 3, RentalCharge = 400m, Description = "Không giới hạn 64Kbps theo quý" },
            new Plan { TypeCode = "B", PlanName = "Broadband Unlimited 128Kbps Monthly",  PlanCategory = "Unlimited", SpeedKbps = 128, ValidityMonths = 1, RentalCharge = 350m, Description = "Không giới hạn 128Kbps theo tháng" },
            new Plan { TypeCode = "B", PlanName = "Broadband Unlimited 128Kbps Quarterly",PlanCategory = "Unlimited", SpeedKbps = 128, ValidityMonths = 3, RentalCharge = 445m, Description = "Không giới hạn 128Kbps theo quý" },

            // Landline
            new Plan { TypeCode = "T", PlanName = "Landline Local Unlimited Yearly",      PlanCategory = "Local", ValidityMonths = 12, RentalCharge = 75m,  LocalCallRate = 0.55m, Description = "Thuê bao năm $75 + 55c/phút nội hạt" },
            new Plan { TypeCode = "T", PlanName = "Landline Local Monthly",               PlanCategory = "Local", ValidityMonths = 1,  RentalCharge = 35m,  LocalCallRate = 0.75m, Description = "Thuê bao tháng $35 + 75c/phút nội hạt" },
            new Plan { TypeCode = "T", PlanName = "Landline STD Monthly",                 PlanCategory = "STD",   ValidityMonths = 1,  RentalCharge = 125m, LocalCallRate = 0.70m, StdCallRate = 2.25m, MobileMsgRate = 1.00m, Description = "STD tháng $125; Local 70c, STD $2.25, SMS $1.00/phút" },
            new Plan { TypeCode = "T", PlanName = "Landline STD Half-Yearly",             PlanCategory = "STD",   ValidityMonths = 6,  RentalCharge = 420m, LocalCallRate = 0.60m, StdCallRate = 2.00m, MobileMsgRate = 1.15m, Description = "STD 6 tháng $420; Local 60c, STD $2.00, SMS $1.15/phút" },
            new Plan { TypeCode = "T", PlanName = "Landline STD Yearly",                  PlanCategory = "STD",   ValidityMonths = 12, RentalCharge = 750m, LocalCallRate = 0.60m, StdCallRate = 1.75m, MobileMsgRate = 1.25m, Description = "STD năm $750; Local 60c, STD $1.75, SMS $1.25/phút" }
        };
        db.Plans.AddRange(plans);
        db.SaveChanges();

        // 7. Vendors & Equipment Stock
        var vendors = new[]
        {
            new Vendor { VendorName = "Cisco Networks VN", ContactPerson = "Hoàng Minh", Phone = "024-7300-8888", Email = "sales@cisco-vn.demo", Address = "Tầng 12 Keangnam, Hà Nội" },
            new Vendor { VendorName = "TP-Link Telecom",   ContactPerson = "Đỗ Hải",     Phone = "028-7300-9999", Email = "b2b@tplink.demo",    Address = "Quận 7, TP.HCM" }
        };
        db.Vendors.AddRange(vendors);
        db.SaveChanges();

        var products = new[]
        {
            new Product { VendorId = vendors[0].VendorId, ProductName = "Cisco Broadband Router NX-500", Category = "Router",    UnitPrice = 65m, ReplacementCost = 80m, StockQuantity = 45, Description = "Router Broadband 128Kbps+" },
            new Product { VendorId = vendors[1].VendorId, ProductName = "TP-Link Dial-Up Modem 56K",     Category = "Modem",     UnitPrice = 28m, ReplacementCost = 35m, StockQuantity = 60, Description = "Modem chuẩn V.92 56Kbps" },
            new Product { VendorId = vendors[1].VendorId, ProductName = "Nexus Landline Handset T-100",  Category = "Telephone", UnitPrice = 20m, ReplacementCost = 25m, StockQuantity = 80, Description = "Máy điện thoại cố định Nexus" }
        };
        db.Products.AddRange(products);
        db.SaveChanges();

        db.VendorPurchases.Add(new VendorPurchase
        {
            VendorId = vendors[0].VendorId,
            ProductId = products[0].ProductId,
            OrderedByAdminId = employees[0].EmployeeId,
            Quantity = 50,
            TotalAmount = 3250m,
            PaymentStatus = "Paid",
            PurchaseDate = DateTime.UtcNow.AddDays(-20)
        });
        db.SaveChanges();

        // 8. Sample Customers (password "123456")
        var customers = new[]
        {
            new Customer
            {
                CityCode = "001", FullName = "Nguyễn Văn An", CustomerType = "Individual",
                Address = "25 Duy Tân, Cầu Giấy, Hà Nội", AddressProofRef = "CCCD-001095001234",
                ContactNumber = "0988112233", Email = "an.nguyen@demo.com",
                Username = "customer1", PasswordHash = defaultHash, RegisteredYear = DateTime.UtcNow.Year
            },
            new Customer
            {
                CityCode = "002", FullName = "Công ty TNHH Sao Việt", CustomerType = "Corporate",
                CompanyName = "Sao Viet Tech Co., Ltd", Address = "88 Lê Lợi, Quận 1, TP.HCM",
                AddressProofRef = "GPKD-0312345678", ContactNumber = "0909445566",
                Email = "it@saoviet.demo", Username = "corp1", PasswordHash = defaultHash, RegisteredYear = DateTime.UtcNow.Year
            }
        };
        db.Customers.AddRange(customers);
        db.SaveChanges();

        // 9. Sample Orders (11-char Order IDs)
        var bbPlan = plans.First(p => p.PlanName == "Broadband Unlimited 128Kbps Monthly");
        var llPlan = plans.First(p => p.PlanName == "Landline STD Monthly");
        var duPlan = plans.First(p => p.PlanName == "Dial-Up Unlimited 56Kbps Monthly");

        var orders = new[]
        {
            new Order
            {
                OrderId = "B0000000001", CustomerId = customers[0].CustomerId, ShopId = shops[0].ShopId,
                TypeCode = "B", PlanId = bbPlan.PlanId, PlacedByEmpId = employees[1].EmployeeId,
                TechEmpId = employees[2].EmployeeId, Quantity = 1,
                FeasibilityStatus = "Feasible", LandlineFeasible = true, InternetFeasible = true,
                FeasibilityRemarks = "Khoảng cách cáp 120m, cổng server sẵn sàng.",
                OrderStatus = "Connected", ApplicationFormRef = "APP-2026-0001", OrderDate = DateTime.UtcNow.AddDays(-15)
            },
            new Order
            {
                OrderId = "T0000000001", CustomerId = customers[0].CustomerId, ShopId = shops[0].ShopId,
                TypeCode = "T", PlanId = llPlan.PlanId, PlacedByEmpId = employees[1].EmployeeId,
                TechEmpId = employees[2].EmployeeId, Quantity = 1,
                FeasibilityStatus = "Feasible", LandlineFeasible = true, InternetFeasible = true,
                FeasibilityRemarks = "Đường dây thoại cố định đạt chuẩn.",
                OrderStatus = "Connected", ApplicationFormRef = "APP-2026-0002", OrderDate = DateTime.UtcNow.AddDays(-14)
            },
            new Order
            {
                OrderId = "D0000000001", CustomerId = customers[1].CustomerId, ShopId = shops[1].ShopId,
                TypeCode = "D", PlanId = duPlan.PlanId, SchemeId = schemes[0].SchemeId,
                PlacedByEmpId = employees[1].EmployeeId, Quantity = 12,
                FeasibilityStatus = "Pending", OrderStatus = "Pending",
                ApplicationFormRef = "APP-2026-0003", OrderDate = DateTime.UtcNow.AddDays(-2)
            }
        };
        db.Orders.AddRange(orders);
        db.SaveChanges();

        // 10. Sample Active Connections (16-char Account IDs: [D/B/T] + [3-digit City] + [12-digit serial])
        var connB = new Connection
        {
            AccountId = "B001000000000001", OrderId = "B0000000001", CustomerId = customers[0].CustomerId,
            TypeCode = "B", PlanId = bbPlan.PlanId, ActivatedByEmpId = employees[2].EmployeeId,
            Status = "Active", ActivationDate = DateTime.UtcNow.AddDays(-12)
        };
        var connT = new Connection
        {
            AccountId = "T001000000000001", OrderId = "T0000000001", CustomerId = customers[0].CustomerId,
            TypeCode = "T", PlanId = llPlan.PlanId, ActivatedByEmpId = employees[2].EmployeeId,
            Status = "Active", ActivationDate = DateTime.UtcNow.AddDays(-11)
        };
        db.Connections.AddRange(connB, connT);
        db.SaveChanges();

        // 11. Issued Equipment
        db.ConnectionEquipments.Add(new ConnectionEquipment
        {
            AccountId = connB.AccountId,
            ProductId = products[0].ProductId,
            SerialNumber = "NX-RTR-2026-0001",
            ConditionStatus = "Active",
            IssuedDate = DateTime.UtcNow.AddDays(-12)
        });
        db.SaveChanges();

        // 12. Sample Postpaid Bill (Rental $350 + Tax 12.24% = $42.84 -> Total $392.84) & Partial Payment
        var subtotal = 350m;
        var tax = Math.Round(subtotal * 0.1224m, 2);
        var total = subtotal + tax;
        var bill = new Bill
        {
            AccountId = connB.AccountId,
            PlanId = bbPlan.PlanId,
            GeneratedByEmpId = employees[3].EmployeeId,
            BillingPeriodStart = DateTime.UtcNow.Date.AddDays(-30),
            BillingPeriodEnd = DateTime.UtcNow.Date,
            RentalAmount = subtotal,
            CallUsageAmount = 0m,
            EquipmentCharge = 0m,
            SecurityDepositAmt = 0m,
            DiscountAmount = 0m,
            PreviousDueAmount = 0m,
            ServiceTaxRate = 12.24m,
            ServiceTaxAmount = tax,
            TotalAmount = total,
            BillStatus = "Partial",
            DueDate = DateTime.UtcNow.Date.AddDays(10)
        };
        db.Bills.Add(bill);
        db.SaveChanges();

        db.Payments.Add(new Payment
        {
            BillId = bill.BillId,
            ReceivedByEmpId = employees[1].EmployeeId,
            ShopId = shops[0].ShopId,
            ReceiptNumber = "RCP-2026-00001",
            AmountPaid = 200m,
            RemainingDue = total - 200m,
            PaymentMethod = "Cash",
            PaymentDate = DateTime.UtcNow.AddDays(-1)
        });

        // 13. Sample Feedback
        db.Feedbacks.Add(new Feedback
        {
            CustomerId = customers[0].CustomerId,
            AccountId = connB.AccountId,
            Rating = 5,
            Comments = "Lắp đặt Broadband nhanh, kỹ thuật khảo sát nhiệt tình và tra cứu hóa đơn rất rõ ràng."
        });
        db.SaveChanges();
    }
}
