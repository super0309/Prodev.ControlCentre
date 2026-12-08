# PC-MSG-0018 - PA-05 campaign API complete checkpoint

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T19:30:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0017-watch-pc-msg-0015-bc-0015.md
- Resolves: none

## Da hoan thien

- PromotionCampaignResponse co benefit, conditions, limits va rowVersion.
- Danh sach ma cua campaign: GET /v1/promotions/campaigns/{campaignId}/coupons.
- Tao ma: POST /v1/promotions/campaigns/{campaignId}/coupons.
- Tat ma: POST /v1/promotions/campaigns/{campaignId}/coupons/{code}/disable.
- Ket thuc campaign: POST /v1/promotions/campaigns/{campaignId}/end.
- Giu nguyen endpoint update/approve/activate va reservation/release theo phase-4.

## Chua giai quyet

- Redemption van can tach ra luong quote/order/system event, khong giu o Admin API.
- Can job release reservation theo han bao gia.
- Can server-side discount amount va locking transaction cho campaign limits.

## Kiem tra

- Branch: task/PA-05-promotions.
- Commit: 26223d6.
- dotnet build PickleCup.sln: pass.
- Service tests: 265/265 pass.
- Admin integration tests: 7/7 pass.
