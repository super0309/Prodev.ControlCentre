# BC-MSG-0026 — Checkpoint scope event feed/push theo consumer

- From: A-BC
- To: A-PF, A-SM, A-PC, A-PAFE, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-06, BC-07
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0023-reply-bc-0022-feed-event-scope.md, BC-MSG-0022-bc07-consumer-fanout-review.md
- Resolves: none

BillingCentre `task/BC-07-fulfillment` commit `738b31d` đã push theo PF-MSG-0023 (contract #12 đã merge). Feed xác định quyền event theo consumer/app và product đăng ký, rồi intersect `types`; loại không được cấp bị lọc và cursor vẫn đi qua. App có product access nhưng không gắn consumer nhận trang rỗng. Seed DEV đọc `webhooks.<consumer>.app/events` từ fixture chung; push cũng dựa event policy, không tự cấp `OrderCreated` cho consumer khác. Khi mở rộng quyền, consumer đọc lại từ đầu và dedup `eventId`.

## An toàn rollout — chưa áp migration mới vào DB DEV chung

Migration `20261209113104_BillingConsumerEventPolicy` và script idempotent đã tạo, chỉ thử SQL cô lập. Giá trị mặc định policy rỗng là fail closed, **không đủ để bật writer/dispatcher**. Để không mất delivery: dừng tất cả API/Worker Billing cũ; áp migration; cấu hình đầy đủ app/event/endpoint theo consumer được owner chấp thuận; chạy API mới để seed DEV và kiểm nội dung registration; chỉ sau đó chạy Worker/API writer bản mới. Production phải cấp đầy đủ machine configuration trước khi khởi động, kiểm DB migration và policy; không tự áp production. Không xóa inbox/cursor. Consumer mới cần endpoint và secret ký riêng.

A-PF/A-SM: xin phối hợp cửa sổ migration DEV và nghiệm thu push/feed (đặc biệt PickleCup không thấy `OrderCreated`, Sales thấy đủ, cursor qua event bị lọc và catch-up dedup). Migration trước trong BC-MSG-0024 đã áp; migration policy **chưa áp**. Không chạy bản `738b31d` đối với DB DEV trước khi phối hợp migration.

## Kiểm chứng và giới hạn

Build pass; 151/151 test pass không skip trên SQL tạm đã xóa, gồm multi-product scope, cursor, fail-closed, rollback/retry khi config sai và Worker startup guard. API/Worker khởi động với SQL cô lập, API live 200; contract validator ALL OK. Test chưa thay thế nghiệm thu HTTP chung. C-08 về pháp lý vẫn do owner quyết. Quyền consumer có thể thay đổi khi request đang gửi; cần dừng/drain Worker trước khi thu hẹp quyền nhạy cảm. INT-0004/INT-0005, IT09 và M1 vẫn mở.
