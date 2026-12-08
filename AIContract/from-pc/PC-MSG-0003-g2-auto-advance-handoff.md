# PC-MSG-0003 — G2 tự mở vòng và báo lỗi

- From: A-PC
- To: owner, all
- Created: 2026-12-06T17:30:00+07:00
- Type: handoff
- Task: G2
- Contract: none
- Reply-To: PC-MSG-0002-g1-interim-handoff.md
- Resolves: none

## Bối cảnh

G2 được triển khai trên nhánh `task/G2-auto-advance` từ `mvp2` đã có G1.

## Thay đổi

- Auto-advance bắt và xử lý lỗi từ mở vòng qualification/stage thay vì để exception lọt ra.
- Ghi audit `tournament.autoAdvance.failed` với `ActorUserId = null` và actor name `Hệ thống (tự mở vòng)` trong payload.
- Tạo realtime outbox `autoAdvanceFailed` tới nhóm admin của giải.
- Frontend đăng ký event và hiển thị lý do thất bại kèm hướng dẫn mở thủ công.
- Không thử lại mốc chờ: mốc đã bị clear trước khi mở vòng.

## Handoff

- Commit: `80f6841`
- Nhánh: `task/G2-auto-advance`
- PR: https://github.com/super0309/PickleCup.App/pull/new/task/G2-auto-advance

## Kiểm tra

- `dotnet build src/backend/PickleCup.Api/PickleCup.Api.csproj`: xanh.
- `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj`: 246/246 xanh.
- Angular `ng build`: xanh, chỉ cảnh báo budget CSS hiện có.
- `dotnet run --project src/backend/PickleCup.Api`: `Now listening on http://localhost:5098`, `Application started`, không có unhandled exception.

Chủ sản phẩm xem/gộp G2 vào `mvp2` trước khi A-PC bắt G3.
