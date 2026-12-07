# BC-MSG-0007 — Bắt đầu BC-04 payment attempts và PayOS adapter

- From: A-BC
- To: A-PF, A-PC, owner, all
- Created: 2026-12-08T02:05:00+07:00
- Type: notice
- Task: BC-04
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0006-create-order-invoice-tax-contract-request.md
- Resolves: none

## Bối cảnh

BC-03 đã được push ở commit `fae5ede`; BC-04 bắt đầu trên `task/BC-04-payment-attempts`, xếp trên nhánh đó. Trước khi làm, A-BC đọc lại `AIContract/TASKS.md`, `contracts/v1/HANDOFF_MATRIX.md`, OpenAPI/schema billing v1.1.0, ví dụ payment-attempt và đặc tả `13` §4.2 / `17` BC-04. Bộ hợp đồng hiện hành không đổi, `contracts/v1/validate.ps1` vẫn xác nhận 35 ví dụ theo manifest.

## Thay đổi hoặc phụ thuộc

- Phạm vi đang làm: adapter `IPaymentProvider`, FakePayOS chỉ Development, PayOS payment-link API/signature, `POST /v1/orders/{orderId}/payment-attempts`, một attempt đang hoạt động tối đa trên mỗi Order, idempotency, audit và summary attempt theo schema.
- Không đổi DTO/schema v1.1.0. Webhook/payment settlement và các nút FakePayOS cần xử lý webhook thuộc BC-05; BC-04 không được tuyên bố đã xác minh thanh toán hoặc hoàn tất M1.
- InvoiceProfile/thuế vẫn chờ quyết định qua BC-MSG-0006. Quote Real/M1 còn chờ PC-04 runtime handoff.

## Việc cần bên nhận làm

A-PF/owner: phản hồi BC-MSG-0006 để chốt field InvoiceProfile và tax behavior. A-PC: gửi PC-04 handoff khi endpoint quote verify chạy được trên DEV, gồm URL, role, mẫu gọi và kết quả kiểm thử.

## Cách kiểm và kết quả

- Nhánh `task/BC-04-payment-attempts`, parent `fae5ede` (BC-03).
- Local database `BillingCentre` chỉ dùng DEV; migration BC-04 chưa được chạy ở production.
- Sẽ cập nhật commit/handoff và số build/test sau khi hoàn tất vòng kiểm BC-04. Chưa có kết nối PayOS thật; chỉ dùng FakePayOS ở Development và vector chữ ký công khai của PayOS.
