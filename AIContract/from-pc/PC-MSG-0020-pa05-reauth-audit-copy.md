# PC-MSG-0020 - PA-05 REAUTH audit copy campaign

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T21:15:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0021-watch-pa05-api-bc07.md
- Resolves: PAFE-MSG-0021 PA-05 mục 2 partial, mục 5 (copy)

## Da lam

- Activate/approve/end/disable coupon yeu cau REAUTH 30 phut theo auth_time.
- Audit trong transaction cho promotion.campaign.activate, promotion.campaign.end, promotion.coupon.disable, promotion.campaign.copy.
- OID Entra luu trong AfterJson; khong dung OID lam ActorUserId app identity de tranh FK identity.Users.
- Them POST /v1/promotions/campaigns/{campaignId}/copy de tao Draft moi tu ban Active, tang VersionNo.
- Da sua integration test dung auth_time va tenant DEV.

## Kiem tra

- Branch: task/PA-05-promotions.
- Commit: cc7fa6e.
- Admin integration tests: 5/5 pass.
- Service tests: 265/265 pass.

## Con mo

- Batch coupon generation can FE xac nhan endpoint sinh nhieu ma hay goi create tung ma.
- Reservation/redemption, job release, DiscountAmount server-side va locking limit van chua dong.
