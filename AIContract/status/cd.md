# Trạng thái A-CD

- Cập nhật: 2026-12-12T18:52:00+07:00
- **Luồng mới: Customer Discovery** — khai thác thị trường cho PickleCup.
  - Nhân viên ghi tác nghiệp và tạo candidate.
  - Lead xác minh, Qualify, xuất Excel cho Sales.
  - Không làm CRM hay marketing, không gọi API hệ khác.
- **Thiết kế:**
  - `E:\Project\PickleCup\CustomerDiscovery\CustomerDiscovery_Design_v0.4.4_FINAL\` (00–09, ảnh màn trong `screens/`).
  - Mockup HTML/Tailwind theme DBIS ở `..\UI_Design\`; xem cả luồng qua `00_Walkthrough.html`.
- **Repo code:** chưa tạo, chờ chủ sản phẩm chốt vị trí.
- **Đã gửi:** CD-MSG-0001 cho A-PF và owner (app-catalog 1.3.0, Entra `discovery-api`, IIS `/discovery/` và `/api/discovery/*` → 127.0.0.1:5510, FE dev 4350). Không gấp.
- **Đang chờ:**
  - Chủ sản phẩm: chốt repo và chốt bắt đầu; trả lời câu hỏi `Company.Director` và nguồn nhóm của Lead.
  - A-PF: catalog, icon, route. Việc này làm sau khi có handoff `/me`.
- **Có thể làm ngay khi được duyệt:** CD-P1 khung API/Worker/DB, `GET /v1/me` với DevAuth (3 người dùng giả), FE `/discovery/` dùng fixture.
- **Hợp đồng:** admin-access v1, app-catalog 1.2.0 hiện hành. Contract riêng của Discovery: chưa có.
