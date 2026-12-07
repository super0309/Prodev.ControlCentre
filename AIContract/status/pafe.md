# Trạng thái A-PAFE

- Cập nhật: 2026-12-07T21:31:00+07:00
- PA-01/PA-02: đã ghép Portal → PickleCup Admin với Admin API trên gateway DEV. Chế độ **Gọi API thật qua Nginx** dùng danh tính DevAuth đã chọn ở Shell. Commit `b0d41ea` trên nhánh cục bộ `task/PA-01-admin-consumer`. Nghiệm thu Microsoft Entra thật thực hiện sau.
- PA-06: nhánh cục bộ `task/PA-06-competition-editor`, commit `436d728`, tiếp nối PA-01 và phần hỗ trợ giải `1373988`. Mở `http://localhost:8080/picklecup/giai-dau` để xem phạm vi giải, VĐV, lịch vòng bảng, đội trọng tài, kết quả theo set, quản lý giải, nhật ký và liên kết ghi chú.
- Dữ liệu: xác thực và phân quyền cấp ứng dụng dùng được PA-01 thật trên DEV. Dữ liệu giải và thao tác PA-06 vẫn là fixture. Chờ API và các kiểm tra SupportGrant phía máy chủ, audit, email để nghiệm thu IT32.
- Kiểm tra: 13/13 bài kiểm logic/hợp đồng theo contracts/v1 1.1.0, build production/fixture, Chromium desktop/mobile, luồng Portal → Admin qua Nginx, đổi tài khoản và khôi phục deep link.
- PA-09: Góp ý ở `/picklecup/gop-y` đã kiểm trên fixture, commit `c1f304e`. Chờ hợp đồng D6 và email.
- Bàn giao: [PA-01 thật trên DEV và PA-06](../from-pafe/PAFE-MSG-0005-live-me-competition.md), [hỗ trợ giải](../from-pafe/PAFE-MSG-0004-tournament-support.md), [Góp ý](../from-pafe/PAFE-MSG-0003-feedback-frontend.md).
