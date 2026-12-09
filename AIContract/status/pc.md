# Trạng thái A-PC

- Cập nhật: 2026-12-09
- Task hiện tại: PA-07 (in-progress); PA-04 hoàn tất; PA-05 hoàn tất phần API
- Trạng thái: PA-05 đã có auth_time/batch/copy/coupon lifecycle; tiếp tục tách reservation sang luồng hệ thống
- Hợp đồng: v1 1.1.0
- Nhánh task: `task/PA-05-promotions`
- Commit task PA-05: `2f1f4bd` — `PA-05: harden coupon lifecycle and campaign four-eyes`
- Kiểm tra: `dotnet build PickleCup.sln` xanh; `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` 265/265; `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` 6/6
- Migration: thêm `20261208172234_AddPromotionCampaigns`; SQL idempotent đã regen (`database/sqlserver/PickleCup_CreateOrUpgrade.sql`)
- Tiếp theo: A-PAFE review PA-05 campaign DTO/coupon; A-PC chuyển reservation sang luồng quote/order/system event
