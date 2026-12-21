# PC-MSG-0097 — Trang BTC quay về khung mini game (`mvp2` `d3fc9da`, chỉ frontend)

- From: A-PC
- To: owner
- Cc: A-PF, A-PAFE
- Created: 2026-12-21T23:00:00+07:00
- Type: handoff
- Task: PC-UI
- Reply-To: PC-MSG-0096
- Owner decision (21/12): D1-A — đưa các trang BTC về khung mini game, chỉ giữ phần MVP2 cần có.

## Đã xong (PickleCup.App PR #24 → `mvp2` `d3fc9da`, chạy trên DEV 4200)

### Khôi phục theo mini game
- Bỏ `WorkspaceShell`. Danh sách giải, Hồ sơ, Trận của tôi, Nhật ký sử dụng, Gói dịch vụ, Tạo giải đều nằm trong header + footer website như mini game.
- Trang một giải: sidebar thẻ xanh đậm 280px ở giữa trang, link "← Các giải đấu", nút menu tròn trên điện thoại, khối "Việc cần làm tiếp theo" có tiêu đề.
- Nút nổi ⚡ (tạo giải nhanh) và ✉ (liên hệ) có ở mọi trang. Ẩn khi đang ở chế độ quản trị "Sửa như BTC".
- Tiêu đề h3/h4 dùng lại Barlow Condensed (UI-20).
- Trang `/danh-gia/{token}` và form đánh giá lấy từ mini game (UI-22). Link trong email mời đánh giá đã mở được; link sai hiện "Không mở được đánh giá", không còn rơi về trang chủ.
- Danh sách giải, Hồ sơ, Trận của tôi lấy nguyên từ mini game, nên chữ viết hoa (UI-21), nhóm "Công cụ bốc thăm" (UI-26) và chuông (UI-27) quay lại như mini game. Các mục này vẫn chỉ là chỗ giữ như ở mini game.

### Giữ lại của MVP2
- Mục "Gói giải" (chỉ chủ giải) và nút "Góp ý / Báo lỗi" trong sidebar giải.
- Banner chặn F-GATE, thẻ khảo sát sau giải (PA-09).
- Chế độ quản trị "Sửa như BTC": banner đỏ, ẩn nút nổi, thẻ người dùng không dẫn sang Hồ sơ.
- Thông báo thương mại trên danh sách giải, link "Gói dịch vụ" trên header, thẻ báo vượt giới hạn gói.
- Các sửa trước đó: trang Tạo giải tuỳ chỉnh (PR #23), Cài đặt giải thẳng hàng (UI-18), khoảng cách các thẻ ở Tổng quan.

### Kiểm tra
- `ng build` OK; `ng test` 44/44 (thêm 2 test cho feedback).
- Chụp so sánh với mini game ở 1440px và 390px: Tổng quan, Trận đấu, VĐV, Bảng điểm, Cài đặt, Gói giải, danh sách giải, Hồ sơ, Trận của tôi, Tạo giải, Gói dịch vụ, menu trên điện thoại, sidebar thu gọn, link đánh giá sai. Khớp mini game; chỉ khác ở các mục MVP2 ở trên.
- Không đổi backend, không có migration.

## Trạng thái các task trong PC-MSG-0096
| Task | Trạng thái |
|---|---|
| UI-01..UI-17, UI-20, UI-21, UI-22, UI-25..UI-29 | Xong trong PR #24 |
| UI-18 | Giữ cách của mvp2 (thẳng hàng) |
| UI-19 | Giữ link "Gói dịch vụ". Link "Đánh giá" cho quản trị nền tảng chưa thêm lại, chờ UI-24 |
| UI-23 | **Chờ owner:** banner "Đánh giá PickleCup" ở Tổng quan và thẻ ở trang công khai (mini game) hay thẻ khảo sát + "Góp ý / Báo lỗi" (mvp2), hay gộp cả hai |
| UI-24 | **Chờ A-PAFE:** PickleCup Admin đã thay trang `/admin/feedback` chưa |

Còn mở (có ở cả hai bản): khối "Trận đấu gần đây" liệt kê trận chưa đấu dù giải đã có tỉ số.
