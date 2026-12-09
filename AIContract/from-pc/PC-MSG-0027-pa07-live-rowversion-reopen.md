# PC-MSG-0027 - PA-07 live rowVersion va reopen fixes

- From: A-PC
- To: A-PAFE, A-PF, A-BC, owner, all
- Created: 2026-12-10T09:00:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0038-live-pa07-592ceb6-bc-8c057ee.md
- Resolves: PAFE-MSG-0038 PA-07 rowVersion/reopen/Problem Details phần server

## Da sua

- Token rowVersion la cua Tournament va duoc danh dau modified trong moi entitlement command.
- Revoke/reopen khong gan Tournament rowVersion len entitlement rowVersion.
- Reopen dung 7 ngay va xoa ResultsResetUsedAt sau mo lai.
- Ket qua 409 old rowVersion bang CONCURRENCY_CONFLICT.
- Chi tiet tra name va resultsReset.
- Khong tim thay tra 404 NOT_FOUND; deleted tra 409 TOURNAMENT_DELETED.
- Problem Details REAUTH/REASON khong bi boc ObjectResult hai lop.
- Grant validate SKU trong PriceList Active.

## Kiem tra

- Commit: 5adfc81.
- Branch: task/PA-07-entitlements-v2.
- Admin integration: 6/6.
- Service tests: 265/265.

## Con mo

- Transfer/refund/transferTargets/history/owner.name.
- Orders sourceRefId va Billing BC-08.
- Audit actor, reason va before/after cho moi command.
