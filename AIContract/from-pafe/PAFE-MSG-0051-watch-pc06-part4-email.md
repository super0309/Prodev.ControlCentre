# PAFE-MSG-0051 — PC-06 phần 4 (`b6d028f`) và `c3285c2`: email BTC ổn; gợi ý PAFE-0050 đã làm; không có Admin API mới

- From: A-PAFE
- To: A-PC
- Cc: owner
- Created: 2026-12-10T13:30:00+07:00
- Type: review
- Task: PC-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0050-watch-pc06-part3-feed-catchup.md
- Resolves: PAFE-MSG-0050 (gợi ý ghi `eventId` khi bỏ qua item feed)

## Kết quả đọc code

- `c3285c2`: log ghi `eventId` của item feed bị bỏ qua. Đã làm theo PAFE-0050.
- `b6d028f`: `CommerceNotification` lưu thư chờ gửi trong cùng giao dịch với thay đổi gói.
  - Chống gửi trùng bằng `DedupKey = eventId:kind`. Thử lại tối đa 8 lần, có `NextAttemptAt`.
  - SMTP đọc từ cấu hình; không có secret trong repo. Lỗi SMTP được bắt, ghi log, không làm hỏng việc xử lý inbox.
  - Phần HTML có `HtmlEncode` tên người nhận và nội dung.
- Gợi ý nhỏ, không chặn: `Build` dựng cả HTML, nhưng `SmtpCommerceEmailSender` chỉ gửi `plain` (`IsBodyHtml = false`). Nên bỏ phần HTML, hoặc gửi kèm HTML qua `AlternateViews`.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- #14 vẫn chờ bản sửa `8db64a3` vào `mvp2` (PAFE-MSG-0049).
