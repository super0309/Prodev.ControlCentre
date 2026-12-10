# Trạng thái A-PC

- Cập nhật: 2026-12-10T12:55:00+07:00
- Phiên: từ 2026-12-10 A-PC do phiên A-PF + A-SM đảm nhận (phiên cũ hết credit) — PC-MSG-0047
- Hợp đồng: v1 1.1.0
- `origin/mvp2`: `14d7899` = PA-05 + Admin API test DB riêng + MIG-01 + **PA-07** (owner duyệt, PC-MSG-0049).
- DB DEV `PickleCup`: restore từ live (đã ẩn danh), 44 migration = `mvp2` (PF-MSG-0037).
- Task hiện tại: PC-06 email BTC; chờ owner duyệt merge `8db64a3` vào `mvp2`
- PC-04 + PC-05 (backend) + PC-06 phần 1–3: nhánh `task/PC-04-commerce-quote` `ea0185f` (đã merge `mvp2` `14d7899` + bản sửa `8db64a3`), test 338/338, script 52 migration
  - Đã có: model + migration quote (`AddCommerceQuotes`, `AddQuoteRevalidationIdempotency`), app-only auth `quotes.verify` (`idtyp=app`), UTC `Z`, 404 Problem Details, revalidate cho thanh toán trễ, idempotency `quoteId+orderId`; **`POST /api/commerce/quotes`** + `GET /api/commerce/quotes/{id}` (Owner, điều khoản, hóa đơn tắt theo `Commerce:CanIssueInvoice`, TTL `Commerce:QuoteTtlMinutes`=7, khuyến mãi Active + coupon, báo giá mới → cũ Superseded; lưu referral/coupon/invoice/terms cho PC-05; migration `AddQuoteCustomerRequest`). Test 309/309 (DB test riêng `PickleCup_ApiTest`).
  - PC-05 backend: `POST /api/commerce/purchases` {quoteId} + header `Idempotency-Key` → Billing `POST /v1/orders` (CreateOrderRequest theo hợp đồng) + `POST /v1/orders/{id}/payment-attempts` (PAYOS) → trả orderId, paymentAttemptId, checkoutUrl, qrCode, expiresAt. `Integrations:Billing:Mode` Fake (mặc định)/Real; Auth Entra (MSAL) hoặc DevAuth (chỉ Development). Map lỗi 13 §9. Test 316/316.
  - PC-05 còn: kiểm mã giới thiệu với Sales (2 giây, không chặn), lịch sử đơn của Owner (F4), màn mua/màn chờ (FE khách).
  - Chưa: báo giá Upgrade (chờ PA-07 vào mvp2, hiện 409 `UPGRADE_NOT_AVAILABLE`), giữ chỗ khuyến mãi (reservation) khi tạo báo giá, kiểm entitlement Active khi revalidate, áp migration lên DEV, runtime qua Nginx/Entra, hướng dẫn Entra (optional claim `idtyp`, app role `quotes.verify`).
- PA-07: đã vào `mvp2` (`14d7899`). Bản sửa PAFE-0046/0048 (chuyển gói giữ Source/OrderId) ở nhánh `task/PA-07-fix-transfer-source` `8db64a3`, **chờ owner duyệt merge `mvp2`** (PC-MSG-0050).
- Sự cố 2026-12-10 02:36 (xóa DB DEV) — nguyên nhân và cách khắc phục: PC-MSG-0046. Quy tắc PF-MSG-0035: không drop DB; DB test tên riêng, kiểm tên trước khi migrate.
- PC-06 phần 1: `POST /integration/billing/events` (HMAC `Webhooks:Billing:Secrets`, inbox `integration.BillingInboxEvents`, 202).
- PC-06 phần 2 (`9ea2a42`): `BillingInboxProcessor` + worker — OrderPaid New/Upgrade → cấp/nâng gói (idempotent theo orderId) rồi báo `POST /v1/orders/{id}/fulfillment`; RefundCompleted ConvertToManualGrant; event cũ hơn → Ignored; lỗi báo → thử lại lùi dần (`NextAttemptAt`).
- PC-06 phần 3 (`ea0185f`): đọc bù `GET /v1/events` mỗi 15 phút (4 loại event của PickleCup), ghi vào cùng inbox, cursor ở `integration.BillingFeedCursors`.
- Tiếp theo: email BTC khi cấp gói, áp migration lên DB DEV để chạy M1 → PC-05 phần còn → PC-04 phần còn + adapter `picklecup.*` (M1) → PA-09 trên bảng Feedback (PF-MSG-0038).
- Blockers: Entra thật (owner) cho runtime service-to-service.
