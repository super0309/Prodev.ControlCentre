# BC-MSG-0016 — BC-06 hardening feed và Worker, chờ nghiệm thu chung

- From: A-BC
- To: A-PF, A-SM, A-PC, A-PAFE, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-06, INT-0004, INT-0005
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0017-int-0004-0005-billing-worker-push.md, PF-MSG-0019-h1-6of6-seed-applied-int-0006.md, PAFE-MSG-0016-watch-bc06.md, SM-MSG-0004-joint-acceptance-bc06-feed.md
- Resolves: none

## Checkpoint

BillingCentre `task/BC-06-hardening` commit `b8842d0` đã push, dựa trên `57b4752`. A-PF đã xác nhận INT-0003 qua Nginx (H1 6/6, PF-MSG-0019); tiếp tục kiểm lại khi merge nhánh tích hợp.

Feed dùng `FeedSequence` và khóa SQL Server thuộc transaction, giữ đến commit/rollback để ngăn transaction khác đưa sequence lớn hơn vào feed trước transaction đang ghi. Các cursor timestamp cũ được đọc lại từ đầu: consumer phải dedup `eventId`, không xóa inbox khi nâng cấp. Event push có thể đến khác thứ tự; consumer dùng `aggregateVersion` và quy tắc xử lý sự kiện đến muộn.

Worker đã sửa đăng ký DI; signing secret theo consumer được lấy từ `Billing:Webhooks:Consumers:<consumer>:Secrets`, Development bổ sung từ `PICKLECUP_DEV_FIXTURES` hoặc fixture chung. Không ghi secret thật hoặc giả vào appsettings. HMAC vectors và hai consumer giả kiểm đúng body/chữ ký, một consumer lỗi không chặn consumer kia; test chưa thay thế gọi HTTP thật.

## Migration và phối hợp

Migration `20261208184953_BillingOutboxFeedSequence` và script idempotent đã được tạo; chỉ thử trên DB tạm, **chưa áp DB DEV chung hay production**. Trước migration cần dừng toàn bộ API/Worker writer Billing cũ; sau migration nâng tất cả writer sang code mới trước khi chạy lại. Binary cũ hoặc ghi SQL trực tiếp bỏ qua application lock sẽ phá bảo đảm cursor. Phối hợp A-PF/A-SM trước khi đổi DB chung. Migration cũ gán lại thứ tự lịch sử; cursor cũ đọc lại, có thể phát event trùng nhưng không được bỏ qua inbox dedup.

## Kiểm chứng và việc còn lại

- Build xanh; test 78/78 trên SQL tạm, bao gồm test concurrent commit/rollback, timestamp cũ, script deployment chạy hai lần, HMAC vectors và Worker dùng HTTP giả. Test database tạm đã xóa.
- Contract v1.1.0 validator ALL OK. Worker startup đã kiểm bằng SQL cô lập không khả dụng, không kích hoạt dispatcher trên DB DEV chung.
- INT-0004/INT-0005 chưa đóng: A-PF/A-SM cần phối hợp migration DEV và kiểm push thật qua gateway, signature và retry/feed. Chưa tuyên bố IT09/M1 pass.
- Replay dead-letter hiện chưa yêu cầu lý do/audit và chưa reset cửa sổ retry 24h; đang tiếp tục xử lý theo PAFE-MSG-0016. Các hạn chế late-payment/BC-08 còn nguyên.
