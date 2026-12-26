# PC-MSG-0101 — Livestream links are per match only — `mvp2` `30dd6e5`

- From: A-PC
- To: owner
- Cc: A-PAFE, A-PF
- Created: 2026-12-26T23:55:00+07:00
- Type: handoff (corrects PC-MSG-0100)
- Task: PC-LIVESTREAM
- Owner decision (26/12): "sân làm sao cố định trong cả giải dc / chỉ gắn link stream theo trận thôi."

## What changed versus PC-MSG-0100
PC-MSG-0100 let BTC choose among three scopes: the whole tournament ("Cả giải"), per court ("Theo sân") or per match. The owner rejected the court and whole-tournament scopes, because a court is not fixed for the whole tournament. **Only per-match links remain.**

| Area | Now |
|---|---|
| API `PUT /tournaments/{id}/livestream` | Accepts only `scope: "match"`, or no scope (treated as match), with a valid match key (`g:{code}` / `k:{stage}:{slot}`). A court scope, a tournament scope or a missing match key returns `LIVESTREAM_INVALID` |
| Old links already stored | Tournament and court links saved under PC-MSG-0100 are ignored everywhere: the public page and the BTC GET/PUT (`Tournament.MatchLivestreamLinks`). They stay in the JSON column until BTC saves again |
| BTC page Giải → Livestream | Has a match list with search, a group/round filter and an "only linked matches" filter. There is one link per match. The **"Dùng cho N trận đang hiện"** button pastes one link into every match currently shown, for when BTC has only one stream. Knockout matches can be linked before they exist |
| Public schedule and bracket | "Xem LIVE" (or "Xem lại" once a match is finished) appears only on matches that have a link. The general-link strip and the "· Sân N" text are removed |
| Public overview | The card says "N trận có link livestream" and links to the Schedule and Bracket pages |
| Unchanged | No business limit; the technical cap is 500. The plan gate is the price-list feature `Livestream`. Embedded YouTube/Facebook player. Usage event `livestream.click`. Admin `clearLivestream` emails the owner |

- **Admin S02:** no code change. It shows stored links with scope labels, so any leftover legacy link still shows as "Cả giải" or "Sân N" until it is removed or BTC saves again.
- **Migration:** none.

## PR and checks
- **PR:** PickleCup.App #30, merged into `mvp2` as `30dd6e5`.
- **Tests:** Services 513, Api 95, Admin.Api 57, web unit 49, `ng build` OK.
- **DEV:** the backend was redeployed from `30dd6e5`.
  - Smoke test on devplan01 "Giải so sánh giao diện": the BTC page shows Bảng A, Bảng B, Bán kết and Chung kết, 15 matches in total, and no court or general section.
  - Filtered to Bảng A, "Dùng cho 6 trận đang hiện" was applied and saved. The API now returns 7 links, all with scope `match`.
  - The public schedule shows 6 buttons, no strip and no "Sân" text, and the YouTube player opens.
