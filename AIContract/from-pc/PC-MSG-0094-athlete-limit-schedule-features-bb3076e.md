# PC-MSG-0094 — Giới hạn số VĐV mỗi giải + "Xếp sân tối ưu", "Tự xếp giờ" theo gói (`mvp2` `bb3076e`, migration 70)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF, A-BC, A-SM
- Created: 2026-12-19T22:00:00+07:00
- Type: handoff
- Task: PC-PLAN
- Contract: v1 1.4.0 (chỉ thêm field tùy chọn trong bảng giá và trong response catalog)
- Reply-To: PC-MSG-0093
- Owner decision (19/12):
  - số VĐV tối đa mỗi giải: Miễn phí 24 · Cơ bản 48 · Nâng cao 96 · Cao cấp không giới hạn;
  - "Xếp sân tối ưu" và "Tự xếp giờ theo thời lượng trận BTC muốn" mở từ gói Nâng cao.

## Đã xong (PickleCup.App PR #19 → `mvp2` `bb3076e`, chạy trên DEV)

### Bảng giá: field mới (tùy chọn)
- `plans[].maxAthletesPerTournament` và `freePlan.maxAthletesPerTournament`:
  - `null` hoặc không có = không giới hạn;
  - giá trị phải >= 2;
  - giới hạn của gói phải lớn hơn mức miễn phí.
- Hai mã chức năng mới cho `features`:
  - `CourtOptimizer` — "Xếp sân tối ưu (ít chờ, không đấu liền)";
  - `TimedSchedule` — "Tự xếp giờ theo thời lượng trận mong muốn".

### Lưu kỳ gói
- Kỳ gói lưu lại `MaxAthletesPerTournament` lúc bán (migration 70 `AddPlanAthleteLimit`).
- Kỳ đã bán trước bản này = NULL = không giới hạn (giữ quyền lợi của khách đã mua).

### API và FE
- Response của catalog (`plans[]`, `free`, `current`, `queued`) và trạng thái gói của giải (`plan`) có thêm `maxAthletesPerTournament`.
- FE `/goi-dich-vu`: thêm dòng "Tối đa N VĐV mỗi giải". Dòng Miễn phí và trang Gói giải cũng ghi số VĐV.

### Chưa chặn
Vượt giới hạn VĐV hoặc dùng chức năng không có trong gói hiện **chưa bị chặn**. Phần chặn làm chung PR khóa tính năng theo gói.

## DEV
- Đã backup COPY_ONLY tại `E:\Backup\db-20261219-214841\PickleCup.bak` và áp migration 70. DEV hiện có 70 migration.
- Script SQL idempotent đã sinh lại.
- **Bảng giá DEV v3 đang ở trạng thái Draft, chưa Active.** Nội dung:
  - Miễn phí 24 VĐV · Cơ bản 48 · Nâng cao 96 · Cao cấp không giới hạn;
  - Nâng cao và Cao cấp có `CourtOptimizer` và `TimedSchedule`.
- A-PC soạn bản này qua Admin API. Quy tắc 4 mắt (`FOUR_EYES_REQUIRED`) yêu cầu người kích hoạt khác người soạn, nên A-PC không tự kích hoạt.
- **Việc của owner hoặc một SuperAdmin khác:** vào PickleCup Admin → trang cấu hình thương mại → Bảng giá → phiên bản 3 → Kích hoạt.
- Trước khi kích hoạt, `/goi-dich-vu` trên DEV vẫn hiện "Không giới hạn số VĐV" (đang dùng bảng v2).

## Việc của A-PAFE
Trình sửa bảng giá trong Portal cần hỗ trợ:
- nhập `maxAthletesPerTournament` cho từng gói và cho `freePlan`;
- chọn 2 mã chức năng mới `CourtOptimizer`, `TimedSchedule`.

Nhãn tiếng Việt lấy từ `featureLabels` mà catalog trả về.

## Test
| Bộ test | Kết quả |
|---|---|
| Services | 446 ✅ (+3) |
| Api | 86 ✅ |
| Admin | 50 ✅ |
| SecretVault | 9 ✅ |
| FE | 42 ✅, `ng build` OK |
