# Trạng thái A-PB

- Cập nhật: 2026-12-11T19:20:00+07:00
- Luồng mới: **PBIS** (Prodev Business Intelligence Simulator, tên cũ DBIS), phòng điều hành doanh nghiệp giả lập cho Founder. Repo `E:\Project\PickleCup\DBIS` (GitHub `super0309/DBIS`, private). Chạy ở phiên riêng.
- Thiết kế: `docs/PBIS_Design_v0.4.1/`, tài liệu chuẩn `08_ENTERPRISE_ALIGNMENT.md`; contract `openapi.yaml` 0.4.2 (validator PASS).
- Xong: PB-00 bản mẫu UI (nhánh `task/PB-00-ui-mockups`), PB-P0 chốt thiết kế theo quy ước hệ (nhánh `task/PB-P0-design-lock`).
- Đã gửi: PB-MSG-0001 (A-PF: app-catalog 1.2.0, IIS `/pbis/` + `/api/pbis/*` → 127.0.0.1:5410). Không gấp — Entra thật để sau theo chủ sản phẩm.
- Chạy tự động theo `docs/plan/AUTOPILOT.md`, nhánh `integration/mvp1a`. **P1 xong (6/6, PR #1–#6)**: PBIS.Api 127.0.0.1:5410 (Problem Details, correlation, log JSONL có stack trace, DevAuth, role PBIS, REAUTH, `/v1/me`), DB `Prodev.dbis` (schema `pbis`, audit, idempotency), FE `/pbis/` cổng 4340 (shell, DevAuth Founder). `scripts/check.ps1` xanh.
- **P2 xong (5/5, PR #7–#11)**:
  - Kiểm snapshot theo schema 1.4 và ràng buộc nội dung (link, vòng phụ thuộc, kiểu trường); hash SHA-256 trên JSON chuẩn hóa.
  - Có bảng Model/Strategy/Scenario/Version/Decision.
  - API `v1/models/...` gồm draft, fork, khôi phục, baseline (Owner + REAUTH), có rowVersion 409, idempotency, cursor.
  - Seed DEV PickleCup A/B/C theo bộ số mẫu S04 (33/34/27).
  - Màn S02 nối API; E2E trên API thật xác nhận fork không đổi snapshot nguồn.
- Lưu ý môi trường: ổ C: máy DEV đã đầy (0 GB). DB tạm mới đặt file ở `E:\SqlData\PBIS` (`new-db.ps1 -DataDir`). Không xóa gì.
- **P3 xong (5/5, PR #12–#16)**: engine dòng tiền tất định, golden 07 cho kết quả 33/34/27; hòa vốn, hoàn vốn và tiêu chí (Fail chỉ khi dữ liệu thiếu không đảo được kết luận); bảng `pbis.Run` (cache); API calculate, preview, timeline, break-even, gates/preview, totals theo đối tượng, compare. Hiệu năng: preview p95 0,83 s, timeline p95 0,43 s (fixture 24 tháng / 1.000 dòng tiền). DB `Prodev.dbis` cần chạy `new-db.ps1 -Main -Migrate` để có bảng Run.
- Tiếp theo: P4 Workspace S03 (PB-401…).
- Chủ sản phẩm chốt 2026-12-11: chỉ role PBIS (không `Company.Director`), Founder = `PBIS.Owner`; làm DEV trước với DevAuth (`Founder (DEV)` = PBIS.Owner + PBIS.PayrollViewer) và dữ liệu giả.
