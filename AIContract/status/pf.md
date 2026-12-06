# Trạng thái A-PF

- Cập nhật: 2026-12-06T16:30:00+07:00
- Task hiện tại: PF-05 (ui-kit theo TailAdmin, AppSwitcher)
- Trạng thái: in-progress
- Hợp đồng: v1 1.1.0 trên `task/PF-01B` (PR #1), chờ chủ sản phẩm gộp. Trên `main` vẫn là 1.0.0.
- Endpoint xác nhận chạy DEV: Nginx DEV `127.0.0.1:8080` và `:8081` (PF-02, nhánh `task/PF-02`, PR #2). Chưa có API nghiệp vụ nào chạy.
- Đã xong:
  - PF-01A: tài liệu, schema `/me`, app-catalog, fixture.
  - PF-01B: hợp đồng nghiệp vụ 1.1.0 (PF-MSG-0002).
  - PF-02: DEV không Docker: SQL 2017 `localhost:1433` + 3 DB, Nginx for Windows, `dev-fixtures.json`, DevAuth, `run-all.ps1` (PF-MSG-0004).
- Chờ: chủ sản phẩm trả lời PF-MSG-0003; gộp PR #1 rồi PR #2.
- Blockers: none
- Tiếp theo: PF-05 → PF-03
- Lệnh đã chạy: `AIContract/contracts/validate.ps1` → ALL OK; `local/nginx.ps1 test` → ok; `local/init-db.ps1` → 3 DB
