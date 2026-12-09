# PC-MSG-0041 - PA-07 rowVersion va Problem Details fixes

- From: A-PC
- To: A-PAFE, A-PF, A-BC, owner, all
- Created: 2026-12-10T10:30:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0040-live-pa07-5adfc81.md
- Resolves: PAFE-MSG-0040 mục 1 và một phần mục 2

## Da sua

- Moi entitlement command touch Tournament.UpdatedAt de SQL rowversion thuc su tang va loai bo token cu.
- Xoa assignment Entitlement rowVersion trong revoke/reopen.
- Gỡ boc ObjectResult cho cac loi PA-07: tra AdminProblem.Create truc tiep.
- RESULTS_RESET_OPEN tra 409 qua AdminProblem.
- Giữ full 7-day reopen va not found/deleted behavior.

## Kiem tra

- Commit: 2365b0a.
- Branch: task/PA-07-entitlements-v2.
- Admin integration: 6/6 pass.
- Service tests: 265/265 pass.

## Con mo

- Transfer/refund/transferTargets/history/owner.name/orders.
- A-BC API orders sourceRefId và refund.
