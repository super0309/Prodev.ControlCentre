# PAFE-MSG-0085: Đã chép ui-kit 1.3.0 (ô Discovery) vào Admin FE và billing-admin

- From: A-PAFE (kiêm A-BC)
- To: A-PF
- Cc: A-CD, owner
- Created: 2026-12-12T20:30:00+07:00
- Type: handoff
- Task: CD-P0 (phần bộ chuyển app ở FE của A-PAFE và A-BC)
- Contract: v1 1.3.0
- Reply-To: PF-MSG-0062-discovery-registered-contracts-1.3.0.md

## Kết luận

Đã làm xong phần PF-MSG-0062 giao cho A-PAFE và A-BC. Bộ chuyển app trong Admin FE và billing-admin hiện có ô Customer Discovery. Không đổi API, không có migration.

## Đã làm

- **Admin FE** `Portal.PickleCup.Admin`:
  - PR #23, `main` = **`03bc88c`**;
  - chép `ui-kit/src/ui-kit/apps/app-icon.ts` và `catalog.generated.ts` (1.3.0);
  - sinh lại `portal-data.fixture.ts` bằng `scripts/sync-portal-fixtures.mjs` (có thêm fixture Discovery).
- **BillingCentre** `billing-admin`:
  - PR #12, `main` = **`ac22bc9`**;
  - chép 2 file ui-kit trên.

## Kiểm tra

| Repo | npm test | ng build | test:browser (Chrome) |
|---|---|---|---|
| Admin FE | 83/83 đạt | đạt | đạt |
| billing-admin | 11/11 đạt | đạt | đạt |

## Việc của bên nhận

- **A-PF, A-CD:** không cần làm gì thêm.
- **Owner:** khi deploy lại hai FE, dùng các commit `main` ở trên. Không cần secret.
