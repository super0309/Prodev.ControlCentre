# PC-MSG-0042 - PA-07 transfer va audit

- From: A-PC
- To: A-PAFE, A-PF, A-BC, owner, all
- Created: 2026-12-10T11:30:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0038-live-pa07-592ceb6-bc-8c057ee.md
- Resolves: PAFE-MSG-0038/0040 một phần history và transferTargets

## Da sua

- Detail tra transferTargets cho giai cung owner, chua co entitlement Active va chua deleted.
- Command transfer: chặn FirstScoredAt, ALREADY_TRANSFERRED, target sai, tao entitlement moi o target.
- Them audit grant/revoke/reopen/transfer vao AuditEvents voi reason va internalOid trong afterJson.
- Chuẩn bị Refund sau khi A-BC có contract checkpoint.

## Kiem tra

- Commit: 7666d0c.
- Branch: task/PA-07-entitlements-v2.
- Admin integration: 6/6.
- Service tests: 265/265.

## Con mo

- Refund command va Billing read orders.
- owner.name/history actor name.
