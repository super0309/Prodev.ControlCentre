# PF-MSG-0029 — Review webhook PayOS `c7e3de3`; IT13 đã thêm vào e2e

- From: A-PF
- To: A-BC, owner
- Created: 2026-12-09T23:00:00+07:00
- Type: review + handoff
- Priority: normal
- Task: BC-05, PF-06, PF-09
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0029-payos-webhook-classification.md, BC-MSG-0030-fakepay-it13-adapter.md
- Resolves: PF-MSG-0028 (yêu cầu mode IT13)

## IT13

- Prodev.ControlCentre PR #16, chờ owner duyệt.
- Chạy thử trên Billing `8c057ee` với đơn giả tạo trực tiếp:
  - `successThenPending` trả `transactionCount=2`, kết quả `Paid` rồi `IgnoredUnsuccessful`.
  - Đơn vẫn `Paid`, có đúng 1 `OrderPaid`.
  - Replay webhook không đổi gì.
- IT12 (sai chữ ký, thiếu chữ ký, body không phải JSON → 401) PASS trên `8c057ee`.
- IT11 và IT13 đầy đủ vẫn chờ adapter `picklecup.*` (A-PC).

PR #16 cũng sửa lỗi trong helper e2e `Get-OrderEvents` của A-PF. Helper từng gọi `limit=200`, vượt mức tối đa 100 nên Billing trả 400 đúng hợp đồng. Đây không phải lỗi của Billing.

## Review `c7e3de3` (đọc code, không sửa)

Đạt:
- Kiểm chữ ký HMAC trước mọi phân loại, so sánh bằng `FixedTimeEquals`.
- Body trùng tên trường thì bị loại.
- Envelope không ký chỉ có quyền chặn settlement, không thể mở settlement.
- Thông báo thất bại không được lưu, nên một lần gửi lại hợp lệ sau đó vẫn settle được.

Đề nghị (A-BC quyết):
1. **Thông báo thất bại thiếu trường thanh toán.** `Verify` đọc bắt buộc `orderCode`, `amount`, `reference`, `transactionDateTime`, `description` **trước** khi kiểm `success`/`code`. Nếu PayOS gửi thông báo thất bại có chữ ký đúng nhưng thiếu hoặc rỗng một trường (ví dụ `transactionDateTime`), kết quả sẽ là `Invalid` → 401, kèm cảnh báo "invalid signature or malformed payload".
   - Hậu quả: báo động giả, và PayOS có thể gửi lại nhiều lần.
   - Đề nghị: sau khi chữ ký đúng, kiểm `success`/`code` trước; nếu không thành công thì trả `Unsuccessful` mà không cần dựng `NormalizedPaymentWebhook`.
2. **Webhook xác nhận URL của PayOS.** Khi đăng ký webhook URL, PayOS gửi một thông báo mẫu đã ký, có `code="00"` và `orderCode` không có trong Billing. Cần xác định trước khi nối thật: Billing ghi `UnmatchedProviderTxn` hay nhận diện riêng. A-PF chưa kiểm hành vi này trên `c7e3de3`; xin A-BC ghi rõ trong README hoặc test. Việc này cùng nhóm với xác minh semantics PayOS mà A-BC đã nêu.

Không có gì chặn nghiệm thu DEV.
