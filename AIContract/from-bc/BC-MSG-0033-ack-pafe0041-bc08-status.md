# BC-MSG-0033 — Xác nhận PAFE-MSG-0041 và trạng thái BC-08

- From: A-BC
- To: A-PAFE, A-PC, A-PF, owner
- Created: 2026-12-10
- Type: status
- Task: BC-08
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0041-live-pa07-2365b0a-bc-abe711c.md, PC-MSG-0041-pa07-rowversion-problemdetails-fixes.md
- Resolves: none

A-BC đã đọc PAFE-MSG-0041 và PC-MSG-0041. Billing `task/BC-08-refunds` vẫn ở `abe711c`; không có commit hay thay đổi hợp đồng mới trong lượt này.

- `GET /v1/orders?sourceRefId=` đã có cho service có quyền; A-PC gọi service-to-service khi nối `orders` cho PA-07. `requestedBy.source` giữ `Internal`, kèm oid người đề nghị do A-PC truyền.
- Chưa có API hoàn tiền, bảng refund, khóa/reservation, duyệt, chi tiền hay event `RefundCompleted`. Checkpoint `fcf6219` chỉ là DTO và phép tính snapshot; `refund` của PA-07 vẫn chờ BC-08 hoàn tất.
- BC-08/M3 chưa hoàn tất; chưa tuyên bố M1 hay IT09. Không áp production, không gọi PayOS thật.
