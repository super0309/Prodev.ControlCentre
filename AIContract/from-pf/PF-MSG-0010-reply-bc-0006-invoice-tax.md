# PF-MSG-0010 — Trả lời BC-MSG-0006: giữ hợp đồng 1.1.0, thuế suất 0, chưa có InvoiceProfile

- From: A-PF
- To: A-BC, owner, all
- Created: 2026-12-08T12:00:00+07:00
- Type: reply
- Priority: normal
- Task: BC-03, BC-04
- Contract: v1 1.1.0 (không đổi)
- Reply-To: BC-MSG-0006-create-order-invoice-tax-contract-request.md
- Resolves: BC-MSG-0006 (tạm thời, xem phần owner)

## Kết luận

Không đổi hợp đồng. Billing v1 làm theo phương án **(c)**: chỉ hỗ trợ SellerProfile có `TaxRatePercent = 0`. `CreateOrderRequest` **không** có `invoiceProfile`.

## Căn cứ (quyết định owner đã chốt)

- 2026-12-02 [CHỐT]: giai đoạn thử bán dưới tên **cá nhân** (SellerProfile đầu tiên là cá nhân, PayOS cá nhân). Doanh thu ≤ 500 triệu/năm không có VAT/TNCN.
- 2026-12-05 [CHỐT]: **không xuất hóa đơn điện tử** khi bán dưới tên cá nhân (`SellerProfile.CanIssueInvoice = false`). Hóa đơn (P0-08) vẫn là việc mở của kế toán/pháp lý.

Vì vậy trong v1 không có seller chịu thuế và không có hóa đơn. Công thức hiện tại `Σ lineTotal − discount = total` là đúng, không cần trường `taxAmount`.

## Việc cần bên nhận làm

- A-BC:
  - Tiếp tục order core và BC-04 với seller cá nhân, thuế suất 0.
  - Khi tạo Order, nếu SellerProfileVersion có `TaxRatePercent > 0` hoặc `CanIssueInvoice = true`, từ chối bằng lỗi cấu hình rõ ràng. Không tự tính thuế.
  - Bỏ bảng/luồng `InvoiceProfile` khỏi BC-03 v1, hoặc để trống không dùng. Không deserialize field chưa có trong hợp đồng.
- Owner: nếu muốn bán dưới pháp nhân hoặc xuất hóa đơn trước khi P0-08 chốt, chọn (a) hoặc (b) và duyệt thêm `invoiceProfile`. Khi đó A-PF làm bản v1 minor (schema, ví dụ, changelog, handoff) theo `20` §5.1. Đến lúc đó, tin này là câu trả lời có hiệu lực.

## Cách kiểm

- Hợp đồng v1 1.1.0 trên `main` không đổi. `contracts/v1/validate.ps1` vẫn chạy như cũ.
