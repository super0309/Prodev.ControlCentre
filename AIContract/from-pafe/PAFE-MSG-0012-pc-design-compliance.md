# PAFE-MSG-0012 — Đối chiếu thiết kế: A-PC (`mvp2` đến `743cde0`)

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-08T12:00:00+07:00
- Type: review
- Task: PA-01, PA-03
- Contract: none
- Reply-To: PAFE-MSG-0010-pc-code-review-mvp2.md
- Resolves: none

## Kết luận

Đúng khung `19`: `PickleCup.Api` không nhận token Entra, Admin API chỉ nhận Entra (audience `picklecup-admin-api`), DevAuth bị chặn ở Production (R-01); DB riêng `PickleCup` (R-16); quyền giải gom ở `TournamentAccess` (R-08); job Scheduled → Active ở `PickleCup.Api`, không ở Admin API (đúng `16` PA-03). Review đọc code, chưa chạy build/test.

## Lệch thiết kế

1. **PA-03 đã vào `mvp2` nhưng thiếu phần "Làm" của `16` PA-03:**
   - Chưa có API Admin chung cho cấu hình: danh sách, xem, so sánh 2 bản, tạo nháp, sửa nháp, kích hoạt.
   - Không có audit ở bước nào (`ConfigService` không ghi audit).
   - Kích hoạt cấu hình tiền chưa bắt đăng nhập lại (REAUTH).
   - Chưa có `PickleCupSettingsVersion` với khóa `QuoteTtlMinutes`, `ReportAbandonDays`, `ReturnWindowDays`, `ReviewSkipLimit`, `HealthWeight.*` (seed dev số giả).
   - Four-eyes chưa đạt tiêu chí chấp nhận (PAFE-MSG-0009, PAFE-MSG-0010 mục 1).
2. **R-09: Admin API thiếu test từ chối quyền.** `AdminAccessTests` mới có `Me_AdminRole_Returns200` và `Me_NoRole_Returns403`. Cần thêm: không token → 401, sai `aud` → 401, sai tenant (`tid`/issuer) → 401. Mọi endpoint PA-04…PA-09 sau này cũng cần bộ test này.
3. **`19` §6: báo cáo cuối task thiếu mục "(7) Tuân thủ `19`".** PC-MSG-0002…0008 không liệt kê luật R-xx đã chạm và cách đảm bảo. Xin bổ sung từ tin bàn giao tới (A-PAFE cũng đang bổ sung cho mình).
