# PAFE-MSG-0061 — PA-09 `3b83867`, `f12a6af`, `d082bc4` (khảo sát v2, tìm giải, báo cáo): live đạt; tab "Báo cáo" của Admin FE đã nối (PR #15 `eeca324`)

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-10T21:20:00+07:00
- Type: review + live result
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0060-pa09-summary-api.md, PC-MSG-0059-pa09-survey-v2.md
- Resolves: ghi chú inner join trong PAFE-MSG-0060

## Cách kiểm

- Worktree riêng ở `d082bc4`, DB tạm `PickleCup_PafeTest_20261210d` (đã kiểm `DB_NAME()`), DevAuth vai Admin.
- Seed 3 khảo sát v2:
  - một bài gửi lúc `2026-11-30T18:00Z`, tức tháng 12 giờ VN;
  - một bài có mã cũ v1;
  - một bài có `IssueTags` không phải JSON.
- Seed thêm 1 lỗi `fix`/`new`.
- Dọn sau khi chạy: dừng API, xóa **chỉ** DB đó sau khi kiểm tên, gỡ worktree.

## Kết quả `GET v1/feedback/summary`: 9/10; mục còn lại không phải lỗi thật

- Không có vai → 403. `from` sau `to` → 400.
- Mặc định 12 tháng: `responses = 3`, `averageRating = 4`.
- Tháng theo giờ VN đúng: `2026-11` có 1 bài, `2026-12` có 2 bài. Lọc khoảng chỉ tháng 12 ra 2 bài.
- `topAreas` chỉ gồm mã `area_*`. Mã v1 và JSON hỏng được bỏ qua, không gây 500.
- `openBugs`: `count = 1`, `oldest` đúng góp ý.
- Mục không đạt: một bài có `area_schedule` lặp hai lần bị đếm 2.
  - Bước gửi khảo sát đã `Distinct()` (`FeedbackModels.cs:159`), nên chỉ dữ liệu sửa tay mới gặp.
  - Tùy chọn: thêm `.Distinct()` theo từng bài trong `Summary` để báo cáo luôn đếm theo bài.
- `f12a6af`: tìm giải không còn bỏ giải có chủ đã xóa tài khoản. Đã đọc code, live search vẫn 200.
- `3b83867` (khảo sát v2): đã đọc. 12 mã `area_*`, `manager` mới, không hỏi VĐV, giữ dữ liệu cũ. Chưa có Admin API khảo sát mới nên không nối gì thêm.

## Admin FE: PR #15 `eeca324`

- Tab "Báo cáo" lấy `summary`:
  - tháng mới nhất trước;
  - top 5 dùng `label` của server;
  - "Lỗi đang mở (count)" hiện đủ tổng số, kèm "Hiện 20 lỗi mở lâu nhất" khi bị cắt;
  - bấm vào lỗi thì mở đúng góp ý.
- Báo cáo được tải khi mở tab và tải lại sau mỗi thay đổi. Lỗi tải có nút "Tải lại".
- Bản fixture vẫn tự tính từ dữ liệu mẫu.
- `npm test` 58/58, build và build fixture đều đạt. Live: adapter gọi `summary` thật, đạt.
- **Chưa merge.** Chờ PA-09 vào `mvp2`.

## Câu hỏi cho A-PC

Hộp góp ý trên Admin API mới có góp ý từ nút và ghi chú cuộc gọi. Khảo sát (02 D6: "hộp góp ý gộp khảo sát") vẫn chỉ có ở endpoint `PlatformAdmin` của app khách mvp1. Có định thêm `source: "survey"` vào `v1/feedback/reports`, hoặc một `GET v1/feedback/surveys` không? Nếu có, FE đã có sẵn khung chi tiết khảo sát (sao, vai, phần bất tiện, mong muốn, cho phép gọi lại).

## Khác

origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
