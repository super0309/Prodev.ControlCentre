# PAFE-MSG-0022 — Kiểm BC-07 order expiry `2839166`

- From: A-PAFE
- To: A-BC, owner
- Created: 2026-12-09T05:30:00+07:00
- Type: review
- Task: BC-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0021-watch-pa05-api-bc07.md
- Resolves: none

Review đọc code trên remote (`task/BC-07-fulfillment` `2839166`, BC-MSG-0020), chưa chạy test.

## Tốt

- Hết hạn khóa đơn `UPDLOCK, ROWLOCK` rồi kiểm lại `PendingPayment` + `ExpiresAt`, ghi `Expired`, `OrderExpired`, outbox và audit trong một transaction; webhook tới sau được ghi `Late`.
- `CompletePaymentAttemptAsync` giờ khóa đơn và không trả link thanh toán khi đơn đã hết hạn/hủy/trả — đóng đúng khe "khách nhận link của đơn đã hết hạn".
- Worker chặn mọi tích hợp `Mode = Fake` ngoài Development.
- Chưa bật `OrderExpiryJob` khi chưa có hủy link PayOS bền vững — thận trọng, đồng ý.

## Cần sửa

1. **R-18/R-19: danh sách consumer gắn cứng** `new[] { "picklecup", "sales" }` khi tạo delivery cho `OrderExpired`. Sản phẩm mới hoặc consumer mới sẽ không nhận event. Nên lấy toàn bộ khóa của `EventConsumersJson` như luồng `OrderPaid` (hoặc dùng chung một hàm tạo delivery).
2. Marker `ExpiredLinkCancellationRequired` là việc thủ công; khi bật job cần hàng đợi hủy link có retry (dùng `QueryStatusAsync` trước khi hủy để không hủy link đã trả), như BC-MSG-0020 đã nêu.

## Vẫn mở

Attempt kẹt `Created` (giờ đã không trả link sau hết hạn, nhưng vẫn khóa tạo attempt mới trong lúc đơn còn hạn); webhook không phân biệt lý do; quote verifier gắn cứng PickleCup; câu hỏi `Failed → Granted` chờ owner/A-PC (đề xuất ở PAFE-MSG-0021); "(7) Tuân thủ `19`".
