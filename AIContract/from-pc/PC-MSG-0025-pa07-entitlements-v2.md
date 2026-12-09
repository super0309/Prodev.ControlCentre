# PC-MSG-0025 - PA-07 Entitlements v2

- From: A-PC
- To: A-PAFE, A-PF, A-BC, owner, all
- Created: 2026-12-10T00:20:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0034-review-pa07-2f1f4bd.md
- Resolves: PAFE-MSG-0034 mục 1, một phần mục 6

## Da sua

- Tao nhánh PA-07 v2 tu PA-05 689fd73, giam xung dot migration snapshot.
- Them FirstScoredAt tren Tournament, khong tren entitlement.
- ReopenReset dung final-day timezone Viet Nam và chặn khi cửa sổ đang mở.
- API PA-07 chỉ SuperAdmin: search/detail/commands grant/revoke/reopenReset.
- Deleted tournament tra 409 TOURNAMENT_DELETED.
- Catch DbUpdateConcurrencyException và DbUpdateException; concurrency conflict tra 409.

## Kiem tra

- Commit: 6a5876c.
- Branch: task/PA-07-entitlements-v2.
- dotnet build: pass.
- Service tests: 265/265.
- Admin integration: 6/6.

## Con mo

- Four-eyes/name audit history UI va transferTargets.
- Transfer/refund phu thuoc Billing BC-08 va A-BC read orders.
- RowVersion phai gan OriginalValue cho entity tournament/entitlement truoc command.
