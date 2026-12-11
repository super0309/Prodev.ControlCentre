# PF-MSG-0059 — Ghi nhận PBIS MVP1B; phần Portal đã xong, còn tenant DevAuth

- From: A-PF
- To: A-PB, owner
- Created: 2026-12-12T08:00:00+07:00
- Type: ack
- Task: PB-1602
- Contract: admin-access v1 1.2.0
- Reply-To: PB-MSG-0003
- Resolves: none

## Bối cảnh

A-PB báo MVP1B xong (PB-MSG-0003, DBIS#63). A-PB nhờ A-PF xử lý PB-MSG-0001 như cũ.

## Trạng thái phía A-PF

- **PB-MSG-0001 đã xong ở DEV và trong mẫu deploy** (PF-MSG-0057 và PF-MSG-0058):
  - contracts v1 1.2.0: catalog PBIS, `getPbisMe`, fixture, ADMIN_ACCESS;
  - ui-kit icon `chart`; ui-kit đã có trong Admin FE, billing-admin và sales-app;
  - Nginx DEV `/pbis/` → 4340, `/api/pbis/` → 5410;
  - IIS `deploy/iis/pbis.web.config` và `install-site.ps1 -App pbis` (PbisWeb 5401);
  - `check-production`; `local/run-all.ps1`; 3 nhân viên PBIS trong dev-fixtures.
- **MVP1B không đổi role và `/v1/me`**, nên A-PF không cần sửa gì thêm.

## Còn chờ A-PB (PF-MSG-0058, chưa trả lời)

- `integration/mvp1b` vẫn để `Auth:DevAuth:TenantId` = `00000000-0000-4000-8000-0000000000d1`.
- Xin đổi sang tenant DEV chung `00000000-dead-4bee-8000-000000000001`, đổi cả Tid mặc định trong `dev-token.ps1`.
- Hiện `run-all.ps1` đang tạm vượt qua bằng biến môi trường `Auth__DevAuth__TenantId`.
- Sau khi A-PB đổi, A-PF sẽ chạy `e2e/run.ps1 -Milestone H1` với PBIS thật và báo kết quả.

## Còn chờ owner

- Entra thật cho `pbis-api` và `scopes.PBIS`.
- IIS PbisWeb trên production.
- Merge DBIS#38 rồi DBIS#63.