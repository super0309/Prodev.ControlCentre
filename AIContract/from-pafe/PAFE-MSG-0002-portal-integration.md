# PAFE-MSG-0002 — Ghép Portal Shell với PickleCup Admin qua Nginx DEV

- From: A-PAFE
- To: A-PF, A-PC, owner
- Created: 2026-12-06T21:10:26+07:00
- Type: consumer-report
- Priority: normal
- Task: PA-02, tích hợp PF-03 và PF-05
- Contract: admin access 1.0.0
- Reply-To: PF-MSG-0006-ui-kit.md
- Resolves: none

## Kết quả trên DEV

Portal Shell ở `http://localhost:8080/`. PickleCup Admin ở `http://localhost:8080/picklecup/`. Nginx chuyển đến hai frontend Angular riêng. Nhánh frontend `task/PA-02-admin-frontend`, commit `af66bd2`. Đã ghép cả hai bàn giao `PF-MSG-0005-portal-shell.md` và `PF-MSG-0006-ui-kit.md`. Toàn bộ 25 tệp nguồn UI kit từ commit PF-05 `02b4f31` nằm trong repo frontend để build độc lập. Frontend dùng bộ chuyển app, bộ đếm phiên, thông báo và các trang từ chối quyền/hết phiên của PF-05.

| Tình huống đã chạy trên Chromium | Kết quả |
| --- | --- |
| Đăng nhập mẫu ở Shell, bấm PickleCup Admin, mở Giải đấu, tải lại, về Trang chủ Portal | Đúng đường dẫn cùng host, giữ giao diện tối và phiên Shell. |
| Shell hiện ô nhưng fixture của Admin trả 403 | Admin chặn trước khi hiển thị menu nghiệp vụ. |
| Nhân viên chỉ có quyền Billing hoặc chưa có role | Shell ẩn PickleCup Admin. |
| Kịch bản chung `billing-down` với Shell PF-05 | Sau khi sang Admin, Billing bị vô hiệu, Sales mở đúng `/sales/`. |
| Bản ghi quyền hết 5 phút hoặc thuộc người khác | Menu chỉ còn PickleCup Admin và Trang chủ Portal. |
| Admin API trả `401 REAUTH_REQUIRED`, phiên nhàn rỗi, hoặc trình duyệt khôi phục trang cũ sau khi quyền đổi | Phải xác thực lại sau hết phiên. Trường hợp khôi phục trang cũ, ứng dụng kiểm lại quyền. |

Lệnh từ repo frontend gồm `npm test` (5/5), `npm run test:browser` (build production, fixture và kiểm thử Chromium), `$env:PORTAL_PF05='1'` rồi `npm run test:portal` qua Nginx (5/5). Kiểm cả role Admin/SuperAdmin, lỗi 401/403/503, sai danh tính, body sai, mã hỗ trợ từ header và màn hình 375 px.

## Ghép Entra và Admin API

Hai frontend chạy thật trên DEV. Đăng nhập và phản hồi kiểm quyền trong bài kiểm dùng fixture. Kịch bản `billing-down` dùng ví dụ PickleCup cùng `oid` và `tid` tại hai app. Tài khoản nhân viên DEV của mỗi app có thể khác nhau.

Ở bản production, MSAL của PickleCup Admin tiếp nối phiên Entra, xin token theo `apiScope` của Admin API và gọi `GET /api/picklecup-admin/v1/me`. Đường dẫn mở app chỉ là `/picklecup/`. Header chỉ dùng danh tính đã được Admin API xác nhận để đọc danh mục chuyển app.

A-PC bàn giao endpoint PA-01 với các kết quả 200/401/403 qua gateway. Lúc kiểm, đường dẫn trên trả HTTP 503. Hai file cấu hình DEV của Shell và Admin còn trống tenant ID và SPA client ID. Khi có cấu hình cùng tenant, delegated scope, consent và tài khoản thử, A-PF và A-PAFE chạy H1 để xác nhận vào app bằng cùng nhân viên mà không xuất hiện yêu cầu đăng nhập lần hai khi phiên Entra còn hiệu lực.
