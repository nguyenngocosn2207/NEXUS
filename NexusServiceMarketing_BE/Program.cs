using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using NexusServiceMarketing_BE.Data;
using NexusServiceMarketing_BE.Services;

var builder = WebApplication.CreateBuilder(args);

// Cho phép cấu hình riêng từng máy qua appsettings.Local.json (đã ignore khỏi Git)
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);

// 1. Configure SQL Server DbContext (Entity Framework Core)
builder.Services.AddDbContext<NexusDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. Register Business & JWT Services
builder.Services.AddScoped<NexusBusinessService>();
builder.Services.AddScoped<JwtService>();

// 3. Configure JWT Bearer Authentication
var jwtKey = builder.Configuration["Jwt:Key"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();

// 4. Enable CORS for React FE (Vite) and Flutter App (Web/Mobile/Desktop)
builder.Services.AddCors(options =>
{
    options.AddPolicy("NexusCors", policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Nexus Service Marketing System API",
        Version = "v1",
        Description = "ASP.NET Core Web API + SQL Server cho hệ thống Nexus Service Marketing System (eProject)."
    });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Nhập JWT token theo định dạng: Bearer {token}",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// 5. Auto-create SQL Server database & seed complete SRS data on startup
using (var scope = app.Services.CreateScope())
{
    try
    {
        var db = scope.ServiceProvider.GetRequiredService<NexusDbContext>();
        DbInitializer.Initialize(db);
        Console.WriteLine("[Nexus API] SQL Server database initialized & seeded successfully.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[Nexus API WARNING] Không thể kết nối SQL Server lúc khởi động: {ex.Message}");
        Console.WriteLine("[Nexus API HINT] Hãy bật service SQL Server (MSSQL$SQLEXPRESS hoặc MSSQLSERVER) và cấu hình ConnectionStrings trong appsettings.Development.json (copy từ appsettings.Development.json.example, không sửa appsettings.json).");
    }
}

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("NexusCors");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
