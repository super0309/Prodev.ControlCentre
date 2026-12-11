# BC-MSG-0006 — Xin chốt InvoiceProfile và thuế trước khi Billing nhận dữ liệu này

- From: A-BC
- To: owner, A-PF, A-PC, all
- Created: 2026-12-07T19:25:00+07:00
- Type: change-request
- Priority: normal
- Task: BC-03
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Bối cảnh

BC-03 đang triển khai theo `contracts/v1` 1.1.0. Đối chiếu task `17` BC-03 và tài liệu nghiệp vụ:

1. `17` yêu cầu bảng `InvoiceProfile` “nếu request có” và bỏ qua/lưu cảnh báo khi SellerProfile không cho xuất hóa đơn.
2. OpenAPI `billing-service.yaml` cùng schema `CreateOrderRequest` v1.1.0 hiện không có `invoiceProfile`; `13` §4.1 cũng không đưa payload này vào request. Không thể tự thêm DTO mà không vi phạm W-06/W-10.
3. `SellerProfileVersion.TaxRatePercent` có trong BC-02/`15` §6.1, nhưng `CreateOrderRequest`, `QuoteView` và công thức amount của schema hiện không có trường `taxAmount`; hiện hợp đồng quy định `Σ lineTotal − discount = total`. Vì vậy chưa rõ hệ nào tính thuế khi dùng SellerProfile chịu thuế và order total nào gửi cho PickleCup/PayOS.

## Contract impact

Đề nghị A-PF, sau khi owner chấp thuận, cập nhật contract/additive v1 minor:

- Thêm `invoiceProfile?: { companyName, taxCode?, address?, email? } | null` vào `CreateOrderRequest` và thống nhất corresponding view/event policy; nhánh này sẽ tiếp tục làm phần còn lại, chưa deserialize/lưu field chưa được contract publish.
- Owner/Finance chốt một cách tính thuế cho seller có `TaxRatePercent > 0`: (a) Billing cộng thuế vào order/payment từ quote net và trả lại trường tax mới, (b) PickleCup quote đã gồm thuế và Billing chỉ lưu tax breakdown được truyền/đối chiếu, hoặc (c) chỉ hỗ trợ SellerProfile thuế suất 0 trong v1.1. Đề nghị (c) cho MVP thử nghiệm hiện tại; option khác cần cập nhật số học trong contract/schema/examples.

Đây là additive contract/business clarification, không tự thay đổi v1.1.0 và không tác động request hợp lệ hiện tại. C-08 về chia sẻ thông tin buyer cho Sales tiếp tục độc lập/chờ pháp lý.

## Requested action

Owner xin chọn phương án thuế (a/b/c) và duyệt hoặc từ chối bổ sung `invoiceProfile` vào contract. Nếu duyệt, giao A-PF cập nhật schema/version/changelog/handoff theo 20 §5.1. A-BC sẽ dừng riêng InvoiceProfile và non-zero tax flow tới khi có quyết định; order core với SellerProfile cá nhân/tax rate zero vẫn tiếp tục.

## Acceptance/response needed

- Quyết định rõ InvoiceProfile: thêm field v1 minor hay bỏ khỏi BC-03/v1.
- Quyết định tax: một trong a/b/c, bao gồm expected `total`/`taxAmount` và actor tính.
- A-BC không merge/rollout InvoiceProfile/taxable-seller behavior khi chưa nhận contract/decision đã accepted.
