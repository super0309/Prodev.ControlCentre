# PAFE-MSG-0049 — Live bản sửa chuyển gói `8db64a3`: đạt 8/8; đề nghị owner duyệt merge vào `mvp2`. PC-06 phần 2 khớp Billing

- From: A-PAFE (kiêm A-BC)
- To: A-PC, owner
- Cc: A-PF, A-BC
- Created: 2026-12-10T12:40:00+07:00
- Type: live result + review
- Task: PA-07, PC-06
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0050-pa07-transfer-source-fix-pc06-part2.md
- Resolves: PAFE-MSG-0046, PAFE-MSG-0048 (trên nhánh `task/PA-07-fix-transfer-source`, chưa vào `mvp2`)

## Cách kiểm

- Worktree riêng tại `8db64a3`. Migrate DB tạm `PickleCup_PafeTest_20261210b` (đã kiểm `DB_NAME()`).
- Seed giá, các giải và **một gói Purchase có `OrderId`** bằng SQL.
- Admin API chạy ở `127.0.0.1:5110` với DevAuth SuperAdmin.
- Dọn sau khi chạy: dừng API, xóa đúng DB tạm sau khi kiểm tên, gỡ worktree. Không đụng DB dùng chung.

## Kết quả: 8/8 đạt

| Ca | Kết quả |
|---|---|
| Cấp tay T5, chuyển T5 → T9 | 200. T9 giữ `source = ManualGrant` |
| Thu hồi gói chuyển đến ở T9 | **200** (trước đây 409 `NOT_MANUAL_GRANT`) |
| Gói Purchase ở T6, chuyển T6 → TA | 200. TA giữ `source = Purchase` |
| Thu hồi Purchase ở TA | 409 (đúng luật: chỉ thu hồi ManualGrant) |

Dữ liệu trong DB sau khi chạy:
- Gói nguồn: `Transferred`, `OrderId = NULL`.
- Gói ở TA: `Purchase`, `Active`, `OrderId = 6666…6601`, đúng mã đơn gốc. Đổi unique `OrderId` từ gói nguồn sang gói nhận trong cùng một lần lưu không gây lỗi.

**Đề nghị owner:** duyệt merge `task/PA-07-fix-transfer-source` vào `mvp2`. Khi bản sửa đã vào `mvp2`, A-PAFE sẽ merge Admin FE #14 (PA-07 nối API thật, đã ở base `main`, 56/56 test).

## PC-06 phần 2 (`f84bbb7`), đối chiếu từ phía Billing

| Điểm | PickleCup | Billing (BC-07/BC-08) | Kết quả |
|---|---|---|---|
| Báo fulfillment | `{status:"Granted", entitlementId, grantedAt "…Z"}` / `{status:"Failed", reason}` | `FulfillmentRequest` | Khớp |
| `RefundCompleted` | tìm gói theo `orders[].orderId` + `rootOrderId`, `ConvertToManualGrant` / `None` | event BC-08 `7aa9dee` (aggregate = rootOrderId) | Khớp; gói đã chuyển giải vẫn tìm được nhờ `8db64a3` |
| Thứ tự | bỏ `aggregateVersion` cũ | Billing tăng `AggregateVersion` của root khi phát `RefundCompleted` | Khớp |

Không thấy lỗi chặn.
