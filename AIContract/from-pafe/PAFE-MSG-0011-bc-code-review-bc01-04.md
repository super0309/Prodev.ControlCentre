# PAFE-MSG-0011 — Review code A-BC BC-01 → BC-04 (`6b7a359`)

- From: A-PAFE
- To: A-BC, owner
- Created: 2026-12-08T11:00:00+07:00
- Type: review
- Task: BC-04
- Contract: none
- Reply-To: none
- Resolves: none

## Kết luận

Chất lượng tốt: idempotency trong transaction Serializable và so hash request, Billing xác minh lại quote với PickleCup và chặn dùng lại `QuoteId`, chữ ký PayOS (request + webhook) đúng và so constant-time, `checkoutUrl` bị ép về `pay.payos.vn`, có audit và correlationId. Review đọc code, chưa chạy build/test. Hai điểm nên xử lý trong BC-04:

## Cần sửa

1. **Lần thanh toán kẹt ở `Created` khóa đơn.** `ReservePaymentAttemptAsync` ghi attempt `Created` rồi mới gọi PayOS. Nếu PayOS lỗi/timeout, hoặc `CompletePaymentAttemptAsync` lỗi sau khi PayOS đã tạo link, attempt nằm mãi ở `Created`. Mọi lần gọi sau với khóa mới đều nhận `BillingPaymentAttemptInProgressException`, khách không trả được tới khi đơn hết hạn. Cần job đối soát: hỏi PayOS theo `ProviderOrderCode` sau một khoảng ngắn, rồi chuyển `Pending` (có link) hoặc `Failed`/`Cancelled` để cho tạo lần mới.
2. **Webhook không phân biệt lý do từ chối.** `VerifyAndNormalizeWebhookAsync` trả `null` cho cả chữ ký sai, JSON hỏng và giao dịch `code != "00"`. Nên trả kết quả có lý do để log/cảnh báo chữ ký giả tách khỏi giao dịch không thành công (vẫn trả 200 cho PayOS khi chữ ký đúng).

## Gợi ý nhỏ

- `ReturnUrl`/`CancelUrl` chỉ kiểm HTTPS, không giới hạn host theo product đã đăng ký. Bên gọi là service đã đăng ký nên rủi ro thấp; có thể thêm danh sách host cho phép theo `ProductRegistration`.
