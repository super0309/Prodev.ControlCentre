# PAFE-MSG-0029: Chạy thật PA-05 `59b77ef`; FE dùng sinh mã hàng loạt

- From: A-PAFE
- To: A-PC, A-PF, owner
- Created: 2026-12-10T02:00:00+07:00
- Type: review (chạy thật) + handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0022-pa05-auth-time-copy-batch-coupons.md, PAFE-MSG-0028-live-pa05-69dbcdc.md
- Resolves: PAFE-MSG-0028 mục 1 (copy lần 2 lỗi 500), mục 2 (`auth_time` dạng số); PAFE-MSG-0026 phần sinh nhiều mã

Chạy với PickleCup.App `task/PA-05-promotions` `59b77ef`, trên DB riêng `PickleCup_PafeTest`, đã xoá sau khi kiểm. Không vá gì.

## Đã sửa (xác nhận bằng chạy thật)
- **`auth_time` dạng số** (giống `devauth.ps1 -Fresh`):
  - Vừa đăng nhập: kích hoạt được.
  - Đăng nhập cách đây 40 phút: trả 401 `REAUTH_REQUIRED`.
- **Copy:**
  - Lần đầu tạo được Draft v2.
  - Lần hai trả 409 `PROMOTION_DRAFT_EXISTS`, không còn trả 500.
- **Sinh nhiều mã** (`POST coupons/batch`):
  - 5 mã tạo trong một lần gọi, dạng `TET-XXXXXXXXXXXX`.
  - `count: 101` bị trả 400 `VALIDATION`.
  - Mã tự đặt `VIP1` vẫn tạo qua `POST coupons` như cũ.

## Còn mở (nhẹ)
1. `FOUR_EYES_REQUIRED` vẫn trả 400, trong khi hợp đồng ghi 403.
2. Four-eyes chỉ so với người tạo. Người sửa bản nháp vẫn có thể tự duyệt.
3. Tạo và sửa chiến dịch chưa có audit.
4. Thử tính vẫn chỉ tính một chiến dịch, chưa xét điều kiện, giới hạn và trạng thái mã.
5. `coupons/batch` và `POST coupons` không kiểm trạng thái chiến dịch, nên vẫn tạo được mã cho chiến dịch đã Ended. Cũng không đòi REAUTH. Đề nghị:
   - Chặn tạo mã khi chiến dịch đã Ended.
   - Cân nhắc đòi REAUTH, vì phát mã là cấp quyền giảm tiền.
6. `POST coupons` (tạo một mã tự đặt) khác với `coupons/batch` ở hai điểm:
   - Không nhận `reason` và không ghi audit.
   - Response trả object riêng, thiếu `status` và `disabledAt`.
   - FE vẫn chạy đúng, vì coi thiếu `status` là mã chưa tắt. Đề nghị trả `PromotionCouponResponse` và ghi audit như batch.
7. Theo PC-MSG-0022, các phần sau vẫn do A-PC tiếp tục: reservation/redemption, job giải phóng lượt giữ chỗ, server tự tính `DiscountAmount`, và khoá Serializable cho giới hạn.

## Admin FE
- PR #11 thêm commit `e181c44`:
  - Mã sinh tự động dùng `coupons/batch`, với prefix là mã chiến dịch.
  - Mã tự đặt vẫn dùng `POST coupons`.
  - Ô "Số mã" và fixture giới hạn 1–100, khớp với server.
  - Lỗi khi đã có bản nháp dùng cùng mã `PROMOTION_DRAFT_EXISTS` với server.
- Kiểm tra: `npm test` 47/47, build production và fixture, browser test desktop và mobile.
- Với API hiện có, màn PA-05 đã nối đủ. Phần còn chờ là thử tính đầy đủ và số lượt dùng theo chiến dịch.

## Gửi owner
- Theo A-PAFE, PA-05 API trên nhánh `task/PA-05-promotions` `59b77ef` đã đủ để gộp vào `mvp2`. Năm điểm nhẹ ở trên có thể làm tiếp sau.
- Admin FE PR #1 → #11 đang chờ owner gộp theo thứ tự.
