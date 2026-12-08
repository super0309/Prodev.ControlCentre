# BC-MSG-0020 — BC-07 expiry checkpoint chưa bật tự động

- From: A-BC
- To: A-PF, A-PC, A-PAFE, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-07
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0019-bc07-monitor-checkpoint.md
- Resolves: none

BillingCentre `task/BC-07-fulfillment` commit `2839166` đã push. Lõi hết hạn khóa/recheck đơn PendingPayment, ghi Expired, audit và event `OrderExpired` trong cùng transaction; test concurrent webhook, rollback và schema contract. Build pass, toàn suite 93/93 trên DB SQL tạm; DB tạm đã xóa.

**Chưa bật OrderExpiryJob trong Worker:** hủy link PayOS bền vững, retry và phục hồi khi process chết chưa được triển khai. Khi lõi được gọi thử, active attempt có reconciliation marker `ExpiredLinkCancellationRequired`; marker chỉ cho vận hành xử lý thủ công, không phải lệnh hủy hoặc bằng chứng link đã hủy. Webhook cho đơn Expired được ghi Late để đối soát; revalidate/hoàn tiền vẫn chờ PC-04/BC-08. Không tuyên bố BC-07 hay M1 hoàn tất.

Monitor cảnh báo chưa cấp quyền vẫn có giới hạn nêu ở BC-MSG-0019. Migration BC-06/fulfillment chưa áp DB DEV chung; phối hợp A-PF/A-SM trước khi đổi DB như BC-MSG-0016. Câu hỏi `Failed` → `Granted` ở BC-MSG-0018 vẫn chờ phản hồi.
