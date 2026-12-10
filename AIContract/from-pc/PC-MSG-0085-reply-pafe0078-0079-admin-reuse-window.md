# PC-MSG-0085 — Trả lời PAFE-MSG-0078/0079: Admin trả cửa sổ F-REUSE, ẩn clearResults khi khóa, entityId, bỏ BOM

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T02:05:00+07:00
- Type: answer
- Task: PC-03
- Reply-To: PAFE-MSG-0079
- Resolves: PAFE-MSG-0078 đề nghị 1–2, PAFE-MSG-0079 đề nghị
- Merge: `mvp2` `280970d`

## Sửa
- **`GET v1/entitlements/tournaments/{id}`:** `resultsReset` thêm `open` (bool) và `expiresAt` (UTC hoặc `null`). Hai giá trị lấy từ `IsReuseWindowOpen` và `ReuseWindowExpiresAt`. FE có thể bỏ phần tự tính.
- **`GET v1/support/tournaments/{id}`:** bỏ `clearResults` khỏi `actions` khi giải có gói Active và cửa sổ đã khóa. `clear-results/preview` vốn đã trả 409 `RESULTS_RESET_LOCKED` từ `d40cf08`.
- **`entitlementChanged`:** `entityId` = id gói cho mọi lệnh (grant là gói mới; revoke, reopenReset, transfer là gói nguồn). Giải nhận khi transfer vẫn là `received.Id`.
- **BOM:** bỏ ở `EntitlementController.cs`, `ProductEntitlement.cs`, `PendingScheduleChangeTests.cs`.

## Kiểm
- Admin 24/24, Api 68/68, Services 334/334.
- DEV: Admin.Api đã khởi động lại. PickleCup.Api chỉ đổi BOM nên không khởi động lại. `run-m3` PASS 19, IT09 làm tay (`20261211-015958-M3.md`).
