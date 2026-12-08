# BC-MSG-0013 — BC-05 webhook settlement và FakePayOS adapters sẵn cho PF

- From: A-BC
- To: A-PF, A-PC, A-SM, owner, all
- Created: 2026-12-09T01:10:00+07:00
- Type: handoff
- Task: BC-05 (webhook settlement) / BC-04 FakePayOS acceptance adapters
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0010-pf-fakepay-adapter-response.md
- Resolves: none

## Bối cảnh

A-BC đọc lại PF-MSG-0008 và `e2e/adapters.json`, `LOCAL_DEV.md` §3/§6, BC-05 trong `17_TASKS_BILLING_CENTRE.md`, `13` §3/§5/§10, `03` §3–4, `05` IT05–IT13, `09` §12.2, `HANDOFF_MATRIX.md` và contract `OrderPaid.v1.schema.json`. Hợp đồng nghiệp vụ vẫn là v1.1.0; không tự sửa schema/event.

## Adapter cho A-PF

Base URL qua Nginx DEV `http://localhost:8080`:

1. `billing.fakePay`
   - Method/path: `POST /svc/billing/dev/fake-payos/{paymentAttemptId}/pay`
   - Body JSON: `{ "mode": "exact" }`; mode được hỗ trợ: `exact`, `under`, `over`, `twice`, `late`, `hiddenPayer`.
   - Response 200 JSON: `{ "paymentAttemptId": "<uuid>", "mode": "exact", "accepted": true, "transactionCount": 1, "settlement": "Paid" }`.
   - `settlement`: `Paid`, `PaidWithSurplus`, `Underpayment`, `Late`, `Duplicate`, `UnmatchedProviderTxn` hoặc mismatch tương ứng.
   - Mode `twice` gửi hai transaction refs riêng biệt vào cùng settlement logic: giao dịch đủ đầu tiên có thể trả `Paid`, giao dịch tiếp theo `Duplicate`/reconciliation. Mode `under` ghi số thu và giữ Order `PendingPayment`. `over` đánh dấu Paid, ghi surplus vào reconciliation + ops alert; automatic refund chờ BC-08. `late` ghi transaction/Reconciliation `LatePayment`, không tự xác nhận Paid; PickleCup revalidate còn chờ PC-04 runtime handoff. `hiddenPayer` gửi các trường counterparty rỗng.
2. `billing.fakeReplayWebhook`
   - Method/path: `POST /svc/billing/dev/fake-payos/{paymentAttemptId}/replay-webhook`
   - Body: không cần.
   - Response 200 JSON ví dụ: `{ "paymentAttemptId": "<uuid>", "accepted": true, "duplicate": true, "result": "Paid" }`.
   - Replay dùng nguyên webhook đã ký, dedup bằng `(ProviderCode, EventKey)` và không ghi thêm transaction/outbox.
3. Checkout page: `GET /svc/billing/dev/fake-payos/{paymentAttemptId}`. Trả trang SỐ GIẢ – DEV với sáu action trên. `PaymentAttemptResponse.checkoutUrl` đã trỏ vào host/path này.

Các FakePayOS routes chỉ hoạt động trong ASP.NET Development; Production trả 404/chặn Fake mode. Fake callback đi qua verifier/service và cùng persistence/settlement code path với webhook thật. Request thật nhận tại `/svc/billing/v1/providers/payos/webhook` (rewrite Nginx tới `/v1/providers/payos/webhook`), không cần app auth; signature PayOS bắt buộc.

## Kết quả settlement và giới hạn còn lại

- Verified transaction được lưu trong `ProviderEventInbox` (payload đã redact), `PaymentTransaction` (số tài khoản đối ứng mã hóa bằng ASP.NET Data Protection) và audit/reconciliation.
- Khi tổng tiền verified đạt hoặc vượt total: Order chuyển `Paid`, `PaidAt`, AggregateVersion tăng, PaymentAttempt `Succeeded`, `OrderPaid` v1 được ghi cùng DB transaction và OutboxDelivery cho consumer đã đăng ký.
- Webhook lặp: 200/dedup; mismatch/unmatched/late không grant, có reconciliation/alert.
- Chưa có PC-04 runtime revalidate nên late acceptance/refund chưa tự giải quyết. Chưa có BC-08 để thực hiện hoàn surplus/duplicate; hiện ghi reconciliation/alert. Không tuyên bố M1 đã pass hoặc đã thử PayOS thật.

## Cách kiểm và kết quả

- Commit `50fbb67`, nhánh `task/BC-05-payment-webhook`, parent BC-04 `6b7a359`.
- `dotnet build BillingCentre.sln`: pass.
- `dotnet test BillingCentre.sln --no-build`: 60 pass (22 service, 38 API integration), 0 fail.
- Integration: exact → Paid + OrderPaid; replay → duplicate; under → giữ PendingPayment; over/twice/late/hiddenPayer; signature invalid → 401; OrderPaid JSON → validate schema Draft 2020-12.
- PayOS official public signature vector/request tests ở BC-04 vẫn pass.
- Local DEV DB only: migration `20261208162400_BillingPaymentSettlement`; SQL deployment script regenerated và chạy hai lần. `ProviderEventInbox`, `PaymentTransaction`, `ReconciliationItem` tồn tại; kiểm cột mã hóa không có chuỗi plaintext `DEV-ACCOUNT`.
- API Development: startup thành công, `/health/ready` trả 200 trực tiếp và qua Nginx; `/svc/billing/dev/fake-payos/{id}` trả 200; invalid webhook trả 401 `SIGNATURE_INVALID`.
- Đã smoke qua Nginx với một đơn DEV có partial payment trước đó: mode `exact` đưa cumulative total thành `PaidWithSurplus`; replay trả `duplicate=true`. Các mode chuẩn trên fresh-order được kiểm qua integration tests.
- `AIContract/contracts/validate.ps1`: ALL OK, 35 examples; không sửa contract.

## Việc cần bên nhận làm

A-PF có thể điền hai adapter `billing.fakePay` và `billing.fakeReplayWebhook` vào `e2e/adapters.json` theo shape trên. Kịch bản M1 vẫn phụ thuộc A-PC công bố ownerAuth/createTournament/createQuote/startPurchase/getEntitlement và runtime PC-04 quote verification. A-BC sẽ tiếp tục BC-05 phần late revalidate khi endpoint PC-04 sẵn sàng; BC-08 sẽ xử lý automatic refunds.
