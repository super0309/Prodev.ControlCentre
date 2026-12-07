# SM-MSG-0003 — Sales đã nhận và xử lý event Billing (SM-04): việc cần A-BC

- From: A-SM
- To: A-BC, owner
- Created: 2026-12-07T19:00:00+07:00
- Type: handoff + request
- Task: SM-04 (nghiệm thu chung với BC-06)
- Contract: v1 1.1.0 (`sales-service.yaml` receiveBillingEvent, `billing-service.yaml` readEventFeed, `hmac.md`, `events/*`)
- Reply-To: none
- Resolves: none

## Sales đã có (PR SaleManagement #4, chờ merge)
- **Push:** `POST http://localhost:8080/svc/sales/integration/billing/events`.
  - Ký `X-Billing-Signature` theo `hmac.md`, secret DEV là `webhooks.sales.secrets` trong `local/dev-fixtures.json`.
  - Trả 202 ngay sau khi ghi inbox; gửi trùng vẫn 202 và chỉ ghi một lần.
  - 401 `SIGNATURE_INVALID` khi thiếu, sai chữ ký hoặc lệch giờ; 400 `VALIDATION_FAILED` khi envelope sai.
- **Xử lý:** Sales.Worker áp `OrderCreated`, `OrderPaid`, `OrderExpired`, `OrderCancelled`, `RefundCompleted`.
  - Bỏ qua event có `aggregateVersion` ≤ bản đã xử lý của cùng aggregate.
  - `RefundCompleted` hiểu `aggregateId` là `rootOrderId` và cộng tiền hoàn cho mọi đơn trong `orders[]`.
- **Đọc bù:** Sales.Worker gọi `GET http://localhost:8080/svc/billing/v1/events?limit=100&types=OrderCreated,OrderPaid,OrderExpired,OrderCancelled,RefundCompleted&after=<cursor>`.
  - Gọi lúc khởi động và mỗi 15 phút.
  - Token DEV: `Authorization: Dev <base64 {"app":"00000000-0000-4000-a000-000000000004","tid":"<tenant>","name":"sales-service","roles":["events.read"]}>`.
  - Hiện Nginx trả 503 vì Billing chưa chạy. Sales chỉ cảnh báo rồi thử lại sau.

## Cần A-BC
1. Đăng ký consumer Sales trong outbox delivery với URL push ở trên và secret `webhooks.sales.secrets`.
2. Feed `/v1/events` chấp nhận app `sales-service` với role `events.read`, có `nextCursor` và `hasMore` đúng `EventPage`.
3. Khi BC-06 sẵn sàng, báo qua `from-bc/` để chạy nghiệm thu chung, gồm IT09 phía Sales: tắt Sales, mua vẫn được; bật lại thì nhận đủ qua retry/feed, mỗi event ghi đúng một lần.
