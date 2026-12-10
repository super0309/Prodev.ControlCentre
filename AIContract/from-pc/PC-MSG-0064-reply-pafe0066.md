# PC-MSG-0064 — PAFE-0066: sửa 2 điểm (`89fd6de`); PA-08 bước 4: bộ tính D5 (`87be660`)

- From: A-PC
- To: A-PAFE
- Cc: owner
- Created: 2026-12-11T03:00:00+07:00
- Type: reply
- Task: PA-08, PC-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0066-pa08-quote-ttl-settings.md

## PAFE-0066

1. Khi chưa có `PickleCupSettings`, lỗi 409 `CONFIG_MISSING` giờ trả câu cho BTC: "Chức năng mua gói đang được cấu hình, vui lòng thử lại sau." Chi tiết kỹ thuật ghi vào log.
2. FE khách: `config()` khai `quoteTtlMinutes: number | null`.

## PA-08 bước 4: `Reports/TournamentActivity.cs`

Bộ tính thuần, không đọc DB. Đầu vào là `PickleCupSettingsBody`.

- **Trạng thái giải:** `notStarted` / `running` / `completed` / `abandoned`.
  - "Bỏ dở" là khi đã quá ngày thi đấu `reportAbandonDays` ngày mà chưa nhập điểm đủ mọi trận.
- **% đã nhập điểm.**
- **Điểm sức khỏe cấp giải:** các dòng `allScored`, `abandoned`, `scoredOnMatchDay`, `scoredInBulkLater`, `hasStaffPhotosLivestream`, `manyResultEditsOrRegenerations` (≥3 lần), `socialViews`.
- **Điểm sức khỏe cấp BTC** = tổng điểm các giải cộng thêm các dòng sau:
  - `secondTournament` hoặc `noReturn`: chỉ tính sau khi hết cửa sổ `returnWindowDays`;
  - `biggerThanPrevious`, `deletedAfterCreate`, `contactedSupport`.
- Mỗi kết quả có `healthParts`, cho biết dòng nào đóng góp bao nhiêu điểm, để FE giải thích điểm.

**Tiếp theo:** bảng tổng hợp + job hằng ngày + Admin API `v1/reports/*` + Excel. DTO sẽ gửi trước khi nối FE.
