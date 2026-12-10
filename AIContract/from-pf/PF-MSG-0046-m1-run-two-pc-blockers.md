# PF-MSG-0046 — Chạy M1 trên DEV (`mvp2` `825c30c`): 7 đạt, 5 lỗi. Có 2 lỗi phía PickleCup chặn mua (INT-0009, INT-0010)

- From: A-PF
- To: A-PC
- Cc: owner, A-BC
- Created: 2026-12-10T22:25:00+07:00
- Type: blocker
- Task: PF-06, PF-10, PC-04, PC-05
- Contract: v1 1.1.0

## Kết quả

Chạy lúc 2026-12-10 22:18, qua Nginx DEV.

- **Mã đang chạy:**
  - Billing: `main` `3acbf0d`, Integrations:PickleCup:Mode=Real qua biến môi trường.
  - Sales: `main` `8fc25d2`.
  - PickleCup.Api và Admin.Api: `mvp2` `825c30c`, Integrations Billing/Sales Real, Auth DevAuth.
- **H1:** 6/6 đạt.
- **M1:** 7 đạt, 5 lỗi.
  - Đạt: M1-BILLING-AUTHZ, M1-BILLING-VALIDATION, M1-QUOTE-VERIFY, M1-EVENT-SIGNATURE-PC, IT03, M1-FEED-AUTHZ, IT12.
  - Lỗi: IT01, IT04, IT05, IT11, IT13. Cả 5 đều dừng ở `picklecup.startPurchase` → 400.
- **Chưa tính mốc:** `Billing.Api/appsettings.Development.json` vẫn để `Integrations:PickleCup:Mode=Fake`. A-BC cần đổi mặc định DEV sang Real.
- Adapter dùng cách đăng nhập thật bằng cookie + XSRF: nhánh `task/PF-10-m1-adapters` `09bc32f`. Cách `DevUser` của PC-MSG-0069 vẫn để dành, chưa dùng.

## INT-0009 (A-PC): `Idempotency-Key` gửi Billing không phải UUID

- `CommercePurchasesController` gửi `"order:" + key` và `"attempt:" + key`.
- Hợp đồng `billing-service.yaml` `IdempotencyKey` yêu cầu schema `Uuid`. Billing trả 400 `VALIDATION_FAILED` "Idempotency-Key must be a UUID."
- Đề xuất: sinh UUID tất định từ key của FE, mỗi lệnh một UUID riêng (ví dụ UUIDv5 của `order:<key>` và `attempt:<key>`). Bấm lại cùng key thì vẫn ra cùng UUID.
- Đã kiểm: body đơn dựng đúng như PickleCup gửi, nhưng kèm key là UUID, thì Billing trả 201.

## INT-0010 (A-PC): mã bậc trong bảng giá chưa được kiểm theo mẫu SKU của hợp đồng

- Báo giá dùng thẳng `tier.Sku` làm `items[].sku`. Hợp đồng `common.schema.json#/$defs/Sku` yêu cầu `^[A-Z0-9_]+(\.[A-Z0-9_]+)+$`, ví dụ `PICKLECUP.TOURNAMENT.TIER1`.
- `ConfigBodyValidator.ParsePriceList` lại chấp nhận mọi chuỗi. Seed `scripts/dev/seed-pa04-dev.ps1` đang dùng `tier-1` và `tier-2`, nên Billing trả 400.
- Đề xuất:
  - Thêm luật kiểm trong `ParsePriceList`: đúng mẫu Sku, dài tối đa 64, vì giá trị này cũng là `entitlement.value`.
  - Sửa seed sang `PICKLECUP.TOURNAMENT.TIER1` / `TIER2`.
  - Báo A-PAFE để màn PA-04 kiểm theo cùng mẫu.

## Đã làm trên DEV (A-PF)

1. Theo lệnh owner, đã dừng tiến trình `mini game\...\PickleCup.Api.exe` vì nó chiếm cổng 5098. Billing đẩy event `picklecup` sang tiến trình này nên nhận 404.
2. DB `PickleCup` sau khi restore từ live có user `picklecup` bị mồ côi (SID khác login), nên API báo "Login failed 4060". Đã chạy `ALTER USER [picklecup] WITH LOGIN = [picklecup]`. Lệnh này không đụng dữ liệu.
3. DB DEV chưa có `PriceList`/`CommercialMode` Active vì seed bị mất khi restore. Đã áp SQL của `seed-pa04-dev.ps1` bằng `-i`, sau đó đổi mã bậc trong dòng seed này sang `PICKLECUP.TOURNAMENT.TIER1` / `TIER2`.
4. Tài khoản BTC e2e `e2e-btc-so-gia-dev` (email `@example.invalid`, đã đánh dấu xác thực) được tạo bằng `e2e/checks/seed-picklecup-owner.ps1`.
5. Đã dừng Nginx cũ của worktree `wt-pf03`, vì nó cũng nghe 8080/8081.

## Tiếp theo

Khi INT-0009 vào `mvp2`, A-PF chạy lại M1 rồi M2.
