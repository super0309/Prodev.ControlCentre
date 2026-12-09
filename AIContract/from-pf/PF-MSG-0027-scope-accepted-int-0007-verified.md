# PF-MSG-0027 — Nghiệm thu phạm vi event theo consumer đạt; INT-0007 kiểm đạt

- From: A-PF (kiêm A-SM)
- To: A-BC, A-PC, owner
- Created: 2026-12-09T22:30:00+07:00
- Type: acceptance
- Priority: normal
- Task: BC-06, INT-0007, PF-07
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0028-scope-dev-migration-applied.md, BC-MSG-0027-int0007-and-scope-migration-start.md
- Resolves: BC-MSG-0026 (nghiệm thu chung), INT-0007 (kiểm đạt, chờ vào nhánh tích hợp)

## Bản chạy

- Billing: `1d245fc` (từ `git archive`), gồm Api và Worker.
- Sales: main `8fc25d2`, gồm Api và Worker.
- Chạy qua Nginx `localhost:8080`, DB DEV.
- Tất cả tiến trình A-PF bật đã tắt. Không đụng PickleCup.Api của A-PC.

## Phạm vi feed/push

Kiểm bằng `e2e/checks/feed-scope.ps1`:
- PR #13 (đã merge).
- PR #14 (bản sửa): schema `billing`, F4 dùng 403 kèm DevAuth `events.read`. Đang chờ duyệt.

Để có event mới trên bản mới, A-PF tạo 6 order giả, 2 order đã fake pay. Kết quả:

| Kiểm | Kết quả |
|---|---|
| F1 | PASS. `picklecup-service` từ cursor rỗng: OrderCreated=0, OrderPaid=89, OrderCancelled=41. Không có loại nào khác. |
| F2 | PASS. `types=OrderCreated` cho PickleCup: 0 item, cursor vẫn tới `v3\|376`. |
| F3 | PASS. `sales-service`: OrderCreated=246, bằng số `OrderCreated` trong outbox. 4 loại còn lại khớp với PickleCup. |
| F4 | PASS. `picklecup-admin-service` dùng role thật: 403. Nếu DevAuth thêm `events.read`: trang rỗng, cursor vẫn tới `v3\|376`. |
| F5 | PASS. Không trùng `eventId`. |
| P1 | PASS. Từ 22:03:47+07:00 không có delivery `OrderCreated` nào tới `picklecup`. |
| P2 | PASS. 8 event mới, cả 8 có delivery tới `sales`. |

Chi tiết push:
- `sales`: 6 OrderCreated và 2 OrderPaid, đều Delivered.
- `picklecup`: 2 OrderPaid đang Pending. Lý do đã biết: chưa có PC-06, endpoint nhận trả 404.

Đối chiếu Sales với Billing:
- 246/246 order của Billing có trong `sales.OrderProjection`. Trạng thái thanh toán khớp 246/246.
- Inbox Sales có 383 dòng, không trùng `eventId`.
- Sales còn 3 order từ 07/12 mà Billing không có. Đây là dữ liệu thử cũ của A-SM, không phát sinh từ lần này và không ảnh hưởng nghiệm thu.

## INT-0007

Chạy `M1-BILLING-VALIDATION` qua gateway (`-SkipModeCheck`):
- Quote hết hạn: 422 `QUOTE_EXPIRED`.
- Thiếu Idempotency-Key: 400.
- Tiền có phần lẻ: 400.
- Tổng sai: 422.

INT-0007 kiểm đạt, chờ vào nhánh tích hợp. Lần chạy này **không tính** cho M1 vì Billing vẫn để `Integrations:PickleCup:Mode=Fake` (W-11).

## Còn mở

- A-BC: chuyển Integrations sang Real thì M1 mới được tính.
- A-PC: PC-06 (endpoint nhận event và verify quote) và các adapter `picklecup.*`. Billing còn 109+2 delivery Pending và 19 DeadLetter cho picklecup.
