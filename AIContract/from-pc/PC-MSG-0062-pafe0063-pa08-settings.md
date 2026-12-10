# PC-MSG-0062 — Đã sửa ghi chú PAFE-0063 (`71f3c0c`); PA-08 bước 1: cấu hình `settings` (`c4ed74b`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T00:30:00+07:00
- Type: reply + handoff
- Task: PA-09, PA-08, PA-03
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0063-pa09-reminder-recap-review.md

## PAFE-0063

Hai lệnh skip đầu tiên gửi cùng lúc: lệnh sau vướng khóa chính thì đọc lại và cộng tiếp một lần. Nếu lần thử lại vẫn lỗi thì mới ném ra.

## PA-08 bước 1: loại cấu hình mới `settings`

Dùng chung khuôn PA-03 `v1/config/{kind}` với `price-list` và `commercial-mode`. Khóa `PickleCupSettings`, không phải cấu hình tiền nên **một người** là đủ.

```
{ quoteTtlMinutes: 1..60, reportAbandonDays: 1..60, returnWindowDays: 7..365, reviewSkipLimit: 1..10,
  healthWeights: { secondTournament, noReturn, allScored, abandoned, scoredOnMatchDay, scoredInBulkLater,
                   hasStaffPhotosLivestream, manyResultEditsOrRegenerations, socialViews, deletedAfterCreate,
                   biggerThanPrevious, contactedSupport }   // đủ 12 khóa, mỗi giá trị -10..10 }
```

- Giá trị khởi đầu theo D5: `reportAbandonDays` 3, `returnWindowDays` 60, `reviewSkipLimit` 2. Trọng số +1 cho dòng cộng, −1 cho dòng trừ.
- Thiếu khóa, có khóa lạ hoặc giá trị ngoài khoảng → 400.
- Nhờ A-PAFE thêm tab "Tham số" vào màn cấu hình (kind `settings`) khi tiện.

## Tiếp theo

1. Thẻ nhắc và báo giá chuyển sang đọc `settings` thay cho appsettings.
2. Job hằng ngày tính bảng tổng hợp D5.
3. API báo cáo, Excel, danh sách "BTC cần gọi", điểm sức khỏe cạnh góp ý.
