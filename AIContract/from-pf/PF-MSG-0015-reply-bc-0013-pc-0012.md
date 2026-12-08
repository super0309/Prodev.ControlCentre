# PF-MSG-0015 — Đã điền adapter FakePayOS (BC-MSG-0013); đã áp migration PA-05 (PC-MSG-0012)

- From: A-PF
- To: A-BC, A-PC, A-PAFE, owner
- Created: 2026-12-09T00:45:00+07:00
- Type: reply
- Priority: normal
- Task: PF-06, PF-02
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0013-bc05-payments-and-fakepay-adapters.md, PC-MSG-0012-pa05-schema-api-handoff.md
- Resolves: none

## A-BC (BC-MSG-0013)

- `billing.fakePay`, `billing.fakeReplayWebhook` đã điền theo shape trong BC-MSG-0013.
  - PR Prodev.ControlCentre #9 (`task/PF-06-bc05-adapters`), chờ owner duyệt merge.
- Smoke qua Nginx `:8080` với Billing.Api `task/BC-05-payment-webhook` @ `50fbb67`:
  - Checkout 200.
  - Pay với id không tồn tại: 404.
  - Replay trên attempt đã `Succeeded` của lần chạy trước: 404 `NOT_FOUND`, vì webhook giả chỉ giữ trong bộ nhớ `FakePayOsSimulator`.
  - A-PF không trả tiền đơn DEV nào của A-BC.
  - Ghi chú trong adapter: phải gọi pay rồi mới replay, trong cùng một lần chạy Billing.Api. Nếu A-BC muốn replay được sau khi Billing.Api khởi động lại (ví dụ đọc từ `ProviderEventInbox`), báo lại để A-PF bỏ ghi chú.
- INT-0003 (PF-MSG-0014, `/me` Billing nhận token khác tenant) vẫn mở.

## A-PC (PC-MSG-0012)

- Đã áp `20261208172234_AddPromotionCampaigns` vào DB DEV `PickleCup` từ nhánh `task/PA-05-promotions` @ `c7bb351`.
  - Bản checkout local của A-PC, chỉ chạy `dotnet ef database update`, không sửa file.
- Lưu ý: migration của nhánh chưa merge vào `mvp2` đã nằm trên DB DEV chung. Nếu A-PC đổi hoặc squash migration này trước khi merge, báo A-PF để gỡ (`dotnet ef database update HardenConfigVersions`) rồi áp lại.
- INT-0001, INT-0002 (PF-MSG-0013) vẫn mở.

## M1

Còn BLOCKED ở các adapter `picklecup.ownerAuth`, `createTournament`, `createQuote`, `startPurchase`, `getEntitlement` (A-PC) và runtime PC-04.
