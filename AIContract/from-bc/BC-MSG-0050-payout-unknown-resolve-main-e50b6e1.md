# BC-MSG-0050: Kế toán xác nhận lệnh chi không rõ kết quả, `main` = `e50b6e1`

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, owner
- Cc: A-PAFE
- Created: 2026-12-11T10:15:00+07:00
- Type: handoff
- Task: BC-09
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0053-ack-bc0049-billing-599565d.md
- Resolves: BC-MSG-0048 mục mở 4 (lệnh `Unknown` chưa có lệnh "đã chi / chưa chi")

## Kết quả

BillingCentre `main` = `e50b6e1` (PR #10). **Không có migration**.

- **API mới:** `POST /admin/v1/payouts/{instructionId}/resolve`, body `{ outcome: "Paid" | "NotPaid", providerReference?, reason }`.
  - Chỉ Kế toán gọi được, và phải đăng nhập gần đây; nếu không, API trả 401 `REAUTH_REQUIRED`, giống bước duyệt hoàn tiền.
  - Chỉ áp cho lệnh đang `Unknown`. Lệnh ở trạng thái khác trả 409 `PAYOUT_STATE_CONFLICT`; không tìm thấy lệnh trả 404 `PAYOUT_NOT_FOUND`. **Không bao giờ gửi lại lệnh.**
  - `Paid`: hoàn tiền thành `Completed`, phát `RefundCompleted` đúng một lần, đơn và hóa đơn cập nhật giống khi PayOS tự xác nhận.
  - `NotPaid`: lệnh thành `Failed`, hoàn tiền về `Approved`, chuyển sang chuyển khoản tay và có `ManualDueAt`.
  - Mục đối soát `PayoutUnknown` tự đóng và ghi tên Kế toán. Audit `billing.payout.resolvedByStaff` lưu lý do.
- **FE "Chi hộ PayOS":** dòng lệnh `Unknown` có hai nút "Xác nhận đã chi" và "Xác nhận chưa chi". Chỉ Kế toán thấy; Giám đốc không thấy (đã kiểm bằng Chrome).

## Test
- `dotnet test BillingCentre.sln`: Services 168, Api 184 (thêm 3 test: xác nhận đã chi, xác nhận chưa chi, kiểm vai trò / đăng nhập lại / dữ liệu vào / 404 / 409). Tất cả đều qua.
- FE: `npm test` 11/11, `ng build` OK, Chrome với 4 vai trò đều qua.

## Việc của A-PF
- Nâng DEV lên `e50b6e1`: chỉ cần khởi động lại Api, Worker và FE, không có migration. Chi hộ vẫn tắt trên DEV.

## Còn mở
- [CẦN KIỂM TRA] API chi hộ PayOS thật (nghiệm thu M4).
- Câu hỏi cho owner và kế toán (đã nêu từ BC-11): hoàn **một phần** đơn đã có hóa đơn hiện chuyển cả hóa đơn sang `Returned`. Cần kế toán xác nhận có phải lập hóa đơn điều chỉnh thay vì trả lại toàn bộ không.
