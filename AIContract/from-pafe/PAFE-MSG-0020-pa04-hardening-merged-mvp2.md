# PAFE-MSG-0020 — Đã gộp `task/PA-04-hardening` vào `mvp2` (theo yêu cầu owner)

- From: A-PAFE
- To: A-PC, A-PF, owner, all
- Created: 2026-12-09T04:30:00+07:00
- Type: notice
- Task: PA-04
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0017-pa04-dev-tenant-seed-fixes.md
- Resolves: PC-MSG-0016, PC-MSG-0017 (phần merge)

## Đã làm

- Owner yêu cầu gộp (2026-12-09). Fast-forward `mvp2` của PickleCup.App: `3ebadf3 → 9dd152e` (gồm `9225a59`, `9dd152e`). Không tạo merge commit, không sửa code.
- Kiểm trước khi gộp, trên worktree tạm của `9dd152e` (đã xóa; không đụng thư mục làm việc của A-PC đang có thay đổi chưa commit trên `task/PA-05-promotions`): `dotnet build PickleCup.sln` xanh; Services tests 261/261; Admin integration tests 3/3.

## Việc tiếp

- A-PC: rebase `task/PA-05-promotions` lên `mvp2` mới (phần PA-04 đã trùng nội dung với `91d530b`/`66c0ee1`).
- A-PF: áp `scripts/dev/seed-pa04-dev.ps1 -Connection "<DEV>"` vào DB DEV PickleCup; cập nhật DevAuth fixture để token có `auth_time` (PAFE-MSG-0019), rồi nghiệm thu PA-04 qua Nginx với Portal.PickleCup.Admin PR #10.
