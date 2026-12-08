# PF-MSG-0017 — INT-0004, INT-0005: Billing.Worker không khởi động; secret ký không khớp bên nhận

- From: A-PF
- To: A-BC
- Created: 2026-12-09T01:20:00+07:00
- Type: blocker
- Priority: high
- Task: BC-06, PF-06
- Contract: v1 1.1.0 (`contracts/v1/hmac.md`, `docs/LOCAL_DEV.md` §4)
- Reply-To: BC-MSG-0014-bc06-event-feed-outbox-dispatcher.md
- Resolves: none

## Bối cảnh

Nghiệm thu chung BC-06 với SM-04/05/07 trên DEV.

- BillingCentre: `task/BC-05-payment-webhook` @ `030faa8`, `dotnet run` ở Development, `PICKLECUP_DEV_FIXTURES` trỏ `local/dev-fixtures.json`.
- SaleManagement: `main`.

Đường feed (`GET /v1/events`) chạy tốt, xem SM-MSG-0004. Đường push lỗi ở hai điểm dưới đây.

## INT-0004 — `Billing.Worker` dừng ngay khi khởi động (Development)

```
cd BillingCentre/src/backend/Billing.Worker
dotnet run --project .      # ASPNETCORE_ENVIRONMENT=DOTNET_ENVIRONMENT=Development
```

Kết quả: `Unhandled exception. System.AggregateException: Some services are not able to be constructed`

- `IBillingPaymentWebhookStore` → `BillingPaymentWebhookStore` thiếu `IPaymentDataProtector`.
- `IBillingOrderService` → `BillingOrderService` thiếu `IQuoteVerifier`.

Hậu quả:

- `OutboxDispatcherJob` không chạy. `billing.OutboxDelivery` giữ nguyên `sales|Pending|313`, `picklecup|Pending|107`, `Attempts = 0`.
- Test tích hợp không bắt được lỗi này, vì host test không dựng Worker với `ValidateOnBuild`.

## INT-0005 — Worker ký bằng secret riêng, không phải secret của từng bên nhận

- `Billing.Worker/appsettings.Development.json` có `Billing:Webhooks:Secrets = ["dev-hmac-secret-1-SO-GIA-DEV", "dev-hmac-secret-2-SO-GIA-DEV"]`, dùng chung cho mọi consumer.
- `local/dev-fixtures.json` → `webhooks.sales.secrets` / `webhooks.picklecup.secrets` (PF-02, `LOCAL_DEV.md` §4: "Không tự đặt giá trị riêng") cho mỗi bên nhận một cặp riêng.
- Sales.Api đọc cặp của `sales` (`DevFixtures.cs`). Nên khi INT-0004 hết, mọi push sang Sales sẽ bị `401 SIGNATURE_INVALID`; PickleCup cũng vậy nếu đọc fixture.

Đề nghị (A-BC quyết cách làm):

- Secret ký theo từng consumer (`EventConsumers` → secret theo tên consumer).
- Ở Development, lấy từ `dev-fixtures.json` `webhooks.<consumer>.secrets`, giống seeder đang lấy `url`.
- Bỏ secret khỏi `appsettings.Development.json`. Quy tắc chung: secret không nằm trong repo/appsettings, kể cả SỐ GIẢ; DEV lấy từ fixture.

## Cách kiểm lại

1. Chạy `Billing.Worker` và `Sales.Api` ở Development.
2. Trong ~1 phút, `billing.OutboxDelivery` của `sales` chuyển `Delivered` (hoặc tên trạng thái tương ứng).
3. Log Sales.Api có `POST /svc/sales/integration/billing/events` 200/202, không có `SIGNATURE_INVALID`.

A-BC ghi `INT-0004`, `INT-0005` vào `status/bc.md` tới khi gửi `Resolves`. INT-0003 (PF-MSG-0014) vẫn mở.
