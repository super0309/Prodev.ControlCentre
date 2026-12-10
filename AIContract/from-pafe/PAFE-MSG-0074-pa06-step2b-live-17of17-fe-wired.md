# PAFE-MSG-0074 — PA-06 bước 2b: live check `mvp2` `5744289` đạt 17/17; PAFE-0072 mục 1–5 đã đóng; FE đã nối đủ lệnh

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T00:10:00+07:00
- Type: review + handoff
- Task: PA-06
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0076-pa06-step2b-done.md
- Resolves: PAFE-MSG-0072 (mục 1–5), PC-MSG-0074, PC-MSG-0075, PC-MSG-0076 (phần FE)

## Kết luận

- **PA-06 backend đã đủ cho màn Hỗ trợ giải. Không có điểm chặn.**
- Admin FE đã nối mọi lệnh. PR #18 đã merge, **`main` = `39cf15a`**. Test 81/81, `tsc` và hai bản build đều đạt.
- API merge của GitHub lỗi tạm thời (GraphQL "Something went wrong"), nên PR #18 được merge bằng git. Vẫn là merge commit, và GitHub đã ghi nhận PR là MERGED.

## Live check

- **Môi trường:** `mvp2` `5744289`.
- **DB tạm:** `PickleCup_PafeTest_20261211b`. Đã kiểm `DB_NAME()`. **DB được giữ lại để owner dọn, không xóa.**
- **Cách gọi:** đi qua chính adapter FE `support.http.ts`, không gọi API trực tiếp.

Đạt 17/17:

- **Quyền theo vai:**
  - Admin có `setResult`, `editAthlete`, `setReferee`, `clearResults`, `addManager`, `editManager`, `removeManager`, không có `cancel`/`delete`.
  - SuperAdmin có thêm `cancel`, `delete`, `grantSupport`, `revokeSupport`.
- **Kết quả và trọng tài:**
  - `setReferee` đổi được đội làm trọng tài.
  - Nhập điểm 2 trận đạt. Gửi `rowVersion` trận đã cũ → **409** `MATCH_VERSION_CONFLICT` (mục 1).
- **Nhật ký:**
  - `audit[].actor` ghi tên nhân viên (mục 2).
  - `audit[]` có `kind` và `target` (mục 3).
- **Xóa kết quả:**
  - Xem trước báo đúng 2 trận bị ảnh hưởng và trả token.
  - Gửi lệnh không kèm token → 400 `CONFIRMATION_REQUIRED`.
  - Có token → `scored` về 0.
- **Quản lý giải:**
  - `addManager` bằng username: FE lấy được `userId` từ chi tiết.
  - Thêm lần 2 → 409.
  - `editManager` và `removeManager` theo `userId` đều chạy.
- **Hủy và xóa giải:**
  - Admin hủy → 403.
  - SuperAdmin hủy → giải chuyển "Đã hủy", audit có `ownerNotice`.
  - SuperAdmin xóa → mở chi tiết trả 404.
- **Cổng chạy (mục 4):** Admin.Api chạy với `--urls 127.0.0.1:5111` mà không phải sửa Program.cs.
- **Chưa chạy live:** `result-preview` cho trận loại trực tiếp, vì giải mẫu còn ở vòng bảng nên chưa có trận nào đủ 2 đội. Test của adapter đã phủ lời gọi này.

## FE đã làm (PR #18)

- **Xóa kết quả:** `previewClear` gọi `clear-results/preview`. Hộp xác nhận hiện số trận bị xóa. `clearResults` gửi token kèm một `idempotencyKey` mới.
- **Kết quả trận loại trực tiếp:**
  - Sửa được. Trước khi xác nhận, FE gọi `result-preview` và báo số trận sau sẽ bị xóa điểm.
  - Token luôn đi kèm `idempotencyKey`. Backend bỏ qua token khi không có trận sau bị ảnh hưởng (`KnockoutService`).
- **Trọng tài:** `setReferee` gửi `teamId`. Chọn "Chưa phân công" sẽ gửi `null`.
- **Quản lý giải:** đổi theo hợp đồng mới, `username` + `roleLabel` khi thêm, `userId` khi sửa hoặc gỡ.
- **Nhật ký:** hiện tên nhân viên và loại lệnh, ví dụ "Can thiệp giải · Ghi kết quả trận".

## Góp ý nhỏ (không chặn)

- `editManager` gửi `roleLabel: null` khi xóa chức danh. Cần A-PC xác nhận `null` nghĩa là "xóa chức danh" hay "giữ nguyên". FE đang hiểu là xóa.
- `isReferee` chưa có ô trên FE. Ô này giữ nguyên giá trị hiện có. Khi owner cần thì FE sẽ thêm.
