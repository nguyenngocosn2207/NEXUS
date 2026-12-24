# Hướng Dẫn Làm Việc Nhóm (4 Người)

## 3 Quy Tắc Bắt Buộc (Đọc kỹ để không lỗi bài)
1. **Nhánh `main` đã khóa:** Không push thẳng lên `main`. Luôn tạo nhánh riêng rồi mở **Pull Request** trên GitHub để Leader duyệt gộp.
2. **Không sửa `appsettings.json`:** Ai dùng SQL khác `.\SQLEXPRESS` thì copy `appsettings.Development.json.example` thành **`appsettings.Development.json`** rồi sửa trong đó.
3. **Chỉ sửa file trong phần việc của mình:** Không tự ý sửa bảng Database (`Entities.cs`) hay file của người khác khi chưa báo nhóm.

---

## 1. Phân công file cho 4 người

| Thành viên | Nhánh | Backend (`_BE/`) | Web FE (`_FE/src/`) | App (`_App/`) |
| :--- | :--- | :--- | :--- | :--- |
| **TV 1 (Leader)** | `feat/tv1-admin` | `Auth`, `MasterData`, `Employees`, `Plans` Controllers + `DTOs/AuthMasterDtos.cs` + file lõi (`Models/`, `Data/`, `Program.cs`) | `LoginPage`, `OrganizationPage`, `PlansPage`, `AdminDashboard` + file lõi (`App.jsx`, `Layout.jsx`) | Không sửa |
| **TV 2 (Retail)** | `feat/tv2-orders` | `Customers`, `Orders` Controllers + `DTOs/CustomerOrderDtos.cs` | `OrdersPage`, `TrackerPage`, `RetailDashboard`, `CustomerDashboard` | Không sửa |
| **TV 3 (Tech & Kho)** | `feat/tv3-tech` | `Connections`, `Inventory` Controllers + `DTOs/ConnectionInventoryDtos.cs` | `ConnectionsPage`, `InventoryPage`, `TechnicalDashboard` | Không sửa |
| **TV 4 (Billing & App)** | `feat/tv4-billing` | `Billing`, `Feedbacks` Controllers + `DTOs/BillingFeedbackDtos.cs` | `BillingPage`, `FeedbackPage`, `AccountsDashboard` | **Toàn bộ `_App/`** |

*(Các file Dashboard nằm trong thư mục `NexusServiceMarketing_FE/src/components/dashboards/`.)*

---

## 2. Các lệnh Git cần dùng (copy chạy theo thứ tự)

**Khi bắt đầu làm việc:**
```powershell
git checkout main
git pull origin main
git checkout -b feat/tvX-ten-chuc-nang
```

**Khi code xong muốn nộp lên GitHub:**
```powershell
# 1. Kéo code mới nhất từ main về kiểm tra trước
git fetch origin
git merge origin/main

# 2. Đẩy nhánh của mình lên GitHub
git add .
git commit -m "mo ta ngan gon viec vua lam"
git push -u origin feat/tvX-ten-chuc-nang
```
→ Lên GitHub bấm **Compare & pull request** để Leader duyệt gộp vào `main`.

---

## 3. Nếu lỡ code nhầm trên nhánh `main` (chưa push được)
Chạy 4 lệnh này để chuyển code vừa làm sang nhánh riêng mà **không bị mất**:
```powershell
git checkout -b feat/tvX-ten-chuc-nang
git add .
git commit -m "mo ta ngan gon"
git push -u origin feat/tvX-ten-chuc-nang
```
