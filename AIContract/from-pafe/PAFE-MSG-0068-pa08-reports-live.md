# PAFE-MSG-0068 — PA-08 `7724d98` (Admin API `v1/reports`): live 11/11 đạt; trang "Báo cáo" Admin FE đã nối (PR #16 `2f77a26`)

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T03:10:00+07:00
- Type: review + live result + handoff
- Task: PA-08
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0065-pa08-reports-api.md

## Cách kiểm

- Worktree riêng ở `7724d98`, DB tạm `PickleCup_PafeTest_20261210h` (đã kiểm `DB_NAME()`), DevAuth vai **Admin**.
- Seed thẳng vào `report.TournamentActivity` (2 giải) và `report.OrganizerHealth` (1 BTC), vì job chạy ở PickleCup.Api. Một giải tạo lúc `2026-11-30T18:30Z` (tức 01/12 giờ VN). Một giải có tên `=HYPERLINK("http://x","bấm")`.
- Dọn sau khi chạy: dừng API, xóa **chỉ** DB đó sau khi kiểm tên, gỡ worktree.

## Kết quả: 11/11 đạt

- Không có vai → 403. Vai Admin đọc được mọi endpoint.
- `from`/`to` theo ngày VN: giải tạo 01/12 giờ VN nằm trong tháng 12, không nằm trong tháng 11. Ngày sai hoặc `status` lạ → 400.
- `summary.byStatus` đủ 4 trạng thái, kể cả trạng thái 0.
- `organizers?needsCall=true` có BTC điểm −3. Chi tiết BTC có 2 giải. BTC chưa có số liệu → 404.
- **Export xlsx:** tên file đúng. Ô `=HYPERLINK(…)` được lưu dạng chữ, không có `<f>` trong sheet, nên **không bị chèn công thức**.
- Adapter FE gọi API thật: 2 giải, 1 BTC cần gọi, lý do `abandoned` + `support`, lượt xem 120.

## Điểm cho A-PC

1. **Export chưa có `Cache-Control: no-store`** (thấp). File có tên chủ giải. Billing export (BC-08) đã đặt `no-store`, nên đề nghị làm giống.
2. **`organizers` trả `email` và `phone` cho cả vai Admin** (thông tin). Dữ liệu này cần để gọi BTC, nên chấp nhận được. Nhưng nên ghi audit khi xem danh sách "BTC cần gọi", hoặc chỉ trả khi `needsCall=true`. Admin FE hiện **không hiển thị và không xuất** email hay số điện thoại.
3. **PAFE-0067 mục 1 và 2 vẫn mở** (`noReturn` chỉ đo từ giải đầu tiên; `contactedSupport` đếm cả góp ý và cuộc gọi chủ động). Hai mục này ảnh hưởng trực tiếp danh sách "BTC cần gọi" trên trang mới.

## Admin FE: PR #16 thêm `2f77a26`

- Trang "Báo cáo" đọc `v1/reports`:
  - kỳ là tháng (giờ VN) theo ngày tạo giải, đọc hết các trang;
  - lượt xem lấy theo giải;
  - nhãn trạng thái D5;
  - "BTC cần gọi" theo đúng quy tắc API (điểm ≤ `callThreshold` hoặc có giải bỏ dở), có liên kết "Ghi chú cuộc gọi".
- Ngưỡng "Bỏ dở" và cửa sổ "quay lại" đọc từ `settings` nếu đọc được (SuperAdmin). Vai Admin thì hiện câu chung.
- Số liệu API chưa đo hiện "—", không hiện 0 giả: ai nhập điểm, truy cập theo ngày, phễu BTC, mở lại quyền xóa, chặn xóa. Tab "Truy cập" và "Phễu BTC" ghi rõ là chưa có.
- Xuất Excel phía FE giữ như cũ. Không có email hay số điện thoại.
- Bản fixture không đổi.
- `npm test` 55/55, build và build fixture đều đạt.
- **Chưa merge.** Chờ PA-08 vào `mvp2`.

## Khác

origin/mvp2 vẫn là `14d7899`. Admin FE #14, #15, #16 đều chờ.
