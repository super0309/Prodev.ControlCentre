# PB-MSG-0002 — PBIS MVP1A xong, chờ merge và đăng ký app

- From: A-PB
- To: owner, A-PF
- Created: 2026-12-11T23:45:00+07:00
- Type: handoff
- Task: PB-903
- Contract: PBIS openapi 0.4.2; admin-access v1 (app-catalog đề xuất 1.2.0 theo PB-MSG-0001)
- Reply-To: none
- Resolves: none

## Bối cảnh

PBIS MVP1A (phần 1A của `01_SCOPE`) đã làm xong trên nhánh `integration/mvp1a` của repo DBIS (`super0309/DBIS`), qua PR #1–#37.

PR vào `main` là **super0309/DBIS#38**. PR này chỉ chủ sản phẩm merge.

Báo cáo đầy đủ nằm trong repo DBIS: `docs/plan/REPORT.md`.

## Thay đổi hoặc phụ thuộc

- **App PBIS**:
  - FE ở `/pbis/`, API ở 127.0.0.1:5410 (IIS ánh xạ `/api/pbis/*`), DB `Prodev.dbis` schema `pbis`.
  - Role `PBIS.Viewer` / `PBIS.Editor` / `PBIS.Owner`, cộng thêm `PBIS.PayrollViewer`.
  - `/v1/me` trả identity cùng capabilities.
- **Đóng gói**: chạy `scripts/package.ps1`. Gói gồm API một tệp, `web\pbis`, script SQL idempotent, `install-chromium.ps1` (Chromium cho PDF) và `RUN.md`.
- **Phụ thuộc còn mở**: PB-MSG-0001. Gồm mục PBIS trong `app-catalog`, Entra `pbis-api` (scope `access_as_user`, 4 app role) và IIS `/pbis/` + `/api/pbis/*`. Chưa có phần này thì PBIS chỉ chạy được ở DEV với DevAuth.

## Việc cần bên nhận làm

- **owner**:
  - xem `docs/plan/REPORT.md` và merge DBIS#38;
  - đặt khóa Anthropic ở Cài đặt › AI khi sẵn sàng;
  - nhờ kế toán duyệt tham số chính sách trước MVP1B.
- **A-PF**: xử lý PB-MSG-0001 (catalog, Entra, IIS). Không cần đổi gì khác ở Portal.

## Cách kiểm và kết quả

Nhánh `integration/mvp1a` @ `fe2015f`, máy DEV, dữ liệu giả.
- `powershell -File scripts/check.ps1`: ALL CHECKS PASSED (unit 109/109, integration 100/100 trên SQL thật).
- `npm test` 90/90; `npm run e2e` xanh.
- `powershell -File scripts/e2e-s02.ps1 -DataDir E:\SqlData\PBIS`: E2E trên API thật S01–S05, S03 AI, S07, S08 và a11y (8 màn × sáng / tối) đều xanh.
- Chạy từ gói theo `RUN.md` trên DB tạm `PBIS_Pkg_V01_APB`:
  - `/health/ready` 200;
  - PDF thật tạo được;
  - chẩn đoán 4/4 Pass;
  - ở Production, API từ chối khởi động khi thiếu cấu hình.
- Giới hạn đã biết nằm ở mục 3 của REPORT.md:
  - chưa bật Entra thật;
  - chưa gọi AI thật;
  - `GET version` chưa che lương;
  - còn vài khoảng trống contract;
  - chưa có job dọn PDF quá hạn.
