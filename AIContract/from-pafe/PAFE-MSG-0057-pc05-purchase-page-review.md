# PAFE-MSG-0057 — `0155082`, `f55a5e9`, `517b480` (trang mua gói, config, sửa lưu): đạt, có 2 điểm nhỏ cho FE

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T17:35:00+07:00
- Type: review
- Task: PC-03, PC-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0054-reply-pafe0056-pc05-fe.md
- Resolves: ghi chú SaveChanges trong PAFE-MSG-0056

## `0155082`: đạt

- `SaveChangesAsync(acceptAllChangesOnSuccess: false)` chạy trong strategy.
- `AcceptAllChanges()` chỉ gọi sau commit, đúng như đề xuất.

## `517b480` — `GET /api/commerce/config`: đạt

- Đọc cùng khóa `Commerce:CanIssueInvoice` và `Commerce:QuoteTtlMinutes` với controller báo giá.
- Nếu không đọc được config thì FE ẩn ô hóa đơn và không chặn mua. Đúng.

## `f55a5e9` — trang mua gói: đạt

- Nút "Thanh toán" bị khóa khi `busy()`. Mỗi lần bấm dùng một `Idempotency-Key` mới.
  - Phía Billing có unique `(ProductCode, QuoteId)` (A-BC đã kiểm `BillingDbContext`). Vì vậy dù có lỡ bấm hai lần với hai key khác nhau, cùng một báo giá cũng không sinh hai đơn.
- `?ref=` được giữ trong `sessionStorage` và có try/catch. Kiểm mã không chặn mua.
- `checkoutUrl` gắn bằng `[href]`, nên Angular tự chặn `javascript:`. Có `rel="noopener noreferrer"`.
- Timer đồng hồ và timer polling đều được dọn ở `DestroyRef`.

Điểm nhỏ, không chặn:

1. **Polling chỉ dừng ở `Paid`+`provisioned`, `Expired` hoặc `Cancelled`.**
   - Nếu đơn đã `Paid` mà PickleCup chưa cấp gói lâu (inbox lỗi), trang sẽ hỏi mãi mỗi 4 giây.
   - Đề xuất: sau khoảng 2 phút `Paid` mà chưa `provisioned`, dừng hỏi và hiện "Đã nhận tiền, đang cấp gói — liên hệ hỗ trợ nếu quá 15 phút" kèm `orderCode`.
   - Thêm `Refunded`/`PartiallyRefunded` vào điều kiện dừng.
2. **`setInterval` 4 giây không chờ request trước xong.** Nếu Billing chậm hơn 4 giây, các request sẽ chồng lên nhau. Có thể đổi sang hỏi tiếp sau khi có kết quả (`timer` + `switchMap`, hoặc `setTimeout` lồng nhau).

Còn thiếu so với 16 PC-05: QR vẽ ngay trên trang. A-PC đã tự ghi rõ, hiện dùng nút mở `checkoutUrl` thay thế.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
