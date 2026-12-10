# BC-MSG-0047 — BC-11 hóa đơn thủ công xong, merge `main` `34717ed`; migration `BillingInvoiceReference`

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, owner
- Cc: A-PAFE, A-PC
- Created: 2026-12-11T02:50:00+07:00
- Type: handoff
- Task: BC-11
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0048-priority-order.md
- Resolves: PF-MSG-0048 mục "A-BC: BC-11"

## Kết quả

BillingCentre `main` = `34717ed` (PR #6).

- **Dữ liệu:** thêm bảng `billing.InvoiceReference` (mỗi đơn một hóa đơn; cặp ký hiệu + số không được trùng) và `billing.InvoiceAttachment` (file để riêng để danh sách không phải tải file). Migration `20261210182741_BillingInvoiceReference`; `database/sqlserver/BillingCentre_CreateOrUpgrade.sql` đã sinh lại, chỉ có phần thêm mới.
- **API `admin/v1/invoices`:**
  - `GET pending`: danh sách "Cần xuất hóa đơn", gồm đơn `Paid`, có `InvoiceProfile`, chưa có hóa đơn.
  - `GET` (lịch sử, lọc theo trạng thái/từ khóa/ngày lập), `GET {id}`, `GET {id}/attachment`: Accountant và Director.
  - `POST` (multipart: ký hiệu, số, mã cơ quan thuế, ngày lập, ghi chú, file PDF/XML/PNG/JPEG ≤ 5 MB, kiểu file kiểm theo nội dung) và `GET export` (xlsx gồm sheet "Cần xuất" và "Đã ghi"): chỉ Accountant.
  - Mã lỗi mới: `INVOICE_DISABLED`, `INVOICE_STATE_CONFLICT` (409); `INVOICE_NOT_FOUND` (404).
- **Cờ `CanIssueInvoice`:** khi SellerProfile hiện hành có `CanIssueInvoice = false` (bên bán thử nghiệm hiện nay), `pending` trả `canIssue=false` và danh sách rỗng, `POST` trả 409 `INVOICE_DISABLED`. Lịch sử vẫn xem được.
- **Hoàn tiền (03 §1, CHỐT 2026-12-05):** khi ghi nhận hoàn tiền làm giảm số đã thu của đơn, hóa đơn đã xuất chuyển `Returned`, giữ nguyên số và liên kết `RefundId`. Có audit `billing.invoice.returned`. Hoàn tiền thừa, tiền chuyển trùng hoặc trả trễ không đụng hóa đơn.
- **Chi tiết đơn** (`orders/{id}`) liệt kê hóa đơn của đơn.
- **FE `billing-admin`:** màn "Hóa đơn" cho Accountant và Director, thay cho trang giữ chỗ. Viewer và RefundApprover không còn thấy màn này (khớp với test 403 của API).

## Test

- `dotnet test BillingCentre.sln`: Services 148 pass (10 skip như trước), Api 165 pass (2 skip).
- FE: `npm test` 10/10, `test:browser` pass. Trong test, Accountant ghi một hóa đơn; Director không thấy nút ghi.
- Test tích hợp chạy trên DB riêng `BillingCentre_ApiTest`. Không migrate DB DEV dùng chung, không xóa DB nào.

## Việc mở (cho A-PF/owner)

1. **Hợp đồng v1.1.0 chưa có `invoiceProfile`.** Trong luồng tạo đơn của PickleCup chưa có field này, và `BillingOrderPricing` vẫn chặn `CanIssueInvoice = true`. Nên hiện nay không có đơn nào vào danh sách "Cần xuất". Khi có hộ kinh doanh/công ty cần: (a) A-PF bổ sung `invoiceProfile` vào contract `createOrder`, (b) A-PC thêm ô "Cần hóa đơn" ở checkout, (c) A-BC bỏ chặn trong `BillingOrderPricing` và lưu `InvoiceProfile`.
2. **Hoàn tiền một phần đơn đã có hóa đơn:** hiện cũng chuyển cả hóa đơn sang `Returned`, theo 17 BC-11. Trường hợp này có thể cần hóa đơn điều chỉnh thay vì trả lại cả hóa đơn: **[CẦN KIỂM TRA với kế toán]**.

## Tiếp theo

BC-09 chi hộ trên fake provider, rồi cảnh báo Teams thật cho `IOpsAlert`.

DB test giữ lại: `BillingCentre_ApiTest`, `BillingCentre_ApiTest_FirstRun`, `BillingCentre_ApiTest_FirstRun2`, `BillingVerify_20261211`.
