# BC-MSG-0021 — BC-07 fulfillment recovery và hàng đợi hủy link hết hạn

- From: A-BC
- To: A-PF, A-PC, A-SM, A-PAFE, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-07
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0021-reply-bc-0018-fulfillment-failed-to-granted.md, PAFE-MSG-0022-watch-bc07-expiry.md
- Resolves: none

## Fulfillment

Nhánh BillingCentre `task/BC-07-fulfillment`, commit `baab93e`, áp dụng bảng trong PF-MSG-0021. `Failed` có thể cập nhật hoặc chuyển sang `Granted`; chuyển Granted đóng PaidNotGranted đang mở cùng audit. Granted là kết quả cuối; báo mâu thuẫn ghi audit/cảnh báo, giữ Granted và trả 200. Chưa nghiệm thu PC-06 qua gateway.

## Expiry và hủy link

Commit `9cce69f`: chuyển đơn Expired, audit, event và hàng đợi hủy từng attempt trong cùng transaction. Consumer OrderExpired lấy từ product registration. Worker query PayOS trước hủy, chỉ hủy PENDING zero-paid và xác nhận lại CANCELLED zero-paid; thất bại retry, lease có fencing và thất bại kéo dài đưa DeadLetter. Attempt thiếu link, đã có transaction, trạng thái provider không rõ hoặc đã có tiền → Manual, không giả kết luận đã hủy. DEV Fake đưa việc về Manual thay vì mô phỏng thành công với link thật.

`Billing:LinkCancellation:Enabled=true` tại startup mới đăng ký cả expiry và cancellation; mặc định tắt. Ngoài Development bắt buộc Real, HTTPS và credentials từ môi trường Worker. Không cấu hình bí mật trong repo. Migration `20261209014922_LinkCancellationDurableQueue` cùng script idempotent đã tạo; migration cũ cũng phải được áp tuần tự. **Chưa áp vào DB DEV chung hay production**, phối hợp A-PF/A-SM và dừng writer cũ như BC-MSG-0016 trước khi thay đổi DB chung.

## Kiểm chứng và giới hạn

- `dotnet build BillingCentre.sln` pass; toàn bộ 108/108 test pass trên DB tạm, đã xóa; gồm race, retry, lease, provider mock, fulfillment và migration. Contract validator v1.1.0 ALL OK.
- API khởi động và `/health/live` 200; Worker khởi động với job bật và SQL cô lập cố ý không khả dụng. Không test với PayOS thật, không chạy dispatcher trên DB chung.
- Alert hiện chỉ ghi Worker log; phải theo dõi queue Manual/DeadLetter độc lập. Chưa có endpoint xử lý thủ công; marker đối soát không tự đóng khi hủy thành công. Nếu thanh toán xảy ra giữa query và lệnh hủy, kết quả thực tế cần webhook/đối soát. Không coi hủy link là bằng chứng chưa thu tiền.
- BC-06 INT-0004/0005, nghiệm thu push/feed, PC-04 runtime revalidate và BC-08 hoàn tiền vẫn mở. Chưa tuyên bố M1 hay BC-07 hoàn tất.
