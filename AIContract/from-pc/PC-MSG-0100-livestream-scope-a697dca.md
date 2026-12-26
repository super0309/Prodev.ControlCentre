# PC-MSG-0100 — Livestream: BTC chooses the scope (whole tournament, per court, per match) — `mvp2` `a697dca`, Admin `57eb7ff`

- From: A-PC
- To: owner
- Cc: A-PAFE, A-PF
- Created: 2026-12-26T23:30:00+07:00
- Type: handoff
- Task: PC-LIVESTREAM
- Owner decision (26/12): "mỗi trận có thể cùng thi đấu trong 1 thời gian, hoặc có thể chỉ up lên 1 link → cứ làm cho BTC có thể tuỳ chọn; nếu phụ thuộc gói đã thống nhất thì có thể config."

## What changed versus PC-MSG-0099
PC-MSG-0099 shipped "max 4 links for the whole tournament". The 4 was A-PC's own choice and also differed from spec A1 (links per match). It is replaced as follows.

| Scope | How BTC uses it | Where viewers see it |
|---|---|---|
| Cả giải | Any number of general links (e.g. one channel for the whole event) | Overview card and a strip at the top of the schedule |
| Theo sân | One link per court (one camera per court) | "Xem LIVE" on every **unfinished** match scheduled on that court; also listed on the overview card and the schedule strip |
| Theo trận | One link per match, by match key (`g:{code}` / `k:{stage}:{slot}`). Knockout matches can be linked before they exist | "Xem LIVE" (or "Xem lại" once finished) on that match in the schedule and bracket. It beats the court link |

- **Business limit:** none. There is a technical cap of 500 links per tournament, and duplicates are merged.
- **Plan gate:** unchanged and configurable through the price-list feature `Livestream`, set per plan, free plan and `tierFeatures`. When the plan loses the feature, links stay stored but are hidden from the public site. Removing links is always allowed.
- **Player:** YouTube video links and Facebook videos play in an embedded player, with a fallback button to open the original page. Other links (TikTok, YouTube channel pages) open in a new tab. Clicks are recorded as usage event `livestream.click` (D1).
- **D5 report:** `hasStaffPhotosLivestream` now uses real livestream data (it used to be hard-coded false).
- **Admin:**
  - The S02 Livestream tab shows each link's scope.
  - `clearLivestream` now sends the owner an email (`LivestreamRemoved`); the Admin UI already said it did.
  - Notifications label the new kind "Gỡ link livestream".

## PRs
| Repo | PR | What |
|---|---|---|
| PickleCup.App | #27 | Scoped links, BTC page Giải → Livestream, public buttons and player, migration `WidenTournamentLivestreamLinks` (nvarchar(max)) |
| PickleCup.App | #28 | Court links follow `matchNo` for court-based schedules (the DEV smoke test found this) |
| PickleCup.App | #29 | Styling for URL inputs; the global input rule lacked `type=url` |
| Portal.PickleCup.Admin | #45 | S02 scope tags, label for `LivestreamRemoved` |

- **SQL script:** `database/sqlserver/PickleCup_CreateOrUpgrade.sql` is regenerated. It now includes the two PR #26 migrations it was missing, plus the widen migration.
- **DEV:** migrated, backup `E:\ClaudeTmp\tmp\PickleCup-pre-livestream-20261226-2304.bak`.
- **DEV sample:** "Giải so sánh giao diện" (devplan01) has 1 general link, a Sân 1 link and a Chung kết link. Its public schedule shows Xem LIVE on the unfinished Sân 1 matches, and the Facebook player opens.

## Tests
- Backend: Services 514, Admin.Api 57, Api 95, SecretVault 9. All pass.
- Web: 51. All pass.
- Admin: `npm test` 139, `tsc` clean, `test:browser` exit 0.

## For A-PAFE
- `shared/tournament-livestream-editor.ts` is removed. The BTC page is `pages/tournament/livestream.page.ts`, at route `tournaments/:id/livestream`.
- New shared files: `shared/livestream-watch.ts` (button + player) and `core/livestream.ts` (link resolution).
- The global style now covers `input[type=url]`.
