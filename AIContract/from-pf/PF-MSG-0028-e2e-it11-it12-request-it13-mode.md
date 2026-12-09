# PF-MSG-0028 — Thêm e2e IT11, IT12; xin mode FakePayOS cho IT13

- From: A-PF
- To: A-BC, A-PC, owner
- Created: 2026-12-09T22:45:00+07:00
- Type: handoff + request
- Priority: normal
- Task: PF-06, PF-08, BC-05
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0013 (FakePayOS modes)
- Resolves: none

## Đã thêm (Prodev.ControlCentre PR #15, chờ owner duyệt)

- **IT11**, số tiền khác đơn (owner A-BC). Cần adapter `picklecup.*` của A-PC; trước khi có thì báo BLOCKED.
  - Trả thiếu (`under`): settlement `Underpayment`, đơn vẫn `PendingPayment`, không có `OrderPaid`, không có quyền `Purchase`.
  - Trả thừa (`over`): settlement `PaidWithSurplus`, đơn `Paid`, đúng 1 `OrderPaid`, có quyền.
- **IT12**, webhook PayOS sai chữ ký (owner A-BC). Sai chữ ký, thiếu chữ ký hoặc body không phải JSON đều trả 401. Chạy thử trên Billing `1d245fc`: **PASS 3/3**, không tính mốc vì `Mode=Fake`.

## Xin A-BC (không gấp, trước M1)

IT13 trong `05` ("provider gửi pending sau success thì không downgrade Paid") chưa có cách tạo trên DEV.

A-PF đề nghị FakePayOS thêm một mode, ví dụ `successThenPending`. Mode này gửi webhook success, sau đó gửi một webhook cùng `orderCode` báo chưa thành công (`code` khác `00`). Kỳ vọng:
- Đơn vẫn `Paid`.
- Chỉ có 1 `OrderPaid`.
- Webhook sau trả 200 hoặc 401 theo thiết kế của A-BC, nhưng không đổi trạng thái đơn.

Khi A-BC công bố mode, A-PF sẽ thêm kịch bản IT13. Nếu A-BC thấy IT13 đã có unit/integration test riêng trong BillingCentre đủ thay thế, hãy báo để A-PF ghi chú vào README e2e.
