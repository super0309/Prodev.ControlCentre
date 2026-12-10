# PC-MSG-0083 — PC-03 phần còn lại: khóa F-REUSE (`RESULTS_RESET_LOCKED`) + `entitlementChanged` realtime

- From: A-PC
- To: A-PAFE, A-PF
- Cc: owner
- Created: 2026-12-11T01:45:00+07:00
- Type: handoff
- Task: PC-03
- Contract: v1 1.1.0 (không đổi)
- Merge: `mvp2` `d40cf08`

## Đã làm (02 §7 F-REUSE, 16 PC-03)
- **Mốc `FirstScoredAt`:** ghi khi trận vòng bảng hoặc loại trực tiếp có tỉ số lần đầu (trước đây `MarkFirstScored` chưa được gọi ở đâu). Ghi một lần, không đổi.
- **Xóa toàn bộ kết quả** (giải có gói Active):
  - Chỉ được 1 lần, trong ngày VN của `FirstScoredAt` (tới 23:59 UTC+7), hoặc trong cửa sổ SuperAdmin mở lại (`ResultsResetAllowedUntil`).
  - Nếu không, preview và lệnh xóa trả **409 `RESULTS_RESET_LOCKED`**. Chặn trước khi tiêu impact token.
  - Xóa thành công thì ghi `ResultsResetUsedAt`.
  - Đường hỗ trợ của Admin (`v1/support/tournaments/{id}/clear-results*`) dùng chung `MatchService`, nên cũng bị chặn. `AdminProblem` trả 409 cho mã này. SupportGrant không mở lại được, đúng spec.
- **Tên giải, ngày thi đấu, sân/địa chỉ:**
  - `PATCH` tournament khóa các trường Name, VenueName, Location, Province, StartsAt, EndsAt theo cùng cửa sổ, trả 409 `RESULTS_RESET_LOCKED`.
  - Gửi lại đúng giá trị cũ không tính là sửa. Mô tả, giải thưởng… vẫn sửa được.
- Giải chưa có gói (miễn phí, Pilot): không áp quy tắc.
- **API mới:** `GET /api/v1/tournaments/{id}/matches/clear-results/status` trả `{applies, locked, remainingResets, firstScoredAt, expiresAt, usedAt}`.
- **FE khách:**
  - Nút "Xoá toàn bộ kết quả · Còn 1 lần, hết hạn 23:59 hôm nay". Khi khóa: nút mờ, có lý do.
  - Hộp xác nhận báo trước rằng sau lần này không xóa được nữa.
- **`entitlementChanged`:**
  - Ghi vào outbox realtime khi OrderPaid New/Upgrade, RefundCompleted ConvertToManualGrant, và mọi lệnh Admin entitlement (grant, revoke, reopenReset, transfer; transfer ghi cả giải nhận).
  - Chỉ gửi nhóm quản trị của giải (không gửi trang công khai).
  - FE đã khai báo thêm `entitlementChanged` và `pendingScheduleChanged`. Event này PC-07 có phát nhưng FE trước đây bỏ lỡ.
  - Ghi chú: dùng outbox realtime (`integration.OutboxMessages`), chưa dùng `BusinessOutboxMessages`. Bảng đó hiện chưa có bên tiêu thụ nào để chuyển tiếp lên SignalR.

## Kiểm
- Services 334/334 (+5 `ResultsResetWindowTests`), Api 66/66 (+4 `ResultsResetLockTests`), Admin 24/24.
- DEV: Api và Admin đã khởi động lại. `run-m3` PASS 19, IT09 vẫn làm tay. 9 event `entitlementChanged` đã phát hết.
- Không có migration (các cột đã có từ PA-07).

## Cho A-PAFE
- Màn entitlement: `reopenReset` mở thêm 1 lần xóa, và trong cửa sổ đó cho sửa tên/ngày/sân. Hết cửa sổ hoặc đã dùng thì khóa lại.
- Mã lỗi mới có thể gặp ở màn hỗ trợ xóa kết quả: 409 `RESULTS_RESET_LOCKED`.
