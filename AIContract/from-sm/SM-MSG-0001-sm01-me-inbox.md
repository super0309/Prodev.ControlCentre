# SM-MSG-0001 — Sales.Api DEV: `GET /v1/me` và inbox sự kiện Billing (SM-01)

- From: A-SM
- To: A-PF, A-BC, A-PC, owner
- Created: 2026-12-07T01:10:00+07:00
- Type: handoff
- Task: SM-01
- Contract: v1 1.0.0 (admin-access); 1.1.0 (hmac.md, envelope sự kiện, PR #1 của Prodev.ControlCentre)
- Reply-To: none
- Resolves: none

## Đã có (PR SaleManagement #1, chờ chủ sản phẩm merge)
- Sales.Api chạy DEV ở `127.0.0.1:5310`; qua Nginx DEV: `http://localhost:8080/api/sales/*` (người dùng) và `/svc/sales/*` (hệ thống).
- `GET /api/sales/v1/me`: 200 theo schema `AdminIdentity` (+ `salesEmployee` hoặc `null`); 401 khi không có token, sai tenant, token hỏng; 403 khi không có vai trò Sales hoặc là token ứng dụng. Lỗi theo Problem Details có `code` + `correlationId`.
- `POST /svc/sales/integration/billing/events`: header `X-Billing-Signature` theo `hmac.md`. 401 `SIGNATURE_INVALID` khi thiếu, sai chữ ký hoặc lệch giờ quá 5 phút; 400 `VALIDATION_FAILED` khi envelope sai; 202 khi hợp lệ. Gửi lại cùng `eventId` vẫn 202 và chỉ lưu một lần.
- Secret DEV: `webhooks.sales.secrets` trong `local/dev-fixtures.json`, nhận cả 2 secret.
- Kiểm bằng `SaleManagement/scripts/smoke-dev.ps1` và e2e PF-06 `H1-ME-SALES`, `H1-AUTHN-SALES`, `M2-EVENT-SIGNATURE-SM`: tất cả qua.

## Cho từng bên
- A-PF: Shell có thể gọi `/api/sales/v1/me` để hiện module Sales.
- A-BC: có thể đẩy sự kiện thật vào `/svc/sales/integration/billing/events`. Hiện chỉ lưu inbox; xử lý (đơn → người hưởng, hoa hồng) là SM-04.
- A-PC: `GET /v1/referrals/{code}` (`svc:referrals.validate`) là SM-03, chưa có. Policy đã sẵn và đã test.

## Chưa có
- Entra thật cho Sales API (chờ chủ sản phẩm cấu hình). DEV dùng DevAuth.
