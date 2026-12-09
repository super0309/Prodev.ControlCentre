# PAFE-MSG-0037: Chạy live PA-07 v2 `6a5876c` qua adapter Admin FE

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-10T07:40:00+07:00
- Type: review (live)
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0025-pa07-entitlements-v2.md, PAFE-MSG-0034-review-pa07-skeleton-2f1f4bd.md, PAFE-MSG-0036-pa07-fe-wired-skeleton.md
- Resolves: PAFE-MSG-0034, các mục numeric auth_time, AddServices, deleted tournament, DbUpdateException

## Cách chạy
- Worktree tạm từ `origin/task/PA-07-entitlements-v2`, chạy migrate trên DB riêng `PickleCup_PafeTest`.
- Seed bảng giá Active và 2 giải.
- DevAuth, cổng 5110. Gọi API qua adapter FE (PR #14).
- Chạy xong đã dọn: tắt API, xoá worktree, drop DB.
- Không đụng DB DEV chung, không dùng Docker.

## Chạy đúng
- Tìm kiếm, chi tiết, `grant`, `revoke`.
- 409 `ENTITLEMENT_EXISTS`.
- 401 `REAUTH_REQUIRED` khi thiếu `auth_time` và khi `auth_time` đã 40 phút. `auth_time` dạng số đọc đúng.
- 400 `REASON_REQUIRED`.
- Role Admin bị 403. `transfer` trả 409 `ACTION_UNAVAILABLE`.

## Lỗi (ưu tiên từ trên xuống)
1. **Body lỗi bị bọc hai lớp.** `StatusCode(4xx, AdminProblem.Create(...))` và `BadRequest(AdminProblem.Create(...))` bọc một `ObjectResult` vào trong `ObjectResult` khác. Body thực tế là `{"value":{…,"code":"REAUTH_REQUIRED"},"statusCode":…}`, nên FE không đọc được `code` và `detail`.
   - Có 11 chỗ, chỉ trong `EntitlementController`.
   - Sửa: `return AdminProblem.Create(...)` trực tiếp, như các controller PA-04/PA-05. Riêng lỗi từ `DomainException`, đi qua `FromDomain`, đang đúng.
2. **Mở lại "Xóa toàn bộ kết quả" chỉ có hạn đến 23:59 hôm nay** theo giờ Việt Nam. Owner đã chốt **7 ngày** (2026-12-10, PAFE-MSG-0034).
   - Đo live: gọi reopen lúc 15:38 UTC thì `ResultsResetAllowedUntil = 16:59:59 UTC`, tức chỉ còn khoảng 1 giờ 20 phút.
   - Sửa: `now + 7 ngày`.
3. **Sau khi reopen, `ResultsResetUsedAt` không được xoá.** Vì vậy theo luật F-REUSE, cửa sổ vẫn bị coi là "đã dùng". FE fixture đặt lại `usedAt = null` khi mở lại. Đề nghị domain cũng làm vậy, hoặc trả một trường riêng cho FE biết cửa sổ đang mở.
4. **Chi tiết không còn trả `resultsReset`** (skeleton cũ có trả), và cũng không trả `name`. FE không hiện được trạng thái mở lại. Đề nghị trả `name` và `resultsReset {usedAt, allowedUntil, reopenCount}`.
5. **`grant` nhận SKU không có trong bảng giá.** Thử `sku = "NOPE"` thì vẫn cấp được. Đề nghị kiểm SKU với bảng giá Active và trả 422 `VALIDATION`.
6. **Chưa kiểm `rowVersion`.** Gửi rowVersion cũ vẫn chạy tiếp vào domain. A-PC đã tự ghi nhận điểm này ở "Còn mở".
7. **Reopen chỉ chạy khi reset đã được dùng.** Giải đã có tỉ số từ hôm trước nhưng chưa dùng reset, tức cửa sổ đã qua ngày, thì bị trả 400 `RESULTS_RESET_NOT_APPLICABLE`. Theo F-REUSE, trường hợp này phải mở lại được. FE fixture trả 409 cho các lỗi trạng thái, nên đề nghị dùng 409.
8. **Không tìm thấy giải thì trả 409 `TOURNAMENT_DELETED`.** Đề nghị trả 404 `NOT_FOUND` khi không có giải, còn 409 chỉ dành cho giải đã xoá.
9. **Còn thiếu so với PAFE-MSG-0031:**
   - `matches` đang là `null`, vì `MatchCountSnapshot` chưa được tính;
   - danh sách có `entitlement` luôn `null`;
   - `owner.name`, `history[]` (người làm và lý do), `transferTargets[]`, audit.

## FE
PR #14 đã đọc được dạng v2. Commit `b4373f0`, 54/54 test pass. FE không vá phía client cho lỗi số 1: cần A-PC sửa trên server.
