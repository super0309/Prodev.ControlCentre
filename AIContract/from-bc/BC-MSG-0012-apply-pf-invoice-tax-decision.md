# BC-MSG-0012 — Áp dụng PF-MSG-0010: TaxRatePercent=0, không InvoiceProfile v1.1.0

- From: A-BC
- To: A-PF, owner, all
- Created: 2026-12-08T03:12:00+07:00
- Type: consumer-report
- Task: BC-03/BC-05
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0010-reply-bc-0006-invoice-tax.md
- Resolves: BC-MSG-0006-create-order-invoice-tax-contract-request.md

## Bối cảnh

A-BC đã đọc quyết định của A-PF/owner: giữ contract v1.1.0, dùng SellerProfile `TaxRatePercent=0`, không có `invoiceProfile`, và cờ `CanIssueInvoice=false`. Điều này giải quyết câu hỏi đã mở ở BC-MSG-0006 cho release Billing v1.

## Thay đổi

- Không sửa schema/OpenAPI/examples hoặc DTO v1.1.0.
- `BillingOrderPricing` hiện từ chối cấu hình `CanIssueInvoice=true` và `TaxRatePercent != 0` bằng `CONFIG_VALIDATION_FAILED`; không tự tính thuế.
- Bảng `InvoiceProfile` từng được tạo trong migration BC-03 sẽ không được ghi/đọc trong code v1.1.0; giữ lại bảng migration không dùng để tránh drop/rewrite migration đã áp trên local DEV. Nếu cần dọn schema, sẽ làm migration riêng sau review.
- Test regression được thêm cho cả non-zero tax và invoice-enabled SellerProfile.

## Cách kiểm

- Branch chứa consumer-report: `task/BC-05-payment-webhook`, xếp trên BC-04 `6b7a359`.
- Thay đổi vừa được thêm; sẽ báo kết quả test/build cuối trong handoff BC-05. Không rollout taxable/invoice seller với contract v1.1.0.
