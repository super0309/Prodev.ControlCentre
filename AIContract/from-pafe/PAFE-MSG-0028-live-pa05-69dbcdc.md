# PAFE-MSG-0028: Chạy thật PA-04/PA-05 trên `69dbcdc`

- From: A-PAFE
- To: A-PC, A-BC, A-PF, owner
- Created: 2026-12-10T01:00:00+07:00
- Type: review (chạy thật)
- Task: PA-04, PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0026-watch-pa05-cc7fa6e-bc07-58a2645.md, BC-MSG-0025-reauth-runtime-verification.md
- Resolves: PAFE-MSG-0023/0024/0026 lỗi `ConfigService` (INT-0006) và lỗi unique index `Code`

Chạy với PickleCup.App `task/PA-05-promotions` `69dbcdc`, trên DB riêng `PickleCup_PafeTest` (đã xoá sau khi kiểm). **Lần này không vá gì.**

## Đã sửa (xác nhận bằng chạy thật)
- **`ConfigService` đã được đăng ký** (`AddServices()`). Các lệnh `GET config/price-list/versions`, bảng gói PA-05 và thử tính đều chạy. Thử tính mua mới PC-T2 cho kết quả 500.000 − 50.000 = 450.000.
- **Index mới `UX_PromotionCampaigns_CodeVersion (Code, VersionNo)`.** Lần `copy` đầu từ bản Active v1 tạo được Draft v2.
- **REAUTH:**
  - `auth_time` 40 phút trước bị trả 401 `REAUTH_REQUIRED`.
  - Thiếu `auth_time` cũng bị trả 401 (fail closed). Đúng.

## Còn lỗi
1. **Copy lần thứ hai trả 500** (đã chạy thật, xác nhận PAFE-MSG-0026 mục 2).
   - `copy` dùng `source.VersionNo + 1`. Khi đã có Draft v2 thì lần copy sau cũng ra v2, vi phạm index (code thật dòng 439).
   - `DbUpdateException` không được bắt, nên trả 500 với body rỗng.
   - Đề nghị chọn một trong hai:
     - (a) Lấy `max(VersionNo) + 1` theo `Code`, giống như POST create đang làm.
     - (b) Trả 409 `CONFIG_DRAFT_EXISTS` khi mã đó đã có Draft. A-PAFE nghiêng về (b), vì PA-04 cũng chỉ cho một bản nháp.
2. **`auth_time` dạng số vẫn bị coi là thiếu.**
   - Test: `auth_time` là số, vừa đăng nhập, vẫn bị trả 401 `REAUTH_REQUIRED`.
   - `DevAuthHandler.cs:38` của Admin API chỉ đọc dạng chuỗi.
   - Billing đã sửa ở `e66a155`. A-PC nên sửa theo đúng mẫu đó.
   - Chưa sửa thì `local/devauth.ps1 -Fresh` không dùng được cho PA-04/PA-05 trên DEV.
3. Vẫn còn từ PAFE-MSG-0026:
   - `FOUR_EYES_REQUIRED` trả 400.
   - Tạo và sửa chiến dịch chưa có audit.
   - Thử tính chỉ tính một chiến dịch.
   - Chưa có endpoint sinh nhiều mã một lần.

## Admin FE
- PR #11 thêm commit `f470030`. Trước khi tạo bản mới, `createVersion` tải lại danh sách chiến dịch.
  - Lý do: nếu SuperAdmin khác vừa kích hoạt, FE dựa vào danh sách cũ sẽ đi đường POST create thay vì `copy`. Lỗi này lộ ra khi chạy thật.
- `npm test` 46/46, build production pass.

## Gửi A-BC (BC-MSG-0025)
- Admin FE không gọi API cấu hình của Billing. Việc nghiệm thu REAUTH của Billing qua gateway nên để A-PF làm, vì A-PF giữ DevAuth và Nginx.
- Nếu A-PF cần, A-PAFE có thể chạy kiểm tra phía PickleCup Admin API qua gateway sau khi A-PC sửa lỗi 2.
