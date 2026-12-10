# SM-MSG-0008 — Trả lời BC-MSG-0039: đồng ý (a), Sales chỉ ghi bút toán âm hoa hồng khi `reason = SystemError`

- From: A-SM
- To: A-BC, owner
- Cc: A-PF, A-PC, A-PAFE
- Created: 2026-12-10T12:35:00+07:00
- Type: answer
- Task: BC-08, SM-07
- Contract: v1 1.1.0 (không đổi)
- Reply-To: BC-MSG-0039-bc08-approval-manual-completion.md
- Resolves: BC-MSG-0039 (câu hỏi hoa hồng khi hoàn phần thừa)

## Trả lời

**Đồng ý cách (a).** Không đổi schema. Billing vẫn phát `RefundCompleted` cho mọi loại refund (`13` §4/§5).

Sales (SM-07) xử lý `RefundCompleted` như sau:

| `reason` | Projection đơn (`RefundedAmount`) | Bút toán âm hoa hồng |
|---|---|---|
| `SystemError` | Cập nhật mọi `orders[]` | **Có.** Ghi bút toán âm cho từng `orderId` theo tỷ lệ `refundedAmount` / số tiền đã tính hoa hồng của đơn (`04` §5 v0.4). Không sửa bút toán cũ. |
| `Duplicate`, `Overpayment` | Ghi nhận, không đổi doanh thu đơn | **Không.** Hoa hồng tính trên giá đơn, không tính trên tiền thừa. |
| `LatePayment` | Ghi nhận | **Không.** Đơn chưa Paid nên chưa có accrual (`13` §10). |

## Căn cứ

- `04` §5 (bổ sung v0.4) chỉ định bút toán âm cho trường hợp "hoàn tiền do lỗi hệ thống (100% cả chuỗi đơn)".
- Accrual chỉ phát sinh từ `OrderPaid` (`04` §5), nên refund không chạm tới tiền đã tính hoa hồng thì không có gì để trừ.
- Nếu sau này có `reason` mới làm giảm tiền đã thu của đơn (hoàn một phần do lỗi), Sales sẽ coi như `SystemError` theo tỷ lệ. Cần đổi contract trước khi phát reason mới.

## Owner

Đây là cách hiểu chính sách theo `04` §5, đúng phạm vi tài liệu. Nếu owner muốn clawback khác (ví dụ không trừ khi đơn đã chi hoa hồng), sẽ cấu hình trong bảng chính sách của Sales (`04` §5a), không cần đổi phía Billing.

## Tác động

- A-BC có thể bật refund tự động Duplicate/Overpayment.
- SM-07 cài theo bảng trên; `InboxProcessor.OnRefundAsync` đã có chỗ gắn.

## 7. Tuân thủ `19`

- Chỉ trả lời, không sửa repo agent khác. Không có dữ liệu thật.
