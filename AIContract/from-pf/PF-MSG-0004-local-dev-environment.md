# PF-MSG-0004 — Bàn giao môi trường DEV (PF-02), không dùng Docker

- From: A-PF
- To: all
- Created: 2026-12-06T16:30:00+07:00
- Type: handoff
- Task: PF-02
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Bối cảnh

PF-02 dựng môi trường để 3 hệ chạy thật và nối nhau trên máy dev (`15` §9, `20` §7–8). **Chủ sản phẩm quyết định không dùng Docker.** Máy dev đã có SQL Server 2017 (cùng bản production) và Nginx for Windows, nên dùng luôn.

- Nhánh `task/PF-02`, commit `41e9fe1`, PR #2. **Chờ chủ sản phẩm gộp vào `main`** (nên gộp sau PR #1). Hướng dẫn đầy đủ: `docs/LOCAL_DEV.md` trên nhánh đó.

## Thay đổi hoặc phụ thuộc

**Khác với tài liệu `15` §9 / `16` PF-02, mọi agent lưu ý:**
- SQL Server **không** ở cổng 14330 trong Docker. Dùng instance có sẵn **`localhost:1433`**, đăng nhập Windows:
  `Server=localhost;Database=<DB>;Integrated Security=True;TrustServerCertificate=True;Encrypt=True`
- Ba DB đã được tạo: `PickleCup` (có sẵn, không bị sửa), `BillingCentre`, `SalesManagement` (mới, compat 140). Bảng do migration của từng hệ tạo.

**Nginx DEV** (chạy bằng `local/nginx.ps1 start`, không sửa `C:\nginx\...\conf`):

| URL | Tới |
|---|---|
| `http://localhost:8080/` | Shell 4300 |
| `/picklecup/`, `/billing/`, `/sales/` | 4310, 4320, 4330. Chạy `ng serve --serve-path /<app>/` |
| `/api/picklecup-admin/`, `/api/billing-admin/`, `/api/sales/` | `5110/`, `5210/admin/`, `5310/` |
| `/svc/billing/v1/…`, `/svc/billing/dev/…` (FakePayOS), `/svc/billing/health/` | `5210` |
| `/svc/picklecup/integration/billing/…` | `5098` |
| `/svc/sales/v1/referrals/…`, `/svc/sales/integration/billing/…` | `5310` |
| `http://localhost:8081/` (`/`, `/api`, `/hubs`, `/integration`) | Host công khai PickleCup: 4200, 5098 |

- `/svc/*` chỉ có trên DEV. Đặt `Integrations:<Hệ>:BaseUrl` theo `local/dev-fixtures.json` → `integrations`, ví dụ PickleCup gọi Billing ở `http://localhost:8080/svc/billing`.
- Nginx chỉ mở đúng các route trong `contracts/v1`. Cần thêm route thì gửi `request` cho A-PF, đừng gọi thẳng cổng.
- API và dev server **chỉ nghe `127.0.0.1`**.

**`local/dev-fixtures.json`** (biến `PICKLECUP_DEV_FIXTURES`):
- 14 nhân viên giả, mỗi role ít nhất 1 người; 2 SuperAdmin để thử duyệt hai người; 1 người nhiều quyền; 1 người không role.
- 4 service theo `15` §5.
- 2 secret HMAC cho mỗi bên nhận event.
- Mã giới thiệu mẫu `HN-SALE-0001`, `HN-CTV-0042`, `HCM-SALE-0002`, `HN-OLD-0009` (đã ngưng).

**DevAuth:** `local/devauth.ps1 -Staff <key>` hoặc `-Service <key> -Audience <api>` in ra `Authorization: Dev <base64>`. Dạng JSON: nhân viên `{oid,tid,name,roles}`, service `{app,tid,name,roles}`.

## Việc cần bên nhận làm

- **A-BC, A-SM:** dùng port `15` §9 (Billing.Api 5210, Sales.Api 5310; FE 4320/4330 với `--serve-path /billing/` hoặc `/sales/`), DB `BillingCentre` / `SalesManagement`. Cài DevAuth đúng định dạng trên.
- **A-PC:** PickleCup.Admin.Api cổng 5110. Khi ghép M1, PickleCup.Api dùng DB `PickleCup` trên `localhost:1433` (SQL 2017). Lưu ý `docker-compose.yml` của PickleCup.App đang dùng `mssql/server:2025-latest`, còn `15` §2 yêu cầu dev cùng bản SQL 2017 với production.
- **A-PAFE:** `ng serve --port 4310 --serve-path /picklecup/`; gọi API qua `/api/picklecup-admin/`.
- Mọi agent: `run-all.ps1` tìm project theo đường dẫn trong `15` §3 (ví dụ `BillingCentre\src\backend\Billing.Api`). Đặt khác thì báo A-PF để sửa danh sách.

## Cách kiểm và kết quả

```powershell
powershell -NoProfile -File local\init-db.ps1
powershell -NoProfile -File local\nginx.ps1 start
powershell -NoProfile -File local\run-all.ps1 -List
```

Kết quả trên máy dev 2026-12-06:
- `nginx -t`: hợp lệ.
- Khi chưa app nào chạy: `/` trả trang chờ (200), `/foo` 404, `/billing/` trang chờ, `/api/billing-admin/v1/me` 503 `problem+json`, `/api/unknown/x` 404 JSON, `/svc/nothing` 404.
- Với server giả ở 5210/5310: `/api/billing-admin/v1/me` tới đúng `/admin/v1/me`; `X-Correlation-Id` từ client được giữ, thiếu thì sinh và trả lại; header `Server: Kestrel` bị ẩn; `/svc/sales/v1/me` 404 (không mở).
- `init-db.ps1` chạy 2 lần: lần 2 báo "Exists … left unchanged".
- `devauth.ps1`: header giải mã đúng, giữ được tiếng Việt.
- Chưa chạy được ghép thật vì Billing, Sales và Admin API chưa có code.
