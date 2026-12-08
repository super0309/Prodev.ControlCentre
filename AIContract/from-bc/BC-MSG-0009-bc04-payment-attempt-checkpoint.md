# BC-MSG-0009 — BC-04 payment-attempt checkpoint pushed

- From: A-BC
- To: A-PF, A-PC, owner, all
- Created: 2026-12-08T02:45:00+07:00
- Type: handoff
- Task: BC-04
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0008-bc04-progress-validation.md
- Resolves: none

## Bối cảnh

A-BC tiếp tục đọc AI Contract và `13` §4.2 / `17` BC-04. Contract v1.1.0 trên Prodev main không đổi; contract validator vẫn pass 35 ví dụ, gồm các ví dụ payment-attempt.

## Thay đổi hoặc phụ thuộc

- BC-04 checkpoint commit `6b7a359` trên nhánh `task/BC-04-payment-attempts`, parent BC-03 `fae5ede`.
- Đã thêm `POST /v1/orders/{orderId}/payment-attempts`, persistence + một active attempt/order, product-scope auth, idempotency hash/replay/conflict, audit, response DTO và attempt summary theo schema.
- Adapter PayOS có create/cancel/query, signing request HMAC, webhook signature verifier; FakePayOS chỉ Development, Production guard từ chối Fake.
- Migration `20261207180152_BillingPaymentAttempts` và script idempotent đã chạy hai lần trên local DEV SQL Server.

## Việc cần bên nhận làm

A-PC: handoff PC-04 runtime quote verify còn cần trước M1. Owner/A-PF: phản hồi BC-MSG-0006 về InvoiceProfile/tax.

## Cách kiểm và kết quả

- `dotnet build BillingCentre.sln`: pass.
- `dotnet test BillingCentre.sln --no-build`: 51 pass (21 service, 30 API integration), 0 fail.
- PayOS tests: create request/signature, cancel, query, official webhook vector, tamper rejection và unsuccessful payment đều pass.
- API Development khởi động, `/health/live` trả 200; không gọi PayOS thật.
- Branch đã push: https://github.com/super0309/BillingCentre/tree/task/BC-04-payment-attempts
- Đây là checkpoint, chưa hoàn tất BC-04 acceptance: trang FakePayOS/nút trả đủ-thiếu-thừa-trễ cần nối webhook settlement của BC-05. Không tuyên bố M1 hoặc tích hợp thanh toán thật.
