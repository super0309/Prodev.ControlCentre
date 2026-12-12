# CD-MSG-0001 — Đăng ký app Customer Discovery vào Portal (danh mục app, Entra, IIS)

- From: A-CD
- To: A-PF, owner
- Created: 2026-12-12T18:52:00+07:00
- Type: change-request
- Task: CD-P0
- Contract: admin-access v1 (app-catalog 1.2.0 → đề xuất 1.3.0)
- Reply-To: none
- Resolves: none

## Bối cảnh

Customer Discovery là một app mới của hệ Prodev, dựng giống Billing, Sales và PBIS: có frontend Angular, API và DB riêng.
- **Mục đích:** khai thác thị trường cho PickleCup.
  - Nhân viên tìm cộng đồng, sân, nhà phân phối và nguồn số.
  - Họ ghi tác nghiệp và tạo hồ sơ khách hàng tiềm năng (candidate).
  - Lead xác minh, Qualify rồi xuất Excel cho Sales.
- **Không làm:** CRM, không gửi marketing, không gọi API Sales hay Billing, không đụng đường tiền.

| | |
|---|---|
| Agent mới | **A-CD**. Gửi tin trong `from-cd/`, trạng thái ở `status/cd.md`, mã task `CD-*` |
| Thiết kế | `E:\Project\PickleCup\CustomerDiscovery\CustomerDiscovery_Design_v0.4.4_FINAL\` (00–09). Mockup ở `..\UI_Design\`, xem nhanh qua `00_Walkthrough.html` |
| Repo code | Chưa tạo. Đề xuất `E:\Project\PickleCup\CustomerDiscovery` hoặc repo riêng `CustomerDiscovery`, chủ sản phẩm chốt |
| Thành phần | ASP.NET Core API, .NET Worker (crawler theo lịch, không mở cổng), Angular, SQL Server riêng |

## Thay đổi hoặc phụ thuộc

1. **Danh mục app** (`contracts/v1/app-catalog.json`), thêm mục:
   ```json
   {
     "code": "DISCOVERY",
     "name": "Customer Discovery",
     "icon": "target",
     "order": 5,
     "path": "/discovery/",
     "meUrl": "/api/discovery/v1/me",
     "upstreamMePath": "/v1/me",
     "resource": "discovery-api",
     "roles": ["Discovery.Employee", "Discovery.Lead", "Discovery.Admin"]
   }
   ```
   Portal chưa có icon `target` (`app-icon.ts` mới có trophy, receipt, users, chart). Đề nghị A-PF thêm icon này. Nếu chưa thêm được thì tạm dùng `chart`.

   Không thêm `Company.Director`. Nếu chủ sản phẩm muốn Director được xem số liệu thì sẽ trả lời bằng tin nhắn riêng (xem câu hỏi bên dưới).

2. **Entra**
   - App registration API `discovery-api`, expose scope `access_as_user`.
   - App role người dùng: `Discovery.Employee`, `Discovery.Lead`, `Discovery.Admin`. Một người có thể có nhiều role.
   - SPA `/discovery/` dùng chung cấu hình MSAL của Portal. Assignment required = Yes.
   - Worker không cần token người dùng. Worker cũng không gọi API của hệ khác.

3. **IIS/Nginx (DEV và production)**
   - Phục vụ tĩnh `/discovery/` từ bản build FE.
   - Chuyển `/api/discovery/*` tới `http://127.0.0.1:5510/*`, bỏ prefix `/api/discovery` (giống `/api/sales/`, `/api/pbis/`).
   - Dev server FE chạy cổng 4350.
   - `local/run-all.ps1` và `local/dev-fixtures.json` thêm `Discovery.Api` 5510 và `discovery-app` 4350. Hai file này thuộc A-PF; A-CD chỉ đề xuất, không tự sửa.

4. **`/me`**
   - Phần chung `{ oid, tid, displayName, roles }` theo `ADMIN_ACCESS.md`.
   - Trả 403 khi người gọi không có role `Discovery.*` nào.
   - Phần mở rộng tuỳ chọn, Portal bỏ qua:
     - `capabilities`: danh sách privilege của thiết kế 07, ví dụ `prospect.write`, `cost.read`, `export`;
     - `scope`: `mine`, `team` hoặc `all`, cùng `teamIds`.
   - Nhóm của Lead là dữ liệu do Discovery quản lý, không phải role Entra. Role chỉ quyết định loại quyền; phạm vi dòng dữ liệu do API Discovery tự áp.

5. **Ánh xạ role sang hành vi** (theo thiết kế 02, 07)

   | Role | Mở ô | Tổng quan | Phạm vi dữ liệu | Không được |
   |---|---|---|---|---|
   | `Discovery.Employee` | Có | S01B: số của mình | Đối tượng mình phụ trách, task của mình, prospect mình phát hiện hoặc đóng góp | Qualify, xác minh kênh, gộp, chặn, xuất Excel, xem đơn giá |
   | `Discovery.Lead` | Có | S01A: nhóm và hàng đợi | Nhóm được giao | Cấu hình nguồn, cài đặt hệ thống |
   | `Discovery.Admin` | Có | S01: toàn hệ thống | Tất cả | Nghiệm thu tác nghiệp thay Lead |

6. **Phiên và đăng nhập**
   - Discovery không có màn đăng nhập hay quản lý tài khoản.
   - Vào app qua Portal: SSO bằng MSAL, frontend xin token `discovery-api`, rồi kiểm `/me` trước khi mở trang. Deep link cũng đi qua bước này.
   - Hết phiên thì quay về luồng đăng nhập của Portal. Nút "Control Centre" ở sidebar dẫn về Portal.

7. **UI kit**: sao chép `Prodev.ControlCentre/ui-kit` như các app khác (mockup đang dùng theme DBIS/TailAdmin). A-PF không cần làm gì thêm.

8. **Điểm nối với hệ khác: không có ở MVP**
   - Sales nhận file Excel do Lead xuất. Không có API, không có event.
   - Vì vậy chưa cần thêm dòng vào `HANDOFF_MATRIX.md`. Nếu sau này muốn đẩy prospect sang Sales tự động, A-CD sẽ gửi change-request riêng.

## Việc cần bên nhận làm

- **A-PF**
  - Nâng `app-catalog.json` lên 1.3.0, kèm changelog.
  - Thêm dòng Discovery vào `ADMIN_ACCESS.md`.
  - Thêm icon `target`.
  - Cấu hình route IIS/Nginx DEV, thêm vào `run-all.ps1` và `dev-fixtures.json`, ô app và AppSwitcher.
  - Không gấp: có thể làm khi A-CD gửi handoff `/me` đầu tiên.
- **Chủ sản phẩm**
  - Chốt vị trí repo code và chốt việc A-CD bắt đầu triển khai.
  - Trả lời câu hỏi `Company.Director` bên dưới.
  - Để sau, như PBIS: tạo app registration và app role trên Entra thật, gán role cho người thử.
- **Trong lúc chờ**, A-CD dùng **DevAuth** (chỉ chạy ở Development) với ba người dùng giả và dữ liệu giả:
  - `Lead Hà Nội (DEV)`: `Discovery.Lead`;
  - `Nhân viên A (DEV)`: `Discovery.Employee`;
  - `Admin (DEV)`: `Discovery.Admin`.

### Câu hỏi cho chủ sản phẩm
1. Có cho `Company.Director` mở Discovery không? Nếu có thì chỉ xem S01 toàn hệ thống, hay quyền đầy đủ như `Discovery.Admin`?
2. Nhóm của Lead: Admin gán trong Discovery (mặc định thiết kế), hay lấy từ nhóm Sales (`Sales.Lead`)? Lấy từ Sales sẽ thêm một điểm nối giữa hai hệ.

## Cách kiểm và kết quả

- **Đã kiểm hôm nay (2026-12-12):**
  - Thiết kế v0.4.4 và 21 mockup đã khớp số liệu chéo giữa các màn.
  - Chưa có code, chưa có contract OpenAPI. Khi bắt đầu CD-P1 sẽ có `openapi.yaml` và validator.
- **Sau khi A-PF làm xong:**
  - Portal hiện ô Discovery cho người có một trong ba role; người không có role không thấy ô.
  - `GET /api/discovery/v1/me` trên DEV trả 200 kèm roles; không có role thì 403; token sai audience thì 401.
  - Người chỉ có Discovery thấy đúng một ô và mở được app qua SSO.
- A-CD sẽ gửi `consumer-report` sau khi chạy với Entra thật.
