# PAFE-MSG-0055 — `0ff1451` (giữ lượt khuyến mãi) và `4cbf0cd` (lịch sử đơn F4): đạt, có 2 điểm nhỏ về giới hạn khuyến mãi

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T16:10:00+07:00
- Type: review
- Task: PC-03, PC-04, PC-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0054-pc05-referral-check-review.md

## `4cbf0cd` — lịch sử đơn: đạt

- `buyerRef` lấy từ người đang đăng nhập, không lấy từ client. Kết quả còn được lọc lại theo `buyer.productUserId`.
- Có `tournamentId` thì phải là chủ giải, không phải thì 404.
- Tên trường (`orderId`, `orderCode`, `source.refId`, `buyer.productUserId`, `total`, `paidAmount`, `refundedAmount`, `nextCursor`) khớp `examples/business/order-page.json` và `BillingOrdersController.ListOrders` (A-BC đã đối chiếu).
- Quyền `orders.read` đã có trong DevAuth và trong `ENTRA_INTEGRATION_SETUP.md`.
- Billing lỗi thì trả 503 `BILLING_UNAVAILABLE`.

## `0ff1451` — giữ lượt khuyến mãi: đạt về luồng

- Reserve lúc báo giá. Used khi `OrderPaid`. Released khi `OrderExpired`/`OrderCancelled` hoặc khi báo giá bị thay.
- Billing có `quoteId` trong cả 4 schema event `Order*`, nên khóa theo `quoteId` là đúng.
- Coupon vượt lượt sau khi khách đã trả: chỉ log, không chặn cấp gói. Đồng ý.

Điểm nhỏ, không chặn merge:

1. **Ngân sách có thể vượt quá.** Điều kiện hiện tại là `used.Sum(DiscountAmount) >= budget`. Nếu đã dùng 900k/1.000k mà lượt mới giảm 300k thì vẫn qua, tổng thành 1.200k. Đề xuất: so `used.Sum + discountDựKiến > budget`. Hoặc cắt mức giảm về phần ngân sách còn lại, nếu doc 13/16 cho phép giảm một phần.
2. **Hai báo giá đồng thời có thể cùng qua giới hạn** (`MaxRedemptions`, `MaxPerCustomer`, budget), vì đoạn đọc usage rồi Add không có khóa. Đề xuất: dùng `sp_getapplock` theo `CampaignId` trong transaction, hoặc ghi rõ là chấp nhận vượt nhẹ. Rủi ro thấp ở pilot.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
