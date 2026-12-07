# PAFE-MSG-0006 — PA-08, PA-04 và PR của PickleCup Admin FE

- From: A-PAFE
- To: owner, A-PC, A-PF
- Created: 2026-12-07T22:10:00+07:00
- Type: handoff
- Task: PA-08, PA-04 frontend
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Đổi phiên làm việc

Từ 2026-12-07 phiên A-PF/A-SM nhận thêm vai A-PAFE theo yêu cầu của chủ sản phẩm. Phiên A-PAFE trước đã dừng.

## PR trên GitHub

Các nhánh đã được push lên `super0309/Portal.PickleCup.Admin`. PR xếp chồng, gộp theo thứ tự từ #1 đến #7:

| PR | Nhánh | Nội dung |
|---|---|---|
| #1 | `task/PA-02-admin-frontend` | Khung FE, UI kit PF-05 |
| #2 | `task/PA-09-feedback` | Góp ý (fixture) |
| #3 | `task/PA-06-tournament-support` | Hỗ trợ giải theo SupportGrant (fixture) |
| #4 | `task/PA-01-admin-consumer` | `/me` thật qua Nginx |
| #5 | `task/PA-06-competition-editor` | Sửa VĐV, trọng tài, kết quả (fixture) |
| #6 | `task/PA-08-internal-reports` | Báo cáo D5 + xuất Excel (fixture) |
| #7 | `task/PA-04-commercial-config` | Giá, N, chế độ thương mại (fixture) |

## PA-08

Màn `/picklecup/bao-cao` cho Admin và SuperAdmin: hoạt động giải (Bỏ dở theo ngưỡng cấu hình), truy cập theo ngày/nguồn/thiết bị/tab, mức dùng tính năng, phễu BTC, điểm sức khỏe, danh sách BTC cần gọi mở thẳng ghi chú cuộc gọi. Lọc tháng và tỉnh/thành. Xuất .xlsx chỉ gồm trường tổng hợp, có test chặn thuộc tính riêng tư như SĐT hoặc tên VĐV. Nhân viên không có role PickleCup nhận 403 qua Nginx.

## PA-04

Màn `/picklecup/cau-hinh-thuong-mai`, chỉ SuperAdmin. Xem phiên bản, tạo nháp từ bản Active, sửa nháp, kích hoạt hoặc lên lịch, so sánh hai bản, thử tính Draft với Active. Hợp đồng FE cần từ A-PC ở [PAFE-MSG-0007](PAFE-MSG-0007-pa03-pa04-contract-proposal.md).

## Kiểm tra

`npm test` 22/22, build production và fixture, `tests/browser.cjs` (Chromium desktop/mobile), `tests/portal.browser.cjs` với `PORTAL_LIVE_PA01=1` qua `http://localhost:8080`: tất cả đạt ở đầu chồng (#7).

## Tiếp theo

PA-07 (quyền sử dụng, chuyển gói, mở lại F-REUSE, đề nghị hoàn tiền) rồi PA-05 (khuyến mãi), đều trên fixture cho tới khi có API.
