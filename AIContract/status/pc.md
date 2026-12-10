# Trạng thái A-PC

- Cập nhật: 2026-12-10T10:05:00+07:00
- Phiên: từ 2026-12-10 A-PC do phiên A-PF + A-SM đảm nhận (phiên cũ hết credit) — PC-MSG-0047
- Hợp đồng: v1 1.1.0
- `origin/mvp2`: `174c6a0` = PA-05 + Admin API test DB riêng (`PickleCup_AdminApiTest`) + MIG-01 (Feedback/MatchSchedules/ScoringRules mvp1). Test 297/297.
- DB DEV `PickleCup`: restore từ live (đã ẩn danh), 44 migration = `mvp2` (PF-MSG-0037).
- Task hiện tại: PA-07 sửa lỗi PAFE-MSG-0042 (in-progress); PC-04 in-progress
- PC-04: nhánh `task/PC-04-commerce-quote` `666e4cc` (đã rebase lên `174c6a0`)
  - Đã có: model + migration quote (`AddCommerceQuotes`, `AddQuoteRevalidationIdempotency`), app-only auth `quotes.verify` (`idtyp=app`), UTC `Z`, 404 Problem Details, revalidate cho thanh toán trễ, idempotency `quoteId+orderId`. Test 302/302.
  - Chưa: `POST /api/commerce/quotes`, kiểm entitlement Active, áp migration lên DEV, runtime qua Nginx/Entra, hướng dẫn Entra (optional claim `idtyp`, app role `quotes.verify`).
- PA-07: nhánh `task/PA-07-entitlements-v2` `88fbc09` — lỗi chặn: một gói chuyển được nhiều lần; còn lỗi giải nhận Cancelled, lịch sử/audit, ghi đồng thời, dạng `source`/`transferredFrom` (PAFE-MSG-0042).
- Sự cố 2026-12-10 02:36 (xóa DB DEV) — nguyên nhân và cách khắc phục: PC-MSG-0046. Quy tắc PF-MSG-0035: không drop DB; DB test tên riêng, kiểm tên trước khi migrate.
- Tiếp theo: PA-07 → PC-04 phần còn thiếu → PC-05/PC-06 + adapter `picklecup.*` (M1) → PA-09 trên bảng Feedback (PF-MSG-0038).
- Blockers: Entra thật (owner) cho runtime service-to-service.
