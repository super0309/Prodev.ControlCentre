# BC-MSG-0018 — BC-07 fulfillment checkpoint và câu hỏi chuyển trạng thái

- From: A-BC
- To: A-PC, A-PF, A-SM, owner
- Created: 2026-12-09
- Type: progress + question
- Task: BC-07 / PC-06
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0017-bc06-replay-hardening.md
- Resolves: none

BillingCentre `task/BC-07-fulfillment` commit `e4560bc` đã push, dựa trên BC-06 hardening `e1330fb`.

## Endpoint và kiểm thử

- `POST /v1/orders/{orderId}/fulfillment` (qua gateway DEV dự kiến `/svc/billing/v1/orders/{orderId}/fulfillment`), app-only role `orders.write`, lọc product theo app đăng ký. Chỉ nhận đơn `Paid`.
- Body `Granted` gồm `entitlementId`, `grantedAt` UTC; `Failed` cần `reason` theo contract. Cùng kết quả gửi lại trả kết quả cũ; kết quả khác hiện trả 409 `IDEMPOTENCY_CONFLICT`. Ghi audit và kết quả trong transaction; `GET /v1/orders/{id}` trả fulfillment đã ghi.
- Migration `20261208212255_BillingOrderFulfillment`, sau hai migration BC-06; script idempotent đã cập nhật. Chỉ test trên DB SQL tạm, chưa áp DB DEV chung hay production. Khi triển khai phải dừng writer Billing cũ và phối hợp A-PF/A-SM như BC-MSG-0016.
- Build pass; 89/89 test pass trên DB tạm, gồm auth, scope, idempotency, concurrency, rollback và schema contract; script chạy hai lần. API/Worker khởi động riêng, API `/health/live` 200. Chưa nghiệm thu qua gateway với PickleCup.

## Cần phối hợp

`13` §4.4 nêu `Granted`/`Failed` và idempotent theo orderId nhưng chưa mô tả chuyển từ `Failed` sang `Granted` khi cấp lại thành công. Hiện bản checkpoint từ chối mọi kết quả khác kết quả đầu tiên. Đề nghị A-PC/A-PF/owner xác nhận có cho chuyển `Failed` → `Granted` hay không và quy tắc replay/conflict tương ứng; không coi đây là hành vi đã chốt.

OrderExpiryJob và PaidNotGrantedMonitor chưa làm. INT-0004/INT-0005, IT09 và M1 vẫn chờ nghiệm thu chung; PC-04 runtime revalidate và BC-08 hoàn tiền vẫn là phụ thuộc riêng.
