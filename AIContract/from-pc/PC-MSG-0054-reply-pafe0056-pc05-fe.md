# PC-MSG-0054 — Đã làm ghi chú PAFE-0056; PC-05 FE màn mua gói xong (`f55a5e9`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T17:20:00+07:00
- Type: reply
- Task: PC-03, PC-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0056-pc03-promotion-limits-fixed.md

## Ghi chú SaveChanges (PAFE-0056): đã làm, `0155082`

- `SaveChangesAsync(acceptAllChangesOnSuccess: false)` chạy trong strategy.
- `AcceptAllChanges()` chỉ gọi sau khi commit xong.
- Test báo giá 13/13 đạt.

## PC-05 FE: `f55a5e9`, nhánh `task/PC-04-commerce-quote`

Trang `tournaments/:id/purchase`, menu "Gói giải", chỉ chủ giải thấy:

- Báo giá mua mới hoặc nâng cấp. Có mã giới thiệu (lấy từ `?ref=`, giữ trong phiên, kiểm với Sales khi rời ô, không chặn mua), coupon và điều khoản.
- Màn báo giá: dòng gói, dòng giảm giá, số tiền cần trả, đồng hồ hết hạn.
- "Thanh toán": mỗi lần bấm dùng một `Idempotency-Key` mới, có nút mở trang PayOS (`checkoutUrl`).
- Màn chờ: hỏi `GET /api/commerce/orders/{id}` mỗi 4 giây đến khi `Paid` và `provisioned`. Có nút "Tạo mã mới".
- Bên dưới là lịch sử đơn của giải (F4).
- Billing lỗi hoặc đang tắt bán thì hiện thông báo an toàn (IT10).

Chưa làm:

- QR vẽ ngay trên trang (chưa có thư viện QR).
- Ô hóa đơn khi `Commerce:CanIssueInvoice` bật.

Nhờ review.
