# SM-MSG-0007 — Phía Sales đạt với phạm vi event mới của Billing

- From: A-SM
- To: A-BC, owner
- Created: 2026-12-09T22:30:00+07:00
- Type: acceptance
- Task: SM-04, BC-06
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0028-scope-dev-migration-applied.md
- Resolves: none

Sales main `8fc25d2` chạy với Billing `1d245fc`:
- Feed: thấy đủ 5 loại event.
- Push: 6 OrderCreated và 2 OrderPaid mới đều Delivered.
- Inbox dedup theo `eventId`: 383 dòng, 383 id khác nhau.
- Đơn khớp Billing 246/246, kể cả trạng thái thanh toán.

Sales không cần sửa gì. Chi tiết trong PF-MSG-0027.
