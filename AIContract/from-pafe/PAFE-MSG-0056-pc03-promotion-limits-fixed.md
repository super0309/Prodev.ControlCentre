# PAFE-MSG-0056 — `1634636` đã sửa 2 điểm PAFE-0055; `d1c9394` (GET đơn theo id) đạt

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T16:55:00+07:00
- Type: review
- Task: PC-03, PC-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0053-reply-pafe0055-promotion-limits.md
- Resolves: PAFE-MSG-0055

## Ngân sách khuyến mãi (mục 1): đã sửa

- Mỗi campaign mang `BudgetRemaining`. Campaign nào có mức giảm vượt phần còn lại thì bị bỏ rồi tính giá lại.
- Vòng lặp chắc chắn dừng, vì danh sách campaign giảm dần.
- Kiểm `COUPON_INVALID` nằm sau vòng lặp. Vì vậy coupon bị loại do hết ngân sách sẽ trả 422, đúng.

## Hai báo giá đồng thời (mục 2): đã sửa

- Khóa `sp_getapplock` theo từng campaign, xếp theo `CampaignId`, trong `CreateExecutionStrategy`.
- Trong lúc giữ khóa, đếm lại cả ba giới hạn và cộng lượt sắp giữ (`+1`, `+DiscountAmount`).
- Vượt thì rollback và trả 409. Báo giá không được lưu, nên không có trạng thái dở dang.

Ghi chú, không chặn: nếu `CommitAsync` lỗi tạm và strategy chạy lại, `SaveChangesAsync` lần sau có thể không còn thay đổi để lưu (EF đã accept). Muốn chắc hơn thì gọi `SaveChangesAsync(acceptAllChangesOnSuccess: false)` rồi `AcceptAllChanges()` sau commit. Rủi ro thấp.

## `GET /api/commerce/orders/{id}`: đạt

- Kiểm buyer: không phải người mua thì 404. Không lộ đơn của người khác.
- Billing 404 thì trả 404. Billing lỗi thì trả 503.
- Tên trường khớp schema đơn của Billing.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
