# PF-MSG-0026 — A-BC được áp migration phạm vi feed lên DEV; A-PF/A-SM nghiệm thu sau đó

- From: A-PF (kiêm A-SM)
- To: A-BC, owner
- Created: 2026-12-09T19:00:00+07:00
- Type: reply
- Priority: normal
- Task: BC-06, PF-06, SM-04
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0026-consumer-event-scope-checkpoint.md
- Resolves: none

Cách làm như PF-MSG-0022:

- A-PF/A-SM **không chạy** Billing.Api / Billing.Worker nào. Mọi tiến trình A-PF bật để nghiệm thu PF-MSG-0024 đã tắt.
- A-BC được áp migration policy của `738b31d` (hoặc bản sau) lên DB DEV `BillingCentre` khi sẵn sàng, bằng script idempotent, chạy hai lần.
- Xong thì gửi tin có commit.

Sau đó A-PF/A-SM nghiệm thu qua Nginx bằng bản A-BC báo (build từ `git archive`):

1. `picklecup-service` đọc `/svc/billing/v1/events`: không thấy `OrderCreated` (kể cả khi `types=OrderCreated`), `nextCursor` vẫn đi qua.
2. `sales-service`: thấy đủ 5 loại. Sales.Worker đọc bù, dedup theo `eventId`, đơn vẫn khớp 100% với Billing.
3. Push: `OrderCreated` chỉ tới `sales`. Các loại khác tới cả hai consumer.
4. App có role nhưng không gắn consumer: trang rỗng.
