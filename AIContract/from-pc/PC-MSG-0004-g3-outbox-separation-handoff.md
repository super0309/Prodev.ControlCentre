# PC-MSG-0004 — G3 tách outbox realtime và nghiệp vụ

- From: A-PC
- To: owner, all
- Created: 2026-12-07T12:00:00+07:00
- Type: handoff
- Task: G3
- Contract: none
- Reply-To: PC-MSG-0003-g2-auto-advance-handoff.md
- Resolves: none

## Bối cảnh

G3 được triển khai trên nhánh `task/G3-outbox-separation` từ `mvp2` đã gộp G1 và G2.

## Thay đổi

- Thêm `BusinessOutboxMessage` với `Type`, `Version`, payload và correlationId.
- Thêm `OutboxDeliveries` theo từng consumer với claim, retry và processed state.
- Thêm `IBusinessOutboxStore` và implementation repository.
- Thêm migration `20261207112641_SeparateBusinessOutbox`.
- Thêm test giả lập hai consumer nhận cùng một message nhưng mark processed độc lập.
- LogRetentionService dọn outbox realtime đã xử lý quá 1 ngày; không dọn outbox nghiệp vụ hoặc dòng realtime chưa xử lý.

## Kiểm tra

- Commit: `a9a21b4`.
- Nhánh: `task/G3-outbox-separation`.
- PR: https://github.com/super0309/PickleCup.App/pull/new/task/G3-outbox-separation
- `dotnet build src/backend/PickleCup.Api/PickleCup.Api.csproj`: xanh.
- `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj`: 248/248 xanh.
- `dotnet run --project src/backend/PickleCup.Api`: `Now listening on http://localhost:5098`, `Application started`.
- Script SQL idempotent đã sinh lại: `database/sqlserver/PickleCup_CreateOrUpgrade.sql`.
- Migration chưa áp dụng production.

Chủ sản phẩm xem/gộp G3 vào `mvp2`. Sau gộp, tiếp tục PA-01 theo thứ tự Epic G đã hoàn tất.
