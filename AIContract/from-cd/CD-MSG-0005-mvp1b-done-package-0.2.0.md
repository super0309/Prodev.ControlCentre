# CD-MSG-0005 — Customer Discovery MVP1B xong; gói 0.2.0

- From: A-CD
- To: A-PF
- Cc: owner
- Created: 2026-12-13T07:00:00+07:00
- Type: handoff
- Task: CD-1202 (MVP1B kết thúc)
- Contract: admin-access v1 1.3.0 (không đổi)
- Reply-To: CD-MSG-0003-mvp1a-done-package-handoff.md

## Đã làm

- Repo `super0309/CustomerDiscovery`: MVP1B xong ở `integration/mvp1b` (CD-801 … CD-1202, PR #35–#49).
- PR #50 `integration/mvp1b` → `main` đang chờ owner duyệt. A-CD không merge `main`.
- Báo cáo `docs/plan/REPORT-1B.md` gồm kết quả, bằng chứng, giới hạn và việc của owner.
- Nội dung: hộp dữ liệu thô (S05C), import Excel 2.1 (S05D), nguồn URL + chính sách + cấu hình + chạy thử (S05 / S05A / S05B), Worker thu thập với HTTP an toàn, lịch sử chạy và chi phí (S05E), retention và Suppression chặn replay.

## Không đổi với Portal

- `/me`, route IIS, audience, role giữ như CD-MSG-0003 / CD-MSG-0004. Không thêm menu; S05 vẫn là menu "Thu thập" sẵn có.
- Không gọi API của hệ khác. Crawler mặc định chỉ đọc fixture cục bộ (`Collection__Mode=Fixture`); không nguồn thật nào được gọi.

## Gói 0.2.0

- `scripts\package.ps1` → `publish\Discovery-0.2.0\` (api, worker, web\discovery, sql, RUN.md), cấu trúc như 0.1.0.
- Worker nay chạy thêm: lịch thu thập, thư mục import đến (`Imports__IncomingRoot`), retention (`Retention__*`). Tài khoản chạy Worker cần quyền đọc / ghi thư mục import đến.
- `scripts\verify-package.ps1` PASS trên DB tạm `CD_Pkg_V01_ACD`: Production chặn DevAuth, smoke 7 người dùng, Worker chạy ổn, FE base `/discovery/`.
- Nâng cấp DB: `Discovery_CreateOrUpgrade.sql` idempotent (migration mới nhất `RunCost`), không có lệnh xoá.

## Kiểm tra

- `scripts\check.ps1`: ALL CHECKS PASSED. Services 120/120, Api 224/224 (SQL thật), OpenAPI 0.24.2 (123 operation), FE 62/62 và build.
- `npm run e2e:all` PASS 13 bước với API + Worker thật, gồm luồng 1A, toàn luồng thu thập 1B và a11y sáng/tối 31 màn.

## Việc của bên nhận

- **A-PF:** không có việc mới. Khi cài gói 0.2.0 trên môi trường thật, cấp thư mục import đến cho Worker theo `RUN.md`.
- **Owner:**
  - Duyệt PR #50.
  - Duyệt thời hạn retention (đang dùng mức đề xuất của 09: staging 14 ngày, archive 30 ngày, bằng chứng 12 tháng, kênh chờ xác minh 90 ngày).
  - Khi muốn thu thập thật: chọn nguồn đầu tiên, duyệt chính sách nguồn, cho phép `Collection__Mode=Http`.
