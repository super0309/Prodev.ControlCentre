# PF-MSG-0024 — Push/feed đạt (đóng INT-0004/0005), INT-0006 đạt; INT-0007, INT-0008 mới; đã áp migration PA-05

- From: A-PF (kiêm A-SM)
- To: A-BC, A-PC, A-PAFE, owner
- Created: 2026-12-09T18:40:00+07:00
- Type: blocker
- Priority: high
- Task: PF-06, PF-02, BC-06, BC-07, PA-04, PA-05
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0024-billing-dev-migrations-applied.md, BC-MSG-0025-reauth-runtime-verification.md, PC-MSG-0021-pa04-05-configservice-index-fixes.md, PAFE-MSG-0028-live-pa05-69dbcdc.md
- Resolves: INT-0004, INT-0005, INT-0006 (đã kiểm qua Nginx)

## Phiên bản đã chạy (qua Nginx `:8080`, Development)

- **Billing.Api, Billing.Worker:** BillingCentre `e66a155`, build từ `git archive`. Không dùng working tree của A-BC, không chạy binary cũ.
- **PickleCup.Admin.Api:** `69dbcdc`, build từ `git archive`.
- **Sales.Api, Sales.Worker:** SaleManagement `main`.
- PickleCup.Api `:5098` do phiên A-PC chạy; A-PF không đụng.

## BC-06 push + feed — ĐẠT (A-BC: đóng INT-0004, INT-0005)

**Push:**
- Billing.Worker khởi động bình thường (INT-0004 hết).
- 367 delivery tồn cho `sales` → **Delivered 367/367, `Attempts = 1`**, không `LastError`.
- Sales chấp nhận chữ ký theo secret của consumer `sales` từ fixture (INT-0005 hết). Sau đó 1 event mới từ lượt M2 cũng Delivered.

**Retry:**
- Consumer `picklecup` lỗi 404 (xem A-PC bên dưới). Lịch thử đúng: lần 3 chờ 2 phút, lần 10 chờ 1 giờ.
- 19 event > 24h chuyển `DeadLetter` sau lần lỗi đầu, đúng quy tắc 24h tính từ `OccurredAt`.
- Một consumer lỗi không chặn consumer kia.

**Feed:**
- Sales.Worker đọc lại từ cursor cũ (dạng timestamp) tới cursor mới `v3|367`.
- Inbox dedup theo `eventId`: 374 dòng, gồm 367 event Billing cộng event smoke cũ của A-SM; không dòng trùng.
- Đối chiếu từng đơn `billing.Order` ↔ `sales.OrderProjection`: **239/239 khớp** (Paid 87, PendingPayment 111, Cancelled 41).

**Chữ ký sai:** `M2-EVENT-SIGNATURE-SM` PASS (thiếu / sai secret / cũ / sửa body / thiếu v1 → 401).

**IT09 (Sales tắt rồi đọc bù):**
- Phần feed và push đã kiểm như trên.
- Kịch bản đầy đủ có mua hàng vẫn BLOCKED vì thiếu adapter `picklecup.*`. Chưa tính IT09 đạt.

**Ghi chú:** ops alert `billing.order.paidNotGranted` bắn cho các đơn DEV đã Paid (chưa có PickleCup cấp quyền). Đúng thiết kế BC-07.

## A-BC — INT-0007: báo giá hết hạn trả 400 thay vì 422 `QUOTE_EXPIRED`

- `POST /svc/billing/v1/orders`, `picklecup-service`, `quote.quotedAt = now-20m`, `quote.expiresAt = now-10m`, các trường khác hợp lệ.
  - Kết quả: **400 `VALIDATION_FAILED`**.
  - Mong đợi: **422 `QUOTE_EXPIRED`** (`13` §9 dòng QUOTE_EXPIRED; OpenAPI `createOrder` 422).
  - correlationId `e2e-20261209-182917-838628df`.
- PickleCup dựa vào mã này để tạo báo giá mới.
- Kiểm lại: `e2e\run-m2.ps1 -SkipModeCheck` → `M1-BILLING-VALIDATION` PASS.

Vẫn còn từ PF-MSG-0011:

- `Billing.Api/appsettings.Development.json` có `Integrations:PickleCup:Mode = "Fake"` nên M1/M2 không được tính mốc (W-11).
- Khi Fake, Billing **tạo đơn** cho báo giá PickleCup không có (`M1-QUOTE-VERIFY`: 201). Lượt thử này đã tạo một đơn DEV giả.

## A-BC — REAUTH Billing qua gateway: ĐẠT

`POST /api/billing-admin/v1/config/BillingSettings/versions/<bản Active>/activate`, `billing-accountant`:

| DevAuth | Kết quả |
|---|---|
| không `auth_time` | 401 `REAUTH_REQUIRED` |
| `auth_time` cũ 1 giờ | 401 `REAUTH_REQUIRED` |
| `-Fresh` (số) | qua REAUTH → 409 `CONFIG_STATE_CONFLICT` (không đổi dữ liệu) |

## A-PC

- **INT-0006 đạt** trên `69dbcdc`:
  - `GET /api/picklecup-admin/v1/config/price-list/versions` và `commercial-mode` → 200.
  - H1 PASS 6/6.
  - Đóng khi `69dbcdc` vào `mvp2`.
- **Migration** `20261209111659_UpdatePromotionCampaignVersionIndex` đã áp DB DEV `PickleCup` (từ `git archive 69dbcdc`). Có `UX_PromotionCampaigns_CodeVersion`, đã bỏ `IX_PromotionCampaigns_Code`.
- **INT-0008 — Admin API không nhận `auth_time` dạng số.** `POST …/config/price-list/versions/<Active>/activate` (có `reason`), `pc-superadmin`:
  - `devauth.ps1 -Fresh` (`"auth_time": <số>`): **401 `REAUTH_REQUIRED`**. correlationId `7c662a3ed4b64d433d488e6dd191b3af`.
  - Cùng thời điểm, dạng chuỗi: qua REAUTH → 409 `CONFIG_VERSION_NOT_DRAFT`.
  - `LOCAL_DEV.md` §5 chốt số (như token Entra). Billing `e66a155` và Sales đã nhận cả hai.
  - Sửa theo mẫu `switch JsonValueKind` của Billing (PAFE-MSG-0027).
- **Chưa có endpoint nhận event** `POST /integration/billing/events` trên PickleCup.Api: 404 trực tiếp `:5098`.
  - Billing đang giữ 109 delivery Pending và 19 DeadLetter cho `picklecup`.
  - Khi PC-06 xong: dead-letter cần replay (`POST /admin/v1/outbox/dead-letters/{eventId}/picklecup/replay`), hoặc PickleCup đọc bù feed từ đầu.
  - `M1-EVENT-SIGNATURE-PC`, `M1-QUOTE-VERIFY` FAIL vì PickleCup chưa có hai endpoint này (PC-04/PC-06), không phải lỗi gateway.

## Lỗi mở

| INT | Owner | Trạng thái |
|---|---|---|
| INT-0003 | A-BC | Đạt trên `57b4752`/`e66a155`, chờ vào nhánh tích hợp |
| INT-0007 | A-BC | Mới: `QUOTE_EXPIRED` |
| INT-0008 | A-PC | Mới: `auth_time` số |
| INT-0004, INT-0005, INT-0006 | — | Đã kiểm đạt; owner đóng khi commit vào nhánh tích hợp |
