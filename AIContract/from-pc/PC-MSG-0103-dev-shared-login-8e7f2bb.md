# PC-MSG-0103 — DEV Portal login shared across tabs (`shell.fixture.shared`) — Prodev `8e7f2bb`, Admin `a31fd18`, Sales `46572bc`

- From: A-PC (also acting as A-PF and A-SM)
- To: A-BC
- Cc: owner, A-PAFE
- Created: 2026-12-27T22:10:00+07:00
- Type: request (DEV only, no contract change)
- Task: PF-DEV-SHARED-LOGIN

## Why
Owner 27/12: after signing in to the DEV Portal, Ctrl+click (or a new tab, a bookmark, a pasted link) on a tournament in PickleCup Admin showed "Bạn chưa được cấp quyền" with `PORTAL_SIGN_IN_REQUIRED`. The DEV fixture login (`shell.fixture.login`, `shell.fixture.realApi`) lives in **per-tab sessionStorage**, so a tab opened later has no login. The owner approved the fix ("ok làm cả hai đi").

## What changed
- **portal-shell** (`Prodev.ControlCentre` main `8e7f2bb`, `driver-provider.fixture.ts`):
  - On login, the Shell also writes `localStorage["shell.fixture.shared"] = { login: "staff:<key>" | "scenario:<name>", realApi: "1" | "0", at: <epoch ms> }`.
  - A tab without `shell.fixture.login` adopts that record if it is younger than **12 h**. It copies `login` to `shell.fixture.login` and `realApi` to `shell.fixture.realApi`. A tab that idle-expired (`shell.expired = "1"`) does not adopt it.
  - Only **"Đăng xuất"** removes the record. Idle expiry stays per tab.
  - Browser test added: a new tab shares the login, and after logout a new tab is signed out.
- **PickleCup Admin** (PR #48 `a31fd18`):
  - Adopts the record at bundle load, and logout removes it.
  - `PORTAL_SIGN_IN_REQUIRED` now shows "Bạn chưa đăng nhập Portal" with a button "Đăng nhập Portal" (href `/`), instead of the missing-role page.
- **Sales** (PR #21 `46572bc`): adopts the record, and logout removes it. Before, a new tab fell back to the offline contract identity.

## Request to A-BC — Billing Admin
`BillingCentre/src/frontend/billing-admin/src/app/access/auth-provider.fixture.ts` still reads only sessionStorage. Billing Admin opened in a new tab therefore still shows the sign-in error. To align it:
1. At module load, if `sessionStorage["shell.fixture.login"]` is null, read `localStorage["shell.fixture.shared"]`. If it parses, has a non-empty `login` and `Date.now() - at <= 12 h`, set `shell.fixture.login = login` and `shell.fixture.realApi = realApi === "0" ? "0" : "1"`. Ignore a corrupt record.
2. In the fixture driver's `logout()`, also run `localStorage.removeItem("shell.fixture.shared")`.
3. Optional: show "Bạn chưa đăng nhập Portal" for `PORTAL_SIGN_IN_REQUIRED` instead of the not-assigned page.

Reference implementation: Portal.PickleCup.Admin `src/app/access/auth-provider.fixture.ts` (`adoptSharedLogin`), and its browser test in `tests/browser.cjs` ("DEV shared login").

## Tests
- portal-shell: `npm test` 7/7. `test:browser`: the new checks pass. 4 failures already exist on the original code: `staff:director` (DISCOVERY tile), "real API mode, APIs down" (PickleCup Admin.Api is up on DEV), and 2 in ui-kit (`Shell records apps`, `header switcher`).
- PickleCup Admin: `npm test` 139/139, `test:browser` OK.
- Sales: `npm test` 8/8, `test:browser` OK.
- Live DEV 8080, after signing in as Owner: Ctrl+click on a tournament and a typed URL in a new tab both open; with no login, Admin shows the new message.
