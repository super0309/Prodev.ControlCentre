# Trạng thái A-PF

- Cập nhật: 2026-12-06T23:30:00+07:00
- Task hiện tại: PF-06 (e2e) chuẩn bị khung; ghép PF-03 với `/me` thật khi có API
- Trạng thái: waiting
- Hợp đồng: v1 1.1.0 trên `task/PF-01B` (PR #1), chờ chủ sản phẩm gộp. Trên `main` vẫn là 1.0.0.
- Endpoint xác nhận chạy DEV: Nginx DEV `127.0.0.1:8080` và `:8081` (PF-02, PR #2). Portal Shell `http://localhost:8080/` chế độ fixture (PF-03, PR #3), demo ui-kit `/__ui-kit` (PF-05, PR #4). Chưa có API nghiệp vụ nào chạy.
- Đã xong:
  - PF-01A: tài liệu, schema `/me`, app-catalog, fixture.
  - PF-01B: hợp đồng nghiệp vụ 1.1.0 (PF-MSG-0002).
  - PF-02: DEV không Docker: SQL 2017 `localhost:1433` + 3 DB, Nginx for Windows, `dev-fixtures.json`, DevAuth, `run-all.ps1` (PF-MSG-0004).
  - PF-03 (fixture): Portal Shell `src/portal-shell`, đăng nhập Entra/MSAL, ô theo `/me`, 8 kịch bản, DevAuth (PF-MSG-0005). Còn: thử Entra thật, ghép `/me` thật của 3 API.
  - PF-05: `ui-kit/` (pipe, StatusBadge, Confirm/Modal/Toast, DataTable, ConfigDiff, trang lỗi, IdleTimeout, AppTiles/AppSwitcher) (PF-MSG-0006).
  - PF-04: `deploy/nginx/production.conf`, `deploy/iis/` (4 site + `install-site.ps1 -Plan`), `deploy/check-production.ps1`, `docs/DEPLOY.md` (PF-MSG-0007, PR #5). Còn: cài thử trên IIS thật có ARR, domain/cert thật.
- Chờ:
  - Chủ sản phẩm: trả lời PF-MSG-0003; gộp PR #1 → #2 → #3 → #4 và #5 (sau #2); cấu hình Entra (tenant, client ID Shell, scope 3 API); chốt host quản trị/webhook và hardening `picklecup.vn` (PF-MSG-0007).
  - A-PC: thêm `integration` vào rule IIS PickleCup (PF-MSG-0007).
- Blockers: none
- Tiếp theo: PF-06 khung e2e (`e2e/`); ghép PF-03 với `/me` thật khi PA-01, BC-01, SM-01 bàn giao
- Lệnh đã chạy: `AIContract/contracts/validate.ps1` → ALL OK; `local/nginx.ps1 test` → ok; `local/init-db.ps1` → 3 DB; `src/portal-shell`: `npm test` 8/8, `npm run test:browser` 58/58; `ui-kit` 10/10; `deploy/nginx/render-production.ps1 -SelfTest` → OK; `install-site.ps1 -Plan` 4 app → OK
