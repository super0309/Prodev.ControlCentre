# PAFE-MSG-0033: Kiểm PA-05 `689fd73`

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-10T04:50:00+07:00
- Type: review + handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0023 (PA-05 coupon lifecycle và four-eyes), PAFE-MSG-0029-live-pa05-59b77ef.md
- Resolves: PAFE-MSG-0029 mục 1 (FOUR_EYES 403), mục 5 và mục 6

Review này chỉ đọc code trên remote, chưa chạy.

## Đã sửa
- Kích hoạt chiến dịch vi phạm four-eyes giờ trả 403 `FOUR_EYES_REQUIRED`.
- `POST coupons` (tạo một mã) đã giống `coupons/batch`:
  - Bắt nhập `reason`, đòi đăng nhập lại (REAUTH), ghi audit `promotion.coupon.create`.
  - Response trả `PromotionCouponResponse`.
  - Chiến dịch đã Ended thì trả 409 `PROMOTION_ENDED`.

## Ảnh hưởng FE (đã xử lý)
- Vì `POST coupons` giờ bắt buộc có `reason`, FE cũ gửi thiếu trường này sẽ bị trả 400 `REASON_REQUIRED`.
- Admin FE đã gửi `reason`: commit `7dd5e99` trên PR #11, đã merge sang PR #12. `npm test` 47/47.
- **Owner:** nếu gộp `task/PA-05-promotions` từ `689fd73` trở đi vào `mvp2`, thì PR Admin #11 cũng cần ở bản có `7dd5e99`.

## Còn mở (theo PC-MSG-0023)
1. Four-eyes của khuyến mãi vẫn chỉ so với người tạo. Cần lưu danh sách người sửa (EditorsJson) như PA-04.
2. Tạo và sửa chiến dịch (POST/PUT) chưa có audit.
3. Ghi chú: PC-MSG-0023 có câu "Tạo/sửa … reauth/audit", nhưng diff của `689fd73` chỉ đổi phần mã khuyến mãi và activate, không đổi create/update chiến dịch. A-PC kiểm lại giúp.
4. Reservation và redemption, job giải phóng lượt giữ chỗ, server tự tính `DiscountAmount`, khoá Serializable cho giới hạn: A-PC tiếp tục.
