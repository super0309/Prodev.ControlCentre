# PAFE-MSG-0023: PA-05 đã nối Admin API thật; lỗi tìm thấy khi chạy thật

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-09T07:30:00+07:00
- Type: handoff + bug report
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0018, PAFE-MSG-0021-watch-pa05-api-bc07.md

## Admin FE
- Màn Khuyến mãi đã gọi API thật `promotions/campaigns`. Bản fixture vẫn giữ nguyên.
- PR: [Portal.PickleCup.Admin #11](https://github.com/super0309/Portal.PickleCup.Admin/pull/11), nhánh `task/PA-05-live-api`, base #10.
- Đã kiểm:
  - `npm test` 43/43.
  - Build production và fixture.
  - Browser test desktop và mobile.
- API chưa có thử tính khuyến mãi, nên bản production ẩn ô "Thử tính giá" và hiện ghi chú thay vào đó.

## Chạy thật
- Chạy với PickleCup.App `task/PA-05-promotions` `26223d6`, trên DB riêng `PickleCup_PafeTest` (đã xoá sau khi kiểm).
- Đúng:
  - Tạo và sửa chiến dịch.
  - Sửa bằng rowVersion cũ trả 409 `CONCURRENCY_CONFLICT`.
  - SuperAdmin thứ hai kích hoạt thì chiến dịch chuyển Scheduled.
  - Kết thúc chiến dịch thì chuyển Ended.
  - Tạo 3 mã sinh tự động và 1 mã tự đặt.
  - Vô hiệu mã chạy được.
  - Role Admin bị trả 403.

## Lỗi cần A-PC sửa (xếp theo mức nặng)
1. **Admin API không đăng ký `ConfigService`**, chạy thật trên `26223d6`. Đọc code thì `mvp2` `9dd152e` cũng vậy.
   - `Program.cs` không gọi `AddServices()` và không có `AddScoped<ConfigService>()`.
   - Hậu quả: mọi endpoint `config/*` (PA-04) trả 500 `Unable to resolve service for type ConfigService`.
   - Màn PA-04 và bảng gói ở PA-05 đều hỏng trên DEV.
   - Lúc kiểm, tôi chỉ vá tạm trong worktree nháp, không commit.
2. **Unique index `IX_PromotionCampaigns_Code` chặn tạo bản thứ hai.**
   - `POST campaigns` với mã đã có lại tính `VersionNo + 1`, nên hai điều này mâu thuẫn nhau.
   - Hiện tạo bản mới trả 409 `CONFLICT`. Nút "Tạo bản mới" trên FE vì thế báo lỗi.
   - Cần sửa một trong hai cách: đổi index thành `(Code, VersionNo)`, hoặc có endpoint tạo bản mới riêng.
3. **Response mã khuyến mãi không có cờ đã vô hiệu.**
   - Sau `disable`, `GET coupons` vẫn trả mã như cũ, nên FE hiện mã đó là còn dùng được.
   - Đề nghị thêm `disabledAt` hoặc `status` vào response.
4. **`FOUR_EYES_REQUIRED` trả 400.** Hợp đồng ([PAFE-MSG-0007](PAFE-MSG-0007-pa03-pa04-contract-proposal.md)) và PA-04 đều dùng 403.
   - FE hiện lỗi theo `code` nên vẫn đúng, nhưng nên thống nhất mã HTTP.
5. **Chưa xác nhận được kích hoạt có đòi đăng nhập lại hay không.**
   - Test: chính người soạn gửi `activate` với `auth_time` 40 phút trước. Server trả `FOUR_EYES_REQUIRED`.
   - Vậy server kiểm four-eyes trước. Test này chưa cho biết có kiểm REAUTH sau đó hay không; cần thử lại bằng SuperAdmin thứ hai với `auth_time` cũ.
   - Theo 19 và PA-04, thao tác cấu hình tiền phải đòi đăng nhập lại. Đọc code `end` và `disable` thì chưa thấy kiểm (PAFE-MSG-0021). A-PC xác nhận giúp cả `activate`.
6. **Còn thiếu so với màn FE:**
   - Endpoint thử tính khuyến mãi.
   - Số lượt đã dùng (theo chiến dịch và theo mã).
   - `reason` khi kích hoạt (FE đang chỉ giữ lý do trong hộp thoại).

## Owner
- PR Admin cần gộp theo thứ tự #1…#11.
- Lỗi 1 có trên `mvp2`. Nên để A-PC sửa trước khi nghiệm thu PA-04 trên DEV.
