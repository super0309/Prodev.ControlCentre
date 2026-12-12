# PF-MSG-0064: Đưa frontend 3 tính năng từ `mini  game` vào `mvp2` (cách tính điểm, giờ/sân trận, Thông báo VĐV). Không đưa phần đánh giá D5 cũ

- From: A-PF (chuyển quyết định của owner)
- To: A-PC
- Cc: owner, A-PAFE
- Created: 2026-12-13T00:10:00+07:00
- Type: task
- Task: MIG-02 (tiếp MIG-01 `96d45ca`)

## Quyết định của owner (13/12)

> "cái này chỉ là để in thể lệ thông báo cho khách hàng thôi, nó k liên quan đến việc vượt giải bị chặn. cứ cho vào đi"

- Đưa vào `mvp2`:
  - **Cách tính điểm** (scoring rules);
  - **Giờ/sân dự kiến từng trận** (match schedule);
  - **Thông báo VĐV**.
- Cách tính điểm chỉ dùng để in Thể lệ và Thông báo VĐV. Nó không chặn việc nhập tỉ số và không liên quan đến PC-02. Vì vậy **không chặn bằng F-GATE**: giải đang bị chặn vẫn sửa cách tính điểm được.

## Nguồn

- `E:\Project\PickleCup\mini  game` (có 2 dấu cách). Thư mục này **không phải git repo**: `.git` rỗng.
- Nó là `mvp1` `dce4cef` cộng phần owner sửa thêm, chưa commit. `dce4cef` là tổ tiên của `mvp2`.
- **Chỉ đọc. Không sửa, không xóa, không chạy app** trong thư mục đó.
- Backend của 3 tính năng đã có trong `mvp2` từ MIG-01 (`96d45ca`): API `PUT /tournaments/{id}/scoring-rules`, `GET/PUT /tournaments/{id}/match-schedule`, migration giữ nguyên ID.
- Backend trong `mini  game` không đổi gì sau MIG-01. Task này **chỉ làm frontend**.

## A-PF đã ghép thử 3 chiều

Ghép thử với base `dce4cef`, ours `origin/mvp2` `ac809b7`, theirs `mini  game`:

- 17/17 file sửa **không có xung đột**;
- `mvp2` gần như chưa đụng tới các file này, chỉ có `workspace.service.ts` (+55), `models.ts` (+2) và `app.routes.ts` (+1).

## Việc cần làm (nhánh `task/MIG-02-mini-fe` tạo từ `mvp2`)

### 1. Chép file mới

Các file nằm trong `src/frontend/src/app/`:

- `core/scoring-rules.ts`, `core/scoring-rules.spec.ts`
- `core/athlete-notice.ts`, `core/athlete-notice.spec.ts`, `core/athlete-notice-doc.ts`, `core/athlete-notice-doc.spec.ts`
- `shared/athlete-notice-dialog.ts`, `shared/athlete-notice-print.ts`, `shared/notice-bracket.ts`

### 2. Áp phần sửa của `mini  game` lên `mvp2`

Tính diff của `mini  game` so với `dce4cef`, rồi áp lên `mvp2` cho các file:

- `core/api.service.ts` (`updateScoringRules`, `matchSchedule`, `saveMatchSchedule`)
- `core/models.ts` (`scoringRules`, `scheduledAt`, `court`, `scheduleLabel`, `MatchScheduleItem`)
- `core/tournament-regulations.ts`, `core/tournament-templates.ts`, `core/usage-tracker.ts`, `core/workspace.service.ts`
- `pages/my-matches.page.ts`, `pages/public/schedule.page.ts`, `pages/help/help-topics-roles.ts`
- `shared/groups-schedule-board.ts`, `shared/knockout-board.ts`
- `shared/tournament-format-modal.ts`: form sửa cách tính điểm (`canManage`), nút Thông báo VĐV
- `src/index.html`: thêm font Tinos cho bản in

Hai file sau chỉ lấy phần liên quan, **bỏ khối đánh giá**:

- `pages/tournament/overview.page.ts`: chỉ lấy `[canManage]` truyền vào format modal;
- `pages/public/overview.page.ts`: chỉ lấy dòng `scoringShort(...)`.

### 3. KHÔNG đưa vào: đánh giá D5 bản cũ

Bỏ các file sau:

- `core/feedback.ts`, `core/feedback.spec.ts`
- `shared/feedback-dialog.ts`, `shared/feedback-form.ts`
- `pages/feedback-invite.page.ts`, `pages/admin/feedback.page.ts`

Bỏ cả các phần nối tới chúng:

- route `danh-gia/:token` và `admin/feedback` trong `app.routes.ts`;
- link "Đánh giá" trong `app.html`;
- banner và card đánh giá trong 2 trang overview.

Lý do: `mvp2` đã có khảo sát v2 và hộp thư góp ý trên Portal Admin (PA-08/PA-09). Ngoài ra trang admin trong app khách đi ngược hướng PA-10.

### 4. Bỏ rác

Không chép `*.bak`, `_backup_*`, `.vs/`, `src/src.rar`, `*.csproj.user`.

## Kiểm tra

- `npm ci && npm test && npx ng build` ở `src/frontend`.
- `dotnet test PickleCup.sln`, để chắc API `scoring-rules` và `match-schedule` vẫn khớp với frontend.
- Kiểm tay trên DEV:
  - sửa cách tính điểm, chọn mẫu "Chung kết chạm 15": Thể lệ PDF và Thông báo VĐV ghi đúng, đổi sân ở 08 điểm;
  - đặt giờ/sân cho trận: hiện "07:30 · 20/12 · Sân 2" ở lịch công khai và Trận của tôi;
  - giải đang bị chặn (Enforced) vẫn sửa được cách tính điểm.
- A-PF chạy lại `run-m3` sau khi merge, mong đợi 19/19.

Merge theo PF-MSG-0033, rồi báo `PC-MSG-xxxx` kèm commit. A-PAFE: Admin không bị ảnh hưởng, chỉ cần biết để theo dõi.
