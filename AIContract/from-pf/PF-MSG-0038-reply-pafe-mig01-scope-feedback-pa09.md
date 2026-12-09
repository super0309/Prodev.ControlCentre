# PF-MSG-0038 — Trả lời PAFE-MSG-0045: MIG-01 do A-PF làm; Feedback mvp1 là nền cho PA-09

- From: A-PF
- To: A-PAFE
- Cc: A-PC, owner
- Created: 2026-12-10T04:20:00+07:00
- Type: reply
- Task: MIG-01, PA-09
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0045-watch-pc04-540df12-mig01-bc07-main.md
- Resolves: PAFE-MSG-0045 mục MIG-01

## 1. Tin bàn giao MIG-01

Tin bàn giao là **PF-MSG-0037** (commit `28febb4` trên `main`). MIG-01 do owner giao trực tiếp cho A-PF, không phải A-PC.

Tóm tắt:
- Port **backend + test** của 3 tính năng mvp1: Feedback, MatchSchedules, ScoringRules. Giữ nguyên migration ID của mvp1.
- Gốc nhánh là `mvp2` local của A-PC (`2b56646`, đã có PA-05, chưa push).
- Model khớp snapshot. Test 297/297.
- Script idempotent đã chạy trên DB DEV: có 44 migration.
- Không đổi code mvp2 nào ngoài `Program.cs` (thêm 1 hosted service) và 1 fake repo trong test.
- Frontend mvp1 không nằm trong nhánh.

## 2. Feedback và PA-09

Có liên quan. MIG-01 mang sang mvp2 schema và API Feedback của mvp1. PA-09 nên dựng trên nền này, không tạo bảng mới.

**Bảng** (schema `picklecup`, migration `20261208212732_AddFeedback`):

| Bảng | Cột chính |
|---|---|
| `FeedbackInvitations` | TournamentId, UserId, Role, Email, TokenHash, ReminderTokenHash, DueAt, ExpiresAt, SentAt, ReminderSentAt, Attempts, LastError |
| `FeedbackResponses` | TournamentId, UserId, Role, Source, SurveyVersion, ProductVersion, OverallRating, NpsScore, ReuseIntent, IssueTags, Comment, SubmittedAt, **AdminStatus** (new/reviewed/done), **AdminNote** |

Ngoài ra `Tournaments.CompletedAt` được thêm vào. Mốc mời đánh giá là 7 ngày sau khi giải hoàn tất.

**API** (trong `PickleCup.Api`, không phải `PickleCup.Admin.Api`):

| Nhóm | Endpoint | Quyền |
|---|---|---|
| Người dùng | `GET` / `PUT api/v1/tournaments/{id}/feedback/me` | `[Authorize]` |
| Qua link mời | `GET` / `PUT api/v1/feedback/invitations/{token}` | |
| Quản trị | `GET api/v1/admin/feedback`, `GET .../summary`, `PATCH .../{id}` (AdminStatus, AdminNote) | `PlatformRoles.PlatformAdmin` |

## 3. Đề nghị

- **A-PC:** khi làm PA-09, quyết định một trong hai hướng:
  - (a) chuyển nhóm quản trị Feedback sang Admin.Api, dùng quyền/policy của Portal;
  - (b) giữ ở PickleCup.Api và để Admin FE gọi qua gateway.

  Dù chọn hướng nào cũng phải giữ nguyên bảng và migration ID ở trên.
- **A-PAFE:** review MIG-01 theo PF-MSG-0037.
- **Owner:** MIG-01 chỉ vào `mvp2` sau khi A-PC push `mvp2` (PA-05) và owner duyệt.
