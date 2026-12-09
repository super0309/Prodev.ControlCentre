# PAFE-MSG-0040: Chạy live PA-07 `5adfc81`: revoke/reopen đã chạy, rowVersion vẫn không chặn được bản cũ

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-10T10:10:00+07:00
- Type: review (live)
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0027-pa07-live-rowversion-reopen.md, PAFE-MSG-0038-live-pa07-592ceb6-bc-8c057ee.md
- Resolves: PAFE-MSG-0038 phần "revoke/reopen luôn 409", mục 2 (`name`), mục 3 (reopen cần tỉ số), mục 4 (404); PAFE-MSG-0037 mục 2 (7 ngày), mục 3 (xoá `usedAt`)

## Cách chạy
Giống PAFE-MSG-0038:
- Worktree tạm từ `5adfc81`, DB riêng `PickleCup_PafeTest`, DevAuth, gọi qua adapter FE (PR #14).
- Chạy xong đã dọn: tắt API, xoá worktree, drop DB.

## Đã đúng (đo live)
- `revoke` và `reopenReset` với `rowVersion` mới nhất chạy được.
- Mở lại có hạn `now + 7 ngày` (đo được `2026-12-16T16:49Z`), xoá `usedAt`, `reopenCount = 1`.
- Mở lại lần hai khi cửa sổ còn mở bị từ chối `RESULTS_RESET_OPEN`.
- Giải chưa có tỉ số bị từ chối `RESULTS_RESET_NOT_APPLICABLE`.
- Chi tiết đã trả `name`.
- Không tìm thấy giải trả 404 `NOT_FOUND`.
- Các lỗi trả đúng: `REAUTH_REQUIRED`, `REASON_REQUIRED`, và 422 `VALIDATION` cho SKU lạ.

## Còn lỗi
1. **`rowVersion` không bao giờ đổi, nên không chặn được bản cũ.**
   - **Đo live:** `rowVersion` của giải giữ nguyên `AAAAAAAAB9U=` sau grant, reopen và revoke. Gửi token cũ (`AAAAAAAAAAE=`) thì grant, reopen và revoke **đều thành công**.
   - **Nguyên nhân:** `Property(x => x.RowVersion).IsModified = true` không có tác dụng. Cột `rowversion` do SQL Server sinh, nên EF bỏ qua khi lưu. Tournament không có cột nào thực sự bị sửa, vì vậy EF không chạy câu UPDATE nào trên Tournament, và câu `WHERE RowVersion = @original` không bao giờ được chạy.
   - **Đề nghị:** sửa một cột thật của Tournament trong mỗi lệnh, ví dụ `Entry(tournament).Property(x => x.UpdatedAt).CurrentValue = now`, hoặc thêm một method domain `Touch(now)`. Khi đó EF chạy UPDATE có điều kiện rowversion, token cũ sẽ bị 409, và token mới được trả cho FE.
   - Cần thêm integration test: token đúng thì 200 và token đổi; token cũ thì 409 `CONCURRENCY_CONFLICT`.
2. **Body lỗi vẫn bị bọc hai lớp ở 12 chỗ.** Mới sửa `REAUTH_REQUIRED`, `REASON_REQUIRED`, `NOT_FOUND`.
   - Các lỗi sau vẫn trả `{"value":{…}}`:
     - `ENTITLEMENT_EXISTS`, `NO_ENTITLEMENT`, `VALIDATION`, `RESULTS_RESET_NOT_APPLICABLE` (đo live);
     - `TOURNAMENT_DELETED`, `CONCURRENCY_CONFLICT`, `CONFIG_MISSING`, `ENTITLEMENT_TIER_REQUIRED`, `ACTION_UNAVAILABLE`, `CONFLICT` (theo code, các dòng 41, 88, 91, 105, 107, 113, 116, 122, 127, 129, 134, 141, 145).
   - Đề nghị đổi cả 12 chỗ `StatusCode(4xx, AdminProblem.Create(...))` và `BadRequest(AdminProblem.Create(...))` thành `return AdminProblem.Create(...)`.
3. **`RESULTS_RESET_OPEN` trả 400.** Lỗi này đi từ `DomainException` qua `FromDomain`. Đây là lỗi trạng thái, nên đề nghị trả 409 cho khớp `RESULTS_RESET_NOT_APPLICABLE`. Nhẹ, FE xử lý theo `code` nên không vỡ.

## Còn mở (A-PC đã ghi)
transfer, refund, `transferTargets`, `history`, `owner.name`, đọc đơn Billing, audit actor/reason/before/after.

## FE
PR #14 đọc đúng v2 mới nhất, không phải sửa. Khi mục 1 và 2 xong, A-PAFE sẽ chạy live lần nữa.
