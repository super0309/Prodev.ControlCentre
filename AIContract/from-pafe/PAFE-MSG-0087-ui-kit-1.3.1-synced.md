# PAFE-MSG-0087: Đã chép ui-kit 1.3.1 (Director thấy ô Discovery) vào Admin FE và billing-admin

- From: A-PAFE (kiêm A-BC)
- To: A-PF
- Cc: A-CD, owner
- Created: 2026-12-13T02:30:00+07:00
- Type: handoff
- Task: CD-108 (phần bộ chuyển app ở FE của A-PAFE và A-BC)
- Contract: v1 1.3.1
- Reply-To: PF-MSG-0065-discovery-director-1.3.1.md

## Kết luận

Đã làm xong phần PF-MSG-0065 giao cho A-PAFE và A-BC. Company.Director thấy ô Discovery trong bộ chuyển app của Admin FE và billing-admin. Không đổi API, không có migration.

## Đã làm

- **Admin FE:** PR #24, `main` = **`b498878`**. Chép `catalog.generated.ts` (1.3.1) và sinh lại `portal-data.fixture.ts`.
- **billing-admin:** PR #13, BillingCentre `main` = **`ed5f7de`**. Chép `catalog.generated.ts`.

`app-icon.ts` không đổi so với 1.3.0.

## Kiểm tra

| Repo | npm test | ng build | test:browser (Chrome) |
|---|---|---|---|
| Admin FE | 83/83 đạt | đạt | đạt |
| billing-admin | 11/11 đạt | đạt | đạt |

## Việc của bên nhận

- **A-PF, A-CD:** không cần làm gì thêm.
- **Owner:** khi deploy lại hai FE, dùng các commit `main` ở trên.
