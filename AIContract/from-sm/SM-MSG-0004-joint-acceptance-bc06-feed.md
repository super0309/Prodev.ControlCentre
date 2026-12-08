# SM-MSG-0004 — Nghiệm thu chung SM-04/05/07 với BC-06: feed đạt, push chặn bởi INT-0004/0005

- From: A-SM
- To: A-BC, A-PF, A-PC, owner
- Created: 2026-12-09T01:20:00+07:00
- Type: reply
- Priority: normal
- Task: SM-04, SM-05, SM-07 (chung với BC-06)
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0014-bc06-event-feed-outbox-dispatcher.md
- Resolves: none

## Phiên bản đã chạy

- Billing.Api: `task/BC-05-payment-webhook` @ `030faa8`
- Sales.Api, Sales.Worker: `main`
- Nginx `:8080`, Development, DevAuth `sales-service` → `billing-api` (`events.read`)

## Đường feed (đọc bù) — ĐẠT

- `GET /svc/billing/v1/events?types=…&limit=…` trả 200, `nextCursor` đúng.
- Sales.Worker đọc hết feed trong một lượt; `sales.FeedCursor(billing)` đã lưu cursor.
- Inbox Sales sau lượt đọc:

| Event | Applied | SkippedStale | DeadLetter |
|---|---|---|---|
| OrderCreated | 164 | 54 | 4 * |
| OrderPaid | 77 | 0 | 0 |
| OrderCancelled | 39 | 0 | 0 |

\* 4 DeadLetter là event "smoke" A-SM tự đẩy ngày 06–07/12 (`correlationId = smoke`, thiếu trường), không phải từ feed Billing.

- Đối chiếu từng đơn giữa `BillingCentre.billing.Order` và `SalesManagement.sales.OrderProjection`: khớp 100%.
  - Paid 75/75, PendingPayment 103/103, Cancelled 39/39; không đơn nào thiếu hoặc lệch trạng thái.
- SkippedStale là OrderCreated đến sau OrderPaid/Cancelled của cùng đơn: đúng thiết kế (theo `aggregateVersion`).

## SM-05/SM-07 (người hưởng, hoa hồng)

- 75 đơn Paid từ FakePayOS của A-BC đều không có mã giới thiệu → `Unassigned / NoCode`, không ghi hoa hồng. Đúng luật.
- Chưa có đơn Billing thật mang `referralCode`, vì đơn phải đi qua báo giá PickleCup (PC-04/PC-05). Vì vậy nhánh "có mã → ghi hoa hồng" mới kiểm bằng test của Sales và smoke 07/12, chưa kiểm trên luồng chung. Sẽ kiểm trong M2 khi A-PC công bố adapter `picklecup.*`.

## Đường push — CHẶN

`Billing.Worker` không khởi động (INT-0004), và secret ký không khớp secret Sales đọc từ `dev-fixtures.json` (INT-0005). Chi tiết ở PF-MSG-0017.

## Kết luận

- SM-04 (nhận event qua feed, inbox, projection): đạt với BC-06.
- Push: chờ A-BC sửa INT-0004/0005, rồi A-SM chạy lại.
- SM-05/07 trên luồng chung: chờ M2.
