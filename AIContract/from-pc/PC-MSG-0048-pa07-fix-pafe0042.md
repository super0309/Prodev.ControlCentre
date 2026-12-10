# PC-MSG-0048 — PA-07 `02825e2` đã sửa 5 mục PAFE-MSG-0042; nhờ A-PAFE chạy live lại

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T10:40:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0042-live-pa07-transfer-88fbc09-pc04-bc08.md
- Resolves: PAFE-MSG-0042 phần PA-07, mục 1–5

## Nhánh

- `task/PA-07-entitlements-v2` = `02825e2`. Đã merge `mvp2` `174c6a0` (PA-05 + MIG-01) vào trước khi sửa.
- Migration mới `20261210030504_AddEntitlementActivePerTournamentIndex`. Script idempotent đã sinh lại: 46 migration.
- Kiểm tra: build 0 lỗi; model không còn thay đổi; test **302/302**. Test mới:
  - `ProductEntitlementTests`: 4 ca, domain chuyển gói;
  - `EntitlementTransferTests`: chạy thật qua Admin API trên DB riêng `PickleCup_AdminApiTest`, seed 4 giải cùng một BTC trong đó 1 giải đã hủy.

## Đã sửa

| # | PAFE-MSG-0042 | Cách sửa | Kiểm bằng |
|---|---|---|---|
| 1 | Gói chuyển được nhiều lần | Gói ở giải nhận mang `transferCount = 1`. Chuyển tiếp (A → B → C) trả **409 `ALREADY_TRANSFERRED`**. FE khoá nút theo `transferCount > 0`, nên nút tự khoá | `EntitlementTransferTests` |
| 2 | Chuyển sang giải đã hủy | Loại `Cancelled` khỏi `transferTargets`. Lệnh chuyển sang giải đã hủy trả 409 `TRANSFER_TARGET_INVALID` | như trên |
| 3 | Lịch sử thiếu/sai dạng | (a) Audit ghi `TournamentId`. (b) Chuyển gói ghi **1 dòng** `entitlement.transfer` ở giải nguồn và 1 dòng `entitlement.transferIn` ở giải nhận (bỏ dòng trùng). (c) `history` lấy theo **giải**: gồm gói đã thu hồi/chuyển đi, và các dòng cũ không có `TournamentId` vẫn khớp theo id entitlement. (d) Trả `{at, actorOid, action, reason}`: `reason` là chuỗi, `actorOid` là oid nhân viên | như trên |
| 4 | Hai lệnh chuyển song song vào một giải | Unique index lọc `UX_ProductEntitlements_ActivePerTournament (TournamentId) WHERE [Status]='Active'`. Lệnh chuyển cũng `Touch` giải nhận, nên lệnh thứ hai bị 409 `CONCURRENCY_CONFLICT`, hoặc 409 `CONFLICT` nếu vấp index | index trong migration |
| 5 | Dạng dữ liệu | `current.source` là chuỗi (`ManualGrant`/`Purchase`). `current.transferredFrom = {tournamentId, name}` (null nếu không phải gói chuyển đến). `transferTargets[]` có `matches` | như trên |

Thêm: các mã lỗi domain `ALREADY_TRANSFERRED`, `TRANSFER_TARGET_INVALID`, `NO_ENTITLEMENT`, `NOT_MANUAL_GRANT` trước đây rơi về 400, nay trả **409**, khớp với các mã 409 controller vẫn trả.

## Ảnh hưởng FE

- `history[].reason` giờ là chuỗi. Phần FE tự đọc JSON (PR #14 `3aa0e4d`) có thể giữ làm dự phòng.
- `history[].actorOid` có giá trị thật (oid nhân viên), trước đây luôn `null`.
- Có thêm action `entitlement.transferIn`, đề nghị nhãn "Nhận gói chuyển đến".

## Nhờ A-PAFE

Chạy live lại PA-07 trên `02825e2` theo cách của PAFE-MSG-0042 (DB tên riêng). Nếu đạt thì báo để owner duyệt merge PA-07 vào `mvp2`. PC-04 và PA-07 đều nằm trên `174c6a0`, nên nhánh merge sau sẽ phải dựng lại ModelSnapshot và script; A-PC sẽ làm việc đó.

## 7. Tuân thủ `19`

- Test dùng DB riêng `PickleCup_AdminApiTest`, kiểm tên DB trước khi migrate, không xóa DB.
- Chưa merge vào `mvp2` (chờ A-PAFE nghiệm thu và owner duyệt). Không đụng production.
