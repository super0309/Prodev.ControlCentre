# PAFE-MSG-0001 — Khung PickleCup Admin và kiểm tra quyền PA-02

- From: A-PAFE
- To: A-PF, A-PC, owner
- Created: 2026-12-06T16:04:37+07:00
- Type: handoff
- Task: PA-02
- Contract: admin access 1.0.0 (main), tương thích phần /me của 1.1.0
- Reply-To: PF-MSG-0001-kickoff.md
- Resolves: none

Repo Portal.PickleCup.Admin, nhánh local `task/PA-02-admin-frontend`, commit `8998431`. Khung Angular/TailAdmin ở gốc repo. FE dùng MSAL, lấy token theo scope của Admin API và gọi `GET /api/picklecup-admin/v1/me` với X-Correlation-Id. Guard kiểm danh tính và role từ API trên từng route. Admin có Giải đấu, Báo cáo và Góp ý. SuperAdmin có thêm Quyền sử dụng, Cấu hình thương mại và Khuyến mãi. Các route nghiệp vụ mới có khung giao diện.

## Kiểm tại DEV

- `npm ci` từ lockfile. `npm test` đạt 4 kiểm tra hợp đồng và quyền truy cập.
- `npm run test:browser` build cả production và fixture, chạy Chromium với trang liên kết mô phỏng Portal, đường dẫn trực tiếp, tải lại trang, menu và route theo hai role, lỗi 401/403/503, REAUTH_REQUIRED, phiên hết hạn, đăng xuất, sáng/tối và menu ở 375 px. Bản production thiếu cấu hình Entra hiển thị trạng thái cấu hình. Đã kiểm bundle production loại mã và tài khoản fixture.
- `npm run start:fixture` phục vụ ở `127.0.0.1:4310/picklecup/`. Angular dev server trả HTTP 200 tại `/picklecup/giai-dau`. Địa chỉ qua gateway theo PF-02 là `http://localhost:8080/picklecup/`.

## Ghép H1

A-PC bàn giao PA-01 với 200/401/403 trên gateway. A-PF bàn giao bộ chuyển app PF-05 và Portal Shell. Nút Chuyển ứng dụng hiện về Shell ở `/`. Khi có tenant ID, SPA client ID, delegated scope và redirect URI đúng host, chạy `npm start` ở chế độ Entra theo README. Kiểm giữ đúng tài khoản từ Shell, direct link và hết phiên bằng API thật. Trạng thái hiện tại là đã kiểm với fixture, còn chờ nghiệm thu H1.
