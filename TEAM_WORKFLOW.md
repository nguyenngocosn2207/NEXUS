# Quy Ước Phân Công & Gộp Code Cho Nhóm 4 Người (Nexus Service Marketing)

Tài liệu này giúp cả 4 thành viên làm việc song song trên cùng kho GitHub **hạn chế tối đa merge conflict và lỗi khi gộp code**.

> **LƯU Ý QUAN TRỌNG — NHÁNH `main` ĐÃ ĐƯỢC KHÓA (PROTECTED):**
> - **Cấm đẩy code trực tiếp lên `main`** (`git push origin main` sẽ bị GitHub tự động từ chối để tránh ghi đè hỏng bài cả nhóm).
> - Mọi thành viên **bắt buộc** làm trên nhánh riêng (`feat/tvX-...`), đẩy nhánh riêng lên GitHub rồi tạo **Pull Request (PR)** để Leader duyệt (**Approve & Merge**).
> - Nếu lỡ code nhầm ngay trên nhánh `main` ở máy mình, chạy ngay lệnh sau để chuyển phần code vừa sửa sang nhánh riêng mà **không mất bài**:
>   ```powershell
>   git checkout -b feat/tvX-ten-chuc-nang
>   git add .
>   git commit -m "feat: mo ta ngan gon"
>   git push -u origin feat/tvX-ten-chuc-nang
>   ```

---

## 1. Bảng phân quyền sở hữu file (File Ownership)

**Nguyên tắc vàng:** Mỗi file chỉ do **1 người phụ trách sửa**. Nếu cần sửa file thuộc phạm vi người khác, hãy nhắn người đó sửa hoặc tạo Pull Request nhỏ riêng biệt.

| Thành viên | Nhánh gợi ý | Backend (`NexusServiceMarketing_BE`) | Web Frontend (`NexusServiceMarketing_FE/src`) | Mobile (`NexusServiceMarketing_App`) |
| :--- | :--- | :--- | :--- | :--- |
| **TV 1 (Leader / Core)** | `feat/tv1-core-admin` | `Controllers/AuthController.cs`<br>`Controllers/MasterDataController.cs`<br>`Controllers/EmployeesController.cs`<br>`Controllers/PlansController.cs`<br>`DTOs/AuthMasterDtos.cs`<br>**File lõi (chỉ Leader giữ):** `Models/Entities.cs`, `Data/*`, `Services/*`, `Program.cs` | `pages/LoginPage.jsx`<br>`pages/OrganizationPage.jsx`<br>`pages/PlansPage.jsx`<br>`components/dashboards/AdminDashboard.jsx`<br>**File lõi:** `App.jsx`, `components/Layout.jsx`, `context/AuthContext.jsx`, `api/client.js`, `components/dashboards/StatCard.jsx` | *(Không sửa)* |
| **TV 2 (Retail & CRM)** | `feat/tv2-orders-crm` | `Controllers/CustomersController.cs`<br>`Controllers/OrdersController.cs`<br>`DTOs/CustomerOrderDtos.cs` | `pages/OrdersPage.jsx`<br>`pages/TrackerPage.jsx`<br>`components/dashboards/RetailDashboard.jsx`<br>`components/dashboards/CustomerDashboard.jsx` | *(Không sửa)* |
| **TV 3 (Technical & Kho)** | `feat/tv3-tech-inventory` | `Controllers/ConnectionsController.cs`<br>`Controllers/InventoryController.cs`<br>`DTOs/ConnectionInventoryDtos.cs` | `pages/ConnectionsPage.jsx`<br>`pages/InventoryPage.jsx`<br>`components/dashboards/TechnicalDashboard.jsx` | *(Không sửa)* |
| **TV 4 (Billing & Mobile App)** | `feat/tv4-billing-app` | `Controllers/BillingController.cs`<br>`Controllers/FeedbacksController.cs`<br>`DTOs/BillingFeedbackDtos.cs` | `pages/BillingPage.jsx`<br>`pages/FeedbackPage.jsx`<br>`components/dashboards/AccountsDashboard.jsx` | **Độc quyền toàn bộ thư mục `NexusServiceMarketing_App/`** |

---

## 2. Quy tắc "KHÔNG LÀM HỎNG MÁY BẠN CÙNG NHÓM"

### 2.1. Cấu hình SQL Server riêng từng máy (KHÔNG sửa `appsettings.json`)
- File `NexusServiceMarketing_BE/appsettings.json` giữ mặc định `Server=.\SQLEXPRESS`. **Tuyệt đối không commit thay đổi chuỗi kết nối vào file này.**
- Nếu máy bạn dùng SQL Server khác (VD: `Server=.` hoặc SQL Authentication):
  1. Copy file `NexusServiceMarketing_BE/appsettings.Development.json.example` thành **`NexusServiceMarketing_BE/appsettings.Development.json`**.
  2. Chỉnh chuỗi kết nối trong `appsettings.Development.json`.
  3. File này đã được đưa vào `.gitignore` nên sẽ **không bao giờ đẩy lên Git** hay ghi đè máy người khác.

### 2.2. Thay đổi bảng / cột Database (`Entities.cs`)
- Backend hiện khởi tạo DB tự động bằng `EnsureCreated()` trong `DbInitializer.cs` (không dùng EF Migrations).
- **Hạn chế tối đa sửa bảng/cột.** Nếu bắt buộc thêm/sửa cột:
  1. Báo cho **TV 1 (Leader)** duyệt và gộp lên `main` trước (kèm cập nhật `Database/NexusServiceMarketing_SQLServer.sql`).
  2. Nhắn cả nhóm sau khi `git pull`: mở SSMS **xóa (Drop) database `NexusServiceMarketingDB`** rồi chạy lại `_BE` để hệ thống tự tạo lại đủ cột mới.

### 2.3. Quy ước API & Thư viện
- **API Contract:** Khi cập nhật API ở Backend, ưu tiên **chỉ thêm field mới**, không tự ý đổi tên hoặc xóa field JSON cũ đang dùng ở Web FE / Flutter App.
- **Thư viện (`package.json` / `.csproj` / `pubspec.yaml`):** Báo nhóm trước khi cài thêm gói mới để tránh conflict file cấu hình.
- File `NexusServiceMarketing_FE/package-lock.json` đã được ignore; cả nhóm cứ chạy `npm install` bình thường mà không lo conflict lockfile.

---

## 3. Quy trình Git 5 bước chuẩn trước khi gộp code

```powershell
# Bước 1: Luôn tạo nhánh riêng từ main mới nhất (KHÔNG code trực tiếp trên main)
git checkout main
git pull origin main
git checkout -b feat/tvX-ten-chuc-nang

# Bước 2: Code đúng các file trong bảng phân quyền ở mục 1

# Bước 3: Trước khi push, kéo main mới nhất vào nhánh mình để xử lý conflict (nếu có) trên máy mình
git fetch origin
git merge origin/main

# Bước 4: Kiểm tra build sạch lỗi trước khi push
dotnet build NexusServiceMarketing_BE/NexusServiceMarketing_BE.csproj
cd NexusServiceMarketing_FE && npm run build && cd ..
# (Nếu là TV 4 có sửa Flutter App):
# cd NexusServiceMarketing_App && flutter analyze && cd ..

# Bước 5: Kiểm tra kỹ git status (không dính appsettings.json hay file rác) rồi push
git status
git add .
git commit -m "feat(module): mo ta ngan gon tinh nang"
git push -u origin feat/tvX-ten-chuc-nang
```

Sau khi push, lên GitHub tạo **Pull Request** vào `main` để Leader review & merge. Sau mỗi lần có PR mới được merge, cả nhóm chạy `git fetch origin && git merge origin/main` vào nhánh đang làm để code luôn đồng bộ.
