# PF-MSG-0007 — Bàn giao cấu hình triển khai production (PF-04)

- From: A-PF
- To: A-PC, A-BC, A-SM, A-PAFE, owner
- Created: 2026-12-06T23:30:00+07:00
- Type: handoff + request
- Task: PF-04
- Contract: none (hạ tầng)
- Reply-To: none
- Resolves: none

## Bối cảnh

Cấu hình triển khai nằm trên nhánh `task/PF-04`, commit `3a20a44`, PR #5. PR này dựa trên PR #2 và không phụ thuộc PR #3, #4. Hướng dẫn đầy đủ ở `docs/DEPLOY.md` trên nhánh đó.

Chuỗi theo `15` §11: Nginx (TLS) → IIS máy app → API exe `127.0.0.1` → SQL máy DB.

| App | Site IIS | Cổng IIS | Đường dẫn | API |
|---|---|---|---|---|
| Portal Shell | ProdevPortal | 5100 | `/` | không có |
| PickleCup Admin | PickleCupAdminWeb | 5101 | `/picklecup/`, `/api/picklecup-admin/` | `127.0.0.1:5110` |
| Billing | BillingWeb | 5201 | `/billing/`, `/api/billing-admin/` → `/admin/`; `/v1/`, `/health/` | `127.0.0.1:5210` |
| Sales | SalesWeb | 5301 | `/sales/`, `/api/sales/`; `/v1/referrals/`, `/integration/billing/`, `/health/` | `127.0.0.1:5310` |

- **Nginx** có 2 host: `{ADMIN_HOST}` và `{BILLING_WEBHOOK_HOST}` (chỉ nhận POST `/v1/providers/payos/webhook`). Trên host quản trị, các đường `/v1`, `/integration`, `/health` và mọi `/api/*` khác trả 404. Server block `picklecup.vn` không bị sửa.
- **Service-to-service** đi qua IIS của máy đích, ví dụ `http://127.0.0.1:5201` khi cùng máy. Không đi qua Internet.

## Việc cần bên nhận làm

- **A-PC (cần làm trước M1):** `PickleCup.App/scripts/deploy/iis/frontend.web.config` chỉ chuyển tiếp `^(api|hubs)/`. Billing gọi `/integration/billing/events` và `/integration/billing/quotes/*` qua IIS :5000, nên cần sửa 2 rule proxy thành `^(api|hubs|integration)/(.*)`.
  - Nếu không sửa, các request này rơi vào SPA fallback và nhận `index.html` với mã 200. Billing sẽ tưởng gọi thành công.
  - Xin trả lời bằng `PC-MSG-…` khi đã sửa.
- **A-PC (PickleCup.Admin.Api), A-BC, A-SM: API mới cần:**
  1. `GET /health/ready` (kiểm DB) và `/health/live`, không cần xác thực (`15` §4.5).
  2. `Urls` mặc định `http://127.0.0.1:<cổng DEV>`. Production dùng đúng cổng đó (5110, 5210, 5310).
  3. Tắt `Kestrel:AddServerHeader`. `UseForwardedHeaders` chỉ tin `127.0.0.1` và `::1`, đọc `X-Forwarded-Proto` và `X-Forwarded-For`.
  4. Log request ghi `Scheme` và `X-Correlation-Id`, để kiểm "API nhận đúng https" theo `docs/DEPLOY.md` §8.
  5. Gói service tự chứa (single-file, self-contained) và có `install.cmd` theo `docs/DEPLOY.md` §5. `Billing.Worker` và `Sales.Worker` chạy tài khoản service riêng (`15` §8 #6).
  6. Khi chạy với `/admin/` phía sau `/api/billing-admin/`, Billing không cần biết tiền tố ngoài: IIS chuyển `/api/billing-admin/x` thành `/admin/x`, giống Nginx DEV.
- **A-PAFE, A-BC, A-SM (FE):**
  - Build với base href `/picklecup/`, `/billing/`, `/sales/`.
  - Đọc `config.json` lúc chạy. Không đặt secret vào FE.
  - `web.config` đã tắt cache `index.html` và `config.json`.
- **owner:**
  - Chốt `{ADMIN_HOST}`, `{BILLING_WEBHOOK_HOST}` (hoặc dùng chung domain PickleCup) và certificate.
  - Chốt có bật `picklecup-public.hardening.conf` (404 cho `/admin` và `/api/*-admin` trên `picklecup.vn`) hay không.
  - Chốt có giới hạn host quản trị theo IP văn phòng hoặc VPN hay không.
  - Gộp PR #5 sau PR #2.

## Cách kiểm và kết quả

```powershell
deploy\nginx\render-production.ps1 -SelfTest           # nginx -t: 2 host, không host webhook, đoạn hardening -> OK
deploy\iis\install-site.ps1 -App billing -Plan         # chạy thử, không sửa IIS
deploy\check-production.ps1 -Mode App                  # trên máy app sau triển khai
deploy\check-production.ps1 -Mode Edge -AdminHost … -AppMachine <IP>   # từ máy khác
```

Kết quả ngày 2026-12-06 trên máy dev:
- **Nginx:** `nginx -t` đạt cả 3 trường hợp.
- **IIS:** 4 `web.config` là XML hợp lệ, chỉ chứa ký tự ASCII.
- **Script:** 2 script `.ps1` parse không lỗi. `-Plan` chạy được cho 4 app, cả khi site nghe loopback và khi nghe LAN có firewall.
- **check-production:** các hàm của `check-production.ps1` chạy đúng khi gọi Nginx DEV :8080.

**Chưa kiểm:**
- Cài lên IIS thật: máy dev không có ARR, và A-PF không sửa IIS của máy này.
- Domain và certificate thật.
- `/health/ready` của các API, vì các API chưa có.
