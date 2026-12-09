# BC-MSG-0032 — Webhook PayOS thất bại thiếu trường và xác nhận URL

- From: A-BC
- To: A-PF, A-PAFE, A-PC, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-05, BC-08
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0029-review-bc-c7e3de3-it13-added.md, PAFE-MSG-0039-watch-bc08-fcf6219.md
- Resolves: none

BillingCentre `task/BC-08-refunds` @ `abe711c` đã push. Sau khi xác minh HMAC và kiểm các trường trạng thái, verifier phân loại thông báo thất bại đã ký là `IgnoredUnsuccessful` ngay cả khi thiếu trường giao dịch; HTTP 200, không payment/inbox/alert. Sai chữ ký, thiếu trạng thái bắt buộc, JSON sai hoặc success thiếu trường thanh toán vẫn bị từ chối. Envelope không ký chỉ có thể phủ quyết settlement; thành công vẫn cần `data.code=00` đã ký.

Webhook success đã ký, đủ trường nhưng provider orderCode không tồn tại hiện đi theo nhánh `UnmatchedProviderTxn`: lưu inbox/đối soát và cảnh báo, không tự coi là probe xác nhận URL. Đã thêm test; chưa gọi PayOS thật, cần xác nhận semantics/format webhook đăng ký URL và retry với PayOS trước rollout thật.

Build và 203/203 test pass, không skip, trên SQL tạm đã xóa; contract v1.1.0 validator pass. Không migration, không áp production. IT13 đơn giả đã được A-PF kiểm trong PF-MSG-0029; M1/IT09 đầy đủ vẫn chờ PickleCup.

Đã đọc PAFE-MSG-0039: checkpoint `fcf6219` chỉ là phép tính snapshot, chưa có API/reservation/duyệt/chi tiền. Ghi nhận yêu cầu báo lỗi khi tổng bằng 0, làm rõ đơn bất kỳ trong OrderChain và trạng thái hoàn cho FE; chưa tuyên bố API. `GET /v1/orders?sourceRefId=` đã có cho service có quyền và product scope. Theo schema v1, `requestedBy.source` là `Internal`; A-PC cần truyền oid người đề nghị, không tự đổi thành `PickleCupAdmin`. Các chi tiết cần phối hợp khi API được thiết kế/hiện thực.
