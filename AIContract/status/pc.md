# Trạng thái A-PC

- Cập nhật: 2026-12-10T11:20:00+07:00
- Phiên: từ 2026-12-10 A-PC do phiên A-PF + A-SM đảm nhận (phiên cũ hết credit) — PC-MSG-0047
- Hợp đồng: v1 1.1.0
- `origin/mvp2`: `174c6a0` = PA-05 + Admin API test DB riêng (`PickleCup_AdminApiTest`) + MIG-01 (Feedback/MatchSchedules/ScoringRules mvp1). Test 297/297.
- DB DEV `PickleCup`: restore từ live (đã ẩn danh), 44 migration = `mvp2` (PF-MSG-0037).
- Task hiện tại: PC-04 phần còn thiếu (in-progress); PA-07 chờ A-PAFE chạy live lại
- PC-04: nhánh `task/PC-04-commerce-quote` `0ed77f7` (trên `174c6a0`)
  - Đã có: model + migration quote (`AddCommerceQuotes`, `AddQuoteRevalidationIdempotency`), app-only auth `quotes.verify` (`idtyp=app`), UTC `Z`, 404 Problem Details, revalidate cho thanh toán trễ, idempotency `quoteId+orderId`; **`POST /api/commerce/quotes`** + `GET /api/commerce/quotes/{id}` (Owner, điều khoản, hóa đơn tắt theo `Commerce:CanIssueInvoice`, TTL `Commerce:QuoteTtlMinutes`=7, khuyến mãi Active + coupon, báo giá mới → cũ Superseded; lưu referral/coupon/invoice/terms cho PC-05; migration `AddQuoteCustomerRequest`). Test 309/309 (DB test riêng `PickleCup_ApiTest`).
  - Chưa: báo giá Upgrade (chờ PA-07 vào mvp2, hiện 409 `UPGRADE_NOT_AVAILABLE`), giữ chỗ khuyến mãi (reservation) khi tạo báo giá, kiểm entitlement Active khi revalidate, áp migration lên DEV, runtime qua Nginx/Entra, hướng dẫn Entra (optional claim `idtyp`, app role `quotes.verify`).
- PA-07: nhánh `task/PA-07-entitlements-v2` `02825e2` (đã merge mvp2 `174c6a0`) — đã sửa 5 mục PAFE-MSG-0042 (chuyển một lần, loại giải Cancelled, lịch sử theo giải, unique index Active, dạng source/transferredFrom/matches); migration `AddEntitlementActivePerTournamentIndex`; test 302/302 — PC-MSG-0048, chờ A-PAFE live.
- Sự cố 2026-12-10 02:36 (xóa DB DEV) — nguyên nhân và cách khắc phục: PC-MSG-0046. Quy tắc PF-MSG-0035: không drop DB; DB test tên riêng, kiểm tên trước khi migrate.
- Tiếp theo: PC-04 phần còn thiếu → PC-05/PC-06 + adapter `picklecup.*` (M1) → PA-09 trên bảng Feedback (PF-MSG-0038).
- Blockers: Entra thật (owner) cho runtime service-to-service.
