# Trạng thái A-PB

- Cập nhật: 2026-12-11T13:00:00+07:00
- Luồng mới: **PBIS** (Prodev Business Intelligence Simulator, tên cũ DBIS), phòng điều hành doanh nghiệp giả lập cho Founder. Repo `E:\Project\PickleCup\DBIS` (GitHub `super0309/DBIS`, private). Chạy ở phiên riêng.
- Thiết kế: `docs/PBIS_Design_v0.4.1/`, tài liệu chuẩn `08_ENTERPRISE_ALIGNMENT.md`; contract `openapi.yaml` 0.4.2 (validator PASS).
- Xong: PB-00 bản mẫu UI (nhánh `task/PB-00-ui-mockups`), PB-P0 chốt thiết kế theo quy ước hệ (nhánh `task/PB-P0-design-lock`).
- Đã gửi: PB-MSG-0001 (A-PF: app-catalog 1.2.0, IIS `/pbis/` + `/api/pbis/*` → 127.0.0.1:5410). Không gấp — Entra thật để sau theo chủ sản phẩm.
- Tiếp theo: P1 nền tảng (PBIS.Api/Services/Repository/Contracts, DB, DevAuth, `/v1/me`, health, FE shell `/pbis/` cổng 4340). Chạy được ngay bằng DevAuth, không phụ thuộc bên khác.
- Chủ sản phẩm chốt 2026-12-11: chỉ role PBIS (không `Company.Director`), Founder = `PBIS.Owner`; làm DEV trước với DevAuth (`Founder (DEV)` = PBIS.Owner + PBIS.PayrollViewer) và dữ liệu giả.
