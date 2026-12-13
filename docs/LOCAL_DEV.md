# Chạy cục bộ cả hệ thống (PF-02)

Môi trường DEV để PickleCup, Billing và Sales chạy **thật** và nối nhau trên một máy (`15` §9, `20` §7–8). Không dùng Docker: máy dev dùng SQL Server 2017 và Nginx for Windows cài sẵn, giống production (`15` §11).

## 1. Cài một lần

| Thành phần | Yêu cầu | Kiểm |
|---|---|---|
| SQL Server | 2017 (cùng bản production), instance mặc định `localhost:1433`, đăng nhập Windows | `Get-Service MSSQLSERVER` |
| sqlcmd | Microsoft Command Line Utilities for SQL Server | `sqlcmd -?` |
| Nginx for Windows | Mặc định `C:\nginx\nginx\nginx.exe`; nơi khác thì đặt biến `PRODEV_NGINX_EXE` | `nginx -v` |
| .NET SDK | Theo `global.json` của từng repo | `dotnet --version` |
| Node.js | ≥ 20 (kiểm hợp đồng, frontend) | `node -v` |

Các repo đặt cạnh nhau trong `E:\Project\PickleCup`: `Prodev.ControlCentre`, `PickleCup.App`, `BillingCentre`, `SaleManagement`, `Portal.PickleCup.Admin`.

## 2. Dựng DB và Nginx

```powershell
cd E:\Project\PickleCup\Prodev.ControlCentre
powershell -NoProfile -File local\init-db.ps1      # tạo PickleCup, BillingCentre, SalesManagement nếu chưa có
powershell -NoProfile -File local\nginx.ps1 start  # Nginx DEV: 8080 và 8081
```

- `init-db.ps1` chỉ **tạo DB còn thiếu** (compat 140, RCSI bật), không sửa hay xóa DB đã có. Bảng do migration của từng hệ tạo.
- `nginx.ps1` dùng `nginx.exe` có sẵn nhưng chạy với thư mục riêng `local\.nginx-runtime` (config, log, pid). **Không đụng** `C:\nginx\...\conf`. Lệnh: `start | stop | reload | test | status`.
- Connection string mẫu: `Server=localhost;Database=BillingCentre;Integrated Security=True;TrustServerCertificate=True;Encrypt=True`.

## 3. Đường dẫn qua Nginx

**`http://localhost:8080` — host quản trị (`{ADMIN_HOST}`) và đường service-to-service**

| Path | Tới | Ghi chú |
|---|---|---|
| `/` | portal-shell `127.0.0.1:4300` (đăng nhập nhân viên, `src/portal-shell`) | Chưa chạy: `/` hiện trang chờ, path khác 404 |
| `/picklecup/`, `/billing/`, `/sales/`, `/pbis/`, `/discovery/` | 4310, 4320, 4330, 4340, 4350 | `ng serve --serve-path /<app>/`; chưa chạy: trang chờ |
| `/api/picklecup-admin/` | `5110/` | Admin API PickleCup |
| `/api/billing-admin/` | `5210/admin/` | Billing giữ prefix nội bộ `/admin` |
| `/api/sales/` | `5310/` | |
| `/api/pbis/` | `5410/` | PBIS (contracts v1 1.2.0); không có đường `/svc/` |
| `/api/discovery/` | `5510/` | Customer Discovery (contracts v1 1.3.0); không có đường `/svc/` ngoài health |
| `/svc/billing/v1/`, `/svc/billing/dev/`, `/svc/billing/health/` | `5210` | Service API Billing; FakePayOS ở `/svc/billing/dev/fake-payos/{attemptId}` |
| `/svc/picklecup/integration/billing/`, `/svc/picklecup/health/` | `5098` | Báo giá, revalidate, nhận event |
| `/svc/sales/v1/referrals/`, `/svc/sales/integration/billing/`, `/svc/sales/health/` | `5310` | |
| `/svc/picklecup-admin/health/` | `5110` | |
| `/api/*`, `/svc/*` khác | — | 404 JSON |

**`http://localhost:8081` — host công khai PickleCup (`{PICKLECUP_HOST}`)**: `/` → web khách 4200, `/api/`, `/hubs/` (WebSocket), `/integration/` → 5098.

- `/svc/*` chỉ có trên DEV. Production gọi qua địa chỉ nội bộ (IIS máy đích, `15` §11). Code không phụ thuộc: chỉ đổi `Integrations:<Hệ>:BaseUrl`.
- Nginx giữ `X-Correlation-Id` của client, thiếu thì sinh mới, trả lại trong response. Ẩn header `Server`, `X-Powered-By`.
- API chưa chạy: `503 application/problem+json`. Shell coi là "tạm không truy cập được" (`ADMIN_ACCESS.md`).
- Mọi upstream là `127.0.0.1`. **API và dev server chỉ nghe loopback**, không mở ra LAN.

## 4. Dữ liệu dev dùng chung — `local/dev-fixtures.json`

Mọi repo đọc file này ở môi trường Development qua biến `PICKLECUP_DEV_FIXTURES` (mặc định `..\Prodev.ControlCentre\local\dev-fixtures.json`). Không tự đặt giá trị riêng. Mọi thứ là **SỐ GIẢ – DEV**.

- `staff`: 14 nhân viên giả, mỗi role ở `14` §4 ít nhất một người, cộng hai SuperAdmin (duyệt hai người), một người nhiều quyền, một người không role.
- `services`: 4 client theo `15` §5 (`picklecup-service`, `picklecup-admin-service`, `billing-service`, `sales-service`) và app role trên từng API đích.
- `webhooks`: URL nhận event và **2 secret HMAC** cho mỗi bên nhận (để thử xoay khóa, `contracts/v1/hmac.md`).
- `sql`, `endpoints` (trực tiếp và qua Nginx), `integrations` (giá trị cấu hình khuyến nghị cho từng API), `sales` (nhóm, thành viên, CTV, mã giới thiệu mẫu: `HN-SALE-0001`, `HN-CTV-0042`, `HCM-SALE-0002`, `HN-OLD-0009` đã ngưng).

## 5. DevAuth

Chỉ ở Development (`15` §4.3, A-05). Header `Authorization: Dev <base64 JSON>`:
- Nhân viên: `{ "oid", "tid", "name", "roles": [...], "auth_time"? }`. `auth_time` là lúc đăng nhập, **số** unix giây (JSON number), giống claim `auth_time` của token Entra. Thao tác cần đăng nhập gần đây (kích hoạt cấu hình tiền, duyệt chính sách hoa hồng: `15` §4.3) trả `401 REAUTH_REQUIRED` khi thiếu hoặc quá 30 phút. API nên nhận cả chuỗi số để không vỡ client cũ. FE ở chế độ fixture đặt lại `auth_time` khi người dùng bấm "Đăng nhập lại".
- Service: `{ "app", "tid", "name", "roles": [...] }`, với `roles` là app role service trên API đích.

```powershell
$h = powershell -NoProfile -File local\devauth.ps1 -Staff billing-accountant
curl.exe -H "Authorization: $h" http://localhost:8080/api/billing-admin/v1/me

$a = powershell -NoProfile -File local\devauth.ps1 -Staff pc-superadmin -Fresh   # có auth_time = bây giờ

$s = powershell -NoProfile -File local\devauth.ps1 -Service picklecup-service -Audience billing-api
curl.exe -H "Authorization: $s" http://localhost:8080/svc/billing/v1/orders/<id>
```

API **phải từ chối khởi động** nếu bật DevAuth khi `ASPNETCORE_ENVIRONMENT=Production` (có test). Build production của frontend không chứa mã DevAuth.

## 6. FakePayOS

Billing chạy `Billing:PaymentProvider:Mode = Fake` trên DEV (PayOS không có sandbox, `15` §9). `checkoutUrl` trỏ tới `http://localhost:8080/svc/billing/dev/fake-payos/{attemptId}`, có nút Trả đủ / thiếu / thừa / 2 lần / trễ / ẩn tài khoản người chuyển. Mọi `Integrations:*:Mode` khác để `Real`; mốc M1–M3 chỉ tính khi tất cả là `Real` (`20` W-11).

## 7. Chạy cả hệ

```powershell
powershell -NoProfile -File local\run-all.ps1 -List           # xem app nào có trên máy
powershell -NoProfile -File local\run-all.ps1                 # Nginx + mọi app có trên máy, mỗi app một cửa sổ
powershell -NoProfile -File local\run-all.ps1 -Only Billing.Api,billing-admin
powershell -NoProfile -File local\run-all.ps1 -NoFrontends
```

- Repo hoặc project chưa có thì bỏ qua. Frontend chưa cài package thì bỏ qua và nhắc cài.
- Mỗi cửa sổ có sẵn `ASPNETCORE_ENVIRONMENT=Development`, `PICKLECUP_DEV_FIXTURES`, `PICKLECUP_CONTRACTS_DIR`.
- API chạy `dotnet run --urls http://127.0.0.1:<port>`; frontend chạy `ng serve --host 127.0.0.1 --port <port> --serve-path <path>`.

Thứ tự khuyến nghị: SQL → `init-db.ps1` → migration của từng hệ → `run-all.ps1` → mở `http://localhost:8080/`.

## 8. Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| `nginx.exe not found` | Đặt `PRODEV_NGINX_EXE` tới `nginx.exe` |
| `bind() to 127.0.0.1:8080 failed` | Cổng bị chiếm: `Get-NetTCPConnection -LocalPort 8080` rồi dừng tiến trình đó, hoặc `nginx.ps1 stop` |
| `/api/...` trả 503 problem+json | API đích chưa chạy hoặc sai cổng; xem `run-all.ps1 -List` |
| Trang chờ ở `/billing/` | Dev server frontend chưa chạy hoặc chưa dùng `--serve-path /billing/` |
| Dev server Angular báo host không hợp lệ | Nginx gửi `Host: localhost:8080`; thêm `localhost` vào `allowedHosts` nếu cần |
| Lỗi đăng nhập `sqlcmd` | Tài khoản Windows chưa có quyền trên SQL: thêm vào `sysadmin` trên máy dev, hoặc đặt `PRODEV_SQL_SERVER` |
| Log Nginx | `local\.nginx-runtime\logs\access.log` (có `corr=` để tra theo correlationId), `error.log` |
| Migration lỗi hoặc cần DB sạch | **Cấm drop database** (owner 2026-12-10, PF-MSG-0035). Tạo DB khác có tên riêng (`PickleCup_PC04_<ngày>`, `BCxx_<random>`) rồi trỏ connection string tạm vào đó. Trước khi áp migration lên DB dùng chung thì `BACKUP DATABASE <db> TO DISK='...' WITH COPY_ONLY`. Trigger `local/sql/guard-no-drop-database.sql` chặn `DROP DATABASE` với các DB dùng chung (áp khi owner cho phép) |

## Đăng nhập Portal Shell trên DEV

```powershell
cd src\portal-shell; npm ci; npm run start:fixture
```

Mở http://localhost:8080/ và chọn một nhân viên DEV hoặc một kịch bản Shell. Chi tiết ở [`src/portal-shell/README.md`](../src/portal-shell/README.md). Chọn "Gọi API thật qua Nginx" để Shell gửi DevAuth tới `/api/<app>/v1/me` của các API đang chạy.

### Xem tất cả app bằng một tài khoản (PF-MSG-0066)

- **Tài khoản `owner` ("DEV Owner (mọi app)")** có role của cả 5 app: `PickleCup.SuperAdmin`, `Billing.Accountant` + `Billing.RefundApprover`, `Sales.Admin`, `PBIS.Owner` + `PBIS.PayrollViewer` và `Discovery.Admin`. Chọn tài khoản này ở Shell để thấy đủ 5 ô.
- **PickleCup Admin, Billing và Sales** được `run-all` chạy ở cấu hình `fixture`. Các app này dùng luôn tài khoản đã chọn ở Shell (sessionStorage `shell.fixture.login`, cùng host `localhost:8080`), không phải chọn lại.
  - Nếu Shell chọn "Gọi API thật qua Nginx", các app gọi API thật bằng DevAuth.
  - Nếu không, các app dùng dữ liệu mẫu.
- **PBIS và Discovery** chạy cấu hình `development` và gọi API thật bằng DevAuth trên tenant chung `00000000-dead-4bee-8000-000000000001`. PBIS mặc định đăng nhập là "Founder (DEV)".
- Đặt `PRODEV_SHELL_MODE=entra` thì `run-all` chạy Shell và 3 FE trên ở cấu hình mặc định (MSAL). Khi đó phải điền `public/config.json` theo [`OWNER_ENTRA_SETUP.md`](OWNER_ENTRA_SETUP.md).
- Sau khi sửa `local/dev-fixtures.json`, chạy lại `node scripts/sync-portal-fixtures.mjs` ở từng FE và `npm run sync` ở Shell.
