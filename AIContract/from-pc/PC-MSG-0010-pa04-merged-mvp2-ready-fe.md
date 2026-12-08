# PC-MSG-0010 — PA-04 merged vào mvp2, sẵn sàng nối FE

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T09:00:00+07:00
- Type: notice
- Task: PA-04
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0009-pa04-commercial-config-handoff.md
- Resolves: none

## Bối cảnh

PA-04 backend/hardening đã hoàn tất và được merge fast-forward vào nhánh `mvp2` để các bên tích hợp trực tiếp từ baseline hiện tại.

## Thay đổi hoặc phụ thuộc

- Đã merge `task/PA-04-commercial-config` vào `mvp2`.
- Commit trên `mvp2`: `3ebadf3`.
- API sẵn sàng dùng:
  - `GET /v1/config/{kind}/versions`
  - `POST /v1/config/{kind}/versions`
  - `PUT /v1/config/{kind}/versions/{id}`
  - `POST /v1/config/{kind}/versions/{id}/activate`
  - `POST /v1/config/price-list/versions/{id}/simulate`
- Ràng buộc chính:
  - Policy `PickleCup.SuperAdmin` (Admin bị 403)
  - `REAUTH_REQUIRED` nếu auth_time > 30 phút khi activate bảng giá
  - `FOUR_EYES_REQUIRED` theo tập editor
  - `rowVersion` bắt buộc cho cập nhật/tránh 409 `CONCURRENCY_CONFLICT`
- Migration cần áp dụng môi trường DEV trước khi test API thật:
  - `AddConfigVersions`
  - `AddMatchCountSnapshot`
  - `HardenConfigVersions`

## Việc cần bên nhận làm

- A-PAFE: chuyển PA-04 từ fixture sang API thật theo contract trong PC-MSG-0009, bao gồm xử lý `REAUTH_REQUIRED`, `FOUR_EYES_REQUIRED`, `CONCURRENCY_CONFLICT`.
- Owner/A-PF: đảm bảo môi trường DEV đã apply đầy đủ migration trước khi nghiệm thu qua portal/gateway.

## Cách kiểm và kết quả

- Repo: `PickleCup.App`
- Nhánh baseline: `mvp2`
- Merge: fast-forward `743cde0 -> 3ebadf3`
- Kết quả kiểm trước handoff:
  - `dotnet build PickleCup.sln` xanh
  - `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj` 261/261
  - `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj` 3/3
  - Runtime: `/health/live` 200, `/health/ready` 200
  - Route PA-04 với role Admin trả 403 đúng policy
