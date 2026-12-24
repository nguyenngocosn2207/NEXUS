# Nexus Service Marketing System (Full-Stack 3-Tier)

Hệ thống quản lý kinh doanh dịch vụ Viễn thông & Internet (**Dial-Up**, **Broadband**, **Landline**) theo cấu trúc 3 tầng tách biệt (`_BE`, `_FE`, `_App`), bám sát đặc tả **Aptech eProject SRS — Nexus Service Marketing System**.

---

## 1. Cấu trúc thư mục

```text
NEXUS/
├── NexusServiceMarketing_BE/    # Backend API — ASP.NET Core Web API (.NET 10, EF Core, SQL Server, JWT, Swagger)
│   └── Database/
│       └── NexusServiceMarketing_SQLServer.sql   # Script DDL 16 bảng + Seed biểu phí SRS (dùng khi cần chạy tay / xuất .bak)
├── NexusServiceMarketing_FE/    # Web Frontend — React 18 + Vite + Tailwind CSS (5 Dashboard riêng theo vai trò)
└── NexusServiceMarketing_App/   # Mobile / Desktop App — Flutter (Dart, Material 3)
```

---

## 2. Yêu cầu phần mềm cần cài trên máy thành viên nhóm

| Thành phần | Công cụ cần cài | Ghi chú |
| :--- | :--- | :--- |
| **Database** | **SQL Server Express** + **SSMS** | Khuyên cài bản Express (instance mặc định `.\SQLEXPRESS`) |
| **Backend (`_BE`)** | **.NET 10 SDK** *(hoặc Visual Studio có .NET 10)* | Kiểm tra bằng lệnh `dotnet --list-sdks` |
| **Web FE (`_FE`)** | **Node.js** (v18 / v20 / v24 LTS) | Đi kèm `npm` hoặc `corepack pnpm` |
| **Mobile (`_App`)** | **Flutter SDK** + **Android Studio** *(tùy chọn)* | Có thể chạy trên Android Emulator, Chrome hoặc Windows Desktop |

---

## 3. Tải dự án từ GitHub về máy

Mở **PowerShell / Terminal** và chạy:

```powershell
git clone https://github.com/nguyenngocosn2207/NEXUS.git
cd NEXUS
```

---

## 4. Hướng dẫn chạy bài chi tiết từng bước (A → Z)

> **Thứ tự bắt buộc:** Bật **SQL Server** → Chạy **Backend (`_BE`)** → Chạy **Web FE (`_FE`)** *(và/hoặc **App Flutter (`_App`)**)*.

### Bước 1: Bật SQL Server & Kiểm tra kết nối Database
1. Nhấn `Win + R` → gõ `services.msc` → Enter.
2. Tìm service **SQL Server (SQLEXPRESS)** → đảm bảo trạng thái là **Running** *(nếu chưa chạy thì chuột phải chọn **Start**)*.
3. Kiểm tra chuỗi kết nối Database:
   - Nếu máy bạn cài **SQL Express** (mặc định `.\SQLEXPRESS`): không cần sửa gì, hệ thống dùng sẵn cấu hình trong `NexusServiceMarketing_BE/appsettings.json`.
   - Nếu máy bạn dùng **Default Instance (`MSSQLSERVER` / `Server=.`)** hoặc tài khoản SQL riêng: **KHÔNG sửa trực tiếp `appsettings.json`**. Hãy copy file `NexusServiceMarketing_BE/appsettings.Development.json.example` thành **`NexusServiceMarketing_BE/appsettings.Development.json`** rồi sửa chuỗi kết nối trong file mới đó *(file này đã nằm trong `.gitignore` nên không gây conflict khi push Git)*.
4. **Không cần tạo tay Database:** Khi chạy Backend lần đầu, `DbInitializer.cs` sẽ **tự động tạo database `NexusServiceMarketingDB`, đủ 16 bảng và nạp sẵn toàn bộ dữ liệu mẫu + 18 gói cước + 6 tài khoản demo**.

#### Cách xem dữ liệu trong Database (SSMS)
1. Mở **SQL Server Management Studio (SSMS)**.
2. Kết nối với:
   - **Server name:** `.\SQLEXPRESS` *(hoặc `.` nếu dùng default instance)*
   - **Authentication:** `Windows Authentication`
   - Tích chọn **`Trust server certificate`** → bấm **Connect**.
3. Mở **Object Explorer** → `Databases` → **`NexusServiceMarketingDB`** → **`Tables`**.
4. Chuột phải vào bảng bất kỳ (`dbo.Customers`, `dbo.Orders`, `dbo.Connections`, `dbo.Bills`, `dbo.Payments`, `dbo.Plans`, `dbo.Products`...) → chọn **`Select Top 1000 Rows`** *(mỗi khi vừa thêm dữ liệu trên Web, bấm **F5** trong SSMS để thấy dòng mới)*.

---

### Bước 2: Chạy Backend (`NexusServiceMarketing_BE`)

Chọn **1 trong 2 cách** *(không chạy cả 2 cùng lúc kẻo trùng cổng `5000`)*:

- **Cách A — Chạy bằng Visual Studio (khuyên dùng):**
  1. Mở **Visual Studio** → **Open a project or solution** → chọn file `NexusServiceMarketing_BE/NexusServiceMarketing_BE.csproj`.
  2. Bấm nút **▶ http** (hoặc phím **`F5`**).
- **Cách B — Chạy bằng Terminal / PowerShell:**
  ```powershell
  cd NexusServiceMarketing_BE
  dotnet run
  ```

**Dấu hiệu chạy thành công:**
- Cửa sổ console hiện: `[Nexus API] SQL Server database initialized & seeded successfully.`
- API chạy tại: **`http://localhost:5000`**
- Trang test API Swagger: **`http://localhost:5000/swagger`**

---

### Bước 3: Chạy Web Frontend (`NexusServiceMarketing_FE`)

Mở một cửa sổ **PowerShell / Terminal mới** (giữ nguyên Backend đang chạy):

```powershell
cd NexusServiceMarketing_FE
npm install
npm run dev
```
*(Nếu máy dùng pnpm: thay bằng `corepack pnpm install` và `corepack pnpm dev`.)*

- Mở trình duyệt vào: **[http://localhost:5173](http://localhost:5173)**

---

### Bước 4: Chạy Mobile / Desktop App (`NexusServiceMarketing_App`) *(tùy chọn)*

- **Cách A — Chạy bằng Android Studio:**
  1. Mở **Android Studio** → **File → Open** → chọn thư mục `NexusServiceMarketing_App`.
  2. Chạy `Pub get` nếu IDE nhắc, chọn thiết bị (**Android Emulator**, **Chrome**, hoặc **Windows**) → bấm nút **▶ Run**.
- **Cách B — Chạy bằng Terminal:**
  ```powershell
  cd NexusServiceMarketing_App
  flutter pub get
  flutter run -d chrome      # hoặc: flutter run -d windows / flutter run (trên Android Emulator)
  ```
- **Lưu ý địa chỉ API của App:**
  - Android Emulator: tự kết nối `http://10.0.2.2:5000/api`.
  - Windows Desktop / Chrome: tự kết nối `http://localhost:5000/api`.
  - Điện thoại thật (chung Wi-Fi): bấm biểu tượng **Cài đặt (⚙)** góc trên phải màn hình Đăng nhập của App để nhập IP LAN của máy chạy `_BE` (VD: `http://192.168.1.10:5000/api`).

---

## 5. Tài khoản đăng nhập mẫu & Kịch bản test đầy đủ 5 vai trò

Toàn bộ tài khoản mẫu đều có **mật khẩu chung: `123456`**. Mỗi vai trò có giao diện Dashboard, màu sắc, menu và quyền thao tác riêng biệt:

| Vai trò | Username | Mật khẩu | Chức năng chính để kiểm thử / Demo |
| :--- | :--- | :--- | :--- |
| **Admin** *(Tím)* | `admin` | `123456` | Toàn quyền hệ thống: Thêm/Sửa/Xóa **Gói cước**, **Cửa hàng**, **Thành phố (3 số)**, **Nhân viên**, **Nhà cung cấp**, **Kho & Phiếu nhập** |
| **Retail** *(Xanh dương)* | `retail` | `123456` | Thêm/Sửa **Khách hàng**, lập **Đơn đăng ký** (sinh `Order ID` 11 ký tự, tự giảm 25%–100% khi đặt ≥10 kết nối), **Đổi gói cước**, **Thu tiền & Xuất biên lai** |
| **Technical** *(Xanh ngọc)* | `tech` | `123456` | **Khảo sát khả thi** đơn chờ (có sẵn `D0000000001`), **Kích hoạt** sinh `Account ID` 16 ký tự & cấp thiết bị (trừ kho), **Đổi trạng thái kết nối**, **Báo hỏng thiết bị**, **Kiểm kho** |
| **Accounts** *(Vàng cam)* | `accounts` | `123456` | Độc quyền **Phát hành hóa đơn trả sau** (tự cộng **thuế dịch vụ 12.24%**, phí đền bù thiết bị hỏng & chiết khấu doanh nghiệp), **Thu tiền** & theo dõi công nợ |
| **Customer** *(Xanh Cyan)* | `customer1` / `corp1` | `123456` | Xem riêng đơn hàng, kết nối (`Account ID`), hóa đơn công nợ của mình; **Đặt gói mới**, **Đổi gói**, **Tra cứu ID**, gửi **Feedback đánh giá sao** |

### Luồng Demo chuẩn từ đầu đến cuối (5 phút)
1. **Vào `retail`:** Thêm khách hàng mới → Tạo 1 đơn đăng ký mới (thử nhập số lượng `12` để thấy tự áp chiết khấu **25%**, sinh mã `Order ID` 11 ký tự).
2. **Đổi sang `tech`:** Ngay trên Dashboard thấy hàng đợi việc cần làm → bấm **Khảo sát ngay** duyệt Đạt (`Feasible`) → bấm **Kích hoạt** chọn thiết bị Modem/Router *(nếu kích hoạt đơn Dial-Up `D0000000001` thì chọn sẵn Landline mẫu `T001000000000001`)* → hệ thống sinh `Account ID` 16 ký tự và tự trừ tồn kho! Thử **Báo hỏng** thiết bị trong mục *Kết nối*.
3. **Đổi sang `accounts`:** Vào *Xuất Hóa đơn* chọn `Account ID` vừa tạo → hệ thống tự gợi ý phí đền bù thiết bị hỏng + tự cộng **12.24% Service Tax** → phát hành hóa đơn.
4. **Đổi sang `retail` (hoặc ở luôn `accounts`):** Bấm **Thu tiền** thanh toán một phần hoặc toàn bộ → sinh số biên lai `RCP-...`.
5. **Đổi sang `customer1` (hoặc trang Tra cứu công khai `/public-tracker`):** Tra cứu `Order ID` (`B0000000001`, `D0000000001`) và `Account ID` (`B001000000000001`), gửi **Phản hồi 5 sao**.

---

## 6. Quy trình làm việc nhóm trên Git (4 thành viên)

> **Lưu ý quan trọng:** Nhánh `main` đã được **khóa bảo vệ** — không ai có thể `git push` trực tiếp lên `main`. Mọi thay đổi đều phải làm trên nhánh riêng rồi mở **Pull Request** để trưởng nhóm duyệt & gộp. Xem bảng phân công file và hướng dẫn cứu code nếu lỡ sửa nhầm trên `main` tại **[TEAM_WORKFLOW.md](./TEAM_WORKFLOW.md)**.

Để tránh ghi đè code của nhau, mỗi thành viên làm theo quy trình sau:

```powershell
# 1. Cập nhật code mới nhất từ main trước khi bắt đầu
git checkout main
git pull origin main

# 2. Tạo nhánh riêng cho phần việc của mình
git checkout -b feat/ten-thanh-vien-chuc-nang

# 3. Trước khi push, kéo main mới nhất về nhánh mình và chạy build kiểm tra không lỗi
git fetch origin
git merge origin/main
dotnet build NexusServiceMarketing_BE/NexusServiceMarketing_BE.csproj
cd NexusServiceMarketing_FE && npm run build && cd ..

# 4. Kiểm tra git status (không commit nhầm appsettings.json), lưu và đẩy nhánh lên GitHub
git status
git add .
git commit -m "Mo ta ngan gon nhung gi da lam"
git push -u origin feat/ten-thanh-vien-chuc-nang
```
Sau đó lên GitHub bấm **Compare & pull request** để trưởng nhóm duyệt và gộp vào `main`.

---

## 7. Xử lý nhanh các lỗi thường gặp

| Lỗi gặp phải | Nguyên nhân & Cách sửa |
| :--- | :--- |
| **`Failed to bind to address http://127.0.0.1:5000: address already in use`** hoặc **`MSB3027: The file is locked by NexusServiceMarketing_BE`** | Bạn đang chạy **2 bản Backend cùng lúc** (vừa mở bằng Terminal vừa bấm F5 trong Visual Studio). Hãy bấm `Ctrl + C` tắt bản ở Terminal (hoặc bấm **■ Stop** trong Visual Studio) rồi chạy lại 1 nơi duy nhất. |
| **`Không thể kết nối Backend API (http://localhost:5000)`** trên Web | Backend chưa chạy hoặc đang bị tạm dừng ở màn hình debug. Hãy kiểm tra Backend đã bật và mở được `http://localhost:5000/swagger` chưa. |
| **`Không thể kết nối SQL Server lúc khởi động`** | Service SQL Server chưa bật (vào `services.msc` bật `SQL Server (SQLEXPRESS)`), hoặc tên instance trên máy bạn là `.` thay vì `.\SQLEXPRESS` — hãy copy `NexusServiceMarketing_BE/appsettings.Development.json.example` thành `appsettings.Development.json` và đổi `Server=.` tại đó (không sửa `appsettings.json`). |
| **Thanh cảnh báo vàng `packages with vulnerabilities` trong Visual Studio** | Chỉ là cảnh báo bảo mật của gói NuGet phụ thuộc cũ, **không ảnh hưởng đến việc build hay chạy bài**, có thể bỏ qua. |
