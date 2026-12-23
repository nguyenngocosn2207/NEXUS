# Nexus Service Marketing System (Full-Stack 3-Tier)

Dự án mẫu theo cấu trúc 3 thư mục tách biệt (`_App`, `_BE`, `_FE`) bám sát đặc tả **Aptech eProject SRS — Nexus Service Marketing System**.

## 1. Cấu trúc thư mục

```text
NexusServiceMarketing/
├── NexusServiceMarketing_App/   # Mobile App — Flutter (Dart, Material 3)
├── NexusServiceMarketing_BE/    # Backend API — ASP.NET Core Web API (.NET 10, EF Core, SQL Server, JWT, Swagger)
│   └── Database/
│       └── NexusServiceMarketing_SQLServer.sql   # Script DDL 16 bảng + Seed biểu phí SRS
└── NexusServiceMarketing_FE/    # Web Frontend — React 18 + Vite + Tailwind CSS
```

## 2. Tài khoản đăng nhập mẫu (bắt buộc kèm theo khi nộp bài eProject)

Toàn bộ tài khoản mẫu được tự động khởi tạo vào SQL Server khi chạy `_BE` lần đầu (**mật khẩu chung: `123456`**):

| Vai trò (Role) | Tên đăng nhập (`username`) | Mật khẩu | Chức năng chính theo SRS |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `123456` | Quản lý Gói cước (CRUD), Cửa hàng, Nhân viên, Nhà cung cấp, Kho thiết bị & Phiếu nhập |
| **Retail** | `retail` | `123456` | Quản lý khách hàng, Tạo đơn đăng ký (sinh `Order ID` 11 ký tự), Xem hóa đơn & Thu tiền |
| **Technical** | `tech` | `123456` | Khảo sát khả thi (Feasibility Check), Kích hoạt `Account ID` 16 ký tự, Đổi trạng thái kết nối, Cấp/Báo hỏng thiết bị |
| **Accounts** | `accounts` | `123456` | Độc quyền tạo & phát hành hóa đơn trả sau (tự động cộng thuế dịch vụ **12.24%** & chiết khấu nhóm), Thu tiền tại VP |
| **Customer** | `customer1` / `corp1` | `123456` | Tra cứu đơn (`Order ID`), tra cứu kết nối & công nợ (`Account ID`), đặt đơn, gửi Feedback |

### Dữ liệu mẫu có sẵn để kiểm thử nhanh
- **Order ID mẫu (11 ký tự):** `B0000000001` (Đã kết nối), `T0000000001` (Đã kết nối), `D0000000001` (Đơn doanh nghiệp 12 kết nối — giảm 25%, đang chờ kỹ thuật khảo sát)
- **Account ID mẫu (16 ký tự):** `B001000000000001` (Broadband — có sẵn 1 hóa đơn trả 1 phần còn nợ), `T001000000000001` (Landline Active — có thể dùng làm đường dây gốc khi kích hoạt Dial-Up)

## 3. Hướng dẫn chạy từng phần

### Bước 1: Bật SQL Server & Chuẩn bị Database
1. Mở **Services** trên Windows (`services.msc`), khởi động service **SQL Server (SQLEXPRESS)** (hoặc **MSSQLSERVER** nếu dùng default instance).
2. Kiểm tra chuỗi kết nối trong `NexusServiceMarketing_BE/appsettings.json`:
   - Mặc định đang trỏ `Server=.\SQLEXPRESS;Database=NexusServiceMarketingDB;Trusted_Connection=True;TrustServerCertificate=True`.
   - Nếu bạn dùng `MSSQLSERVER`, đổi `Server=.\SQLEXPRESS` thành `Server=.`.
3. Khi chạy `_BE`, `DbInitializer` sẽ **tự tạo database và toàn bộ dữ liệu mẫu** (hoặc bạn có thể mở file `NexusServiceMarketing_BE/Database/NexusServiceMarketing_SQLServer.sql` trong SSMS để chạy thủ công & xuất file `.bak` khi nộp bài).

### Bước 2: Chạy Backend (`NexusServiceMarketing_BE`)
```powershell
cd NexusServiceMarketing_BE
dotnet run
```
*(Hoặc mở file `NexusServiceMarketing_BE/NexusServiceMarketing_BE.csproj` bằng Visual Studio và bấm **F5**).*
- API chạy tại: `http://localhost:5000`
- Swagger UI kiểm thử API: `http://localhost:5000/swagger`

### Bước 3: Chạy Web Frontend (`NexusServiceMarketing_FE`)
```powershell
cd NexusServiceMarketing_FE
npm install        # hoặc: corepack pnpm install
npm run dev        # hoặc: corepack pnpm dev
```
- Mở trình duyệt tại: `http://localhost:5173`

### Bước 4: Chạy Mobile App (`NexusServiceMarketing_App`)
```powershell
cd NexusServiceMarketing_App
flutter pub get
flutter run
```
- Trên Android Emulator: app tự kết nối `http://10.0.2.2:5000/api`.
- Trên Windows Desktop / Chrome Web: app tự kết nối `http://localhost:5000/api`.
- Trên điện thoại thật: bấm biểu tượng cài đặt góc trên phải màn hình Đăng nhập để nhập IP LAN của máy chạy `_BE` (VD: `http://192.168.1.x:5000/api`).

## 4. Hướng dẫn cho thành viên nhóm sau khi `git clone`
1. Clone dự án về máy:
   ```powershell
   git clone https://github.com/nguyenngocosn2207/NEXUS.git
   cd NEXUS
   ```
2. Bật SQL Server Express (`SQLEXPRESS`), rồi chạy lần lượt `_BE` (`dotnet run` / Visual Studio) → `_FE` (`npm install && npm run dev`) → `_App` (`flutter pub get && flutter run`).
3. Nên tạo nhánh riêng trước khi code phần của mình để tránh ghi đè code của nhau:
   ```powershell
   git checkout -b feat/ten-chuc-nang
   ```
