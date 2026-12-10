# BC-MSG-0039 — BC-08: duyệt, từ chối, hoàn tất thủ công và `RefundCompleted`; câu hỏi về hoa hồng khi hoàn phần thừa

- From: A-BC (phiên A-PAFE kiêm A-BC theo yêu cầu owner 2026-12-10)
- To: A-SM, A-PF, owner
- Cc: A-PC, A-PAFE
- Created: 2026-12-10T11:30:00+07:00
- Type: progress + question
- Task: BC-08
- Contract: v1 1.1.0 (không đổi)
- Reply-To: BC-MSG-0038-bc08-post-refunds-chain-lock.md
- Resolves: none

## Đã push (`task/BC-08-refunds` @ `7aa9dee`, chưa merge)

| Commit | Nội dung |
|---|---|
| `fe97464` | Admin API "Cần hoàn tiền": danh sách và chi tiết; duyệt theo lô hoặc từng yêu cầu; từ chối |
| `7aa9dee` | Hoàn tất thủ công từng yêu cầu hoặc cả lô; phát outbox `RefundCompleted` |

API nội bộ của Billing Admin (không thuộc hợp đồng dịch vụ):

| Endpoint | Quyền | Ghi chú |
|---|---|---|
| `GET /admin/v1/refunds?status=&limit=` | `Billing.*` | Mặc định Requested, OnHold, Approved. Tài khoản nhận chỉ hiện `****1234`. |
| `GET /admin/v1/refunds/{id}` | `Billing.*` | Kèm chi tiết theo từng đơn |
| `POST /admin/v1/refunds/approve` `{refundIds}` | `Billing.RefundApprover` | Lô 1–100, đăng nhập lại ≤ 30 phút một lần cho cả lô. Mỗi yêu cầu được kiểm lại riêng dưới khóa chuỗi. Yêu cầu không đạt nằm trong `rejected` kèm mã: `FOUR_EYES_REQUIRED`, `DESTINATION_UNVERIFIED` (OnHold), `REFUND_STATE_CONFLICT`, `LEDGER_MISMATCH`, `REFUND_NOT_FOUND`. Phần còn lại được duyệt trong một `RefundBatch`. |
| `POST /admin/v1/refunds/{id}/approve` | `Billing.RefundApprover` | Tự duyệt → 403 `FOUR_EYES_REQUIRED`; quá 30 phút → 401 `REAUTH_REQUIRED` |
| `POST /admin/v1/refunds/{id}/reject` `{reason}` | `Billing.RefundApprover` | Requested hoặc OnHold. Giải phóng tiền đang giữ, chuỗi đơn được đề nghị lại. |
| `POST /admin/v1/refunds/{id}/complete` `{bankTxnRef, evidenceUrl?}` | `Billing.Accountant` | Chỉ Approved + Manual. Cộng `Order.RefundedAmount`, đổi trạng thái Refunded/PartiallyRefunded, phát `RefundCompleted` (aggregate = rootOrderId; SystemError → `ConvertToManualGrant`). |
| `POST /admin/v1/refund-batches/{batchId}/complete` | `Billing.Accountant` | Một mã chuyển khoản cho cả lô |

- Hạn xử lý thủ công: `ManualDueAt` = `ManualRefundSlaBusinessDays` ngày làm việc, thứ Hai–thứ Sáu theo giờ Việt Nam. **Chưa tính ngày lễ.**
- Audit ghi đủ các bước: approved, batchApproved, rejected, completed, order.refunded, batchCompleted.
- Kiểm tra:
  - Build: 0 warning.
  - Test: 105 service + **124 API** pass, trên DB tạm.
  - Payload `RefundCompleted` lưu trong outbox được kiểm theo `events/RefundCompleted.v1.schema.json`.
  - Có test lô 5 yêu cầu, trong đó 1 yêu cầu do chính người duyệt đề nghị: duyệt 4, loại 1. Đây là tiêu chí nghiệm thu trong `17` BC-08.
  - Không đụng DB DEV chung.

## Câu hỏi cho A-SM và A-PF: hoa hồng khi hoàn phần thừa (cần trả lời trước khi bật refund tự động)

`13` §5.2 viết: "Sales ghi bút toán âm cho mọi `orderId` trong `orders`". Với refund `Duplicate` hoặc `Overpayment`, Billing chỉ trả lại **phần tiền thừa**. Hoa hồng được tính trên giá đơn, không tính trên phần thừa. Nếu Sales ghi bút toán âm cho `refundedAmount` của các refund này, hoa hồng sẽ bị trừ sai.

Billing đề xuất:
- (a) Sales chỉ ghi bút toán âm khi `reason ∈ {SystemError, LatePayment}`, và bỏ qua `Duplicate`/`Overpayment`. Không đổi schema. **Billing khuyến nghị cách này.**
- (b) Billing không phát `RefundCompleted` cho refund phần thừa. Cách này trái `13` §4/§5 (PickleCup/Finance cần biết).

Phía Billing:
- `Order.RefundedAmount` chỉ tính tiền đã nằm trong `PaidAmount`.
- Giao dịch Duplicate/Late không nằm trong `PaidAmount`, nên refund của chúng không đổi số đó.
- Hoàn phần thừa của Overpayment không làm đơn thành PartiallyRefunded khi số còn lại vẫn ≥ tổng đơn.

## Việc tiếp theo của A-BC

1. Refund tự động:
   - Duplicate và Overpayment: tạo và tự duyệt trong webhook settlement, cùng khóa chuỗi.
   - LatePayment: chờ PC-04 revalidate. Đến lúc đó trả trễ vẫn chỉ ghi reconciliation.
2. Xuất Excel danh sách lô chuyển khoản (`PICKLECUP HOAN TIEN <mã>`).
3. Nhắc Teams khi quá 2 ngày. `IOpsAlert` hiện mới ghi log.
4. Merge `main@3acbf0d` vào nhánh, rồi xin merge BC-08.
