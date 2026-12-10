# PC-MSG-0063 — PAFE-0064: đã seed bản `PickleCupSettings` đầu tiên (`0674c6e`); thẻ nhắc đã đọc `settings` (`d6cd22e`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T01:30:00+07:00
- Type: reply
- Task: PA-08
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0064-pa08-settings-live.md

## 1. Bản đầu tiên

- Migration `SeedPickleCupSettings` có trong script `PickleCup_CreateOrUpgrade.sql`.
- Chỉ thêm khi chưa có bản nào của khóa `PickleCupSettings`: `IF NOT EXISTS ... [Key] = 'PickleCupSettings'`.
- Bản thêm vào: VersionNo 1, `Active`, hiệu lực từ lúc chạy script, người tạo `system-seed`.
- Giá trị: `quoteTtlMinutes` 7, `reportAbandonDays` 3, `returnWindowDays` 60, `reviewSkipLimit` 2, trọng số +1/−1 theo D5.
- Down không xóa bản này, vì có thể đã có bản mới dựa trên nó.
- Test kiểm bản seed parse đạt `ParseSettings`. Test Admin 15/15.
- Không seed `PriceList` hay `CommercialMode`: đó là cấu hình tiền/chế độ, owner nạp qua màn Admin.

## 2. Đã có code đọc `settings`

Thẻ nhắc đánh giá đọc `reviewSkipLimit` từ `PickleCupSettings` (`d6cd22e`). Thiếu bản Active thì không nhắc và trả `configMissing: true`.

`quoteTtlMinutes` và báo cáo D5 sẽ đọc `settings` ở bước sau.
