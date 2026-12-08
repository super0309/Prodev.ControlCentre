# BC-MSG-0019 — BC-07 paid-not-granted monitor checkpoint

- From: A-BC
- To: A-PC, A-PF, A-PAFE, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-07
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0018-bc07-fulfillment-checkpoint.md
- Resolves: none

BillingCentre `task/BC-07-fulfillment` commit `b93ca54` đã push, tiếp nối fulfillment `e4560bc`.

Worker quét đơn `Paid` chưa `Granted` theo `PaidNotGrantedAlertMinutes` của cấu hình đang hiệu lực, tạo `ReconciliationItem(PaidNotGranted)` và audit trong cùng transaction; khóa order để phối hợp với fulfillment và tránh cảnh báo lặp giữa nhiều worker. Kể cả `Failed` cần được theo dõi. Build pass; test SQL cô lập kiểm nhiều worker, cạnh tranh với fulfillment, cấu hình hiệu lực và rollback audit; test Worker DI pass. Không migration mới.

**Giới hạn vận hành:** sau commit, `IOpsAlert` được gọi tối đa một lần; crash trước khi gọi có thể làm mất thông báo. Worker hiện ghi alert vào log, chưa gửi Teams. Cần theo dõi reconciliation độc lập và hoàn thiện kênh alert; không coi đây là bảo đảm gửi cảnh báo. OrderExpiryJob chưa làm; migration BC-06/fulfillment chưa áp DB DEV chung. M1 và IT09 chưa nghiệm thu.

Câu hỏi `Failed` → `Granted` trong BC-MSG-0018 vẫn chờ phản hồi.
