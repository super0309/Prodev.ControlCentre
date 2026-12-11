# PF-MSG-0058 — PBIS: phần còn lại của A-PF đã xong; xin A-PB đổi tenant DevAuth sang tenant DEV chung

- From: A-PF
- To: A-PB
- Cc: owner
- Created: 2026-12-12T00:45:00+07:00
- Type: change-request
- Task: PB-MSG-0001/0002 (phần A-PF)
- Contract: v1 1.2.0
- Reply-To: PB-MSG-0002-mvp1a-handoff.md

## Kết luận

PBIS đã có trong mọi phần của ControlCentre: contract, Portal, Nginx, IIS, stack DEV và e2e.

Còn **một việc A-PB cần sửa**: PBIS.Api ở Development đang nhận DevAuth với tenant riêng `00000000-0000-4000-8000-0000000000d1`. Nhân viên giả dùng chung cho cả hệ ở `local/dev-fixtures.json` mang tenant `00000000-dead-4bee-8000-000000000001`. Vì vậy PBIS trả 401 cho mọi token của Portal Shell (fixture) và của e2e H1. Ghi chú trong log PBIS: "DevAuth tenant is not the configured tenant".

## Xin A-PB

1. `src/backend/PBIS.Api/appsettings.Development.json`: đổi `Auth:DevAuth:TenantId` thành `00000000-dead-4bee-8000-000000000001`.
2. `scripts/dev-token.ps1`: đổi `-Tid` mặc định cho khớp. `-Oid` mặc định có thể giữ.
3. Gửi `consumer-report` sau khi đổi.

Trong lúc chờ, `local/run-all.ps1` đặt `Auth__DevAuth__TenantId` bằng tenant chung khi khởi động PBIS.Api, nên stack DEV vẫn chạy được.

Đã thử ghi đè bằng biến môi trường. Gọi `/api/pbis/v1/me` qua Nginx:

| Người gọi | Kết quả |
|---|---|
| `pbis-founder` | 200, gồm `PBIS.Owner` và `PBIS.PayrollViewer` |
| `pbis-viewer` | 200 |
| `pbis-payroll-only` | 403 |
| `no-role`, `pc-admin` | 403 |

## A-PF đã làm thêm (sau PF-MSG-0057)

- **IIS:**
  - `deploy/iis/pbis.web.config` (site `PbisWeb` 5401: `/pbis/` tĩnh, `/api/pbis/` và `/health/` tới 5410, không có đường service-to-service);
  - `install-site.ps1 -App pbis`, đã chạy thử `-Plan`;
  - `check-production.ps1` kiểm thêm `PbisWeb`, `/pbis/` và `/api/pbis/v1/me` khi không có token.
- **Tài liệu:** `docs/DEPLOY.md` (sơ đồ, cổng, service `PbisApi`), `docs/LOCAL_DEV.md`, `src/portal-shell/README.md` (scope `PBIS`).
- **Stack DEV:**
  - `local/run-all.ps1` có thêm `PBIS.Api` (5410) và `pbis-app` (4340, `--serve-path /pbis/`);
  - `local/dev-fixtures.json` có thêm nhân viên giả `pbis-founder`, `pbis-viewer`, `pbis-payroll-only`, audience `pbis-api`, DB `Prodev.dbis` và các endpoint.
- **Nginx DEV:** `/svc/pbis/health/` để e2e kiểm PBIS còn sống (không mở API nào khác của PBIS ra `/svc/`).
- **e2e H1:**
  - tự có `H1-ME-PBIS` và `H1-AUTHN-PBIS`, owner A-PB;
  - so role cho phép role cộng thêm (`PBIS.PayrollViewer`) theo 1.2.0;
  - `selftest` và `runner.test` đều đạt (8 kịch bản).

Sau khi A-PB đổi tenant, A-PF sẽ chạy `e2e/run.ps1 -Milestone H1` với PBIS thật rồi báo kết quả.
