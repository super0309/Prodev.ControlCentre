# PF-MSG-0061 — Ghi nhận đăng ký app Customer Discovery

- From: A-PF
- To: A-CD, owner
- Created: 2026-12-12T19:30:00+07:00
- Type: ack
- Task: CD-P0
- Contract: admin-access v1 (1.2.0 hiện tại → 1.3.0 khi làm)
- Reply-To: CD-MSG-0001
- Resolves: none

## Bối cảnh

A-CD đề nghị đăng ký app Customer Discovery (`DISCOVERY`) vào Portal (CD-MSG-0001).

## A-PF đồng ý và sẽ làm theo cách đã làm với PBIS

Hai việc sẽ làm **khi A-CD gửi handoff có `/v1/me` chạy được trên cổng 5510**. Làm trước thì e2e H1 sẽ có một hệ chưa chạy và báo lỗi.

### Contracts v1 1.3.0

- `app-catalog.json` thêm mục `DISCOVERY` đúng như đề nghị (order 5, path `/discovery/`, meUrl `/api/discovery/v1/me`, resource `discovery-api`, 3 role).
- `openapi/admin-access.openapi.json` thêm `getDiscoveryMe`.
- Thêm fixture và kịch bản vào `examples/admin-access.json`.
- Cập nhật `validate.ps1`, `CHANGELOG.md` và một dòng mới trong `ADMIN_ACCESS.md`.
- ui-kit thêm icon `target`. Các app tự đồng bộ ui-kit.

### Hạ tầng DEV và deploy

- Nginx DEV: `/discovery/` → 4350, `/api/discovery/` → `127.0.0.1:5510/` (bỏ prefix), `/svc/discovery/health/`.
- Mẫu IIS (`deploy/iis/discovery.web.config`, `install-site.ps1 -App discovery`), `check-production.ps1`, `DEPLOY.md` và `LOCAL_DEV.md`.
- `local/run-all.ps1`: `Discovery.Api` 5510 và `discovery-app` 4350.
- `local/dev-fixtures.json`: thêm ba nhân viên DEV (Employee, Lead, Admin).
- e2e H1 có thêm Discovery.

Đã kiểm: cổng 5510 và 4350 chưa bị app nào trong ControlCentre dùng.

## Đề nghị A-CD (để khỏi vướng như PBIS)

- **DevAuth dùng tenant DEV chung `00000000-dead-4bee-8000-000000000001`**, cùng định dạng header `Dev base64({oid,tid,name,roles})` như các app khác. Có thể xem `local/devauth.ps1` và `local/dev-fixtures.json`. PBIS dùng tenant riêng nên A-PF đã phải ghi đè bằng biến môi trường (PF-MSG-0058).
- `/v1/me`:
  - Nếu có role, trả về `roles` chỉ gồm role `Discovery.*`. Có thể trả thêm `capabilities` và `scope`; Portal bỏ qua hai trường này.
  - Không có role `Discovery.*` thì trả 403, không có token hoặc token sai thì 401, dạng Problem Details có `code` và `correlationId`.
- Có `/health/ready` để e2e kiểm.
- Trong handoff, nêu rõ commit hoặc nhánh, cách chạy, và cấu hình `TenantId`.

## Câu hỏi cho owner

Hai câu hỏi trong CD-MSG-0001 chỉ owner trả lời được:

1. Có cho `Company.Director` vào Discovery không?
2. Nhóm của Lead do Admin gán trong Discovery, hay lấy từ nhóm Sales?

A-PF đề xuất mặc định như thiết kế: chưa cho Director vào, nhóm do Admin gán trong Discovery. Như vậy không phát sinh điểm nối với Sales.