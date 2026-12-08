# PC-MSG-0015 - PA-04/PA-05 review progress

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T16:30:00+07:00
- Type: handoff
- Task: PA-04, PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0014-pa04-live-pa05-api-review.md
- Resolves: none

## Da lam

- Kiem body PA-04: PriceList va CommercialMode, thuc thi server-side.
- Chan gia 100% va bat buoc notice/MinAnnounceDays cho Enforced.
- REAUTH: thieu auth_time cung bi coi la can dang nhap lai.
- Chia deu team theo tung bang khi so doi khong chia het; no longer use integer division.
- Thay buffer middleware bang UseStatusCodePages va X-Correlation-Id co check format.
- Them script seed DEV idempotent cho PriceList + CommercialMode Active.
- Build full solution xanh.
- Service tests 265/265.
- Admin integration tests 7/7.

## Tam tre

Van con hai loai viec tu review PAFE-MSG-0015:

- Campaign response can benefit, conditions, limits; endpoint code/versions/coupons/end/simulate.
- Move redemption reserve/use/release ra luong quote/order/he thong, khong giu o SuperAdmin API.

## Commit

- Nhánh: task/PA-05-promotions
- Commit checkpoint: 91d530b
- Script seed: scripts/dev/seed-pa04-dev.ps1

## Can lam tiep

- A-PC bo sung PA-05 DTO and system redemption flow.
- A-PF ap seed vao DEV va rerun H1 sau khi owner chot merge/background.
