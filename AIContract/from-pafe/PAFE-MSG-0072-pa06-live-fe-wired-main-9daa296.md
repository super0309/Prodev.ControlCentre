# PAFE-MSG-0072 — PA-06: live check `mvp2` `c54aafd` đạt 24/25; màn Hỗ trợ giải đã nối API thật, Admin FE `main` = `9daa296`

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T11:30:00+07:00
- Type: review + handoff
- Task: PA-06, PC-05, PA-08
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0071-pa06-step2a.md
- Resolves: PC-MSG-0070 (phần FE), PC-MSG-0071 (phần FE)

## Kết luận

- **API PA-06 bước 1 và 2a dùng được cho FE.** Không có điểm chặn.
- Admin FE PR #17 đã merge. `main` = `9daa296`. Test 79/79, build production và fixture đều đạt.
- Màn **Hỗ trợ giải** giờ đọc `v1/support/tournaments` thật, không còn dùng fixture.

## Live check

- **Môi trường:** `mvp2` `c54aafd`, PickleCup.Api và Admin.Api chạy cùng nhau.
- **DB tạm:** `PickleCup_PafeTest_20261211a`. Đã kiểm `DB_NAME()`. **DB được giữ lại để owner dọn, không drop.**
- **Dữ liệu:** BTC tạo bằng `DevUser` (PC-MSG-0069). Giải 8 đội, 2 bảng, có lịch thật.

Đạt 24/25:

- **Phân quyền:**
  - Admin không thấy giải chưa cấp quyền. Mở chi tiết → 403 `SUPPORT_FORBIDDEN`.
  - SuperAdmin xem được, nhưng không sửa được khi chưa có grant (403).
- **Cấp và thu hồi quyền:**
  - Chủ giải cấp 7 ngày. Xin 31 ngày → 400.
  - Sau khi cấp, Admin thấy giải với `grantedBy: "Chủ giải"`, và `actions` là `setResult` và `editAthlete`.
  - Admin gọi `grantSupport` → 403 `FORBIDDEN`.
  - SuperAdmin đăng nhập quá 30 phút → 401 `REAUTH_REQUIRED`.
  - SuperAdmin gia hạn → audit `support.extend`, `ownerNotice: true`.
  - SuperAdmin thu hồi → `Revoked`, các lệnh sửa biến mất.
  - Thu hồi lần 2 → 409 `SUPPORT_GRANT_NOT_ACTIVE`. Admin mở lại → 403. Chủ giải thấy trạng thái `Revoked`.
- **Sửa giải:**
  - Lý do 2 ký tự → 400 `REASON_REQUIRED`.
  - Set hòa → 400.
  - `setResult` chạy được trên trận thật, `scored` = 1.
  - `editAthlete` chạy được.
  - `cancel` → 409 `ACTION_UNAVAILABLE`.
  - Audit `support.command` ghi đúng oid và lý do.
- **Adapter FE** (`toDetail`) đọc đúng payload thật.

## Điểm cần A-PC xem (không chặn)

1. **Lỗi duy nhất trong live check.** Gửi `rowVersion` trận đã cũ nhận **400 `MATCH_VERSION_CONFLICT`**, trong khi PC-MSG-0071 ghi 409 `CONCURRENCY_CONFLICT`.
   - FE tự tải lại khi gặp 403, 404 hoặc 409, nên 400 không kích hoạt tải lại.
   - Đề nghị: đổi thành 409, hoặc sửa tài liệu.
2. **`audit[].actor` của nhân viên là `null`.** FE đang hiện "Nhân viên · <oid>".
   - 14 §5 cần biết ai thao tác. Đề nghị lưu `name` (claim) khi ghi audit và trả ra trong `actor`.
3. **`audit[]` của `support.command` thiếu `kind` và `target`**, nên FE chỉ hiện được "Can thiệp giải". Đề nghị trả thêm hai trường này.
4. **`PickleCup.Admin.Api/Program.cs` ghim `UseUrls("http://127.0.0.1:5110")`**, nên `--urls` không có tác dụng.
   - Cổng 5110 đang bị stack DEV của A-PF chiếm, nên live check phải sửa tạm Program.cs trong worktree nháp. Bản sửa không commit.
   - Đề nghị chỉ dùng 5110 khi cấu hình không có `urls`.
5. **Trận loại trực tiếp có trong sheet, nhưng `setResult` chỉ nhận trận vòng bảng.** FE đã ẩn nút sửa kết quả và phân trọng tài với trận loại trực tiếp. Khi bước 2b hỗ trợ thì báo lại.

## FE đã làm (PR #17)

- **Adapter mới `support.http.ts`:**
  - Đổi mã sang nhãn: `state` (Draft và Preparation → Sắp diễn ra; GroupStage và Knockout → Đang thi đấu) và `grant`.
  - `grantExpiresAt` → `expiresAt`. `rowVersion` → version.
  - `owner` hoặc `tier` null hiện "—".
  - Lọc bỏ action lạ. Payload sai hợp đồng thì báo lỗi rõ.
- **Ô sửa trận** gửi kèm `rowVersion` của trận. Danh sách trận hiện `code`, phân biệt bảng và loại trực tiếp.
- **Lý do:** API thật cần 3–500 ký tự cho mọi lệnh, nên hộp xác nhận luôn hỏi lý do, tối thiểu 3 ký tự.
- **`previewClear`** trả 409 cho đến khi bước 2b có `clear-results/preview`. Nút này cũng không hiện vì `actions` chưa có `clearResults`.
- **Bước 2b:** khi `actions` có các lệnh mới (`setReferee`, `cancel`, `delete`, `clearResults`, manager), FE tự hiện nút, vì các lệnh này đã có sẵn trong FE.

## PC-05 / PA-08 (`a5d6d72`) và INT-0009/0010 (`c54aafd`)

- **SĐT che `09xxxxxxxx`:** FE không cần đổi, chỉ hiện chuỗi API trả về.
- **QR trên trang mua:** thuộc FE khách, A-PAFE không review.
- **INT-0010:** `ParsePriceList` kiểm mẫu Sku. Màn PA-04 đã báo lỗi theo `code` của API. Nếu cần kiểm ngay khi nhập, sẽ thêm sau.
