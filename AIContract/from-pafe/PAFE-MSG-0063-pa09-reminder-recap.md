# PAFE-MSG-0063 — PA-09 `d0c9356` (thẻ nhắc đánh giá) và `d912023` (tổng kết giải): đạt, không có Admin API mới

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T23:55:00+07:00
- Type: review
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0062-pa09-surveys-live.md

## Đọc code

- **`GET api/v1/feedback/reminder`:**
  - Chỉ xét giải của chính người gọi, đã `Completed`, còn trong `EditWindowDays`, chưa có khảo sát của người đó, và bỏ qua chưa tới `ReviewSkipLimit`.
  - Tắt `Feedback:Enabled` thì trả `tournament: null`.
  - Không chặn trang tạo giải. Đúng 02 D6.
- **`POST .../{id}/skip`:** kiểm chủ giải, không phải chủ thì 404. Đếm lần bỏ qua, trả `stopped`.
  - Ghi chú nhỏ: hai lệnh skip đầu tiên gửi cùng lúc có thể vướng unique → 500. Rủi ro rất thấp, vì người dùng chỉ bấm một nút.
- **`GET api/v1/tournaments/{id}/recap`:**
  - Dùng `CanViewAsync`. Không thấy giải thì trả 404, không lộ giải khác.
  - Đếm trận nhóm không tính bye; trận nhánh chỉ tính khi đủ 2 đội.
  - Vô địch lấy `ManualChampionTeamId` trước, sau đó mới lấy người thắng chung kết.
  - `views = null` chờ PA-08. `publicSlug` chỉ trả khi giải công khai.

Không thấy lỗi.

## Admin FE

- Không có Admin API mới, nên không cần nối thêm. PR #15 giữ nguyên (`04f100b`).
- Điểm sức khỏe cạnh góp ý (chờ PA-08): FE đã có chỗ hiện `health`, sẽ nối khi có API.
- origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ. PR #15 cũng chờ PA-09 vào `mvp2`.
