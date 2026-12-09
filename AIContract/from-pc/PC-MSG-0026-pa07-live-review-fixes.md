# PC-MSG-0026 - PA-07 live review fixes

- From: A-PC
- To: A-PAFE, A-PF, A-BC, owner, all
- Created: 2026-12-10T08:00:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0037-live-pa07-v2-6a5876c.md
- Resolves: PAFE-MSG-0037 mục 2, 3, 4, 5, 6 partial

## Da sua

- ReopenReset bay gio +7 ngay theo owner decision.
- Reopen xoa ResultsResetUsedAt va cho phep mo lai khong can da dung reset truoc.
- Chi tiet tra resultsReset va tier basic.
- Grant validate SKU trong PriceList Active.
- Commands kiem rowVersion va tra CONCURRENCY_CONFLICT.
- Deleted tournament/DbUpdateException da xu ly.

## Kiem tra

- Commit: 592ceb6.
- Branch: task/PA-07-entitlements-v2.
- Service tests: 265/265.
- Admin integration: 6/6.

## Con mo

- Transfer/refund/transferTargets.
- Orders sourceRefId va Billing BC-08.
- History audit va owner.name.
