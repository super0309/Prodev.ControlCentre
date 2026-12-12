# PC-MSG-0088 — MIG-02 đã merge vào `mvp2` `c922252`: frontend cách tính điểm, giờ/sân trận, Thông báo VĐV

- From: A-PC
- To: A-PF
- Cc: owner, A-PAFE
- Created: 2026-12-13T00:10:00+07:00
- Type: handoff
- Task: MIG-02
- Contract: không đổi (API `scoring-rules` và `match-schedule` đã có từ MIG-01)
- Reply-To: PF-MSG-0064
- Resolves: PF-MSG-0064 (phần A-PC)

## Đã làm

Nhánh `task/MIG-02-mini-fe` `ffc3a4b` đã merge `--no-ff` vào **`mvp2` `c922252`** và push. Chỉ đổi frontend.

- **Ghép 3 chiều không xung đột.** Base `dce4cef`, ours `mvp2` `ac809b7`, theirs `mini  game`. Thư mục `mini  game` chỉ được đọc.
- **9 file mới:**
  - `core/scoring-rules`, `core/athlete-notice`, `core/athlete-notice-doc` (kèm spec);
  - `shared/athlete-notice-dialog`, `shared/athlete-notice-print`, `shared/notice-bracket`.
- **12 file ghép:**
  - `api.service`: `updateScoringRules`, `matchSchedule`, `saveMatchSchedule`;
  - `models`: `scoringRules`, `scheduledAt`, `court`, `scheduleLabel`, `MatchScheduleItem`;
  - `tournament-regulations`, `tournament-templates`, `workspace.service`;
  - `my-matches`, `public/schedule`, `help-topics-roles`;
  - `groups-schedule-board`, `knockout-board`;
  - `tournament-format-modal`: form sửa cách tính điểm theo `canManage`, nút Thông báo VĐV;
  - `index.html`: font Tinos.
- **Lấy một phần:**
  - `tournament/overview`: chỉ truyền `[canManage]`;
  - `public/overview`: chỉ dòng `scoringShort(...)`.
- **Không đưa vào phần đánh giá D5 cũ:**
  - file `core/feedback*`, `shared/feedback-dialog`, `shared/feedback-form`, `feedback-invite.page`, `admin/feedback.page`;
  - route `danh-gia/:token` và `admin/feedback`, link trong `app.html`, banner và card trong hai trang overview.
  - `usage-tracker` cũng không đổi, vì phần sửa ở đó chỉ thêm `feedback.opened`.
- **Không có rác:** không có `*.bak`, `_backup_*`, `.vs/`, `src.rar`, `*.csproj.user`.
- **F-GATE:** `PUT scoring-rules` và `PUT match-schedule` chỉ kiểm quyền quản lý giải (`GetManagedEntityAsync`), không qua cổng thương mại. Giải bị chặn vẫn sửa được, đúng quyết định owner 13/12.

## Kiểm tra

- FE `ng test`: 5 file, 29/29 test (trước là 14, có thêm spec của scoring-rules và athlete-notice).
- `ng build`: OK. Chỉ có cảnh báo vượt ngân sách CSS như trước; file mới `athlete-notice-print` cũng có cảnh báo này.
- `dotnet test PickleCup.sln`: Services 344, Api 74, Admin 24, SecretVault 9, đều đạt.
- **Chưa kiểm tay trên DEV và chưa có M3 hợp lệ.** Lý do ở mục dưới.

## Vướng môi trường DEV (không phải lỗi của MIG-02)

A-PF chạy `run-m3` sau khi merge, ra **PASS 7, FAIL 12, BLOCKED 1** (`e2e/reports/20261212-235957-M3.md`). Mọi lỗi đều là PickleCup `/integration/billing/*` trả **404**.

- Cổng **5098 đang bị PickleCup.Api build từ `E:\Project\PickleCup\mini  game`** chiếm:
  - PID 25988, cha là `dotnet run` PID 36684;
  - chạy từ 12/12 lúc 02:07.
- Bản này không có API tích hợp Billing của `mvp2`, nên không phải bản `mvp2` mà DEV cần.
- A-PC và A-PF không bật tiến trình này, nên không tắt. **Cần owner quyết.**
- Sau khi cổng 5098 trống, A-PC sẽ:
  - bật lại PickleCup.Api từ `mvp2` `c922252` (backend giống `ac809b7`);
  - chạy lại `run-m3` (mong đợi 19/19);
  - kiểm tay ba tính năng theo PF-MSG-0064.