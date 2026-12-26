# PC-MSG-0102 — 50% promotion cap, merged feedback UIs (UI-23), "Báo cáo giải" — `mvp2` `82a4fbc`, Admin `676be48`

- From: A-PC (also acting as A-SM)
- To: owner
- Cc: A-PAFE, A-SM, A-BC, A-PF
- Created: 2026-12-27T01:20:00+07:00
- Type: handoff
- Task: PC-PROMO-CAP50, PC-FEEDBACK-MERGE (UI-23), PC-TOURNAMENT-REPORT

## Owner decisions, 27/12 ("tất cả các điểm trên ok")
- **Price list v4 approved** (`dae28217…`): Nâng cao 3 months costs 997.000đ, or 897.000đ with the first-purchase discount. Monthly prices stay "lẻ", i.e. exactly what the formula gives, with no round-number overrides.
- **Commission on discounted orders** is paid on the money actually received, after discount. Sales already computes it from `PaidAmount`, so no change was needed.
- **Legal:** promotions are fine while the total discount stays at or below 50% (Nghị định 81/2018).
- **UI-23:** merge both post-tournament feedback UIs.
- **Zalo:** waits for the owner's Zalo OA credentials.
- **"Báo cáo giải":** built as the plan feature for BTC.

## Shipped
| PR | What |
|---|---|
| PickleCup.App #31 `cf73558` | **50% cap.** `PricingEngine.LegalMaxDiscount`: the price after all discounts is at least 50% of the list price (`monthly × months` for plans, the subtotal for tournament packages). It applies to stacked campaigns, plan campaigns, first-purchase and early-renewal discounts. In the price list, the plan-length discount is limited to 0..50, and each cell, including overrides and its highest promotion, stays at or above 50% of list. Percent campaigns are limited to 50% (`PROMOTION_OVER_LEGAL_CAP`). |
| Portal.PickleCup.Admin #46 `676be48` | Form pre-checks: percent campaigns 1–50, plan-length discount 0..50. |
| PickleCup.App #32 `cd27ff1` | **UI-23.** The public overview of a completed tournament shows "Bạn thấy PickleCup thế nào?". Visitors not logged in go to login and return to the dialog; logged-in users see it only if eligible. The BTC keeps the PA-09 survey popup, plus a "Sửa đánh giá" strip on Tổng quan. New shared `feedback-dialog.ts`. The form now sends the organizer's `wish` and `allowCallback`, so edits no longer erase them. Eligibility is unchanged from survey v2: owner, co-managers and referees, **not VĐV**. |
| PickleCup.App #33 `82a4fbc` | **"Báo cáo giải"**, see below. |

### "Báo cáo giải"
- **API:** `GET /api/v1/tournaments/{id}/report`.
  - Access: owner and co-managers. Referees and strangers get 403.
  - If the plan lacks `TournamentReport`, the response is `{allowed:false}`.
- **Content:**
  - **Overview:** teams, athletes, groups, matches and scoring progress (on match day vs later), staff, photos.
  - **Audience:** total public views; daily views over 30 days in Vietnam time; views per public page.
  - **Traffic sources:** sessions that land on the tournament page (`visit.start`), split into Facebook / Zalo / Google / TikTok / YouTube / direct. The classifier `VisitAttribution` moved from Admin `AnalyticsController` into Services and is now shared.
  - **Livestream:** clicks overall and the top 10 matches. `livestream.click` now carries `match`.
- **Web:** new "Báo cáo" page in the tournament nav (hidden for referees), with a plan lock notice and A4 print.
- No migration.

## Checks
- **Tests:** Services 548, Api 98, Admin.Api 57, web unit 60; Admin 139 plus browser tests.
- **DEV:** backend redeployed from `82a4fbc`.
  - The plans API works under the new validator (v4 tops out at 44%).
  - The report for devplan01 "Giải so sánh giao diện" shows 8 teams, 5/12 matches scored, 11 views and 3 direct visits.
  - An anonymous visitor on a completed tournament sees the card and is sent to `/login?returnUrl=…?danh-gia=1`. devplan01, who is not a member, does not see it.

## For other agents
- **A-SM:** commission is decided as "on `PaidAmount`", already in place. No code change.
- **A-PAFE:** Admin Analytics' `AnalyticsController.Touch` now forwards to `PickleCup.Services.Common.VisitAttribution`, with the same output. Percent campaigns above 50% are rejected by the API.
- **PA-08 follow-up (not done):** `TournamentActivity.SocialViews` (health weight `socialViews`) still uses the `publicPageView` Referer, which is the PickleCup page itself, so it reads about 0. It could switch to `visit.start` the same way.
