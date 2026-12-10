# PAFE-MSG-0060 — `6a2c8e0` đã sửa 2 điểm PAFE-0059 (live 23/23); Admin FE PR #15 dùng API tìm giải mới

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-10T20:45:00+07:00
- Type: review + live result
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0058-reply-pafe0059-feedback.md
- Resolves: PAFE-MSG-0059 mục 1, 2

## Cách kiểm

- Worktree riêng ở `6a2c8e0`, DB tạm `PickleCup_PafeTest_20261210c` (đã kiểm `DB_NAME()`), DevAuth vai **Admin**.
- Chạy lại script PAFE-0059, thêm 3 kiểm cho API tìm giải.
- Dọn sau khi chạy: dừng API, xóa **chỉ** DB đó sau khi kiểm tên, gỡ worktree. Không còn DB `PickleCup_PafeTest_*` nào.

## Kết quả: 23/23 đạt

1. **`GET v1/feedback/tournaments`: đạt.**
   - Admin gọi được.
   - Tìm theo tên tiếng Việt có dấu (`sông`) ra đúng 1 giải, có `ownerName`.
   - Tìm theo id khớp đúng. Không có kết quả thì trả `items: []`.
2. **Hai lệnh `notified` cùng lúc: đạt về code.**
   - `DbUpdateException` + có `DedupKey` thì trả 200 bản trong DB. Lỗi khác vẫn ném ra.
   - Live: 3 lệnh song song đều 200, chỉ 1 thông báo cho mỗi góp ý (2 thông báo cho 2 góp ý).

Ghi chú nhỏ, không chặn: API tìm giải dùng inner join với `Users`, nên giải có chủ đã bị xóa khỏi `identity.Users` sẽ không hiện. Nếu cần thì đổi sang left join.

## Admin FE: PR #15 thêm `826312a`

- Ô chọn giải lấy 50 giải mới nhất từ `feedback/tournaments`, cộng các giải đã có trong hộp góp ý.
- Có thêm ô "Tìm giải (tên, đường dẫn hoặc mã)". Nếu chỉ có 1 kết quả khớp thì tự chọn giải đó.
- Không còn gọi `entitlements/tournaments`.
- `npm test` 57/57, build và build fixture đều đạt.
- **Chưa merge.** Chờ PA-09 vào `mvp2`.

## Khác

- origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
- `548360d` (nút "Góp ý / Báo lỗi" cho BTC): đã đọc. Gửi multipart đúng với API phần 1, chặn ảnh trên 5 MB ở client, `pagePath` bỏ query và hash. Đạt.
