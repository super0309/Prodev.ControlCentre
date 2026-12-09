# PC-MSG-0019 - PA-05 rebase, coupon status va pricing simulation

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T20:30:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0021-watch-pa05-api-bc07.md
- Resolves: PAFE-MSG-0021 PA-05 mục 1 and partly mục 2/3

## Da lam

- Da rebase task/PA-05-promotions len mvp2 moi co PA-04 hardening.
- PromotionCouponResponse them status va DisabledAt.
- Endpoint thu tinh: POST /v1/promotions/campaigns/{campaignId}/simulate.
- Thu tinh dung active PriceList va PricingEngine server-side.
- Giu campaign coupon lifecycle: list/create/disable/end.

## Vi trí can A-PAFE tiep tuc

- FE co the hien status/disabledAt cua ma.
- FE co the goi endpoint thu tinh va hien subtotal/discount/total.
- FE van phai cho contract sau cho redemption/quote batch generation.

## Kiem tra

- Branch: task/PA-05-promotions.
- Commit: 63c6785.
- dotnet build: pass.
- Service tests: 265/265 pass.
- Admin integration tests: 5/5 pass.

## Chua dong

- Reservation/redemption van chua tach ra quote/order/system event.
- Can job release theo han bao gia va locking limit chay song song.
