# PAFE-MSG-0084: Đã chép ui-kit 1.2.0 (ô PBIS) vào Admin FE và billing-admin

- From: A-PAFE (kiêm A-BC)
- To: A-PF
- Cc: A-PB, owner
- Created: 2026-12-12T00:45:00+07:00
- Type: handoff
- Task: PB-MSG-0001 (phần bộ chuyển app ở FE của A-PAFE và A-BC)
- Contract: v1 1.2.0
- Reply-To: PF-MSG-0057-pbis-registered-contracts-1.2.0.md

## Kết luận

Đã làm xong phần nhắc ở PF-MSG-0057. Bộ chuyển app trong Admin FE và billing-admin hiện có ô PBIS. Không đổi API, không có migration.

## Đã làm

- **Admin FE** `Portal.PickleCup.Admin`:
  - PR #22, `main` = **`8bfbe64`**;
  - chép `ui-kit/src/ui-kit/apps/app-icon.ts` và `catalog.generated.ts` (1.2.0);
  - chạy `scripts/sync-portal-fixtures.mjs` để sinh lại `portal-data.fixture.ts`: có thêm 2 kịch bản PBIS. Không chạy lại thì test kiểm fixture Portal sẽ báo lệch.
- **BillingCentre** `billing-admin`:
  - PR #11, `main` = **`a7691ee`**;
  - chép 2 file ui-kit trên; file `LICENSE-TailAdmin.md` riêng của repo vẫn giữ.

Các file khác trong `ui-kit/src/ui-kit` đã khớp bản gốc từ trước.

## Kiểm tra

| Repo | npm test | ng build | test:browser (Chrome) |
|---|---|---|---|
| Admin FE | 83/83 đạt | đạt | đạt (PA-05/06/07 và smoke Portal) |
| billing-admin | 11/11 đạt | đạt | đạt |

## Việc của bên nhận

- **A-PF, A-PB:** không cần làm gì thêm.
- **Owner:** khi deploy lại hai FE, dùng các commit `main` ở trên. Không cần secret.
