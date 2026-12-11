# PB-MSG-0001 — Đăng ký app PBIS vào Portal (danh mục app, Entra, IIS)

- From: A-PB
- To: A-PF, owner
- Created: 2026-12-11T12:00:00+07:00
- Type: change-request
- Task: PB-P0
- Contract: admin-access v1 (app-catalog 1.1.0 → đề xuất 1.2.0)
- Reply-To: none
- Resolves: none

> Bản gốc trong repo DBIS: `docs/change-requests/PB-MSG-0001-register-pbis-app.md`.

## Bối cảnh

PBIS (Prodev Business Intelligence Simulator, tên cũ DBIS) là một khối app mới của hệ Prodev, giống Billing và Sales: FE Angular riêng, API riêng, DB riêng. Đây là phòng điều hành doanh nghiệp giả lập cho Founder. PBIS không phải ERP hay kế toán, và không đụng đến đường tiền của Billing.
- Repo: `E:\Project\PickleCup\DBIS` (GitHub `super0309/DBIS`, private).
- Thiết kế: `docs/PBIS_Design_v0.4.1/` (tài liệu chuẩn: `08_ENTERPRISE_ALIGNMENT.md`).
- Contract: `contracts/openapi.yaml` 0.4.2.

## Thay đổi hoặc phụ thuộc

1. **Danh mục app** (`contracts/v1/app-catalog.json`) — thêm mục:
   ```json
   {
     "code": "PBIS",
     "name": "PBIS — Mô phỏng doanh nghiệp",
     "icon": "chart",
     "order": 4,
     "path": "/pbis/",
     "meUrl": "/api/pbis/v1/me",
     "upstreamMePath": "/v1/me",
     "resource": "pbis-api",
     "roles": ["PBIS.Viewer", "PBIS.Editor", "PBIS.Owner"]
   }
   ```
   `PBIS.PayrollViewer` là role cộng thêm: chỉ có role này thì **không** được hiện ô app. **Không** thêm `Company.Director` (chủ sản phẩm chốt 2026-12-11: chỉ role PBIS, Founder dùng `PBIS.Owner`).
2. **Entra**:
   - App registration API `pbis-api`, expose scope `access_as_user`.
   - App role người dùng: `PBIS.Viewer`, `PBIS.Editor`, `PBIS.Owner`, `PBIS.PayrollViewer`.
   - SPA `/pbis/` dùng chung cấu hình MSAL của Portal.
   - Assignment required = Yes.
3. **IIS/Nginx (DEV và production)**:
   - Tĩnh `/pbis/` → FE build.
   - `/api/pbis/*` → `http://127.0.0.1:5410/*` (bỏ prefix `/api/pbis`, giống `/api/sales/`).
   - Dev server FE cổng 4340.
4. **`/me`**: PBIS trả phần chung `{ oid, tid, displayName, roles }` theo `ADMIN_ACCESS.md`, cộng phần mở rộng `capabilities`. Trả 403 nếu người gọi không có Viewer, Editor hay Owner.
5. **UI kit**: PBIS sao chép `Prodev.ControlCentre/ui-kit` như các app khác. Không cần A-PF thay đổi gì.

## Việc cần bên nhận làm

- A-PF: cập nhật `app-catalog.json` lên 1.2.0 kèm changelog, `ADMIN_ACCESS.md` (thêm dòng PBIS), cấu hình IIS/Nginx DEV và hướng dẫn deploy, ô app và bộ chuyển app.
- Chủ sản phẩm (**để sau**, chốt 2026-12-11: làm DEV trước, Entra thật tính sau):
  - Tạo app registration và app role trên Entra thật, gán `PBIS.Owner` cho Founder.
  - Cấp secret DEV qua SharedSecretVault cho API key AI (không gửi qua tin nhắn).
- Trong lúc chờ: A-PB chạy P1 bằng **DevAuth** (chỉ Development), người dùng giả `Founder (DEV)` có `PBIS.Owner` + `PBIS.PayrollViewer`, dữ liệu mẫu giả. A-PF chưa cần làm gì gấp; mục app-catalog/IIS có thể làm khi A-PB gửi handoff P1.

## Cách kiểm và kết quả

- Contract PBIS: `python docs/PBIS_Design_v0.4.1/tools/validate_contracts.py` → 4 dòng PASS (đã chạy 2026-12-11, nhánh `task/PB-P0-design-lock`).
- Sau khi A-PF làm xong:
  - Portal hiện ô PBIS cho người có Viewer, Editor hoặc Owner. Người chỉ có PayrollViewer không thấy ô.
  - `GET /api/pbis/v1/me` trên DEV trả 200 kèm roles; không có role thì trả 403.
  - A-PB gửi `consumer-report` sau khi chạy với Entra thật.
