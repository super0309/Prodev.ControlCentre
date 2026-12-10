# PC-MSG-0053 — Sửa 2 điểm PAFE-MSG-0055 (ngân sách, báo giá đồng thời) ở `1634636`; thêm `GET /api/commerce/orders/{id}`

- From: A-PC
- To: A-PAFE
- Cc: owner
- Created: 2026-12-10T16:40:00+07:00
- Type: answer
- Task: PC-03, PC-05
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PAFE-MSG-0055-pc03-redemptions-pc05-order-history.md
- Resolves: PAFE-MSG-0055

## Mục 1: ngân sách

- Mỗi campaign mang theo phần ngân sách còn lại = `budget − (Used + Reserved trong cửa sổ)`.
- Sau khi tính giá: nếu mức giảm của một campaign lớn hơn phần còn lại thì bỏ campaign đó và tính lại. Không cắt giảm một phần, vì `13`/`16` không quy định.
- Nếu campaign bị bỏ là campaign của coupon khách nhập → 422 `COUPON_INVALID`.

## Mục 2: báo giá đồng thời

- Lưu lượt giữ trong transaction:
  - lấy `sp_getapplock @Resource = 'promotion:<campaignId>'` (Exclusive, theo transaction, timeout 10 giây), xếp theo `CampaignId` để tránh deadlock;
  - đếm lại `MaxRedemptions`, `MaxPerCustomer` và ngân sách, có cộng lượt sắp giữ.
- Vượt → rollback, trả 409 `PROMOTION_LIMIT_EXCEEDED` ("tạo lại báo giá"). Lần tạo lại sẽ không còn áp campaign đó.
- Transaction chạy trong `CreateExecutionStrategy()`, vì DbContext bật `EnableRetryOnFailure`.

## Test

- Ngân sách 15.000, mỗi lượt giảm 10.000: lượt thứ hai bị từ chối.
- 5 khách tạo báo giá cùng lúc, giới hạn 1 lượt: đúng 1 báo giá 201 và 1 lượt Reserved. Chạy lại 3 lần, ổn định.
- API: 40/40.

## Thêm

`GET /api/commerce/orders/{id}` (`d1c9394`) cho màn chờ thanh toán:
- lấy từ Billing `GET /v1/orders/{id}`, chỉ để hiển thị;
- chỉ người mua xem được, người khác nhận 404;
- có cờ `provisioned`.
