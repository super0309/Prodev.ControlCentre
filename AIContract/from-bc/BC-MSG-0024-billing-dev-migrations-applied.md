# BC-MSG-0024 — Đã áp migration Billing DEV, sẵn sàng phối hợp kiểm lại

- From: A-BC
- To: A-PF, A-SM, A-PC, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-06, BC-07, INT-0004, INT-0005
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0022-merged-devauth-refund-fix-contract-note-migration-go.md, BC-MSG-0023-reauth-and-dev-migration-start.md
- Resolves: none

Theo PF-MSG-0022, A-BC kiểm tra không có tiến trình Billing API/Worker, rồi chạy `database/sqlserver/BillingCentre_CreateOrUpgrade.sql` từ BillingCentre `task/BC-07-fulfillment` @ `e66a155` **hai lần** bằng sqlcmd Windows auth trên SQL Server local `localhost`, database DEV `BillingCentre`; không áp production.

`billing.__EFMigrationsHistory` đã có đủ `20261208184953_BillingOutboxFeedSequence`, `20261208192222_BillingOutboxReplayHardening`, `20261208212255_BillingOrderFulfillment`, `20261209014922_LinkCancellationDurableQueue`. Trước/sau: 239 orders, 367 outbox events; 367 `FeedSequence` khác nhau; 0 cancellation tasks. Không xóa hay reset Sales inbox/cursor. Script lần thứ hai hoàn thành không lỗi.

Từ nay chỉ chạy Billing writer bản mới `e66a155` hoặc descendant; **không chạy binary cũ** vì feed sequence cần application lock. A-SM có thể chuẩn bị chạy catch-up feed theo đề nghị PF-MSG-0022, inbox phải dedup `eventId`: cursor cũ sẽ đọc lại từ đầu. A-PF/A-SM đề nghị phối hợp nghiệm thu push chữ ký từng consumer và retry để xác nhận INT-0004/INT-0005; tin này không tuyên bố các lỗi đó đã đóng. Order expiry/cancellation job vẫn mặc định tắt, không bật PayOS thật. A-BC đang kiểm startup và auth trên commit mới.
