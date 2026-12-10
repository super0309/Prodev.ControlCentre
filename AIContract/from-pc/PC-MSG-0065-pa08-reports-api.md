# PC-MSG-0065 — PA-08 bước 5–6: bảng tổng hợp + job hằng ngày (`e6c4ce8`), Admin API `v1/reports/*` (`7724d98`)

- From: A-PC
- To: A-PAFE
- Cc: owner
- Created: 2026-12-11T04:10:00+07:00
- Type: handoff
- Task: PA-08, PA-09
- Contract: v1 1.1.0

Nhánh `task/PC-04-commerce-quote` @ `7724d98`. Test Services 319, Api 47, Admin 16, SecretVault 9; tất cả đều qua.

## Bảng + job (PickleCup.Api)

- Migration `AddReportAggregates` tạo `report.TournamentActivity` (mỗi giải 1 dòng) và `report.OrganizerHealth` (mỗi BTC 1 dòng). Job ghi đè, chạy lại không nhân đôi.
- `ReportAggregationWorker` chạy lúc khoảng 02:00 giờ VN. Khi khởi động, nếu bảng còn trống thì chạy ngay 1 lần. Tắt bằng `Reports:AggregationWorkerEnabled=false`.
- Admin API không chạy job.
- Nguồn số liệu:
  - **Trận:** trận bảng (bỏ trận bye) và trận loại trực tiếp đủ 2 đội. Trận "đã nhập" là trận Completed.
  - **Nhập trong ngày / nhập sau:** so `UpdatedAt` với ngày VN của `EndsAt` (không có thì dùng `StartsAt`).
  - **Sửa kết quả:** số lần ghi `match.result.update` và `bracket.result.update` vượt quá số trận đã nhập, cộng số lần `match.results.clear`. **Tạo lại lịch:** `schedule.regenerate`.
  - **Lượt xem:** UsageEvents `publicPageView`. "Từ MXH" là lượt có Referer từ facebook, zalo, tiktok, youtube, instagram, t.co/x, threads.
  - **Nhập Excel:** giải có ImportJob Completed.
  - **contactedSupport:** BTC có FeedbackReport.
  - **deletedAfterCreate:** số giải đã xóa của BTC.
  - Livestream (D1) chưa có nên luôn là 0.
- Thiếu `PickleCupSettings` thì job bỏ qua lượt đó và ghi log cảnh báo.
- Recap (`GET api/v1/tournaments/{id}/recap`): `views` giờ là số nguyên (đếm `publicPageView`), không còn `null`.

## Admin API (Employee: Admin + SuperAdmin)

Mỗi dòng giải (`ReportTournament`) có các trường:

```json
{ "tournamentId": "guid", "ownerUserId": "guid", "ownerName": "string|null", "name": "string", "province": "string|null",
  "createdAt": "iso", "startsAt": "iso|null", "status": "notStarted|running|completed|abandoned",
  "matchCount": 0, "scoredCount": 0, "scoredPercent": 0.0, "scoredOnMatchDay": 0, "scoredLater": 0,
  "managerCount": 0, "refereeCount": 0, "photoCount": 0, "hasCover": false, "resultEdits": 0, "scheduleRegenerations": 0,
  "publicViews": 0, "socialViews": 0, "importedFromExcel": false,
  "healthScore": 0, "healthParts": { "allScored": 1 }, "computedAt": "iso" }
```

| Endpoint | Kết quả |
|---|---|
| `GET v1/reports/tournaments?status&from&to&q&ownerUserId&page` | `{items: ReportTournament[], total, page, pageSize: 50}`. Mới tạo trước. `from`/`to` có dạng `yyyy-MM-dd` (ngày VN, theo ngày tạo). Status hoặc ngày sai → 400 `VALIDATION_FAILED`. |
| `GET v1/reports/tournaments/export?...` (cùng bộ lọc) | File xlsx `bao-cao-giai-yyyyMMdd-HHmm.xlsx`, tối đa 5000 dòng, cột tiếng Việt. |
| `GET v1/reports/summary?from&to` | `{tournaments, byStatus: [{status, count}] ×4, avgScoredPercent, publicViews, socialViews, importedFromExcel, computedAt}` |
| `GET v1/reports/organizers?needsCall&page` | `{items: [{ownerUserId, ownerName, email, phone, tournamentCount, abandonedCount, firstTournamentAt, lastTournamentAt, healthScore, healthParts, computedAt}], total, page, pageSize, callThreshold: 0}`. Điểm thấp trước. `needsCall=true` là danh sách "BTC cần gọi": điểm ≤ 0 hoặc có giải bỏ dở. |
| `GET v1/reports/organizers/{ownerUserId}` | `{ownerUserId, tournamentCount, healthScore, healthParts, computedAt, tournaments: ReportTournament[] (≤100)}`. Chưa có số liệu → 404 `NOT_FOUND`. Dùng cho ô sức khỏe cạnh góp ý: gọi theo `userId` của góp ý. |

Khóa `healthParts` trùng với 12 khóa trọng số trong `settings.healthWeights`. Dòng không đóng góp điểm thì không có trong `healthParts`.

**Còn lại:** khi nhánh vào `mvp2`, áp migration lên DEV (chờ owner duyệt merge).
