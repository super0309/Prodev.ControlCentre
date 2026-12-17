# Triển khai production: Portal, PickleCup Admin, Billing, Sales (PF-04)

Tài liệu cho người triển khai trên **máy app** và **máy DB** (`15` §11). Cách làm giống PickleCup MVP1: Nginx for Windows nhận TLS, IIS cùng máy app phục vụ FE tĩnh và chuyển API, API là exe single-file chạy Windows Service, chỉ nghe `127.0.0.1`. Không dùng Docker, NSSM hay framework-dependent.

Chưa có domain hay certificate thật. Chỗ nào ghi `{ADMIN_HOST}`, `{BILLING_WEBHOOK_HOST}` thì thay bằng giá trị chủ sản phẩm chốt (`11` §4.3).

**Mục lục:** 1. Sơ đồ và cổng · 2. Chuẩn bị máy · 3. IIS · 4. Nginx · 5. Windows Service · 6. Cấu hình và secret · 7. Nâng cấp, rollback, backup · 8. Kiểm tra sau triển khai · 9. Việc của repo khác

## 1. Sơ đồ và cổng

```
Trình duyệt nhân viên ─https─> Nginx :443 {ADMIN_HOST}
PayOS ─────────────────https─> Nginx :443 {BILLING_WEBHOOK_HOST}  (chỉ POST /v1/providers/payos/webhook)
                                   │ http, 127.0.0.1 (hoặc IP LAN máy app nếu Nginx tách máy)
                                   ▼
             IIS máy app ── ProdevPortal :5100 ──── Shell (tĩnh)
                         ├─ PickleCupAdminWeb :5101 ─ /picklecup/ (tĩnh) + /api/picklecup-admin/ → 127.0.0.1:5110
                         ├─ BillingWeb :5201 ──────── /billing/ (tĩnh) + /api/billing-admin/ → 127.0.0.1:5210/admin/
                         │                            + /v1/, /health/ → 127.0.0.1:5210
                         ├─ SalesWeb :5301 ────────── /sales/ (tĩnh) + /api/sales/ → 127.0.0.1:5310
                         │                            + /v1/referrals/, /integration/billing/, /health/ → 127.0.0.1:5310
                         ├─ PbisWeb :5401 ─────────── /pbis/ (tĩnh) + /api/pbis/ → 127.0.0.1:5410, + /health/
                         └─ DiscoveryWeb :5501 ────── /discovery/ (tĩnh) + /api/discovery/ → 127.0.0.1:5510, + /health/
             Windows Service: PickleCupAdminApi :5110, BillingApi :5210, BillingWorker, SalesApi :5310, SalesWorker, PbisApi :5410, DiscoveryApi :5510, DiscoveryWorker
                                   │ SQL, Encrypt=True
                                   ▼
             Máy DB: PickleCup, BillingCentre, SalesManagement, Prodev.dbis, PickleCupDiscovery (+ SharedSecretVault), mỗi hệ một login SQL
```

| Thành phần | Cổng | Nghe ở | Mở cho |
|---|---|---|---|
| Nginx | 80, 443 | mọi IP | Internet (duy nhất) |
| IIS PickleCup (đang chạy) | 5000 | như MVP1 | Nginx |
| IIS ProdevPortal / PickleCupAdminWeb / BillingWeb / SalesWeb / PbisWeb / DiscoveryWeb | 5100 / 5101 / 5201 / 5301 / 5401 / 5501 | `127.0.0.1` khi Nginx cùng máy; IP LAN khi tách máy | Nginx; máy gọi service-to-service (`-AllowIp`) |
| PickleCup.Api (đang chạy) | 5098 | `127.0.0.1` | IIS cùng máy |
| PickleCup.Admin.Api / Billing.Api / Sales.Api / PBIS.Api / Discovery.Api | 5110 / 5210 / 5310 / 5410 / 5510 | `127.0.0.1` | IIS cùng máy |
| SQL Server (máy DB) | 1433 | IP LAN máy DB | IP máy app |

Cổng API giữ đúng cổng DEV (`15` §9) để cấu hình hai môi trường giống nhau.

**Đường service-to-service** (PickleCup ↔ Billing ↔ Sales, `15` §11) đi qua IIS của máy đích, không qua Internet, vẫn bắt buộc token:

| Gọi | `Integrations:<Hệ>:BaseUrl` khi cùng máy | Khi khác máy |
|---|---|---|
| → Billing `/v1/*` | `http://127.0.0.1:5201` | `http://<IP máy Billing>:5201` |
| → Sales `/v1/referrals/*`, `/integration/billing/*` | `http://127.0.0.1:5301` | `http://<IP máy Sales>:5301` |
| → PickleCup `/integration/billing/*` | `http://127.0.0.1:5000` (cần bổ sung rule, xem §9) | `http://<IP máy PickleCup>:5000` |

Host quản trị chặn `/v1/`, `/integration/`, `/health` và mọi `/api/*` khác ba tiền tố trên (trả 404). Host webhook chỉ mở đúng một đường POST.

## 2. Chuẩn bị máy

**Máy app** (đã có từ MVP1, chỉ kiểm lại):
- Windows Server, IIS 10, URL Rewrite 2.1, Application Request Routing 3.0. `install-site.ps1` tự bật proxy ARR.
- Nginx for Windows đang chạy cho `picklecup.vn`.
- Không cần .NET Hosting Bundle: API publish self-contained single-file.
- Thư mục: `C:\services\<Tên service>\` cho exe, `C:\inetpub\prodev\<app>\` cho FE.

**Máy DB:**
- Tạo 3 database và mỗi hệ một login SQL, chỉ có quyền trên DB của mình. Script tạo DB và schema do repo từng hệ cung cấp.
- Firewall: cổng SQL chỉ cho IP máy app.

## 3. IIS: một site cho mỗi app

Script: `deploy/iis/install-site.ps1`. Template: `deploy/iis/<app>.web.config`. Chạy PowerShell **Run as Administrator**.

Luôn chạy `-Plan` trước. `-Plan` in mọi thay đổi và ghi web.config đã render vào thư mục TEMP, không sửa gì.

```powershell
cd C:\deploy\Prodev.ControlCentre\deploy\iis
.\install-site.ps1 -App portal          -SourceDir C:\deploy\portal-shell\browser    -Plan
.\install-site.ps1 -App portal          -SourceDir C:\deploy\portal-shell\browser
.\install-site.ps1 -App picklecup-admin -SourceDir C:\deploy\picklecup-admin\browser
.\install-site.ps1 -App billing         -SourceDir C:\deploy\billing-admin\browser
.\install-site.ps1 -App sales           -SourceDir C:\deploy\sales-app\browser
```

Script làm các việc sau:
- tạo app pool (No Managed Code) và site;
- chép bản build vào `C:\inetpub\prodev\<app>\` (app con vào thư mục `picklecup\`, `billing\`, `sales\`), xóa bản cũ trước;
- ghi `web.config` vào gốc site;
- cấp quyền đọc cho `IIS AppPool\<site>`;
- bật cấu hình ARR toàn server: `preserveHostHeader=True`, `reverseRewriteHostInResponseHeaders=False`, cho phép biến `HTTP_X_FORWARDED_PROTO`, timeout proxy ít nhất 2 phút cho xuất Excel. Đây là các giá trị site PickleCup đang dùng, nên không ảnh hưởng site PickleCup.

**Điều kiện build FE:**

| App | Base href | Thư mục build |
|---|---|---|
| Portal Shell | `/` | `src/portal-shell/dist/portal-shell/browser` |
| PickleCup Admin | `/picklecup/` | repo `Portal.PickleCup.Admin` |
| Billing | `/billing/` | repo `BillingCentre` |
| Sales | `/sales/` | repo `SaleManagement` |

`config.json` của từng app (tenant, client ID, scope) đặt cạnh `index.html` trước khi chạy script. File này không chứa secret. `web.config` tắt cache cho `index.html` và `config.json`.

**`X-Forwarded-Proto`:** mỗi đường proxy có 2 rule, như `PickleCup.App/scripts/deploy/iis/frontend.web.config`.
- Request đã có header (Nginx gửi `https`): giữ nguyên.
- Request chưa có (gọi nội bộ): suy ra từ `{HTTPS}` của chặng IIS.

Không ghi đè vô điều kiện. Chặng Nginx → IIS là http, nên nếu ghi đè thì API sẽ tưởng người dùng đang ở http, làm sai link redirect, OAuth và cookie Secure.

**Chống lộ thông tin:** `web.config` có `removeServerHeader="true"` (cần IIS 10) và bỏ `X-Powered-By`. Nginx cũng `proxy_hide_header`.

**Nginx ở máy khác:**

```powershell
.\install-site.ps1 -App billing -BindIp <IP LAN máy app> -NginxIp <IP Nginx> -AllowIp <IP máy PickleCup>,<IP máy Sales>
```

Site nghe IP LAN, và Windows Firewall chỉ cho các IP đã liệt kê vào cổng đó. Cổng API vẫn chỉ nghe `127.0.0.1`.

## 4. Nginx

File: `deploy/nginx/production.conf` (template) và `deploy/nginx/render-production.ps1`.

```powershell
cd C:\deploy\Prodev.ControlCentre\deploy\nginx
.\render-production.ps1 -SelfTest      # chạy được trên máy dev: chứng chỉ tự ký, prefix tạm, nginx -t 2 trường hợp
.\render-production.ps1 -AdminHost {ADMIN_HOST} -WebhookHost {BILLING_WEBHOOK_HOST} -CertDir C:/nginx/certs -Out .\out\prodev.conf
```

Nếu webhook Billing dùng chung domain PickleCup, thay `-WebhookHost …` bằng `-NoWebhookHost`, rồi làm theo phần comment trong `picklecup-public.hardening.conf`.

**Lắp vào Nginx** (máy app, theo cách MVP1):
1. Backup `conf\nginx.conf`.
2. Chép `out\prodev.conf` vào `conf\`. Đặt certificate vào `-CertDir` với tên `<host>-chain.pem` và `<host>-key.pem`.
3. Thêm `include prodev.conf;` trong khối `http { }`. Không sửa server block `picklecup.vn`.
4. Chạy `nginx -t`. Nếu đạt thì chạy `nginx -s reload`.

**Nội dung cấu hình:**
- `:80` chuyển 301 sang https.
- TLS 1.2 và 1.3, HSTS, gzip cho js, css, json, svg.
- `client_max_body_size` 20m cho host quản trị (import Excel, ảnh) và 64k cho webhook. Webhook giới hạn 20 request/giây mỗi IP.
- `proxy_read_timeout` 120s (xuất Excel). App nhân viên không dùng SignalR (PA-01), nên không cần timeout WebSocket dài. Header Upgrade vẫn được chuyển tiếp.
- Truyền `X-Forwarded-Proto $scheme`, `X-Forwarded-For` và `X-Correlation-Id` (giữ mã của client, thiếu thì sinh mới).
- Nginx không đọc token, không thêm header danh tính (`19` R-07).
- Muốn chỉ cho văn phòng hoặc VPN vào: bỏ comment `allow … / deny all;` trong server quản trị.

**Chặn đường nội bộ trên host khách `picklecup.vn`** (`19` K-01, K-03): dùng `picklecup-public.hardening.conf` (404 cho `/admin`, `/api/picklecup-admin`, `/api/billing-admin`, `/api/sales`). File này chỉ được include vào server block `picklecup.vn` khi chủ sản phẩm đồng ý. Self-test đã kiểm file này hợp lệ.

## 5. Windows Service cho API và worker

Mỗi hệ tự build gói service (`dotnet publish -c Release -r win-x64 --self-contained -p:PublishSingleFile=true`). Repo từng hệ có thể có `install.cmd` riêng theo mẫu `PickleCup.App/scripts/deploy/service/`. Phần dưới đây là các lệnh cần thiết nếu làm tay.

| Service | Exe | Tài khoản chạy | Ghi chú |
|---|---|---|---|
| `PickleCupAdminApi` | `C:\services\PickleCupAdminApi\PickleCup.Admin.Api.exe` | `NT SERVICE\PickleCupAdminApi` | không hosted service, không SignalR (PA-01) |
| `BillingApi` | `C:\services\BillingApi\Billing.Api.exe` | `NT SERVICE\BillingApi` | |
| `BillingWorker` | `C:\services\BillingWorker\Billing.Worker.exe` | **tài khoản riêng** `NT SERVICE\BillingWorker` | `15` §8 #6: worker không dùng chung tài khoản với API |
| `SalesApi` | `C:\services\SalesApi\Sales.Api.exe` | `NT SERVICE\SalesApi` | |
| `SalesWorker` | `C:\services\SalesWorker\Sales.Worker.exe` | `NT SERVICE\SalesWorker` | |
| `PbisApi` | `C:\services\PbisApi\PBIS.Api.exe` | `NT SERVICE\PbisApi` | gói từ `DBIS/scripts/package.ps1`, cần Chromium cho PDF (`install-chromium.ps1`, `RUN.md`); không gọi service-to-service |
| `DiscoveryApi` | `C:\services\DiscoveryApi\Discovery.Api.exe` | `NT SERVICE\DiscoveryApi` | gói do A-CD bàn giao; không gọi service-to-service |
| `DiscoveryWorker` | `C:\services\DiscoveryWorker\Discovery.Worker.exe` | **tài khoản riêng** `NT SERVICE\DiscoveryWorker` | crawler theo lịch, không mở cổng, không gọi API hệ khác |

Ví dụ với Billing.Api (PowerShell Admin):

```powershell
$name = "BillingApi"; $dir = "C:\services\$name"
sc.exe create $name binPath= "`"$dir\Billing.Api.exe`"" start= delayed-auto obj= "NT SERVICE\$name" DisplayName= "Prodev Billing API"
sc.exe description $name "Billing.Api (127.0.0.1:5210). Deploy: Prodev.ControlCentre/docs/DEPLOY.md"
sc.exe failure $name reset= 86400 actions= restart/5000/restart/30000/restart/60000
# Account chạy service chỉ cần đọc thư mục của nó; không cho ghi vào thư mục exe
icacls $dir /grant "NT SERVICE\${name}:(OI)(CI)RX" /T
sc.exe start $name
```

- **Virtual account** (`NT SERVICE\<tên>`) không có mật khẩu và mỗi service một danh tính. Khi SQL dùng SQL login, danh tính Windows chỉ dùng cho quyền đọc file.
- Nếu một service cần ghi file (ví dụ thư mục log), chỉ cấp quyền Modify cho thư mục đó.
- `obj=` và `DisplayName=` phải có dấu cách sau dấu `=`. Đó là cú pháp của `sc.exe`.

**API chỉ nghe `127.0.0.1`.** Mỗi hệ đặt trong `appsettings.Production.json`:

```json
{
  "Urls": "http://127.0.0.1:5210",
  "Kestrel": { "AddServerHeader": false },
  "ForwardedHeaders": { "KnownProxies": [ "127.0.0.1", "::1" ] }
}
```

Tên khóa cụ thể do từng hệ quyết định. Yêu cầu bắt buộc theo `15` §11:
- Kestrel tắt header `Server`.
- `UseForwardedHeaders` chỉ tin IIS cùng máy và đọc `X-Forwarded-Proto` cùng `X-Forwarded-For`.
- `DevAuth` không bật được ở Production: API dừng khi khởi động.

## 6. Cấu hình và secret

- **Không có secret trong git**, kể cả repo này. Mọi giá trị dưới đây đặt trên máy app.
- **`appsettings.Production.json`** đặt cạnh exe, chỉ `Administrators`, `SYSTEM` và tài khoản service được đọc:
  ```powershell
  $f = "C:\services\BillingApi\appsettings.Production.json"
  icacls $f /inheritance:r /grant:r "Administrators:F" "SYSTEM:F" "NT SERVICE\BillingApi:R"
  ```
  Mỗi service có file riêng. `BillingWorker` không đọc file của `BillingApi`.
- **Biến môi trường:** `ASPNETCORE_ENVIRONMENT=Production` (hoặc `DOTNET_ENVIRONMENT` cho worker) đặt riêng cho từng service trong registry `HKLM\SYSTEM\CurrentControlSet\Services\<tên>\Environment` (REG_MULTI_SZ). Không đặt biến toàn máy.
- **Secret lớn hoặc cần xoay vòng** (PayOS client key và checksum key, HMAC secret của event, client secret Entra của API gọi API): cất trong **SharedSecretVault** như PickleCup MVP1. Khóa `secretvault-key.wrapped` để ngoài thư mục build.
- **Connection string:** trỏ IP hoặc tên máy DB, `Encrypt=True`, mỗi hệ một SQL login.
- **FE `config.json`:** chỉ chứa tenant ID, client ID, scope và `idleMinutes`. Đây là thông tin công khai của SPA, không phải secret.
- **Khóa bắt buộc theo hệ** (thiếu thì tính năng tương ứng báo lỗi, API vẫn chạy):

  | Service | Khóa | Giá trị production | Thiếu thì |
  |---|---|---|---|
  | `PickleCupAdminApi` | `PickleCup:FrontendBaseUrl` (biến môi trường `PickleCup__FrontendBaseUrl`) | `https://picklecup.vn` (host trang khách, không có `/` cuối) | nút "Sửa như BTC" trả 503 `ADMIN_SESSION_UNAVAILABLE` |

## 7. Nâng cấp, rollback, backup

**Thứ tự mỗi lần nâng cấp** (từng hệ, theo cách MVP1):
1. **Backup DB** của hệ đó (`BACKUP DATABASE … WITH COPY_ONLY, CHECKSUM`) và ghi lại tên file.
2. **Chạy script DB**. Script idempotent, chạy bằng `sqlcmd -I -b -i <script>.sql` với login có quyền DDL. Script chỉ thêm, nên API cũ vẫn chạy được trên schema mới.
   - PickleCup: `PickleCup.App/database/sqlserver/PickleCup_CreateOrUpgrade.sql` (nhánh `mvp2`), nay tới `20261213202815_AddAdminEditSessions`; gồm cả `AddAccountAdminLock` (khóa/mở tài khoản BTC).
3. **Nâng API và worker:**
   - `sc.exe stop <tên>`;
   - đổi tên exe cũ thành `.exe.bak`, chép exe mới vào;
   - `sc.exe start <tên>`;
   - kiểm `http://127.0.0.1:<cổng IIS>/health/ready` trả 200.
   Nếu API mới cần dữ liệu do worker mới sinh, nâng worker trước.
4. **Nâng FE:** chạy `install-site.ps1 -App <app> -SourceDir <build mới>`. Script xóa bản cũ, chép bản mới và kiểm site trả 200.
5. Chạy `deploy\check-production.ps1` (§8).

**Rollback:**
- Dừng service, đổi `.exe.bak` lại thành exe, rồi khởi động lại.
- FE: chạy lại `install-site.ps1` với bản build trước. Nên giữ 2 bản build gần nhất trong `C:\deploy`.
- Không rollback schema bằng tay. Script DB chỉ thêm, nên exe cũ vẫn chạy. Chỉ khôi phục từ backup bước 1 khi dữ liệu hỏng, và phải có chủ sản phẩm đồng ý.
- **Nginx:** khôi phục `nginx.conf` đã backup, rồi chạy `nginx -t` và `nginx -s reload`.

**Backup định kỳ:** 3 DB backup full hằng ngày, giữ ít nhất 30 ngày, lưu ra ngoài máy DB. Mỗi quý thử khôi phục vào máy khác và ghi kết quả (`15` §11). Backup cả `appsettings.Production.json` và `secretvault-key.wrapped`, cất riêng, có mã hóa.

## 8. Kiểm tra sau triển khai

Script `deploy/check-production.ps1` chỉ đọc. Lỗi nào cũng làm exit code bằng 1.

**Trên máy app:**

```powershell
.\check-production.ps1 -Mode App
```
- [ ] 4 site IIS trả 200 và đúng base href. `index.html` không bị cache.
- [ ] `/health/ready` trả 200 qua IIS cho **từng API**: PickleCup Admin (5101), Billing (5201), Sales (5301). Lệnh này kiểm cả kết nối DB.
- [ ] Cổng 5110, 5210, 5310 chỉ nghe `127.0.0.1` / `::1`.
- [ ] Không có header `Server: Kestrel` / `Microsoft-IIS`, `X-Powered-By`, `X-AspNet-Version`.

**Từ một máy khác trong LAN, rồi từ Internet:**

```powershell
.\check-production.ps1 -Mode Edge -AdminHost {ADMIN_HOST} -WebhookHost {BILLING_WEBHOOK_HOST} -AppMachine <IP máy app>
```
- [ ] `http` chuyển 301 sang `https`, có HSTS.
- [ ] `/`, `/picklecup/`, `/billing/`, `/sales/` trả 200.
- [ ] `/api/<app>/me` không kèm token trả **401** do chính API trả. Điều này chứng tỏ chuỗi Nginx → IIS → API thông và API tự kiểm token.
- [ ] `/v1/…`, `/integration/…`, `/health/ready`, `/api/khác` trên host quản trị trả 404. Webhook host chỉ nhận POST.
- [ ] **Từ máy khác không gọi thẳng được** 5100…5310, 5110/5210/5310, 5000, 5098, 1433.
- [ ] **API thấy scheme `https`:** đăng nhập Entra thật từ `https://{ADMIN_HOST}/`, mở từng ô. Log request của API phải ghi `Scheme=https`, và mọi link tuyệt đối do API sinh (redirect, link thanh toán) phải bắt đầu bằng `https://`. Script tự báo lỗi nếu header hoặc body 401 chứa link `http://` tới host quản trị.
- [ ] PayOS gửi thử webhook (trang quản lý PayOS) và Billing ghi nhận. Log có `X-Correlation-Id`.
- [ ] `picklecup.vn/admin` trả 404 (chỉ khi đã bật `picklecup-public.hardening.conf`).

## 9. Việc của repo khác (A-PF không sửa)

- **A-PC, `PickleCup.App/scripts/deploy/iis/frontend.web.config`:** hiện chỉ chuyển `^(api|hubs)/`. Billing gọi `POST /integration/billing/events` và `GET /integration/billing/quotes/*` qua IIS :5000, nên cần thêm `integration` vào rule, ví dụ `^(api|hubs|integration)/(.*)`. Nếu không, các request này rơi vào SPA fallback và trả `index.html` với mã 200.
- **A-BC, A-SM, A-PC (API mới):** có `/health/ready` (`15` §4.5), `Urls` mặc định `127.0.0.1`, tắt `AddServerHeader`, `ForwardedHeaders` chỉ tin loopback, ghi `Scheme` trong log request. Mỗi gói service có `install.cmd` dựng service theo §5.
- **A-PAFE, A-BC, A-SM (FE):** build với base href đúng §3, đọc `config.json` lúc chạy (không build lại khi đổi tenant), không đặt secret vào FE.
