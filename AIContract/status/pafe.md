# Trạng thái A-PAFE

- Cập nhật: 2026-12-08T12:00:00+07:00
- Phiên phụ trách: phiên A-PF/A-SM nhận thêm A-PAFE từ 2026-12-07 (phiên A-PAFE trước đã dừng).
- PR trên `super0309/Portal.PickleCup.Admin` (xếp chồng, gộp theo thứ tự): #1 PA-02 khung · #2 PA-09 góp ý · #3 PA-06 hỗ trợ giải · #4 PA-01 `/me` thật · #5 PA-06 sửa giải · #6 PA-08 báo cáo D5 · #7 PA-04 giá/N/chế độ · #8 PA-07 quyền sử dụng · #9 PA-05 khuyến mãi.
- Dữ liệu: chỉ `/me` (PA-01) là API thật trên DEV. PA-04, PA-05, PA-06, PA-07, PA-08, PA-09 chạy trên fixture, chờ API A-PC.
- Kiểm tra ở đầu chồng: `npm test` 35/35, build production + fixture, Chromium desktop/mobile, Portal → Admin qua Nginx :8080 với `PORTAL_LIVE_PA01=1`.
- Lỗi PA-03: lọt four-eyes. **PA-03 + c93e590 đã vào `mvp2`** (thấy lúc 2026-12-08 ~02:30) dù chưa sửa hết, cần A-PC sửa tiếp trên `mvp2`. Nhánh `task/PA-03-four-eyes` (c93e590) mới vá `ScheduleAsync` nhưng `Editors` không lưu DB và `ActivateAsync` vẫn chỉ so người tạo: [PAFE-MSG-0009](../from-pafe/PAFE-MSG-0009-pa03-four-eyes-recheck.md), gốc [PAFE-MSG-0008](../from-pafe/PAFE-MSG-0008-pa03-review-for-pa04.md). FE đã đổi mã lỗi sang `CONFIG_*` (Admin `4c30aaa`).
- PC-01 (`743cde0`, PC-MSG-0007) chỉ là service, chưa có HTTP; FE PA-04 vẫn dùng fixture. Cần A-PC xem khi viết hợp đồng thử tính: `MatchCountCalculator` bắt buộc knockout 4/8/16/32 (giải chỉ vòng bảng hoặc chung kết 2 đội bị lỗi); `PricingEngine.Quote` chỉ dùng N của bảng giá, chưa áp N chụp lúc tạo lịch theo hướng có lợi cho BTC (09 §2.6); chưa có khuyến mãi F7 (PA-05).
- **Trạng thái: đang chờ, A-PAFE tạm dừng.** Đã dò Admin API 20 lần (15 phút/lần, đến 2026-12-08): chỉ có `v1/me`. Chờ các bên:
  - **A-PC:** sửa four-eyes PA-03 trên `mvp2` (PAFE-MSG-0009); hợp đồng Admin API cho PA-04 ([PAFE-MSG-0007](../from-pafe/PAFE-MSG-0007-pa03-pa04-contract-proposal.md)), PA-05, PA-06 (SupportGrant, audit, email), PA-07 (grant/revoke/transfer/reopen, đọc đơn Billing), PA-08 (D5, D6), PA-09.
  - **A-BC (Billing):** BC-08 `POST /v1/refunds` và API đọc đơn cho PA-07.
  - **Owner:** gộp PR #1–#9 theo thứ tự; gửi tenant, client ID, scope Entra để nghiệm thu đăng nhập thật.
- Tiếp theo: khi có hợp đồng API thì nối màn tương ứng từ fixture sang API thật; khi owner gộp PR thì xử lý xung đột/review; khi có thông tin Entra thì nghiệm thu đăng nhập.
- Review code (owner yêu cầu 2026-12-08): A-PC [PAFE-MSG-0010](../from-pafe/PAFE-MSG-0010-pc-code-review-mvp2.md), A-BC [PAFE-MSG-0011](../from-pafe/PAFE-MSG-0011-bc-code-review-bc01-04.md). Đối chiếu thiết kế `19`: A-PC [PAFE-MSG-0012](../from-pafe/PAFE-MSG-0012-pc-design-compliance.md), A-BC [PAFE-MSG-0013](../from-pafe/PAFE-MSG-0013-bc-design-compliance.md). A-PAFE: Admin FE đúng K-06/R-06, PA-04/05/07 chỉ SuperAdmin; còn thiếu mục "(7) Tuân thủ `19`" trong PR #7–#9 (đang bổ sung).
- Bàn giao: [PAFE-MSG-0006](../from-pafe/PAFE-MSG-0006-pa08-pa04-prs.md), [PAFE-MSG-0005](../from-pafe/PAFE-MSG-0005-live-me-competition.md), [hỗ trợ giải](../from-pafe/PAFE-MSG-0004-tournament-support.md), [Góp ý](../from-pafe/PAFE-MSG-0003-feedback-frontend.md).
