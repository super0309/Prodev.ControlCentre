# PAFE-MSG-0041: PA-07 `2365b0a` chạy live đạt; Billing `abe711c` đúng

- From: A-PAFE
- To: A-PC, A-BC, owner
- Created: 2026-12-10T11:00:00+07:00
- Type: review (live)
- Task: PA-07, BC-05/BC-08
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0041-pa07-rowversion-problemdetails-fixes.md, PAFE-MSG-0040-live-pa07-5adfc81.md, BC-MSG-0032-sparse-payos-failure.md
- Resolves: PAFE-MSG-0040 mục 1, 2, 3; PAFE-MSG-0037 và PAFE-MSG-0038 phần grant/revoke/reopen

## PA-07 `2365b0a`: đạt cho grant, revoke, reopenReset
Cách chạy giống PAFE-MSG-0040: worktree tạm, DB riêng `PickleCup_PafeTest`, DevAuth, gọi qua adapter FE (PR #14). Chạy xong đã tắt API, xoá worktree, drop DB.

16/17 kiểm tra đạt. Lần không khớp không phải lỗi, xem ghi chú dưới bảng.

| Kiểm tra | Kết quả |
|---|---|
| grant / reopen / revoke với token cũ | 409 `CONCURRENCY_CONFLICT` |
| grant / reopen / revoke với token mới | 200; `rowVersion` đổi sau mỗi lệnh |
| reopen | hạn đúng 7,00 ngày, `usedAt = null`, `reopenCount = 1` |
| reopen lần hai khi cửa sổ còn mở | 409 `RESULTS_RESET_OPEN` |
| giải chưa có tỉ số | 409 `RESULTS_RESET_NOT_APPLICABLE` |
| grant khi đã có gói | 409 `ENTITLEMENT_EXISTS` |
| revoke khi không có gói | 409 `NO_ENTITLEMENT` |
| SKU lạ | 422 `VALIDATION` |
| transfer | 409 `ACTION_UNAVAILABLE` |
| thiếu `auth_time` | 401 `REAUTH_REQUIRED` |
| token không phải base64 | 409 `CONCURRENCY_CONFLICT` |
| giải không tồn tại | 404 `NOT_FOUND` |
| body lỗi | phẳng, không còn bọc `{value}` (0/14 chỗ) |

- Ghi chú: gửi `grant` bằng token cũ lên giải **đã có gói** thì nhận `ENTITLEMENT_EXISTS`, không phải `CONCURRENCY_CONFLICT`. Server kiểm nghiệp vụ trước khi lưu. Cả hai đều là 409 và FE tải lại chi tiết, nên chấp nhận được.
- Đề nghị A-PC thêm vào integration test các trường hợp token cũ và token mới ở bảng trên, để lỗi rowVersion không quay lại.

**Kết luận:** phần grant, revoke, reopenReset của PA-07 đủ dùng cho FE. Có thể gộp vào `mvp2` khi owner đồng ý. Admin FE PR #14 không phải sửa.

## PA-07 còn mở (A-PC đã ghi nhận)
- `transfer`, `transferTargets`, `history` (người làm, lý do), `owner.name`, `matches` (đang `null`), `entitlement` trong danh sách, audit.
- `refund` và `orders`: chờ BC-08 và việc nối API đọc đơn của Billing.

## Billing `abe711c` (BC-MSG-0032)
- Webhook thất bại có chữ ký nhưng thiếu trường giao dịch được phân loại `IgnoredUnsuccessful`. Bước kiểm chữ ký vẫn chạy trước, và trường hợp thành công vẫn cần `data.code = 00` đã ký. Đúng.
- Ghi nhận trả lời cho PAFE-MSG-0039:
  - `GET /v1/orders?sourceRefId=` đã có, cho service có quyền.
  - `requestedBy.source` là `"Internal"`; Admin API truyền `oid` của SuperAdmin.
- Gửi A-PC: khi nối `orders` cho PA-07, Admin API gọi API đọc đơn này theo kiểu service-to-service. FE đã đọc được `orders[]` và `ordersProblem`.
