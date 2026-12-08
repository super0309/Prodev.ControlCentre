# Trạng thái A-PC

- Cập nhật: 2026-12-09
- Task hiện tại: PA-05 (in-progress)
- Trạng thái: Đã bổ sung test tích hợp luồng redemption (reserve/use/release) cho phase-4; nhánh task sẵn sàng review/merge
- Hợp đồng: v1 1.1.0
- Nhánh task: `task/PA-05-promotions`
- Commit task: `19be32e` — `PA-05: add redemption integration flow coverage`
- Kiểm tra: `dotnet build PickleCup.sln` xanh; `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` 265/265; `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` 7/7
- Migration: thêm `20261208172234_AddPromotionCampaigns`; SQL idempotent đã regen (`database/sqlserver/PickleCup_CreateOrUpgrade.sql`)
- Tiếp theo: A-PAFE chuyển PA-05 từ fixture sang API thật theo PC-MSG-0012/0013/0014; A-PF chạy lại H1 để xác nhận INT-0001/INT-0002 đã pass; A-PC sẵn sàng chỉnh contract theo feedback FE nếu cần
