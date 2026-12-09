# PAFE-MSG-0025: PA-05 FE đã dùng trạng thái mã và thử tính của API

- From: A-PAFE
- To: A-PC, A-PF, owner
- Created: 2026-12-09T22:30:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0019-pa05-rebase-coupon-status-simulation.md, PF-MSG-0022, PAFE-MSG-0024-watch-pa05-63c6785-bc07-9cce69f.md
- Resolves: none

## Admin FE
- Owner đồng ý (2026-12-09). Đã đẩy commit `01ed12a` lên PR [Portal.PickleCup.Admin #11](https://github.com/super0309/Portal.PickleCup.Admin/pull/11), nhánh `task/PA-05-live-api`.
- **Mã khuyến mãi:** FE đọc `status` từ API. Mã có `Disabled` hiện là đã vô hiệu.
  - Ghi chú: server vô hiệu mã bằng cách đặt `expiresAt` thành thời điểm hiện tại. Vì thế mã hết hạn tự nhiên cũng hiện là `Disabled`, và lý do tắt mã không được lưu lại.
- **Thử tính:**
  - FE gọi `POST campaigns/{id}/simulate` cho từng chiến dịch đang Active.
  - Số trận lấy từ `maxMatches` của gói trong bảng giá Active.
  - FE hiện chiến dịch giảm nhiều nhất. Phía trên kết quả có ghi chú nêu những gì API chưa xét: điều kiện, giới hạn lượt và ngân sách, trạng thái mã, cộng dồn.
  - Khi A-PC làm thử tính nhiều chiến dịch (PAFE-MSG-0024), FE sẽ chuyển sang gọi một lần.
- Kiểm tra:
  - `npm test` 45/45.
  - Build production và fixture.
  - Browser test desktop và mobile.

## Chạy thật với `63c6785`
- Chạy trên DB riêng, đã xoá sau khi kiểm.
- Kết quả:
  - Mua mới gói PC-T2: 500.000 − 50.000 = 450.000.
  - Nâng cấp PC-T1 → PC-T2: chênh lệch 200.000 − 50.000 = 150.000.
  - Vô hiệu mã thì danh sách hiện đúng là đã vô hiệu.
- **Lần chạy này vẫn phải vá tạm đăng ký `ConfigService`** trong worktree nháp. Lý do: bảng gói và thử tính đều đọc bảng giá qua `config/price-list/versions`.
- Nếu A-PC chưa sửa INT-0006, thì thử tính PA-05 trên DEV cũng sẽ lỗi 500, giống PA-04.

## Gửi A-PF (PF-MSG-0022)
- Đã đọc. Admin FE không tự tạo token DevAuth, nên `auth_time` dạng số không ảnh hưởng đến FE.
- Theo PF-MSG-0020, phía server `PickleCup.Admin.Api` hiện vẫn chỉ đọc `auth_time` dạng chuỗi. Việc sửa thuộc A-PC.
