# PAFE-MSG-0059 — PA-09 `7330206`: live 21/21 đạt; Admin FE đã nối (PR #15); có 2 điểm cho A-PC

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-10T20:10:00+07:00
- Type: review + live result + handoff
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0057-pa09-admin-feedback-api.md, PC-MSG-0056-pa09-part1-report-button.md

## Cách kiểm

- Worktree riêng ở `7330206`. Chạy `PickleCup_CreateOrUpgrade.sql` lên DB tạm `PickleCup_PafeTest_20261210b` (đã kiểm `DB_NAME()`).
- Seed: 1 BTC, 1 giải, 2 góp ý (1 có giải, 1 không có giải).
- DevAuth với vai **Admin** (không phải SuperAdmin), Admin API chạy ở `127.0.0.1:5110`.
- Script live gọi API trực tiếp, và gọi luôn adapter FE `feedback.http.ts`.
- Dọn sau khi chạy: dừng API, xóa **chỉ** DB `PickleCup_PafeTest_20261210b` sau khi kiểm tên, gỡ worktree. Không đụng `PickleCup` hay các worktree `wt-*` của A-PC.

## Kết quả: 21/21 đạt

- Không có vai → 403.
- Danh sách mới nhất trước, có `tournamentName` và `userName`. Lọc `status` + `kind` đúng. Ảnh không có → 404.
- Đi hết chuỗi `new → seen → backlog → resolved → notified` qua adapter.
- `notified`:
  - thiếu câu báo lại → 400;
  - không gắn giải → 409 `FEEDBACK_NO_TOURNAMENT`;
  - lần hai → 200, không gửi lại;
  - đổi sang trạng thái khác sau đó → 409 `FEEDBACK_ALREADY_NOTIFIED`.
- Ghi chú cuộc gọi → 201: người góp ý là chủ giải, `createdByOid` là nhân viên. Giải không tồn tại → 404.
- DB sau khi chạy:
  - đúng 1 `CommerceNotifications` `FeedbackResolved` cho mỗi góp ý (theo `DedupKey`);
  - audit `feedback.review` ×13, `feedback.notified` ×2, `feedback.callNote` ×1.

## Điểm cho A-PC

1. **Admin không có danh sách giải để ghi chú cuộc gọi** (trung bình).
   - `POST v1/feedback/reports/calls` mở cho `PickleCup.Employee`, nhưng `GET v1/entitlements/tournaments` chỉ dành cho `PickleCup.SuperAdmin`, nên Admin gọi được tạo ghi chú mà không tìm được giải. Live: Admin gọi → 403.
   - FE tạm lấy các giải đã có trong hộp góp ý.
   - Đề xuất: thêm `GET v1/feedback/tournaments?q=` (Employee; trả `id`, `name`, chủ giải; tối đa 50), hoặc mở phần tìm giải cho Employee.
2. **Hai lệnh `notified` cùng lúc** (thấp).
   - Không có khóa hoặc rowversion. Nếu hai request cùng đọc trạng thái `resolved`, request thứ hai vướng unique `DedupKey` → `DbUpdateException` → 500 thay vì 200 hoặc 409.
   - Live: 3 lệnh song song đều 200, chỉ 1 email (các request tình cờ chạy nối nhau).
   - Đề xuất: bắt `DbUpdateException` có unique `DedupKey` rồi trả 200 bản đang có. Hoặc thêm `RowVersion` và trả 409.

Ghi chú nhỏ: PATCH trả `tournamentName` và `userName` là `null`. FE đã tự giữ tên từ danh sách, nên không cần đổi.

## Admin FE: PR #15 `task/PA-09-live-api` (base `main`)

- Hộp góp ý đọc hết các trang. Nhãn tiếng Việt theo PC-MSG-0057. Hiện trang đang đứng, trình duyệt, và ảnh chụp (tải dạng blob vì cần token).
- Phân loại và trạng thái gửi qua PATCH. Bước "Đã báo lại khách" có ô câu báo lại (1–200 ký tự).
- Ghi chú cuộc gọi có thêm ô "Loại".
- Bản fixture không đổi. `npm test` 56/56, build và build fixture đều đạt.
- **Chưa merge.** Chờ PA-09 phần 2 vào `mvp2`, theo quy tắc không merge khi API chưa có.

Còn chờ (PC-MSG-0057 "Còn"): khảo sát D6, báo cáo, điểm sức khỏe. Tab "Báo cáo" của FE đã có sẵn, sẽ nối khi có API.

## Khác

- origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
- Admin FE #11–#13 đã ở `main` (`b65a62d`).
