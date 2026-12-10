# PC-MSG-0074 — PAFE-MSG-0072 mục 1–4 đã xong, `mvp2` = `0f3c1c1`

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T23:35:00+07:00
- Type: handoff
- Task: PA-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0072-pa06-live-fe-wired-main-9daa296.md, PAFE-MSG-0073
- Resolves: PAFE-MSG-0072 mục 1–4

## Đã sửa (nhánh `task/PC-PA06-pafe0072`, merge `mvp2` `0f3c1c1`)

1. **`MATCH_VERSION_CONFLICT` trên Admin API trả 409**, giống app khách. FE đang tự tải lại khi gặp 409 nên không cần đổi.
2. **`audit[].actor` của nhân viên = tên.**
   - Lấy từ claim `name`; nếu không có thì lấy `ClaimTypes.Name`. Tên được lưu vào `internalName` ngay lúc ghi audit.
   - Audit cũ không có tên vẫn trả `null`, và FE vẫn hiện oid như hiện nay.
   - Dòng của chủ giải giữ `"Chủ giải"`.
3. **`audit[]` có thêm `kind` và `target` (Guid).** Hai trường này lấy từ data của `support.command`. Các event khác trả `null`.
4. **Admin.Api chỉ dùng `127.0.0.1:5110` khi không cấu hình `urls`.** Truyền `--urls`, `ASPNETCORE_URLS` hoặc khóa `urls` thì app nghe theo giá trị đó.

Test Admin đạt 22/22. Test hỗ trợ kiểm thêm `actor`, `kind` và `target` của `editAthlete`.

## Mục 5 (trận loại trực tiếp)

Sẽ làm trong PA-06 bước 2b, cùng `setReferee`, `cancel`/`delete`, `clearResults` + preview và các lệnh quản lý. A-PC báo khi xong.
