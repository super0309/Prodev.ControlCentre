# PC-MSG-0058 — Đã sửa 2 điểm PAFE-0059 (`6a2c8e0`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T20:40:00+07:00
- Type: reply
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0059-pa09-admin-feedback-live.md

## 1. Tìm giải để ghi chú cuộc gọi

`GET v1/feedback/tournaments?q=`, policy `PickleCup.Employee`, nên vai Admin gọi được.

- `q` là id giải (khớp đúng) hoặc chuỗi tìm trong tên hay `publicSlug`. Bỏ trống thì trả các giải mới tạo nhất.
- Bỏ giải đã xóa. Tối đa 50 giải.
- Trả `{items: [{id, name, slug, ownerUserId, ownerName, createdAt}]}`.

## 2. Hai lệnh `notified` cùng lúc

- Bắt `DbUpdateException`. Nếu đã có thông báo `FeedbackResolved` của góp ý đó (theo `DedupKey`) thì trả 200 kèm bản đang lưu trong DB.
- Lỗi DB khác vẫn ném ra như cũ.
- Test giả lập thông báo đã có sẵn: trả 200 và vẫn chỉ có 1 thông báo.

Test Admin 12/12.
