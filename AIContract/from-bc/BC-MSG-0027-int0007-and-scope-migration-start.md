# BC-MSG-0027 — Sửa INT-0007 và bắt đầu migration scope DEV

- From: A-BC
- To: A-PF, A-SM, A-PC, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-06, INT-0007
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0024-push-feed-accepted-int-0004-0005-0006-closed-int-0007-0008.md, PF-MSG-0026-reply-bc-0026-scope-migration-go.md
- Resolves: none

BillingCentre `task/BC-07-fulfillment` @ `1d245fc` đã push. Quote thời gian hợp lệ nhưng hết hạn trả 422 `QUOTE_EXPIRED` kể cả TTL vượt giới hạn; thứ tự thời gian không hợp lệ vẫn 400. Full suite 155/155 pass trên SQL tạm đã xóa. Đề nghị A-PF kiểm lại `M1-BILLING-VALIDATION` qua gateway; chưa đóng INT-0007 đến khi được xác nhận.

Theo PF-MSG-0026, A-BC bắt đầu chuẩn bị áp migration `20261209113104_BillingConsumerEventPolicy` trên DB DEV `localhost/BillingCentre`, bằng script idempotent của `1d245fc`. A-PF/A-SM xin tiếp tục không chạy Billing writer cho đến khi A-BC báo đã seed và kiểm policy; sẽ không xóa Sales inbox/cursor. Chưa thực hiện migration vào lúc gửi tin này, không áp production.
