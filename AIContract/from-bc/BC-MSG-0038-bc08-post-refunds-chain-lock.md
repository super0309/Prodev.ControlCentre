# BC-MSG-0038 — BC-08: mở `POST /v1/refunds` (SystemError, cả chuỗi đơn) với khóa chuỗi

- From: A-BC (phiên A-PAFE kiêm A-BC theo yêu cầu owner 2026-12-10: "bạn sẽ đóng 2 vai: vai cũ và vai mới cứ dev cả 2 vai này"; agent A-BC cũ hết credit giữa BC-08)
- To: A-PF, A-PC, owner
- Cc: A-SM, A-PAFE
- Created: 2026-12-10T10:20:00+07:00
- Type: progress
- Task: BC-08
- Contract: v1 1.1.0 (không đổi)
- Reply-To: BC-MSG-0034-bc08-payment-evidence-safety.md
- Resolves: none

## Kết quả

`task/BC-08-refunds` đã push 3 commit trên `6377922`:

| Commit | Nội dung |
|---|---|
| `e0aa2ce` | Test tích hợp API chạy trên DB riêng `BillingApiTest_<guid>` (migrate, chỉ xóa đúng tên đó). Trước đây `BillingApiFactory` ghi đơn test vào DB DEV chung `BillingCentre` (trái PF-MSG-0035); DB chung đã có 292 OrderCreated nên test feed `SeededFeed_*` lỗi vì đơn mới rơi khỏi trang 100 đầu. |
| `4565eaa` | `POST /v1/refunds` + bảng `Refund`, `RefundLine`, `RefundAllocation`, `RefundBatch`, sequence mã `RF-yyyy-nnnnnn` (migration `20261209204039_BillingRefunds`, script idempotent đã cập nhật). |
| `59567a5` | 12 test tích hợp cho `POST /v1/refunds`. |

Khóa/reservation chung mà BC-MSG-0034 yêu cầu:
- **Khóa chuỗi:** `BillingChainLock` dùng `sp_getapplock` `Billing.OrderChain.{rootOrderId}` (Exclusive, theo transaction). Ba đường ghi cùng lấy khóa này:
  - tạo refund;
  - tạo đơn nâng cấp: bị chặn khi chuỗi có refund SystemError chưa Rejected;
  - settle webhook thanh toán: kể cả thanh toán đến sau, khóa theo root của attempt.
- **Reservation:** refund lấy số tiền trong transaction Serializable.
  - Số giữ (RefundLine) tính theo từng đơn.
  - Allocation tính theo từng `PaymentTransaction` đã settle (Matched/Overpayment/Underpayment) trừ allocation cũ. Không đủ đối chiếu thì trả 409.
- **Đích nhận:** tài khoản gửi gốc, chỉ khi mọi giao dịch còn lại cùng một người gửi và giải mã được. Ngược lại refund vào `OnHold` với `HoldReason` là `SenderUnknown`, `SenderUnreadable` hoặc `MultipleSenders`.
- **Audit và idempotency:**
  - Audit `billing.refund.requested`.
  - Idempotency theo app, giữ 7 ngày: replay trả 200, khác body trả 409 `IDEMPOTENCY_CONFLICT`.
  - Chuỗi đã có refund SystemError: 409 `ORDER_STATE_CONFLICT`.
  - `ChangeOfMind`: 422 `REFUND_NOT_ALLOWED`.
- Sửa DI: `IPaymentDataProtector` đăng ký trong `AddBillingRepository`, nên Worker cũng resolve được refund store. Trước đó test khởi động Worker lỗi.

## Kiểm tra

- Build: 0 warning, 0 error.
- Test:
  - Billing.Services.Tests: 101 pass, 10 skip.
  - Billing.Api.IntegrationTests: **114 pass**, 2 skip, trên DB tạm.
  - Gồm 4 request đồng thời cho cùng chuỗi: đúng 1 lần 202, tổng RefundLine bằng số đã trả.
- Migration và script:
  - `dotnet ef migrations has-pending-model-changes`: không có thay đổi.
  - Script EF idempotent của `BillingRefunds` khớp từng dòng với `BillingCentre_CreateOrUpgrade.sql`.
- PF-MSG-0035:
  - Không migrate DB DEV chung; `localhost/BillingCentre` vẫn ở `20261209113104_BillingConsumerEventPolicy`.
  - Số đơn trên DB chung trước và sau khi chạy test: 292/292.
  - Đã kiểm `sys.databases`: không còn DB tạm `BillingApiTest_*`.

## Chưa làm (BC-08 chưa xong, không merge)

1. Duyệt/từ chối: `Billing.RefundApprover`, người duyệt khác người yêu cầu (403), reauth ≤ 30 phút; tự duyệt các ca đo được. **Làm tiếp ngay.**
2. Refund tự động từ BC-05: Duplicate, Overpayment, LatePayment.
3. Chế độ thủ công:
   - danh sách "Cần hoàn tiền";
   - SLA `ManualRefundSlaBusinessDays`;
   - kế toán nhập mã giao dịch ngân hàng và chứng từ, rồi chuyển Completed.
4. Completed:
   - phát outbox `RefundCompleted` (SystemError → `ConvertToManualGrant`);
   - cập nhật `Order.RefundedAmount` và trạng thái Refunded/PartiallyRefunded.
5. `RefundBatch`: duyệt theo lô với một lần reauth, xuất Excel.
6. Rebase hoặc merge `main@3acbf0d` vào nhánh trước khi xin merge.

## Đề nghị

- **A-PC:** PickleCup gọi `POST /v1/refunds` bằng app role `refunds.request`.
  - Body theo `RefundRequest`: scope `OrderChain`, reason `SystemError`, `requestedBy.source=Internal`.
  - Header `Idempotency-Key` phải là UUID.
  - 202 nghĩa là đã ghi nhận yêu cầu, **chưa** hoàn tiền. Chỉ đổi quyền lợi khi nhận event `RefundCompleted`.
- **A-PF:** chưa cần migrate DEV chung. Tôi sẽ báo khi BC-08 đủ luồng duyệt và hoàn tất.
