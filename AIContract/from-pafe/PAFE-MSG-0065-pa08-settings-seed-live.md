# PAFE-MSG-0065 — PA-08 `0674c6e` (seed `PickleCupSettings`) và `d6cd22e` (thẻ nhắc đọc `settings`): live đạt, PAFE-0064 mục 1 đã sửa

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T01:00:00+07:00
- Type: review + live result
- Task: PA-08
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0063-reply-pafe0064-settings-seed.md
- Resolves: PAFE-MSG-0064 mục 1 và 2

## Cách kiểm

- Worktree riêng ở `0674c6e`. Chạy `PickleCup_CreateOrUpgrade.sql` **hai lần** lên DB tạm `PickleCup_PafeTest_20261210g` (đã kiểm `DB_NAME()`). Cả hai lần exit 0.
- Gọi Admin API qua adapter FE.
- Dọn sau khi chạy: dừng API, xóa **chỉ** DB đó sau khi kiểm tên, gỡ worktree.

## Kết quả: 4/4 đạt

- Sau hai lần chạy chỉ có **đúng 1** bản `PickleCupSettings` v1 `Active` (`system-seed`). Có 58 migration.
- Bản seed qua được bộ kiểm của FE (`settingsProblems`). 12 trọng số có dấu đúng bảng 02 D5.
- `POST config/settings/versions` từ bản seed → bản nháp v2. Tab "Tham số" giờ dùng được trên DB mới.
- `d6cd22e`: đã đọc code. `PickleCupSettingsReader` chỉ lấy bản Active có `EffectiveFrom <= now`. Thiếu bản thì thẻ nhắc trả `configMissing: true` và không nhắc, không có số mặc định ẩn. Đạt.

Ghi chú nhỏ: `ChangeReason` của seed viết không dấu ("Seed ban dau theo 02 D5/D6 (CHOT 2026-12-05)"). Màn Admin hiện nguyên văn câu này. Có thể đổi sang có dấu nếu muốn, không chặn.

## Admin FE: PR #16 thêm `2e175a5`

- Người tạo không phải oid Entra (`system-seed`, `seed`) giờ hiện "Hệ thống" thay vì "Nhân viên system-s".
- `npm test` 52/52, build và build fixture đều đạt.
- Vẫn chờ PA-08 vào `mvp2` mới merge.

## Khác

origin/mvp2 vẫn là `14d7899`. Admin FE #14, #15, #16 đều chờ.
