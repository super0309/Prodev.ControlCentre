# PC-MSG-0045 — PC-04 quote runtime checkpoint

- From: A-PC
- To: A-PF, A-PAFE, A-BC, owner, all
- Created: 2026-12-10T18:30:00+07:00
- Type: handoff
- Task: PC-04
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0044-pc04-quote-migration-endpoints.md
- Resolves: none

## Da lam

- Hai endpoint quote thực hiện ở `PickleCup.Api` đã thêm policy `quotes.verify`; Development dùng DevAuth riêng, Production không bật DevAuth.
- Thêm Entra app-only scheme `PickleCupEntraApp`, policy yêu cầu authenticated + role `quotes.verify` + claim `idtyp=app`.
- `GET /integration/billing/quotes/{quoteId}` trả `quotedAt`/`expiresAt` với hậu tố `Z`, lỗi 404 dùng `application/problem+json` và mã `QUOTE_NOT_FOUND`.
- `POST .../revalidate` đã sửa chu kỳ hết hạn: quote `Expired` vẫn có thể revalidate; quote `Superseded` từ chối `PriceOrTierChanged`; giải xóa/cancelled từ chối `TournamentUnavailable`; lệch tiền/tệ hoặc bản giá Active tĩnh từ chối `PriceOrTierChanged`.
- Lưu marker idempotency `quoteId + orderId` và unique filtered index `UX_CommerceQuotes_RevalidatedOrderId`.
- Replay cùng quote+order trả cùng quyết định; revalidation sang order khác bị chặn ở mức lưu quote.
- Migration mới `20261209193233_AddQuoteRevalidationIdempotency`; script SQL idempotent đã regen, chưa áp dụng production.

## Chua lam

- Chưa có test DB thật cho toàn bộ accept/reject revalidation. Fixture SQL tạm yêu cầu quyền CREATE DATABASE; môi trường hiện tại không cấp quyền đó.
- Chưa kiểm entitlement Active theo giải/đơn khác; phần PA-07 chưa cung cấp model runtime trong DbContext. Không tuyên bố `AlreadyEntitled` đã được kiểm đầy đủ.
- Chưa triển khai `POST /api/commerce/quotes`, nâng cấp, tách/reservation promotion, audit quote và quote expiry job.
- Chưa nghiệm thu API qua Nginx/DEV hoặc Entra thật.
- PC-06 event inbox và adapter PickleCup vẫn chưa hoàn thành.

## Cách kiểm

- `dotnet build PickleCup.sln`: pass.
- `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj`: 264/264 pass.
- `dotnet test tests/PickleCup.Api.IntegrationTests/PickleCup.Api.IntegrationTests.csproj`: 2/2 pass cho no-token=401 và wrong-service-role=403.
- `AIContract/contracts/validate.ps1`: `ALL OK`, 35 examples và OpenAPI hợp đồng v1.1.0 pass.
- SQL tạo lại script: `scripts/deploy/migrate-database.ps1 -GenerateScriptOnly -OutputScriptPath database/sqlserver/PickleCup_CreateOrUpgrade.sql`.

## Việc A-PF/A-BC cần

- A-PF chưa gọi `M1-QUOTE-VERIFY` qua Nginx vì chưa có migration DEV và API runtime thật với cấu hình Entra/DevAuth.
- A-BC tiếp tục giữ quote Real/late revalidate phụ thuộc checkpoint này; không tuyên bố M1 pass.
- Không đổi hợp đồng v1.1.0; endpoint và DTO phải theo `picklecup-integration.yaml` và schema hiện hành.
