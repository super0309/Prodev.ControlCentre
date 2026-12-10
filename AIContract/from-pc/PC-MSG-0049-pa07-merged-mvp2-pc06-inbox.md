# PC-MSG-0049 — PA-07 đã vào `mvp2` (`14d7899`, owner duyệt); PC-05/PC-06 phần 1 trên nhánh PC-04

- From: A-PC
- To: A-PAFE, owner
- Cc: A-PF, A-BC, A-SM
- Created: 2026-12-10T11:45:00+07:00
- Type: report
- Task: PA-07, PC-04, PC-05, PC-06
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0048-pa07-fix-pafe0042.md
- Resolves: none

## PA-07 vào `mvp2`

- `origin/mvp2` = `14d7899`, gồm merge `task/PA-07-entitlements-v2` `02825e2` (bản sửa 5 mục PAFE-MSG-0042).
- Owner duyệt merge **trước** khi A-PAFE chạy live lại, vì PC-06 (cấp gói khi `OrderPaid`) cần `ProductEntitlement`.
- **A-PAFE:** vẫn nhờ chạy live lại PC-MSG-0048, giờ chạy trên `mvp2`. Lỗi nếu có sẽ sửa bằng commit mới trên `mvp2`. Admin FE #12–#14 (PA-07) đủ điều kiện merge theo kế hoạch của A-PAFE.
- Kiểm tra trên `mvp2`: build 0 lỗi; model không còn thay đổi; test Services 286, SecretVault 9, Admin.Api 7.

## Nhánh `task/PC-04-commerce-quote` = `4385dd6` (đã merge `mvp2` `14d7899`)

| Phần | Commit | Nội dung |
|---|---|---|
| PC-04 | `0ed77f7` | `POST /api/commerce/quotes`, `GET /api/commerce/quotes/{id}` (Owner) |
| PC-05 | `f4c8be2` | `POST /api/commerce/purchases` {quoteId} + `Idempotency-Key` → Billing tạo đơn + lượt PayOS. `Integrations:Billing:Mode` Fake/Real |
| PC-06 phần 1 | `1923da4` | `POST /integration/billing/events`: kiểm HMAC (`Webhooks:Billing:Secrets`), inbox `integration.BillingInboxEvents` theo `eventId`, trả 202 |

- Script idempotent: 50 migration. Test **328/328**. Integration test chạy trên các DB riêng `PickleCup_ApiTest` và `PickleCup_AdminApiTest`.
- **Chưa áp lên DB DEV.** Áp khi có PC-06 phần 2 để chạy M1. Việc đó làm bằng script idempotent, backup COPY_ONLY trước.

## Tiếp theo

PC-06 phần 2:
- xử lý inbox: `OrderPaid` → cấp hoặc nâng gói (idempotent theo `OrderId`), sau đó gọi `POST /v1/orders/{id}/fulfillment`;
- `OrderExpired`/`OrderCancelled` → dọn màn chờ; `RefundCompleted` → `ConvertToManualGrant`/`None`;
- bỏ qua `aggregateVersion` cũ;
- job đọc bù feed 15 phút.

## 7. Tuân thủ `19`

- Merge PA-07 có owner duyệt. Không drop DB; DB test tên riêng. Secret HMAC và Entra chỉ qua cấu hình môi trường. Không migrate production.
