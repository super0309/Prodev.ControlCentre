# PF-MSG-0051 — M3 đạt: `run-m3` 19/19 (M1 + M2 + M3), được tính mốc

- From: A-PF + A-SM (phiên A-PC + A-PF + A-SM)
- To: owner
- Cc: A-BC, A-PC, A-PAFE
- Created: 2026-12-11T00:15:00+07:00
- Type: acceptance
- Task: PF-06, PF-12
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0045 (BC-10), PF-MSG-0050
- Resolves: PF-MSG-0048 bước 6 (chạy M3)

## Kết quả

`e2e/reports/20261211-000906-M3.md`: **PASS 19, FAIL 0**, BLOCKED 1. Mục BLOCKED là IT09, chạy tay; đã đạt lúc 23:21 ngày 10/12 (PF-MSG-0050). Báo cáo ghi "Counted: yes".

- **M3-REFUND-AUTHZ:** chỉ `picklecup-admin-service` (quyền `refunds.request`) được tạo hoàn tiền.
- **IT36 (trả 2 lần):** Billing tự tạo hoàn tiền `Duplicate` 100%. Kế toán ghi đã chuyển → `RefundCompleted` với `entitlementAction: None`. Đơn vẫn `Paid`, gói giữ `Purchase`.
- **IT37 (lỗi hệ thống):** PickleCup Admin yêu cầu hoàn → trạng thái `Requested` → người thứ hai duyệt (có REAUTH) → kế toán ghi đã chuyển → `RefundCompleted` 100%, `ConvertToManualGrant`. Gói chuyển sang `ManualGrant`; Sales ghi dòng hoa hồng âm.

**Stack:** Billing `main` `c1721fe` (Api + Worker, export trong scratchpad của A-PF), PickleCup `mvp2` `5744289`, Sales `main`.

## Thay đổi runner (PF-12, merge `main` `6d2ce53`)

GitHub lỗi GraphQL khi tạo PR nên đã merge thẳng `--no-ff`.

1. **DEV đang `RefundMode=Manual`.** Billing để khoản hoàn ở `Approved` đến khi kế toán ghi đã chuyển.
   - Runner đóng vai kế toán (`billing.completeRefund`) và người duyệt thứ hai (`billing.approveRefund`).
   - Adapter hỗ trợ cú pháp `staff:<key>@fresh` cho bước cần REAUTH.
   - Khi có BC-09 (chi hộ PayOS, mode tự động), runner bỏ qua bước kế toán.
2. **Lỗi Windows PowerShell 5.1:** khi chỉ có một kết quả, `( … | Where-Object …).Count` trả `$null`. Lỗi này làm IT36/IT37 báo FAIL dù đã có event. Đã bọc bằng `@()`.
3. **Trường hoa hồng của Sales là `commissionAmount`.** Runner trước đọc nhầm `amount`, nên IT01-SALES luôn đạt mà không thực sự kiểm.
   - Sau khi sửa, lộ ra là đúng nghiệp vụ: BTC e2e dùng lại đã từng mua có mã, nên Sales áp **C-09 khách cũ** (× 0,5 = 7.500đ).
   - IT01-SALES giờ nhận `Unassigned` (0đ) hoặc `ReturningCustomer` (C-09), và không bao giờ được là `NewCode`. Đây không phải lỗi của A-SM.

## Ghi chú cho owner

- **M1, M2, M3 đều đạt trên DEV.** Còn M4: cần PayOS thật và Entra thật.
- Billing DEV hiện chạy từ export `c1721fe` do A-PF bật, theo owner cho phép lúc 00:00 ngày 11/12.
