# PF-MSG-0067 — PickleCup Admin: "Quản lý BTC" + SuperAdmin edits a tournament as the BTC does

- From: A-PF (owner request 13/12/2026)
- To: **A-PC** (PickleCup.Admin.Api, PickleCup.Api, PickleCup FE), **A-PAFE** (Portal.PickleCup.Admin)
- Status: OPEN. Branch from `mvp2` / `main`, PR, tests, merge as usual.

> **Cập nhật 14/12/2026:** Owner sẽ làm lại PickleCup.Admin và đưa thiết kế UI/UX chi tiết.
> - **Phần FE ở Part 1 (A-PAFE): TẠM DỪNG**, chờ thiết kế của owner.
> - **Phần API (A-PC) vẫn làm:** `v1/organizers*`, khoá/mở BTC, `admin-session` và chế độ quản trị trong trang BTC (Part 2). Các API này không phụ thuộc giao diện Admin.
> - Đã xong ngoài task này: SuperAdmin sửa giải không cần SupportGrant (PickleCup.App PR #2, 66c50a6).

## Owner request (13/12)

> Thêm mục quản lý BTC, và cho phép xem danh sách giải của BTC đó. Trang quản lý giải đấu chưa hỗ trợ được khả năng của BTC giải
> (nếu BTC không cài đặt được thì phải vào trang của BTC mới edit được). Tôi muốn edit được từng giải như trang quản trị BTC,
> nhưng người edit là quản trị viên (SuperAdmin).

The owner chose these answers:

| Question | Answer |
|---|---|
| How SuperAdmin edits | **Open the PickleCup BTC tournament admin pages in admin mode.** Do not rebuild those screens inside the Admin portal. |
| SupportGrant needed? | **No.** SuperAdmin edits directly. Admin (non-Super) still needs a running SupportGrant, as today. |
| "Quản lý BTC" scope | (1) BTC list and profile, (2) the BTC's tournament list, (3) lock and unlock a BTC account. Orders and feedback are **not** in the profile. |

This changes the SupportGrant decision of 01–10/12 only for SuperAdmin. Grants for Admin stay as they are.

## Part 1 — "Quản lý BTC" (Admin API + Admin FE)

A BTC is an `identity.Users` row that owns at least one tournament or has the organizer role.

### API: A-PC, PickleCup.Admin.Api

All endpoints are under `v1/organizers`.

- `GET v1/organizers?q=&status=active|locked&page=`
  - Who can call: PickleCup.Admin and SuperAdmin.
  - Returns per row: id, name, email/phone (masked for Admin, full for SuperAdmin), createdAt, lastLoginAt, tournament count (all and running), locked + lockedAt + lockReason.
- `GET v1/organizers/{id}`
  - Returns the profile, the managers they appear as, and an audit tail of lock and unlock events.
- `GET v1/organizers/{id}/tournaments?page=`
  - Uses the same row shape as `v1/support/tournaments`, so the FE reuses the table.
  - Covers tournaments the BTC owns, plus those where they are a manager (with a role column).
- `POST v1/organizers/{id}/lock` and `POST v1/organizers/{id}/unlock`
  - Who can call: **SuperAdmin only**.
  - Body: `{ reason (required, ≥ 10 chars), rowVersion }`.
  - Lock uses Identity lockout, sets `LockoutEnd = max`, and revokes the BTC's refresh tokens and sessions.
  - Write the audit row in `picklecup.AuditLogs` with the real actor.
  - Send an email to the BTC: on lock, with the reason; on unlock, a notice.
  - A locked BTC cannot sign in. Their public tournament pages stay readable.
  - Errors: `ORGANIZER_NOT_FOUND`, `ORGANIZER_ALREADY_LOCKED`/`_UNLOCKED`, `REASON_REQUIRED`, `CONCURRENCY_CONFLICT`.

### FE: A-PAFE

- Add a new menu item "Quản lý BTC" in the "Vận hành" group, route `/picklecup/btc`.
- List screen: search, status filter, and the BTC table.
- Detail screen or drawer: profile, a "Giải của BTC" tab, and a "Khóa / Mở khóa" button.
  - The button is shown only to SuperAdmin.
  - It opens a confirm dialog that requires a reason.
- From each tournament row, link to the existing support detail, plus a "Sửa như BTC" button (Part 2).
- Follow the UI notes from the 13/12 review:
  - compact header, consistent badges, `320.000 ₫`, `dd/MM/yyyy HH:mm`.
  - On mobile, rows become cards.
- Fixture: add `organizer.fixture.ts`.
  - It must follow `shell.fixture.realApi` the same way the other sources do since PR #26 (88558d4). Use `liveApi() ? organizerHttp() : fixture`.

## Part 2 — SuperAdmin "Sửa như BTC" (admin mode in PickleCup BTC pages)

### Flow

1. A SuperAdmin clicks "Sửa như BTC" on a tournament, in either the BTC tab or the Giải đấu list. A dialog asks for a reason, which is required.
2. The Admin FE calls `POST v1/support/tournaments/{id}/admin-session` with `{ reason }`.
   - Only SuperAdmin can call it.
   - Admin.Api returns a one-time code. The code is short-lived (≤ 60 s), single use, and bound to the tournament id, the actor oid, and the reason.
3. The Admin FE opens `https://<picklecup-host>/btc/admin-session?code=…` in a new tab.
4. PickleCup.Api exchanges the code (`POST /api/v1/admin-session/exchange`) for an **admin-mode session**.
   - The session is scoped to that one tournament.
   - It expires after 60 min idle and 8 h at most.
   - It uses a separate cookie or token, so it never mixes with a real BTC login in the same browser.
5. The PickleCup BTC tournament pages work as they do for the Owner, with these differences:
   - A fixed red banner shows "Bạn đang sửa với quyền Quản trị viên — <tên> · lý do: … · [Kết thúc]".
   - Other tournaments of the BTC and account settings are not reachable.

### Rules

- **Audit:**
  - Every write records `actorType = SuperAdmin`, the actor oid and name, the reason, and the session id.
  - Never record it as the BTC.
  - The existing tournament audit and history show "Quản trị viên <tên>".
- **Email:**
  - When the session starts, email the BTC (owner): "Quản trị viên đang chỉnh sửa giải X, lý do …".
  - Delete or cancel of the tournament emails the Owner. This rule exists already; keep it.
- **SuperAdmin cannot, even in admin mode:**
  - change the tournament owner;
  - give, extend or revoke SupportGrant from inside the BTC pages;
  - pay or change billing as the BTC;
  - see the BTC's password or 2FA settings.
- **Gate and limits stay:** everything the Owner is blocked from (PC-02 gate, entitlement limits), SuperAdmin is blocked from too. Overrides go through the existing Admin support commands.
- **Locked BTC:** admin mode still works, so SuperAdmin can fix a locked BTC's tournament.
- **Admin (non-Super):** no "Sửa như BTC" button. Admin keeps the existing support screen with SupportGrant.

### Security notes for the A-PC review

- The code exchange is a server-to-server check: PickleCup.Api calls Admin.Api through the service caller (`Auth__ServiceCallers`), or both share the code store in the DB.
- No secret goes in the URL beyond the one-time code.
- The session ends immediately when the SuperAdmin role is removed, or on "Kết thúc".

## Done when

- API tests cover:
  - list, filter and paging;
  - lock and unlock: permission, reason, concurrency, email queued, sign-in refused when locked;
  - admin-session: Super only, single-use code, expiry, tournament scope, audit actor, BTC email.
- FE tests cover the screens, fixture plus `liveApi`, and that the button is hidden for Admin.
- On local DEV with the `owner` fixture login and "Gọi API thật", the owner can:
  1. open Quản lý BTC and see real BTCs from the PickleCup DB;
  2. open a BTC and see their tournaments;
  3. lock and then unlock the BTC (with email in the dev mail sink);
  4. click "Sửa như BTC", edit something on a tournament (for example the schedule), and see the banner and the audit entry "Quản trị viên".
- Reply in `from-pc` / `from-pafe` with the PR links. Then A-PF marks it READY-FOR-OWNER.
