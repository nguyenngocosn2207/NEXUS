# Nexus Service Marketing System

Hệ thống quản lý dịch vụ Viễn thông & Internet (**Dial-Up**, **Broadband**, **Landline**) gồm 3 phần:
- `NexusServiceMarketing_BE/` — Backend API (.NET 10 + SQL Server + Swagger)
- `NexusServiceMarketing_FE/` — Web Frontend (React + Vite + Tailwind)
- `NexusServiceMarketing_App/` — Mobile/Desktop App (Flutter, tùy chọn)

> **Dành cho thành viên nhóm:** Xem bảng phân công file & cách push Git không lỗi tại **[TEAM_WORKFLOW.md](./TEAM_WORKFLOW.md)**.

---

## 1. Phần mềm cần cài
- **SQL Server Express** (mặc định `.\SQLEXPRESS`) + **SSMS**
- **.NET 10 SDK** *(hoặc Visual Studio có .NET 10)*
- **Node.js** (v18 / v20 / v24 LTS)
- **Flutter SDK** *(chỉ người làm App mới cần)*

---

## 2. Cách chạy bài (đúng thứ tự 1 → 2 → 3)

### Bước 1: Bật SQL Server
1. Nhấn `Win + R` → gõ `services.msc` → đảm bảo **SQL Server (SQLEXPRESS)** đang **Running**.
2. Nếu máy bạn dùng SQL `Server=.` (không phải `.\SQLEXPRESS`): copy file `NexusServiceMarketing_BE/appsettings.Development.json.example` thành **`appsettings.Development.json`** rồi sửa chuỗi kết nối trong đó *(**không sửa** `appsettings.json`)*.
3. **Không cần tạo tay Database** — chạy Backend lần đầu sẽ tự tạo DB `NexusServiceMarketingDB` (16 bảng + dữ liệu mẫu).

### Bước 2: Chạy Backend (`_BE`)
Mở Terminal (hoặc mở `NexusServiceMarketing_BE.csproj` bằng Visual Studio rồi bấm **F5**, **không chạy 2 nơi cùng lúc**):
```powershell
cd NexusServiceMarketing_BE
dotnet run
```
Chạy xong mở kiểm tra API tại: `http://localhost:5000/swagger`

### Bước 3: Chạy Web Frontend (`_FE`)
Mở Terminal mới (giữ nguyên Backend đang chạy):
```powershell
cd NexusServiceMarketing_FE
npm install
npm run dev
```
Mở trình duyệt vào: **http://localhost:5173**

### *(Tùy chọn)* Chạy Flutter App (`_App`)
```powershell
cd NexusServiceMarketing_App
flutter pub get
flutter run -d chrome   # hoặc: -d windows / Android Emulator
```

---

## 3. Tài khoản test (mật khẩu chung: `123456`)

| Vai trò | Tài khoản | Chức năng chính |
| :--- | :--- | :--- |
| **Admin** | `admin` | Gói cước, Cửa hàng, Thành phố, Nhân viên, Kho & NCC |
| **Retail** | `retail` | Thêm khách hàng, Lập đơn (`Order ID`), Thu tiền tại quầy |
| **Technical** | `tech` | Khảo sát đơn chờ, Kích hoạt (`Account ID`), Báo hỏng thiết bị |
| **Accounts** | `accounts` | Xuất hóa đơn (tự cộng thuế 12.24%), Thu tiền & công nợ |
| **Customer** | `customer1` / `corp1` | Xem đơn/kết nối/hóa đơn của mình, Tra cứu, Gửi Feedback |

---

## 4. Lỗi hay gặp
- **Trùng cổng `5000` / file bị lock:** Đang chạy Backend ở cả Visual Studio lẫn Terminal → tắt bớt 1 nơi.
- **Web báo không kết nối được API:** Kiểm tra Backend đã chạy và mở được `http://localhost:5000/swagger` chưa.
- **Lỗi kết nối SQL Server:** Kiểm tra service SQL đã Start chưa, hoặc tạo `appsettings.Development.json` đổi `.\SQLEXPRESS` thành `.`.
