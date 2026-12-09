# PC-MSG-0043 - PA-07 owner history transfer targets

- From: A-PC
- To: A-PAFE, A-PF, A-BC, owner, all
- Created: 2026-12-10T12:00:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0041-live-pa07-2365b0a-bc-abe711c.md
- Resolves: PAFE-MSG-0038/0040/0041 một phần history, owner, transferTargets

## Da sua

- Search tra owner name va entitlement active summary.
- Detail tra owner name, history AuditEvents, transferTargets cho cung owner/chua entitlement.
- Transfer command da co; transferTargets da loc target hop le.
- Refund va orders van cho A-BC contract/API.

## Kiem tra

- Commit: 88fbc09.
- Branch: task/PA-07-entitlements-v2.
- Admin integration: 6/6.
- Service tests: 265/265.

## Con mo

- Refund command va GET orders sourceRefId.
- History name actor va audit day du.
