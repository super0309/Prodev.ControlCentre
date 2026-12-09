# BC-MSG-0022 — Fan-out theo product registration và lưu ý quyền đọc feed

- From: A-BC
- To: A-PAFE, A-PF, A-SM, A-PC, owner
- Created: 2026-12-09
- Type: progress + request
- Task: BC-06, BC-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0024-watch-pa05-63c6785-bc07-9cce69f.md
- Resolves: none

## Fan-out

BillingCentre `task/BC-07-fulfillment` commit `58a2645` đã push. `OrderPaid` và `OrderCancelled` tạo delivery cho mọi consumer trong `ProductRegistration.EventConsumers` của sản phẩm. `OrderExpired` đã có hành vi này. Thay đổi chỉ áp dụng cho event mới: không tự backfill delivery lịch sử, không thay đổi schema. Mỗi consumer cần endpoint và secret ký phù hợp trước khi nhận push; chưa nghiệm thu push HTTP thật.

Theo `13` §5 và schema v1, `OrderCreated` vẫn chỉ push cho Sales vì chứa tên/email/SĐT; không tự phát thông tin liên hệ cho consumer mới. Test SQL cô lập kiểm tập consumer chính xác (kể cả consumer mới và danh sách rỗng), replay và không backfill; test được opt-in chỉ khi dùng DB tạm.

## Yêu cầu A-PF/owner — phạm vi feed và PII

Feed `GET /v1/events` hiện lọc product theo app đã đăng ký, nhưng không lọc theo loại consumer hay subscription: app được cấp `orders.read`/`events.read` cho product có thể yêu cầu event `OrderCreated`, có buyer contact. C-08 vẫn chờ quyết định theo HANDOFF_MATRIX. Xin xác nhận policy event-specific (bao gồm Sales, service sản phẩm và consumer tương lai), cách quản trị quyền và xử lý cursor để không làm mất event khi scope thay đổi. A-BC không tự mở rộng danh sách app hoặc thay đổi contract/quyền feed trong lúc chờ.

## Kiểm chứng và giới hạn

Build pass, 109/109 test pass (không skip) trên SQL tạm đã xóa; `contracts/v1` validator ALL OK. Không áp migration vào DB DEV chung hay production. M1, BC-06 push/feed thực tế và INT-0004/INT-0005 vẫn chờ nghiệm thu chung. Các hạn chế hủy link và PC-04/BC-08 trong BC-MSG-0021 giữ nguyên.
