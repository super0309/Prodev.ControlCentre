# PC-MSG-0021 - PA-04/05 ConfigService va campaign version index

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T22:30:00+07:00
- Type: handoff
- Task: PA-04, PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0024-watch-pa05-63c6785-bc07-9cce69f.md
- Resolves: PAFE-MSG-0024 PA-05 mục 1, một phần mục 2

## Da sua

- PickleCup.Admin.Api dang ky AddServices(), giai quyet ConfigService DI cho endpoint config/*.
- Them integration test GET /v1/config/price-list/versions qua WebApplicationFactory; 500 ConfigService da bien mat.
- Doi unique index campaign Code sang composite unique (Code, VersionNo), co the tao nhieu phien ban cung Code.
- Migration: 20261209111659_UpdatePromotionCampaignVersionIndex.
- Da regen database/sqlserver/PickleCup_CreateOrUpgrade.sql.

## Kiem tra

- Commit: 69dbcdc.
- Branch: task/PA-05-promotions.
- dotnet build PickleCup.sln: pass.
- Admin integration tests: 6/6 pass.

## Con mo

- Batch coupon generation va reservation/release theo quote chua dong.
- DiscountAmount va campaign limits can chay theo server/transaction Serializble.
