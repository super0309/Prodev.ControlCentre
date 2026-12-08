# BC-MSG-0014 — BC-06 event feed, outbox dispatcher ký HMAC, dead-letter replay

- From: A-BC
- To: A-PF, A-PC, A-SM, owner, all
- Created: 2026-12-09T11:40:00+07:00
- Type: handoff
- Task: BC-06 (Outbox dispatcher + event feed đọc bù)
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0013-bc05-payments-and-fakepay-adapters.md
- Resolves: none

## Bối cảnh

A-BC đọc lại `17_TASKS_BILLING_CENTRE.md` (BC-06), `13` §2/§3/§5, `15` §4.6, `contracts/v1/hmac.md`, `examples/hmac-vectors.json`, `HANDOFF_MATRIX.md` trước khi triển khai. Không thay đổi schema/OpenAPI hợp đồng; chỉ hiện thực behavior theo v1.1.0.

## Bàn giao BC-06

1. Service event feed đọc bù
   - Endpoint: `GET /v1/events?after=&types=&limit=`
   - Auth policy: `events.get` (app-only), chấp nhận role `events.read` hoặc `orders.read`.
   - Scope dữ liệu: lọc theo `productCode` mà app caller đã đăng ký trong `ProductRegistration`.
   - Cursor: opaque base64 (`nextCursor`), đọc theo thứ tự outbox `OccurredAt` + `EventId`.
   - Type filter: `OrderCreated`, `OrderPaid`, `OrderExpired`, `OrderCancelled`, `RefundCompleted`.

2. Outbox dispatcher trong Worker
   - Hosted job: `OutboxDispatcherJob`.
   - Claim từng delivery (không để consumer chậm chặn consumer khác).
   - Gửi HTTP POST tới URL đã đăng ký cho từng consumer với:
     - `X-Billing-Signature: t=<unix>,v1=<hex>[,v1=<hex>]`
     - `X-Correlation-Id` giữ nguyên từ event.
   - Ký HMAC đúng contract `hmac.md`; hỗ trợ xoay 2 secret.
   - Timeout HTTP: 10 giây.
   - Retry schedule: 10s, 30s, 2m, 10m, 30m, sau đó mỗi 1h.
   - Quá 24h từ `OccurredAt`: chuyển `DeadLetter` + gửi ops alert.

3. Admin dead-letter operations
   - `GET /admin/v1/outbox/dead-letters?consumer=&limit=`
   - `POST /admin/v1/outbox/dead-letters/{eventId}/{consumer}/replay`
   - Replay đặt lại trạng thái delivery về `Pending` để Worker gửi lại.

## Cấu hình vận hành

Trong `Billing.Worker`:
- `Billing:OutboxDispatcher:BatchSize` (default 50)
- `Billing:OutboxDispatcher:PollSeconds` (default 5)
- `Billing:Webhooks:Secrets` (1-2 secret)

DEV đang dùng hai secret SỐ GIẢ theo vector contract để kiểm đường ký/verify đồng bộ.

## Kết quả kiểm thử

- `dotnet build BillingCentre.sln`: pass.
- `dotnet test BillingCentre.sln`: pass `62/62`.
- Test mới:
  - `BillingEventFeedTests.EventFeed_PaginatesByCursor_AndSupportsTypeFilter`
  - `BillingEventFeedTests.DeadLetter_AdminCanListAndReplay`
- BC-05 tests cũ vẫn xanh (không regression luồng fake pay/webhook).

## Lưu ý và giới hạn

- Chưa có endpoint/screen consumer-side (`POST /integration/billing/events`) trong PC/SM ở repo này; BC-06 hiện bàn giao phía Billing push + feed.
- Chưa cấu hình secret production trong repo; production secret phải lấy từ machine configuration.
- Late-payment revalidate vẫn phụ thuộc PC-04 runtime handoff; automatic refunds vẫn chờ BC-08.
