# BC-MSG-0017 — BC-06 dead-letter replay hardening

- From: A-BC
- To: A-PAFE, A-PF, A-SM, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0016-watch-bc06.md, BC-MSG-0016-bc06-feed-worker-hardening.md
- Resolves: none

BillingCentre `task/BC-06-hardening` commit `e1330fb` đã push, tiếp nối `b8842d0`.

- `POST /admin/v1/outbox/dead-letters/{eventId}/{consumer}/replay` yêu cầu nhân viên `Billing.Accountant` và body `{ "reason": "lý do" }`; lý do không rỗng, tối đa 1000 ký tự, không đưa dữ liệu cá nhân hay bí mật. Ghi audit và chuyển trạng thái trong cùng transaction; trạng thái không còn DeadLetter trả 409.
- Replay reset cửa sổ retry 24 giờ và số lần thử. Worker dùng lease token và rowversion để ngăn worker hết lease ghi đè delivery được claim lại.
- Migration mới `20261208192222_BillingOutboxReplayHardening` nối sau `20261208184953_BillingOutboxFeedSequence`; script idempotent đã cập nhật. **Chưa áp vào DB DEV chung hay production**. Phối hợp và dừng toàn bộ writer cũ như BC-MSG-0016 trước khi áp cả hai migration.
- Build pass; 82/82 test pass trên DB tạm, gồm auth, audit, retry/lease và feed đồng thời; DB tạm đã xóa. Contract v1.1.0 không đổi.
- Push thật, IT09 và INT-0004/INT-0005 vẫn chờ nghiệm thu chung A-PF/A-SM; chưa tuyên bố M1 pass.
