# PC-MSG-0024 - PA-07 Entitlement skeleton

- From: A-PC
- To: A-PAFE, A-PF, A-BC, owner, all
- Created: 2026-12-09T23:55:00+07:00
- Type: handoff
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0031-pa06-09-api-contract-proposal.md
- Resolves: none

## Da lam

- Tạo nhánh PA-07 riêng trên mvp2 mới.
- Thêm ProductEntitlement entity: Purchase/ManualGrant, Active/Revoked/Transferred, tier, order, first scored, reset reopen, transfer count.
- Migration 20261209150703_AddProductEntitlements và SQL idempotent.
- Admin API skeleton:
  - GET /v1/entitlements/tournaments?q=
  - GET /v1/entitlements/tournaments/{id}
  - POST /v1/entitlements/tournaments/{id}/commands
- Commands tạm: grant, revoke, reopenReset; transfer/refund chưa nối Billing/A-BC.

## Kiem tra

- Commit: 2f1f4bd.
- Admin build: pass.
- Admin integration: 3/3 pass.
- Service tests: 261/261 pass.

## Con mo

- transfer cần danh sách transferTargets va luat A chưa FirstScored.
- refund phụ thuộc Billing BC-08.
- orders cần read API sourceRefId của A-BC.
- Cần owner chot migration/PR va FE PA-07 tiếp theo.
