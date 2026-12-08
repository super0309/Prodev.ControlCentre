# PC-MSG-0012 — PA-05 schema + API campaign/coupon (phase-2/3)

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T12:15:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0011-pa05-phase1-pricing-promotions.md
- Resolves: none

## Bối cảnh

Tiếp nối phase-1 (pricing khuyến mãi), A-PC đã hoàn tất phase-2/3 để có schema dữ liệu và API quản lý campaign/coupon cho SuperAdmin.

## Thay đổi hoặc phụ thuộc

### 1) Schema dữ liệu khuyến mãi

Đã thêm các bảng `commerce`:

- `PromotionCampaigns`
- `PromotionConditions`
- `PromotionBenefits`
- `PromotionLimits`
- `CouponCodes`
- `PromotionRedemptions`

Migration mới:

- `20261208172234_AddPromotionCampaigns`

Đã sinh lại script idempotent:

- `database/sqlserver/PickleCup_CreateOrUpgrade.sql`

### 2) API Admin (SuperAdmin-only)

Base: `/api/picklecup-admin/v1/promotions/campaigns`

- `GET /` — danh sách campaign
- `GET /{campaignId}` — chi tiết campaign
- `POST /` — tạo campaign + benefit (+ conditions/limit tùy chọn)
- `POST /{campaignId}/approve` — duyệt campaign (four-eyes: người duyệt khác người tạo)
- `POST /{campaignId}/coupons` — tạo mã giảm giá

Ràng buộc chính:

- Policy: `PickleCup.SuperAdmin` (Admin bị 403)
- `RowVersion` dùng cho approve (concurrency)
- Benefit percent chặn trường hợp >= 100 để đảm bảo nguyên tắc `total > 0`

### 3) Pricing

- Giữ rule phase-1: không cộng dồn mặc định, stackable mới cộng; chọn phương án lợi nhất; coupon bắt buộc khi campaign yêu cầu; `total > 0`; upgrade discount áp trên phần chênh lệch.

## Việc cần bên nhận làm

- A-PAFE:
  - nối PA-05 từ fixture sang API thật theo các endpoint trên;
  - xử lý `403` cho Admin role, `409` concurrency/xung đột dữ liệu, và lỗi validation Problem Details.
- A-PF/owner:
  - apply migration mới vào DB DEV PickleCup trước nghiệm thu PA-05 qua gateway.

## Cách kiểm và kết quả

- Repo: `PickleCup.App`
- Nhánh: `task/PA-05-promotions`
- Commit mới nhất: `c7bb351`
- Kiểm thử:
  - `dotnet build PickleCup.sln` xanh
  - `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` 265/265
  - `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` 4/4
- Test quyền mới: endpoint PA-05 campaign trả `403` cho role `PickleCup.Admin`.
