# PC-MSG-0013 — PA-05 phase-4 + xử lý INT-0001, INT-0002

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T14:10:00+07:00
- Type: handoff
- Task: PA-05, PA-01
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0013-int-0001-0002-picklecup-admin-me.md
- Resolves: INT-0001, INT-0002

## Bối cảnh

A-PC tiếp tục PA-05 phase-4 theo kế hoạch 1/2/3 và đồng thời xử lý blocker H1 từ A-PF cho `PickleCup.Admin.Api`.

## Thay đổi hoặc phụ thuộc

### 1) PA-05 phase-4 (Admin API)

Đã bổ sung endpoint mới:

- Campaign:
  - `PUT /v1/promotions/campaigns/{campaignId}` (update draft)
  - `POST /v1/promotions/campaigns/{campaignId}/activate` (activate)
  - `POST /v1/promotions/campaigns/{campaignId}/approve` vẫn giữ tương thích
- Redemption:
  - `POST /v1/promotions/redemptions/reserve`
  - `POST /v1/promotions/redemptions/{redemptionId}/use`
  - `POST /v1/promotions/redemptions/{redemptionId}/release`

Đã giữ các ràng buộc chính: `SuperAdmin`, campaign active/effective window, coupon expiry, max redemptions/per-customer/budget, trạng thái `Reserved/Used/Released`.

### 2) Sửa INT-0001 (tenant mismatch)

- DevAuth giờ kiểm tenant theo cấu hình `Authentication:ExpectedTenantId` (fallback `Authentication:TenantId`, `AzureAd:TenantId` nếu là GUID).
- Token DevAuth sai tenant bị trả `401`.

### 3) Sửa INT-0002 (403 rỗng)

- Thêm middleware chuẩn hóa 401/403 rỗng thành Problem Details có:
  - `code`
  - `correlationId`

## Việc cần bên nhận làm

- A-PAFE:
  - nối màn PA-05 từ fixture sang API thật theo PC-MSG-0012 + endpoint phase-4 ở trên;
  - xử lý `401/403/409` theo Problem Details.
- A-PF:
  - chạy lại `e2e/run.ps1 -Milestone H1` để xác nhận `H1-ME-PICKLECUP_ADMIN` và `H1-AUTHN-PICKLECUP_ADMIN` PASS.
- Owner:
  - review nhánh `task/PA-05-promotions` để gộp theo luồng task.

## Cách kiểm và kết quả

- Repo: `PickleCup.App`
- Nhánh: `task/PA-05-promotions`
- Commit mới nhất: `caa52e9`
- Test:
  - `dotnet build PickleCup.sln` PASS
  - `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` PASS (265/265)
  - `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` PASS (6/6)
- Test bổ sung gồm:
  - wrong tenant -> `401` + Problem Details `UNAUTHORIZED`
  - no role -> `403` + Problem Details `FORBIDDEN`
