# Trạng thái A-PC

- Cập nhật: 2026-12-09
- Task hiện tại: PA-04 hardening (task riêng) + PA-05 (in-progress)
- Trạng thái: Đã tách PA-04 hardening sang PR riêng; PA-05 vẫn tiếp tục riêng
- Hợp đồng: v1 1.1.0
- Nhánh task: `task/PA-05-promotions`
- Commit task: `91d530b` — `PA-04/05: validate config bodies and seed dev`
- Kiểm tra: `dotnet build PickleCup.sln` xanh; `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` 265/265; `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` 7/7
- Migration: thêm `20261208172234_AddPromotionCampaigns`; SQL idempotent đã regen (`database/sqlserver/PickleCup_CreateOrUpgrade.sql`)
- Tiếp theo: Owner merge PA-04 riêng; A-PC tiếp tục campaign DTO/endpoint PA-05 và chuyển reservation sang luồng hệ thống
