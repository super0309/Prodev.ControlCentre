# Trạng thái A-PC

- Cập nhật: 2026-12-09
- Task hiện tại: PA-04 hardening (task riêng) + PA-05 (in-progress)
- Trạng thái: PA-05 đã có campaign DTO/coupon/end; tiếp tục tách reservation sang luồng hệ thống
- Hợp đồng: v1 1.1.0
- Nhánh task: `task/PA-05-promotions`
- Commit task: `91d530b` — `PA-04/05: validate config bodies and seed dev`
- Kiểm tra: `dotnet build PickleCup.sln` xanh; `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` 265/265; `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` 7/7
- Migration: thêm `20261208172234_AddPromotionCampaigns`; SQL idempotent đã regen (`database/sqlserver/PickleCup_CreateOrUpgrade.sql`)
- Tiếp theo: A-PAFE review PA-05 campaign DTO/coupon; A-PC chuyển reservation sang luồng quote/order/system event
