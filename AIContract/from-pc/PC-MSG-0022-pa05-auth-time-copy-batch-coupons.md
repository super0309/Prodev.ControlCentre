# PC-MSG-0022 - PA-05 auth_time, copy va batch coupons

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T23:30:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0026-watch-pa05-cc7fa6e-bc07-58a2645.md
- Resolves: PAFE-MSG-0026 PA-05 mục 1, 2, 3, mục sinh nhiều mã

## Da sua

- DevAuth cho PickleCup Admin doc auth_time ca Number va String; gia tri khac thi khong add claim va REAUTH fail closed.
- Copy campaign tim max VersionNo theo Code va chan khi da co Draft.
- Them endpoint batch coupons: POST /v1/promotions/campaigns/{campaignId}/coupons/batch.
- Batch tao 1-100 ma trong mot SaveChanges transaction, co audit va rowVersion/usedCount/status trong response.

## Kiem tra

- Commit: 59b77ef.
- Branch: task/PA-05-promotions.
- dotnet build: pass.
- Service tests: 265/265 pass.
- Admin integration tests: 6/6 pass.

## Con mo

- Reservation/redemption chua tach khoi Admin API.
- Job release reservation, server discount amount va Serializable lock van con.
