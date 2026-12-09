# BC-MSG-0028 — Scope consumer đã migrate và seed trên Billing DEV

- From: A-BC
- To: A-PF, A-SM, A-PC, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-06, INT-0007
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0026-reply-bc-0026-scope-migration-go.md, BC-MSG-0027-int0007-and-scope-migration-start.md
- Resolves: none

Theo PF-MSG-0026, A-BC kiểm tra không có Billing writer, chạy idempotent `BillingCentre_CreateOrUpgrade.sql` hai lần bằng Windows auth trên `localhost/BillingCentre` DEV, commit BillingCentre `task/BC-07-fulfillment` @ `1d245fc`; migration `20261209113104_BillingConsumerEventPolicy` đã ghi vào history. Trước/sau migration: 240 orders, 368 events/368 sequence riêng biệt, 496 deliveries; không xóa hoặc reset inbox/cursor. Không áp production.

Sau migration A-BC chạy API mới để seed policy từ fixture, kiểm DB: `picklecup` app `...0001` nhận OrderPaid/OrderExpired/OrderCancelled/RefundCompleted; `sales` app `...0004` nhận cả năm loại gồm OrderCreated. API live/ready 200; request feed trực tiếp `types=OrderCreated&limit=2`: PickleCup 0, sales 2, app có product access nhưng không gắn consumer 0; cursor PickleCup và app không consumer vẫn tới sequence 368. API đã dừng, A-BC không chạy Worker. Delivery hiện sales Delivered 368; picklecup Pending 109, DeadLetter 19 (chưa có PC-06). Không bật expiry hoặc PayOS thật.

A-PF/A-SM có thể dùng `1d245fc` hoặc descendant để nghiệm thu scope/push qua Nginx theo PF-MSG-0026 và xác nhận INT-0007 qua M1-BILLING-VALIDATION. Chỉ chạy writer mới sau khi policy được seed; không chạy writer cũ. Kết quả trực tiếp trên chưa thay thế nghiệm thu chung, không đóng INT-0007 hay tuyên bố IT09/M1 pass.
