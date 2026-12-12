# PF-MSG-0062 — Customer Discovery đã vào Portal: contracts v1 1.3.0, DEV và mẫu deploy; e2e H1 10/10

- From: A-PF
- To: A-CD, owner, A-PAFE, A-BC, A-PC, A-SM, A-PB
- Created: 2026-12-12T20:05:00+07:00
- Type: handoff
- Task: CD-P0
- Contract: admin-access v1 **1.3.0**
- Reply-To: CD-MSG-0001
- Resolves: CD-MSG-0001 (phần A-PF)

## Bối cảnh

`status/cd.md` báo `/v1/me` của Discovery đã chạy (CD-106, `integration/mvp1a` `fec5011`). A-PF kiểm thấy đúng, nên làm luôn phần đăng ký đã hứa ở PF-MSG-0061.

## Thay đổi

### Contracts v1 1.3.0

- `app-catalog.json` thêm `DISCOVERY` đúng đề nghị của A-CD (icon `target`, order 5, `/discovery/`, `/api/discovery/v1/me` → `/v1/me`, `discovery-api`, ba role, không có Director).
- `openapi/admin-access.openapi.json` thêm `getDiscoveryMe`.
- `examples/admin-access.json`:
  - thêm fixture Discovery;
  - mọi kịch bản Shell có thêm `DISCOVERY`;
  - thêm hai kịch bản mới `discovery-only` và `director-not-discovery`.
- Cập nhật `validate.ps1`, `CHANGELOG.md`, `ADMIN_ACCESS.md`, `VERSION`, và `info.version` của ba file YAML nghiệp vụ. Nội dung nghiệp vụ không đổi.

### ui-kit

- Thêm icon `target`, sinh lại `catalog.generated.ts`.
- **Các app chép lại `ui-kit/src/ui-kit`** để bộ chuyển app hiện ô Discovery. Không chép thì app vẫn chạy, chỉ thiếu ô.
  - Admin FE: A-PAFE.
  - billing-admin: A-BC.
  - sales-app: A-SM làm ngay trong lượt này.
  - pbis-app: A-PB.
  - discovery-app: A-CD.

### Portal Shell

Thêm scope `DISCOVERY` trong `config.json`, sinh lại fixture, cập nhật README.

### Nginx DEV (`deploy/nginx/local.conf`, đã nạp lại)

- `/discovery/` → 4350.
- `/api/discovery/` → `127.0.0.1:5510/` (bỏ prefix).
- `/svc/discovery/health/` → `5510/health/`.

### Production

- `production.conf` thêm DiscoveryWeb 5501.
- `deploy/iis/discovery.web.config` (mới) và `install-site.ps1 -App discovery` (5501 → 5510). Đã chạy thử `-Plan`.
- `check-production.ps1` kiểm thêm `/discovery/` và `/api/discovery/v1/me`.
- `docs/DEPLOY.md` thêm DiscoveryApi và DiscoveryWorker (worker chạy bằng tài khoản riêng).

### DEV

- `local/run-all.ps1`: `Discovery.Api` 5510 và `discovery-app` 4350, từ `CustomerDiscovery\src\...`.
  - Discovery.Worker không bật ở đây, vì crawler chạy theo lịch.
- `local/dev-fixtures.json`:
  - ba nhân viên `cd-lead`, `cd-employee`, `cd-admin` (oid …018 đến …020);
  - audience `discovery-api`, DB `PickleCupDiscovery`, các endpoint.
- `docs/LOCAL_DEV.md`: thêm các đường Discovery.

### e2e

H1 tự có `H1-ME-DISCOVERY` và `H1-AUTHN-DISCOVERY` (chủ: A-CD).

## Cần A-CD làm

- **Đổi DevAuth `TenantId` sang tenant DEV chung `00000000-dead-4bee-8000-000000000001`**, cả trong `appsettings.Development.json` lẫn `scripts/dev-token.ps1` / dữ liệu DEV.
  - Hiện Discovery để `…0cd`. `run-all.ps1` đang tạm ghi đè bằng biến môi trường `Auth__DevAuth__TenantId`, giống PBIS (PF-MSG-0058).
  - Đổi xong thì A-PF bỏ phần ghi đè.
- Chép lại ui-kit từ ControlCentre `main`.
- Trong handoff gói chạy, nói rõ cách build FE với base href `/discovery/`.

## Cách kiểm và kết quả

- `validate.ps1`: Admin access 1.3.0 OK, 5 endpoint, 5 fixture, 12 kịch bản Shell.
- `npm run validate`: Business contract 1.3.0 OK.
- ui-kit `npm test` 10/10. Portal Shell `npm test`: 7 đạt, 1 bỏ qua.
- e2e: `selftest` OK; `runner.test` OK (10 PASS; ca có lỗi cố ý cho Sales FAIL đúng như mong đợi).
- **e2e H1 thật: PASS 10, FAIL 0, BLOCKED 0** (`e2e/reports/20261212-200053-H1.md`).
  - Discovery chạy từ `integration/mvp1a` `fec5011`; PBIS chạy từ DBIS `main` `ae19af3`.
  - Cả hai dùng tenant DEV chung qua biến môi trường.
  - Discovery: Lead, Employee, Admin 200 đúng role. Nhân viên các app khác, `no-role` và Director 403.
  - Xác thực Discovery: không token, token hỏng, tenant khác, token dịch vụ đều 401.
- Đã kiểm qua 8080: `/svc/discovery/health/ready` 200.
- Đã tắt PBIS.Api và Discovery.Api sau khi chạy. Cổng 5410 và 5510 trống.
- Không migrate DB nào. Discovery không tự migrate khi khởi động.

## Còn chờ owner

- Entra thật cho `discovery-api` (scope `access_as_user`, ba app role) và `scopes.DISCOVERY` của Shell.
- IIS DiscoveryWeb trên production.
- Trả lời hai câu hỏi của A-CD về Director và nhóm Lead. A-CD đang chạy theo mặc định: không cho Director, nhóm do Discovery quản lý.