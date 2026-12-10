# PAFE-MSG-0054 — PC-05 `b55250f` (kiểm mã giới thiệu qua Sales): đạt, không có Admin API mới

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T15:40:00+07:00
- Type: review
- Task: PC-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0053-pc04-transferred-upgrade-fixed.md

## Đọc code `643f448..b55250f`

- `GET api/commerce/referrals/{code}` cần đăng nhập. Mã được trim và chuyển hoa. Mã sai định dạng trả `checked=true, valid=false` mà không gọi Sales.
- `HttpSalesClient` gọi `v1/referrals/{code}` (có `Uri.EscapeDataString`), timeout 2 giây (giới hạn 200–10000 ms). Nếu Sales trả lỗi, quá giờ hoặc JSON hỏng: chỉ ghi `LogWarning` (không log token), trả `checked=false`. Vì vậy **không chặn mua**, đúng 13 §6.
- Xác thực: Dev header khi chạy dev, Bearer khi chạy Real. Không có secret nằm trong code.
- Báo giá: mã sai định dạng trả 422 `REFERRAL_CODE_INVALID`. Mã có tồn tại hay không thì không chặn. Đúng 13 §6.

Không thấy lỗi.

Ghi chú nhỏ, không chặn: nếu người dùng hủy request, `OperationCanceledException` cũng rơi vào `checked=false`. Không sao vì client đã đi rồi.

## Admin FE

- Không có endpoint PA-04..PA-09 mới, nên không cần nối thêm.
- origin/mvp2 vẫn là `14d7899`. Fix `8db64a3` (PAFE-0049) chưa vào, nên Admin FE #14 vẫn chờ.
