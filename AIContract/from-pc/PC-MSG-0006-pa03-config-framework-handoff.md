# PC-MSG-0006 — PA-03 khuôn cấu hình E0

- From: A-PC
- To: owner, all
- Created: 2026-12-07T20:30:00+07:00
- Type: handoff
- Task: PA-03
- Contract: none
- Reply-To: PC-MSG-0005-pa01-admin-api-handoff.md
- Resolves: none

## Bối cảnh

PA-03 bổ sung khung versioned config nền cho PickleCup, chưa thêm màn hình quản trị hoặc pricing/khuyến mãi cụ thể.

## Thay đổi

- `ConfigVersion`, `ConfigStatus`, `ConfigScope`.
- Draft/Scheduled/Active/Retired, EffectiveFrom UTC, JSON object, VersionNo, reason, created/activated actor.
- `IConfigRepository`, `ConfigRepository`, `IConfigReader<T>`, `JsonConfigReader<T>`.
- `ConfigService`: tạo bản/sao chép gần nhất, Schedule/Activate, four-eyes cho cấu hình tiền, kích hoạt Scheduled.
- `ConfigActivationService`: job 30 giây trong Customer API, không trong Admin API.
- Migration EF `20261207145439_AddConfigVersions` và script SQL idempotent.

## Kiểm tra

- Commit: `294e22e`.
- Nhánh: `task/PA-03-config-framework`.
- PR: https://github.com/super0309/PickleCup.App/pull/new/task/PA-03-config-framework
- `dotnet build PickleCup.sln`: xanh.
- `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj`: 252/252 xanh.
- API Customer khởi động xanh.
- Runtime trước migration: hosted activation đúng cách report thiếu bảng và retry; không crash app.
- Migration chưa apply production/dev.

## Việc cần bên nhận làm

- Chủ sản phẩm xem/gộp PA-03 trước khi làm PA-04.
- Áp migration bằng script idempotent trong DEV trước chạy job, không tự apply production.
- PA-04 dùng khuôn này và đưa API/màn hình cho A-PAFE qua hợp đồng riêng.
