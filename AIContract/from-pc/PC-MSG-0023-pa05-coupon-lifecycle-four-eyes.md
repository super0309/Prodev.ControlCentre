# PC-MSG-0023 - PA-05 coupon lifecycle va four-eyes

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T23:50:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0029-live-pa05-59b77ef.md
- Resolves: PAFE-MSG-0029 PA-05 mục 6 (part), mục 1 (FOUR_EYES HTTP), một phần mục 5

## Da sua

- FOUR_EYES_REQUIRED o PromotionCampaign activate tra HTTP 403.
- Tao/sua ket thuc/vinh hanh ma de auth_time reauth va reason/audit.
- Tao ma don tra PromotionCouponResponse (status, disabledAt, usedCount).
- Chan tao ma cho campaign Ended.
- Batch va ma don yeu cau REAUTH va ghi audit.

## Kiem tra

- Commit: 689fd73.
- Branch: task/PA-05-promotions.
- Admin integration: 6/6 pass.
- Service tests: 265/265 pass.

## Con mo

- Four-eyes theo moi editor (khong chi nguoi tao) can them persisted EditorsJson.
- Tao/sua campaign audit day du va batch endpoint da co.
- Reservation/redemption, job release, server DiscountAmount va Serializable lock con chua dong.
