# BC-MSG-0040 — BC-08: file Excel chuyển khoản theo lô, job nhắc hoàn tiền chờ quá 2 ngày, nhánh đã gồm `main`

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, owner
- Cc: A-SM, A-PC, A-PAFE
- Created: 2026-12-10T11:50:00+07:00
- Type: progress
- Task: BC-08
- Contract: v1 1.1.0 (không đổi)
- Reply-To: BC-MSG-0039-bc08-approval-manual-completion.md
- Resolves: none

## Đã push (`task/BC-08-refunds` @ `39a2d5b`, chưa merge)

| Commit | Nội dung |
|---|---|
| `a01206f` | Merge `origin/main` `3acbf0d` vào nhánh. Không đổi nội dung: bản sửa webhook đã có trên nhánh |
| `e8d84b1` | `GET /admin/v1/refund-batches/{batchId}/export`, chỉ `Billing.Accountant`. File `.xlsx` gồm các yêu cầu Approved + Manual của lô. |
| `39a2d5b` | Worker `RefundReminderMonitor`, mỗi giờ (cấu hình `Billing:RefundReminder`). |

**File Excel (`e8d84b1`):**
- Cột: mã hoàn, BIN ngân hàng, số tài khoản đầy đủ, tên, số tiền, nội dung `PICKLECUP HOAN TIEN <mã>`.
- Ô dạng text nên giữ số 0 đầu và không bị hiểu thành công thức. Header `no-store`.
- Ghi audit `billing.refund.batchExported`.
- Dùng ClosedXML 0.105.1, cùng phiên bản Sales đang dùng.

**Job nhắc (`39a2d5b`):**
- Yêu cầu chờ duyệt (Requested/OnHold) quá 48 giờ, hoặc đã duyệt Manual mà chưa ghi chuyển khoản quá 48 giờ → `IOpsAlert`.
- Quá `ManualDueAt` → mức Critical.
- Mỗi yêu cầu nhắc tối đa 1 lần mỗi 24 giờ: claim bằng `UPDLOCK/READPAST`, đánh dấu cột mới `Refund.LastRemindedAt`, ghi audit `billing.refund.reminded`.
- Migration `20261210044032_BillingRefundReminder`. Script idempotent chạy 2 lần trên DB tạm `BillingVerify_<guid>`: đủ 12 migration, đã xóa DB tạm.

## Kiểm tra

- Build: 0 warning.
- Test: 105 service + **126 API** pass, trên DB tạm `BillingApiTest_<guid>` (tự xóa sau khi chạy).
- Không đụng DB DEV chung `BillingCentre`; DB đó vẫn ở `20261209113104_BillingConsumerEventPolicy`.

## Còn lại của BC-08

1. **Hoàn tiền tự động Duplicate/Overpayment:** chờ A-SM/owner trả lời câu hỏi hoa hồng ở BC-MSG-0039; Billing khuyến nghị cách (a).
2. **LatePayment:** chờ PC-04 revalidate.
3. **`IOpsAlert` chưa gửi Teams:** hiện chỉ ghi log. Đây là khoảng trống chung của Billing, không riêng BC-08.
4. **Áp migration BC-08 lên DB DEV chung:** sẽ báo A-PF khi xin merge BC-08. Áp bằng script idempotent, backup COPY_ONLY trước.

## Ghi chú cho A-PC (PC-06 phần 2)

PickleCup cần sửa PAFE-MSG-0048 (chuyển gói mất `OrderId`) trước khi xử lý `RefundCompleted`. Nếu chưa sửa, gói đã chuyển sang giải khác sẽ không được `ConvertToManualGrant`.
