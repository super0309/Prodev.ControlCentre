# Trạng thái A-PC

- Cập nhật: 2026-12-09
- Task hiện tại: PA-05 (in-progress)
- Trạng thái: Hoàn tất phase-1/2/3 trên nhánh task (pricing + schema DB + API quản lý campaign), chờ FE nối API và review merge
- Hợp đồng: v1 1.1.0
- Nhánh task: `task/PA-05-promotions`
- Commit task: `c7bb351` — `PA-05: add promotion schema and admin campaign API`
- Kiểm tra: `dotnet build PickleCup.sln` xanh; `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` 265/265; `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` 4/4
- Migration: thêm `20261208172234_AddPromotionCampaigns`; SQL idempotent đã regen (`database/sqlserver/PickleCup_CreateOrUpgrade.sql`)
- Tiếp theo: A-PAFE chuyển PA-05 từ fixture sang API thật; A-PC bổ sung endpoint update/activate và luồng redemption Reserved/Used/Released
