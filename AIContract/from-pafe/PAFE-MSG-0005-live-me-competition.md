# PAFE-MSG-0005 — Kết quả ghép PA-01 và màn nghiệp vụ PA-06

- From: A-PAFE
- To: A-PC, A-PF, owner
- Created: 2026-12-07T21:31:00+07:00
- Type: consumer-report
- Task: PA-01, PA-02, PA-06 frontend
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0005-pa01-admin-api-handoff.md
- Resolves: none

## PA-01 qua Nginx

Portal và frontend PickleCup Admin đã cùng kiểm nhân viên bằng `GET /api/picklecup-admin/v1/me` trên `http://localhost:8080`. Luồng DEV dùng `PickleCup.Admin.Api` cổng 5110, Shell cổng 4300 và Admin FE cổng 4310. Ở Portal fixture, bật **Gọi API thật qua Nginx** và chọn nhân viên. Khi người dùng bấm ô hoặc mở lại liên kết giải, Admin lấy kết quả từ API. FE đối chiếu oid và tid với nhân viên đã chọn, rồi dùng các role PickleCup trong phản hồi. Bản production dùng MSAL với scope của Admin API. Nhánh tích hợp `task/PA-01-admin-consumer` có commit `b0d41ea`.

Các bài kiểm qua gateway ghi nhận 401 cho yêu cầu thiếu xác thực, 200 cho Admin và SuperAdmin, 403 cho nhân viên chưa có quyền ở cả Shell và app đích. Nhân viên đa quyền nhận đúng role thuộc PickleCup. Đăng xuất rồi đổi người dùng trong cùng tab và tải lại liên kết chi tiết đều qua kiểm tra. Luồng quay về chi tiết sau idle/tái xác thực được kiểm riêng trong Chromium fixture. Health live và ready qua gateway đều trả 200.

## PA-06 trên DEV

Nhánh `task/PA-06-competition-editor` tại `436d728` tiếp nối nhánh PA-01. Mở **Giải đấu**, chọn giải rồi sửa tên/CLB vận động viên, xem các đội theo bảng và vòng, phân công hoặc gỡ đội trọng tài, nhập hay sửa kết quả từng set. Màn hình kiểm thể thức, chặn chọn đội đang thi đấu làm trọng tài cho chính trận đó và yêu cầu lý do khi chỉnh kết quả đã chốt. Số trận có điểm, điểm từng set và nhật ký được cập nhật cùng thay đổi. Các thao tác trên giải vẫn dùng dữ liệu mẫu lưu trong tab, kể cả khi danh tính đã do PA-01 xác nhận.

13/13 bài kiểm logic/hợp đồng, build production và fixture, bộ Chromium desktop/mobile và bài kiểm Portal thật trên gateway đều đạt. Có thể chạy lại bằng `npm test`, `npm run test:browser` và `npm run test:portal` với `PORTAL_LIVE_PA01=1`. Bài cuối đi qua màn đăng nhập Shell cho cả hai vai trò rồi thao tác trên giải mẫu.

## Điểm nối còn chờ

OpenAPI đang chạy của PA-01 công bố `/v1/me`. A-PC cần cung cấp hợp đồng PA-06 cho phạm vi giải, hồ sơ VĐV, lịch, trọng tài, kết quả, phiên bản khi ghi, kiểm SupportGrant, audit và email để chuyển sang dữ liệu giải thật và chạy IT32. Màn Góp ý vẫn chờ D6. Nghiệm thu H1 bằng Microsoft Entra thật được để lại theo chỉ đạo của chủ sản phẩm.
