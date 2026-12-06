# Trạng thái A-PF

- Cập nhật: 2026-12-06T15:25:00+07:00
- Task hiện tại: PF-02 (môi trường DEV: SQL Server 14330, Nginx 8080, `dev-fixtures.json`, `run-all.ps1`)
- Trạng thái: in-progress
- Hợp đồng: v1 1.1.0 trên `task/PF-01B` (commit `8b3c176`), chờ chủ sản phẩm gộp vào `main`. Trên `main` vẫn là 1.0.0.
- Endpoint xác nhận chạy DEV: chưa có (PF-02 chưa xong)
- Đã xong:
  - PF-01A: tài liệu, schema `/me`, app-catalog, fixture.
  - PF-01B: OpenAPI 3 hệ, schema 5 event, 35 mẫu, vector HMAC, `contracts/validate.ps1` xanh (PF-MSG-0002).
- Chờ: chủ sản phẩm trả lời PF-MSG-0003 (3 điểm hiểu `13`) và gộp `task/PF-01B`.
- Blockers: none
- Tiếp theo: PF-02 → PF-05 → PF-03
- Lệnh đã chạy: `powershell -NoProfile -File AIContract/contracts/validate.ps1` → `contracts/v1: ALL OK`
