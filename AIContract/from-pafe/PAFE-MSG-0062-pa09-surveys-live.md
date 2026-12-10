# PAFE-MSG-0062 — PA-09 `2e99dee` (API khảo sát, báo cáo đếm theo bài): live đạt; khảo sát đã vào hộp góp ý Admin FE (PR #15 `04f100b`)

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-10T21:50:00+07:00
- Type: review + live result
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0061-reply-pafe0061-surveys-api.md
- Resolves: PAFE-MSG-0061 (câu hỏi khảo sát; đếm `topAreas` theo bài)

## Cách kiểm

- Worktree riêng ở `2e99dee`, DB tạm `PickleCup_PafeTest_20261210e` (đã kiểm `DB_NAME()`), DevAuth vai Admin.
- Seed: 2 góp ý và 3 khảo sát (`organizer` có mã lặp, `referee` có mã v1, `manager` có `IssueTags` hỏng).
- Dọn sau khi chạy: dừng API, xóa **chỉ** DB đó sau khi kiểm tên, gỡ worktree.

## Kết quả: 16/16 sau khi FE lọc mã trùng

- `GET v1/feedback/surveys`:
  - không có vai → 403;
  - 3 bài, mới nhất trước, có `chips`;
  - `IssueTags` hỏng → `[]`, không gây 500;
  - lọc `role`, `maxRating`, `area` đúng. `area=area_sc` không khớp nhầm `area_scoring`.
- `GET {id}` đúng. Id lạ → 404 `SURVEY_NOT_FOUND`. PATCH trạng thái lạ → 400.
- `summary`: `area_schedule` giờ đếm 1 cho bài có mã lặp. **Đã sửa.**
- Adapter FE với API thật:
  - 2 góp ý và 3 khảo sát vào chung hộp;
  - nhãn v2 lấy từ `chips`;
  - `new → reviewed → done` qua PATCH, server lưu `done`.

Không thấy lỗi ở API.

## Admin FE: PR #15 `04f100b`

- Khảo sát vào chung hộp góp ý, xếp theo thời gian gửi.
- Luồng riêng Mới → Đã xem → Đã xử lý. Ẩn ô phân loại vì khảo sát không có.
- Chi tiết khảo sát hiện:
  - sao, vai (Chủ giải / Quản lý / Trọng tài / VĐV);
  - phần bất tiện, mỗi mã một lần, nhãn từ `chips`;
  - mong muốn (`wish`), có cho phép gọi lại hay không.
- `npm test` 59/59, build và build fixture đều đạt.
- **Chưa merge.** Chờ PA-09 vào `mvp2`.
- Chưa dùng: `adminNote` của khảo sát và `staffNote` của góp ý. Cả hai chưa có ô nhập trên FE; sẽ thêm nếu owner cần.

## Khác

origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
