using Microsoft.EntityFrameworkCore;
using NexusServiceMarketing_BE.Models;

namespace NexusServiceMarketing_BE.Data;

/// <summary>
/// Entity Framework Core DbContext mapping all 16 ERD entities to SQL Server.
/// Explicitly binds every foreign key property to prevent EF Core shadow columns
/// and restricts cascade deletes for full SQL Server compatibility.
/// </summary>
public class NexusDbContext : DbContext
{
    public NexusDbContext(DbContextOptions<NexusDbContext> options) : base(options) { }

    public DbSet<City> Cities => Set<City>();
    public DbSet<RetailShop> RetailShops => Set<RetailShop>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<ConnectionType> ConnectionTypes => Set<ConnectionType>();
    public DbSet<Plan> Plans => Set<Plan>();
    public DbSet<DiscountScheme> DiscountSchemes => Set<DiscountScheme>();
    public DbSet<Vendor> Vendors => Set<Vendor>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<VendorPurchase> VendorPurchases => Set<VendorPurchase>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Connection> Connections => Set<Connection>();
    public DbSet<ConnectionEquipment> ConnectionEquipments => Set<ConnectionEquipment>();
    public DbSet<Bill> Bills => Set<Bill>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Feedback> Feedbacks => Set<Feedback>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Unique constraints
        modelBuilder.Entity<Employee>().HasIndex(e => e.Username).IsUnique();
        modelBuilder.Entity<Customer>().HasIndex(c => c.Username).IsUnique();
        modelBuilder.Entity<ConnectionEquipment>().HasIndex(ce => ce.SerialNumber).IsUnique();
        modelBuilder.Entity<Payment>().HasIndex(p => p.ReceiptNumber).IsUnique();

        // Explicit FK mappings (prevents EF Core from generating shadow columns)
        modelBuilder.Entity<RetailShop>()
            .HasOne(s => s.City).WithMany(c => c.RetailShops).HasForeignKey(s => s.CityCode);

        modelBuilder.Entity<Employee>()
            .HasOne(e => e.Shop).WithMany().HasForeignKey(e => e.ShopId);

        modelBuilder.Entity<Customer>()
            .HasOne(c => c.City).WithMany(ci => ci.Customers).HasForeignKey(c => c.CityCode);

        modelBuilder.Entity<Plan>()
            .HasOne(p => p.ConnectionType).WithMany().HasForeignKey(p => p.TypeCode);

        modelBuilder.Entity<Product>()
            .HasOne(p => p.Vendor).WithMany().HasForeignKey(p => p.VendorId);

        modelBuilder.Entity<VendorPurchase>()
            .HasOne(vp => vp.Vendor).WithMany().HasForeignKey(vp => vp.VendorId);
        modelBuilder.Entity<VendorPurchase>()
            .HasOne(vp => vp.Product).WithMany().HasForeignKey(vp => vp.ProductId);
        modelBuilder.Entity<VendorPurchase>()
            .HasOne(vp => vp.OrderedByAdmin).WithMany().HasForeignKey(vp => vp.OrderedByAdminId);

        modelBuilder.Entity<Order>()
            .HasOne(o => o.Customer).WithMany().HasForeignKey(o => o.CustomerId);
        modelBuilder.Entity<Order>()
            .HasOne(o => o.Shop).WithMany().HasForeignKey(o => o.ShopId);
        modelBuilder.Entity<Order>()
            .HasOne(o => o.ConnectionType).WithMany().HasForeignKey(o => o.TypeCode);
        modelBuilder.Entity<Order>()
            .HasOne(o => o.Plan).WithMany().HasForeignKey(o => o.PlanId);
        modelBuilder.Entity<Order>()
            .HasOne(o => o.Scheme).WithMany().HasForeignKey(o => o.SchemeId);
        modelBuilder.Entity<Order>()
            .HasOne(o => o.PlacedByEmp).WithMany().HasForeignKey(o => o.PlacedByEmpId);
        modelBuilder.Entity<Order>()
            .HasOne(o => o.TechEmp).WithMany().HasForeignKey(o => o.TechEmpId);

        modelBuilder.Entity<Connection>()
            .HasOne(c => c.Order).WithMany().HasForeignKey(c => c.OrderId);
        modelBuilder.Entity<Connection>()
            .HasOne(c => c.Customer).WithMany().HasForeignKey(c => c.CustomerId);
        modelBuilder.Entity<Connection>()
            .HasOne(c => c.ConnectionType).WithMany().HasForeignKey(c => c.TypeCode);
        modelBuilder.Entity<Connection>()
            .HasOne(c => c.Plan).WithMany().HasForeignKey(c => c.PlanId);
        modelBuilder.Entity<Connection>()
            .HasOne(c => c.LandlineAccount).WithMany().HasForeignKey(c => c.LandlineAccountId);
        modelBuilder.Entity<Connection>()
            .HasOne(c => c.ActivatedByEmp).WithMany().HasForeignKey(c => c.ActivatedByEmpId);

        modelBuilder.Entity<ConnectionEquipment>()
            .HasOne(ce => ce.Connection).WithMany(c => c.Equipments).HasForeignKey(ce => ce.AccountId);
        modelBuilder.Entity<ConnectionEquipment>()
            .HasOne(ce => ce.Product).WithMany().HasForeignKey(ce => ce.ProductId);

        modelBuilder.Entity<Bill>()
            .HasOne(b => b.Connection).WithMany(c => c.Bills).HasForeignKey(b => b.AccountId);
        modelBuilder.Entity<Bill>()
            .HasOne(b => b.Plan).WithMany().HasForeignKey(b => b.PlanId);
        modelBuilder.Entity<Bill>()
            .HasOne(b => b.GeneratedByEmp).WithMany().HasForeignKey(b => b.GeneratedByEmpId);

        modelBuilder.Entity<Payment>()
            .HasOne(p => p.Bill).WithMany(b => b.Payments).HasForeignKey(p => p.BillId);
        modelBuilder.Entity<Payment>()
            .HasOne(p => p.ReceivedByEmp).WithMany().HasForeignKey(p => p.ReceivedByEmpId);
        modelBuilder.Entity<Payment>()
            .HasOne(p => p.Shop).WithMany().HasForeignKey(p => p.ShopId);

        modelBuilder.Entity<Feedback>()
            .HasOne(f => f.Customer).WithMany().HasForeignKey(f => f.CustomerId);

        // Restrict delete on all relationships to guarantee SQL Server schema compatibility
        foreach (var fk in modelBuilder.Model.GetEntityTypes().SelectMany(e => e.GetForeignKeys()))
        {
            fk.DeleteBehavior = DeleteBehavior.Restrict;
        }
    }
}
