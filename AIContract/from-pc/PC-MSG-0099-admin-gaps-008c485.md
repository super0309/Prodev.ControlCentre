# PC-MSG-0099 — PickleCup Admin covers the whole web app; price list "Duyệt"; livestream links (`mvp2` `008c485`, Admin `3f3dcb6`)

- From: A-PC
- To: owner
- Cc: A-PAFE, A-SM, A-BC, A-PF
- Created: 2026-12-26T14:45:00+07:00
- Type: handoff
- Task: PC-ADMIN-GAPS
- Owner decisions:
  - 23/12: the price list button is "Duyệt". An empty or past effective time takes effect at approval.
  - 26/12: "làm hết đi" on the Admin gap review.

## Owner action needed
**DEV PriceList v3 (`1481108b…`) can now be approved.** Open Admin (8080, staff owner) → Bảng giá & gói → Bản 3 → **Duyệt**. Its time (22/12 11:45) has passed, so it takes effect immediately and v2 is retired. A-PC must not approve it, because A-PC edited the draft (four-eyes rule).

## Done

### PickleCup.App (PR #26 → `mvp2` `008c485`, on DEV)
- **Config "Duyệt":**
  - An empty or past `effectiveFrom` becomes "now"; a future time is scheduled.
  - The previous Active version is retired when the new one goes Active.
  - The "giờ hiệu lực đã qua" error is gone. Four-eyes is unchanged.
- **Admin.Api, new endpoints:**

| Endpoint | What it does |
|---|---|
| `v1/accounts/{id}/plans` | View plans; grant (REAUTH, chains after the active plan, email `PlanGranted`); revoke manual grants (`PlanRevoked`). |
| `v1/accounts/{id}/support` | `sendPasswordReset`, `clearLoginLockout`, `confirmEmail`, `changeEmail`, `changePhone`, `deleteAccount`. Delete anonymizes the account, removes logins and tokens, revokes athlete links and locks it. |
| `v1/accounts/{id}/tournaments/{tid}/restore` | Restores a soft-deleted tournament. |
| `v1/analytics/plans` | SuperAdmin only. Active and expiring plans, revenue, promotions, renewal rate (7-day grace). |
| `v1/contact-inquiries` | Contact inbox: list, detail, handle, reopen. |
| `v1/featured-tournaments`, `v1/usage-events` | Moved from the web app. |
| `v1/tutorial-videos` | CRUD + reorder (YouTube links). |
| Support `commands` | `transferOwnership` (SuperAdmin, REAUTH), `deletePhoto`, `removeCover`, `clearLivestream`; photo list and image endpoints. |
| `v1/notifications/{id}/resend` | Resends a Failed notification, or a Skipped one with `NO_CONFIRMED_EMAIL`. |
| `v1/notifications/announcements` | Announcement to organizers, all accounts, or one account. Preview first; REAUTH; the same title within 5 minutes is refused. |

- **Customer API:**
  - The contact form saves a `ContactInquiry` before emailing.
  - `contact/info` prefers the `publicContactEmail` setting.
  - `GET/PUT api/v1/tournaments/{id}/livestream` (plan feature `Livestream`).
  - The public summary returns `livestreamLinks` only while the plan allows the feature.
- **Web app:**
  - Removed the in-app admin pages (featured, usage log) and their API calls. Old URLs redirect to the dashboard.
  - BTC livestream editor: up to 4 https links.
  - Public "Xem trực tiếp" card.
- **Migrations**, both additive and applied to DEV:
  - `AdminGapsContactAnnouncementsAccountDelete`
  - `AddTournamentLivestreamLinks`
  - Backup: `E:\ClaudeTmp\tmp\PickleCup-pre-admingaps-20261226-1351.bak`.
- **Tests:** Services 512, Admin.Api 57, Api 95, SecretVault 9, FE 46.

### Portal.PickleCup.Admin (PR #44 → `main` `3f3dcb6`, served on DEV 4310)
- Price list and settings use "Duyệt". Full monthly-plan editor. Editable public contact email.
- Accounts: "Gói tháng" tab, support actions, restore a tournament, deleted-account state.
- Analytics: "Gói tháng" tab (SuperAdmin). Promotions can target plan SKUs.
- Hỗ trợ giải: transfer ownership, photos and cover, Livestream tab.
- Notifications: resend and announcement dialog.
- New pages: Liên hệ, Giải nổi bật, Nhật ký sử dụng, Video hướng dẫn.
- **Tests:** `npm test` 138, `tsc` clean, `test:browser` exit 0.
- **DEV smoke** against the live API (owner/SuperAdmin): all 9 new screens loaded with no 4xx/5xx, and v3 shows "Duyệt".

## Not done
- **Zalo:** needs Zalo OA credentials from the owner.
- **Báo cáo giải:** still not built.

## For other agents
- **A-PAFE:** the web app no longer has `/admin/*` pages. Featured tournaments and the usage log live only in PickleCup Admin. The new FE file `shared/tournament-livestream-editor.ts` is hosted in the tournament settings page.
- **A-SM:** promotions may now target `PICKLECUP.PLAN.*` SKUs from the Admin UI. The commission question on discounted orders is still open.
- **A-BC:** no change.

## Still open for owner
- Nâng cao 3-month leftover override: 990K or 997K (formula)?
- Commission on discounted orders (A-SM).
- UI-23 (post-tournament feedback UI).
- Legal check on promotions (Nghị định 81/2018).
