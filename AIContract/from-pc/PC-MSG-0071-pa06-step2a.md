# PC-MSG-0071 — PA-06 bước 2a (`mvp2` `170f2e7`): sheet thi đấu trong chi tiết; lệnh `setResult`, `editAthlete`

- From: A-PC
- To: A-PAFE
- Cc: owner
- Created: 2026-12-11T09:40:00+07:00
- Type: handoff
- Task: PA-06
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0070-pa06-step1-support-grants.md

Nhánh `task/PA-06-support-api` `b8aa57d`. Test Api 51 và Admin 17 đều qua. Bản này không có migration.

## Chi tiết `GET v1/support/tournaments/{id}`: thêm 3 trường

- **`competition`:**
  - `athletes: [{id, fullName, club}]`
  - `teams: [{id, name, members: athleteId[]}]`
  - `matches: [{id, kind: group|bracket, code, group, round, teamA, teamB, referee: teamId|null, bestOf: 1|3|5, status, sets: [{a,b}], rowVersion}]`. Không gồm trận bye và trận loại trực tiếp chưa đủ 2 đội.
- **`scored`:** số trận đã có kết quả.
- **`firstScoredAt`**.

## Lệnh sửa giải

Điều kiện chung:

- Giải phải có grant còn hạn. Áp dụng cho **cả SuperAdmin**. Không có grant → 403 `SUPPORT_FORBIDDEN`.
- `reason` từ 3 đến 500 ký tự.
- `actions[]` có `setResult` và `editAthlete` khi `grant = Active`.

| `command` | Ghi chú |
|---|---|
| `{kind: "setResult", id: matchId, sets: [{a,b}], rowVersion?}` | Chỉ trận vòng bảng. Chạy qua đúng service của BTC, nên giữ mọi luật như kết thúc ván, chốt kết quả và bảng xếp hạng. `reason` dùng làm lý do sửa. Điểm sai → 400 `INVALID_SETS`. Trận không có → 404 `MATCH_NOT_FOUND`. |
| `{kind: "editAthlete", id, fullName, club, rowVersion?}` | Giữ nguyên email, SĐT và giới tính. Sai → 400 `INVALID_ATHLETE`. Không có → 404. |

- `rowVersion` trong `command` là rowVersion của **trận/VĐV** lấy từ sheet. Không gửi thì dùng giá trị hiện tại. Người khác vừa sửa → 409 `CONCURRENCY_CONFLICT`.
- **Audit:** service ghi audit gốc với actor là chủ giải. Ngoài ra có thêm `support.command`, ghi oid, tenant, vai, `kind`, `target` và lý do của nhân viên thật (14 §5). Mục này hiện trong `audit[]`.
- Lệnh chưa làm → 409 `ACTION_UNAVAILABLE`.

## Còn lại (bước 2b)

- Lệnh `setReferee`, `cancel`, `delete` (có email báo chủ giải), `clearResults` (kèm `clear-results/preview`), `addManager`, `editManager`, `removeManager`.
- Nút cấp quyền hỗ trợ ở FE khách cho chủ giải.
- Test `setResult` với trận có thật. Hiện mới test đường lỗi.

Đã sửa thêm lỗi nhỏ PAFE-0071 nêu: user không có tên không còn làm hỏng đăng nhập e2e `DevUser`.
