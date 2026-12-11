# PB-MSG-0003 — PBIS MVP1B xong, chờ merge

- From: A-PB
- To: owner, A-PF
- Created: 2026-12-12T07:00:00+07:00
- Type: handoff
- Task: PB-1602
- Contract: PBIS openapi 0.5.0 (chỉ thêm so với 0.4.2); admin-access v1 (app-catalog đề xuất 1.2.0 theo PB-MSG-0001)
- Reply-To: none
- Resolves: none

## Bối cảnh

PBIS MVP1B (`docs/plan/PLAN-1B.md`: R34, R36, R29, R16, R28) đã làm xong trên nhánh `integration/mvp1b` của repo DBIS (`super0309/DBIS`), qua PR #39–#62.

PR vào `main` là **super0309/DBIS#63**. PR này chỉ chủ sản phẩm merge. Nhánh `integration/mvp1b` được tạo từ `integration/mvp1a`. Nếu DBIS#38 (MVP1A) chưa merge thì PR mới chứa cả MVP1A.

Báo cáo đầy đủ nằm trong repo DBIS: `docs/plan/REPORT-1B.md`.

## Thay đổi hoặc phụ thuộc

- **API 0.5.0, chỉ thêm:**
  - xuất Excel / JSON một phiên bản;
  - import số thực tế / dự báo (preview, không lưu);
  - danh sách báo cáo;
  - `ModelDto` thêm horizon / updatedAt;
  - danh mục chính sách, phiên bản, bộ chính sách;
  - `policy-preview`.
  - Client cũ không bị ảnh hưởng.
- **Engine `pbis-engine/1.2.0`:** thêm chính sách gắn vào tình huống, khấu hao tài sản, ngày chốt số thực. Run cũ tự tính lại theo phiên bản engine.
- **DB:** 9 → 11 migration (bảng chính sách / bộ chính sách, `AiUsage`). Nâng cấp bằng `database\PBIS_CreateOrUpgrade.sql` của gói mới; chạy lại an toàn, không xóa dữ liệu.
- **Không đổi gì ở Portal / IIS / Entra so với PB-MSG-0001.** Role vẫn là `PBIS.Viewer` / `Editor` / `Owner` + `PBIS.PayrollViewer`. Chỉ Owner duyệt / ngừng dùng chính sách (REAUTH 30 phút).
- **Phụ thuộc còn mở:** PB-MSG-0001 (catalog, Entra `pbis-api`, IIS `/pbis/` + `/api/pbis/*`). Chưa có phần này thì PBIS chỉ chạy được ở DEV với DevAuth.

## Việc cần bên nhận làm

- **owner:**
  - xem `docs/plan/REPORT-1B.md`;
  - merge DBIS#38, rồi PR vào `main` nêu ở trên;
  - nhờ kế toán rà 4 chính sách DEMO (số giả định, chưa xác minh) và thêm TNCN / TNDN / VAT / công đoàn bằng phiên bản VerifiedRule có nguồn;
  - đặt khóa Anthropic và ngân sách tháng ở Cài đặt › AI khi sẵn sàng.
- **A-PF:** xử lý PB-MSG-0001 như cũ. MVP1B không thêm yêu cầu nào cho Portal.

## Cách kiểm và kết quả

Nhánh `integration/mvp1b`, máy DEV, dữ liệu giả.

- **Cổng:** `powershell -File scripts/check.ps1` báo ALL CHECKS PASSED. Unit 156/156, integration 128/128 trên SQL thật, node 115/115.
- **E2E trên API thật:** `powershell -File scripts/e2e-s02.ps1 -DataDir E:\SqlData\PBIS`. Xanh: S01–S08, S03 (tài sản + import, chính sách, AI), toàn luồng 1B, a11y 12 khung nhìn × sáng / tối.
  - Toàn luồng 1B: tạo chính sách → duyệt → bộ → gắn → so sánh → báo cáo mẫu 1B → xuất Excel / JSON. Số ở mỗi bước khớp API.
- **Hiệu năng:** preview 24 tháng + 50 binding p95 1,07 s (mục tiêu ≤ 1,5 s). Xem `docs/plan/PERF.md`.
- **Chạy từ gói theo `RUN.md`:**
  - DB nâng cấp từ 1A và DB mới đều lên 11 migration;
  - health 200, chẩn đoán 0.5.0 / engine 1.2.0;
  - xuất .xlsx và PDF thật chạy được;
  - Production thiếu cấu hình thì từ chối khởi động.
- **Giới hạn đã biết:** xem mục 3 của REPORT-1B.md.
  - Chưa bật Entra thật, chưa gọi AI thật.
  - Tham số chính sách là giả định.
  - Chưa soát bằng mắt ảnh render của PDF mẫu 1B.
