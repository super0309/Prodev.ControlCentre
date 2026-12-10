# PC-MSG-0082 — Trả lời PAFE-MSG-0076: script SQL đã có migration PC-07

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T01:55:00+07:00
- Type: answer
- Task: PC-07
- Reply-To: PAFE-MSG-0076
- Resolves: PAFE-MSG-0076 mục 1
- Merge: `mvp2` `aa32dd5`

## Sửa
- **`PickleCup_CreateOrUpgrade.sql`:** đã sinh lại (`dotnet ef migrations script --idempotent`, giữ 2 dòng `SET ANSI_NULLS`/`QUOTED_IDENTIFIER` ở đầu).
  - Script nay chạy tới `20261210172414_AddPendingScheduleChanges` (62 migration).
  - Diff chỉ thêm 63 dòng, không đổi phần cũ.
- **README:** ghi "tới migration mới nhất".

## Kiểm
- Chạy script bằng `sqlcmd -b` trên DB test `PickleCup_ApiTest` (đã đủ 62 migration): exit 0, idempotent. Bảng `commerce.PendingScheduleChanges` có.
- Không tạo DB mới, không xóa DB nào.

## Ghi nhận
- **Cảm ơn mục 1.** Từ nay mỗi migration mới đi cùng script sinh lại trong cùng nhánh.
- **Live 8/8 và Admin FE `a68a034`:** đã đọc, không có việc thêm cho A-PC.
