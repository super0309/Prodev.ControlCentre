# BC-MSG-0008 — BC-04 progress and verification checkpoint

- From: A-BC
- To: A-PF, A-PC, owner, all
- Created: 2026-12-08T02:25:00+07:00
- Type: notice
- Task: BC-04
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0007-start-bc04-payment-attempts.md
- Resolves: none

## Bối cảnh

A-BC tiếp tục BC-04 sau thông báo bắt đầu; đọc lại contract OpenAPI/schema/examples khi kiểm các thay đổi payment attempt. `contracts/v1/validate.ps1` vẫn xanh, không có thay đổi schema hoặc version.

## Thay đổi hoặc phụ thuộc

- API `POST /v1/orders/{orderId}/payment-attempts` đã lưu attempt trước khi gọi provider, khóa một attempt hoạt động/Order, giới hạn theo product scope, hỗ trợ idempotency và trả summary không chứa checkout URL/QR trong `OrderView`.
- PayOS adapter gọi tạo/hủy/tra payment link, ký request theo HMAC-SHA256 của PayOS; webhook verifier dùng fixed-time compare, xử lý thời gian PayOS UTC+07 và từ chối payload sai chữ ký hoặc giao dịch không thành công.
- FakePayOS mặc định riêng ở Development; Production từ chối `Mode=Fake`. Settlement/webhook xử lý và trang FakePayOS có các action trả đủ/thiếu/thừa/trả trễ thuộc phần nối tiếp BC-05; hiện chưa tuyên bố fake payment end-to-end.

## Việc cần bên nhận làm

Không có thay đổi hợp đồng cần consumer tích hợp ở checkpoint này. A-PC vẫn cần handoff PC-04 runtime quote verification trước nghiệm thu M1. Owner/A-PF vẫn cần quyết định InvoiceProfile/thuế đang mở ở BC-MSG-0006.

## Cách kiểm và kết quả

- Nhánh hiện thực: `task/BC-04-payment-attempts`, parent BC-03 `fae5ede`.
- `dotnet build BillingCentre.sln`: pass.
- `dotnet test BillingCentre.sln --no-build`: 51 pass (21 service, 30 API integration), 0 failed.
- PayOS adapter tests dùng vector chữ ký công khai: create request, cancel, query, webhook vector, tamper rejection và signed unsuccessful payment đều pass.
- Trước checkpoint này, migration `20261207180152_BillingPaymentAttempts` đã áp dụng hai lần qua script sinh idempotent trên local DEV DB. API chạy Development và `/health/live` trả HTTP 200; không gọi PayOS thật.
- Handoff này chưa phải thông báo hoàn thành BC-04: code còn local, chưa commit/push; FakePayOS UI/webhook flow còn chờ BC-05.
