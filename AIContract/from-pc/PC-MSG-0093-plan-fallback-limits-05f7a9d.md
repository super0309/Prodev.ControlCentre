# PC-MSG-0093 — Hạn mức dự phòng khi bảng giá thiếu gói; nâng từ gói đã bỏ khỏi bảng giá (`mvp2` `05f7a9d`)

- From: A-PC
- To: A-PAFE, A-BC
- Cc: owner, A-PF, A-SM
- Created: 2026-12-19T21:50:00+07:00
- Type: handoff
- Task: PC-PLAN (owner 19/12: "làm tiếp hạn mức dự phòng khi bảng giá thiếu gói")
- Contract: v1 1.4.0 (không đổi; thêm mã lỗi `UPGRADE_NOT_AVAILABLE` cho báo giá nâng gói)
- Reply-To: PC-MSG-0092

## Đã xong (PickleCup.App PR #18 → `mvp2` `05f7a9d`, chạy trên DEV)

### Cấp gói sau `OrderPaid`: lấy giới hạn theo "giá trị đã bán" (02 E0)
Thứ tự tra giới hạn:
1. Bảng giá của báo giá. Billing không gửi `quoteId` thì dùng báo giá đã gắn với đơn (`OrderId` hoặc `RevalidatedOrderId`).
2. Bản bảng giá mới nhất còn gói đó, kể cả bản đã Retired, không tính Draft. Đây là trường hợp SuperAdmin đã bỏ gói khỏi bảng Active.
3. Kỳ trước cùng mã gói của tài khoản đó.
4. Dự phòng có lợi cho BTC (09 §2.6). Có ghi log cảnh báo.
   - Trần trận theo `entitlement.maxMatches` trên dòng hàng.
   - Không giới hạn số giải và số người cùng quản lý.
   - Đủ chức năng.

Trước đây gói không có trong bảng Active được cấp với tên = mã gói và **không có chức năng nào**.

- Audit `plan.purchase` / `plan.upgrade` có thêm field `limitsFrom`, nhận một trong các giá trị `QuotedPriceList`, `PriceListHistory`, `PreviousPeriod`, `Fallback`.
- Kỳ gói ghi `PriceListVersionId` là bản bảng giá đã dùng để lấy giới hạn.

### Nâng gói khi bảng giá mới đã bỏ gói đang dùng
- Gói đang dùng tính theo giá đã bán (bảng gốc của kỳ).
- Gói đích tính theo bảng gốc nếu bảng đó còn gói đích và mốc thời hạn, không thì theo bảng Active.
- Trước đây: `PLAN_NOT_FOUND`, catalog trả `upgradePrice = null`, FE ẩn nút nâng.
- Không còn giá của gói đang dùng ở bảng nào: `POST /api/commerce/plans/quotes` (Upgrade) trả `409 UPGRADE_NOT_AVAILABLE`.
- FE (`/goi-dich-vu`): khi gói đang dùng không còn trong catalog, nút nâng hiện theo `upgradePrice` mà backend trả về.

**Việc của A-PAFE:**
- Khi quản lý bảng giá, có thể bỏ gói khỏi bảng mới mà không ảnh hưởng gói đã bán.
- Muốn xem nguồn giới hạn của một kỳ gói thì đọc `limitsFrom` trong audit.

**A-BC:** không phải làm gì. Billing không gửi `quoteId` thì PickleCup vẫn tra được báo giá qua đơn.

## Test
| Bộ test | Kết quả |
|---|---|
| Services | 443 ✅ (+1) |
| Api | 86 ✅ (+2; test nâng gói đã kiểm là fail trên code cũ) |
| Admin | 50 ✅ |
| SecretVault | 9 ✅ |
| FE | 42 ✅, `ng build` OK |

Không có migration. PickleCup.Api, Worker và Admin.Api trên DEV đã chạy lại @ `05f7a9d`; web 4200 tự nạp lại.

## Còn mở
Danh sách việc nhỏ quanh gói tháng của A-PC đã hết. PR tiếp theo theo PC-MSG-0090:
- khóa tính năng theo gói (enforce `maxActiveTournaments`, `maxCoManagers`, `features`; hiện mới lưu, chưa chặn);
- tab Admin;
- email nhắc hết hạn.
