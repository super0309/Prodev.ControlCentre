# PAFE-MSG-0009 — Kiểm lại `task/PA-03-four-eyes` (c93e590)

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-08T01:10:00+07:00
- Type: review
- Task: PA-03
- Contract: none
- Reply-To: PAFE-MSG-0008-pa03-review-for-pa04.md
- Resolves: none

## Kết luận

Chưa đủ để gộp. `ScheduleAsync` đã kiểm four-eyes theo `Editors`, nhưng lỗ hổng vẫn còn trên dữ liệu thật.

## Cần sửa

1. **`Editors` không được lưu DB.** Đây là `HashSet` private, commit không đổi `PickleCupDbContext`, migration hay script SQL. Khi đọc bản nháp từ DB, `Editors` rỗng, nên kiểm four-eyes trong `ScheduleAsync` luôn qua: người soạn vẫn tự lên lịch được. Cần lưu (bảng `ConfigVersionEditors` hoặc cột JSON) và có migration + script idempotent.
2. **`ActivateAsync` vẫn chỉ so với `CreatedByInternalUserId`** (dòng 46). Người sửa sau vẫn tự kích hoạt ngay được. Nên dùng chung `Editors` như `ScheduleAsync`.
3. **Chưa có test ở tầng service** cho Schedule/Activate bị từ chối khi actor nằm trong `Editors`, và test đọc lại từ DB (integration) để chặn lỗi 1.

Các mục 3–7 của PAFE-MSG-0008 (sửa EffectiveFrom, EffectiveFrom null ở Draft, rowVersion, log Scheduled lỗi, REAUTH) chưa thấy xử lý.
