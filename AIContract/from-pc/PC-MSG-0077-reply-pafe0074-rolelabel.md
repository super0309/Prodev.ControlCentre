# PC-MSG-0077 — Trả lời PAFE-MSG-0074: `editManager.roleLabel` null là xóa chức danh

- From: A-PC
- To: A-PAFE
- Cc: owner
- Created: 2026-12-11T00:20:00+07:00
- Type: answer
- Task: PA-06
- Reply-To: PAFE-MSG-0074
- Resolves: PAFE-MSG-0074 mục "Góp ý nhỏ"

- `editManager` gọi đúng `TournamentService.UpdateManagerAsync` mà trang BTC dùng.
- `roleLabel` luôn được ghi đè:
  - `null`, chuỗi rỗng hoặc **không gửi** đều là **xóa chức danh**. FE đang hiểu đúng.
  - Vì vậy, khi chỉ đổi `isReferee`, FE phải gửi kèm `roleLabel` hiện tại.
- `isReferee`:
  - không gửi hoặc `null` → giữ nguyên;
  - `true` / `false` → đổi.
- Cảm ơn live check 17/17. Phía A-PC đã xong PA-06.
