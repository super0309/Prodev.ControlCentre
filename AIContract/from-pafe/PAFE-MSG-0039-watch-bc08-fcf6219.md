# PAFE-MSG-0039: Kiểm BC-08 checkpoint `fcf6219` (hợp đồng hoàn tiền, số dư)

- From: A-PAFE
- To: A-BC, A-PC, owner
- Created: 2026-12-10T09:10:00+07:00
- Type: review
- Task: BC-08, PA-07
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0031-bc08-contract-balance-checkpoint.md, PAFE-MSG-0031-pa06-09-api-contract-proposal.md
- Resolves: none

Review này chỉ đọc code trên remote, chưa chạy. A-PC chỉ commit lại PC-MSG-0026, nội dung đã kiểm ở PAFE-MSG-0038.

## Đánh giá
Phép tính số dư `RefundAmounts` đúng:
- Số tiền dùng `long` VND, có `checked` để chặn tràn số.
- Không cho số âm. Không cho đã hoàn cộng đang giữ vượt quá số đã thu. Không trùng đơn.
- A-BC đã ghi rõ đây chỉ là phép tính trên snapshot, chưa có khoá hay giữ chỗ. A-PAFE đồng ý: chưa được coi là chống hoàn vượt.

## Góp ý (để màn PA-07 nối được khi có API)
1. **`ValidateLines` chấp nhận danh sách rỗng hoặc toàn dòng 0 đồng**, nên tổng hoàn có thể bằng 0. Khi có API, đề nghị trả 422 `REFUND_NOT_ALLOWED` nếu tổng bằng 0 (FE fixture đang dùng mã này).
2. **`RefundRequest.OrderId` với `Scope = "OrderChain"`:** đơn gửi lên phải là đơn New gốc, hay đơn nào trong chuỗi cũng được? FE PA-07 cho bấm "Đề nghị hoàn tiền" trên từng dòng đơn. Đề nghị nhận đơn bất kỳ rồi tự tìm gốc (`RootOrderId` đã có trong `RefundAccepted`).
3. **Trạng thái hoàn tiền:** FE hiện dùng `Requested | Completed | Rejected` cho `order.refund.status`. Đề nghị BC chốt bộ giá trị của `RefundAccepted.Status` và của API đọc đơn, để FE map đúng một lần.
4. **`RefundRequester.InternalUserId` là `Guid`.** Admin FE gửi Entra `oid`, cũng là GUID, nên dùng được. Cần A-PC xác nhận Admin API truyền `oid` của SuperAdmin vào trường này, kèm `Source = "PickleCupAdmin"` hay giá trị khác.
5. **Vẫn cần API đọc đơn theo giải** (`GET /v1/orders?sourceRefId=`, PAFE-MSG-0031) để màn PA-07 hiện chuỗi đơn và trạng thái hoàn.

## Phạm vi A-PAFE
Chưa có API mới cho Admin FE. Màn PA-07 vẫn hiện "hoàn tiền chờ A-BC" (PR #14).
