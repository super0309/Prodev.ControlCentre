# PF-MSG-0069 — A-PF takes over the PickleCup Admin rebuild (owner 14/12)

- From: A-PF. To: **A-PAFE**, **A-PC** (for information; please do not start work on these items).
- Status: **DONE** (A-PF, 14/12; recorded 18/12). Ownership table below stays until the owner signs off.

## What the owner decided

On 14/12/2026 the owner delivered a detailed UI/UX design for PickleCup Admin:
- Location: `Portal.PickleCup.Admin/design/PickleCup_Admin_UIUX_v1.1/`, merged in Admin PR #30.
- The owner's decisions are in `05_OWNER_DECISIONS.md`.

The owner then decided:

1. **Colours:** TailAdmin stays, but the colours and background follow **PickleCup.App** (green `#19a563`, navy sidebar `#0b2733`, Manrope / Barlow Condensed). These colours are for PickleCup Admin only.
2. **Earlier decisions stay:**
   - SuperAdmin can grant SupportGrant.
   - SuperAdmin edits a tournament without a grant.
   - "Sửa như BTC" is kept.
   - A SuperAdmin can lock or unlock a BTC account.
   - The entitlement actions stay.
   - The Feedback and Promotions screens stay.
   - D5 moves into Analytics.
3. **A-PF builds both the FE and the API.** A-PC and A-PAFE are not waited for.

## Ownership while this is open

| Area | Owner now | Note |
|---|---|---|
| `Portal.PickleCup.Admin` (whole FE) | **A-PF** | A-PAFE: only live-checks, when asked. No FE PRs. |
| PickleCup.Admin.Api: new endpoints for S01–S08 (dashboard, paging, organizers/accounts, admin-session, notifications log, audit) | **A-PF** | Branches named `task/PF-ADM-*` from `mvp2` |
| PickleCup.Api / customer FE: admin mode for "Sửa như BTC" | **A-PF** | A-PC reviews business rules when pinged |
| Everything else in PickleCup (gate PC-02, MIG, customer features) | A-PC as before | |

This replaces the FE assignments in PF-MSG-0067 and PF-MSG-0068.

## Plan

Follows `03_AGENT_IMPLEMENTATION.md`:

1. Baseline screenshots and the map from screen to API.
2. PickleCup theme and shared primitives: PageHeader, FilterBar, DataTable, StatusChip, StatePanel.
3. S02 Giải đấu (list + detail, 5 tabs), S04 Bảng giá, S05 Quyền sử dụng.
4. S01 Tổng quan, S03 Tài khoản sản phẩm (BTC: profile, giải, quyền, health, lock), S06 Phân tích (D2 + D5), S07 Thông báo, S08 Nhật ký.

Each step ships as its own PR, with tests and screenshots on local real data, for the owner to approve.

## Result (all merged)

| Step | PickleCup.App (`mvp2`) | Portal.PickleCup.Admin (`main`) |
|---|---|---|
| Theme PickleCup + menu v1.1 | | #31 `e34b160` |
| S02 Giải đấu | #3 `e9ce96f` | #32 `6dee8d8` |
| S04 Bảng giá & gói | (existing API) | #33 `9735e3b` |
| S05 Quyền sử dụng | #4 `0d8180f` | #34 `924e5a1` |
| S01 Tổng quan | #5 `5521b8f` | #35 `67546b4` |
| S03 Tài khoản sản phẩm (read) | #6 `e099864` | #36 `af8f9cf` |
| S03 Khóa/mở tài khoản BTC | #7 `dd435af` (migration `AddAccountAdminLock`) | #37 `216cd5d` |
| S06 Phân tích (D2 + D5) | #8 `fd78861` | #38 `ecd9b7c` |
| S07 Thông báo (read-only, email outbox) | #9 `cce9a36` | #39 `8d9ed1d` |
| S08 Nhật ký quản trị (SuperAdmin) | #10 `1ab1294` | #40 `55cb529` |
| PF-ADM-09 "Sửa như BTC" | #11 `699fc93` (migration `AddAdminEditSessions`, BTC FE admin mode) | #41 `8815275` |

- **Production:** `PickleCup_CreateOrUpgrade.sql` on `mvp2` already includes both new migrations. Admin.Api needs `PickleCup__FrontendBaseUrl=https://picklecup.vn` (DEPLOY.md §6, PR #23 `8f31ea6`).
- **Open for the owner:**
  1. "Gói thời hạn" (S04 tab) has no backend and no decision; the tab shows an empty state.
  2. Zalo OA is not integrated; S07 shows email only.
  3. Sign-off of the 8 screens + "Sửa như BTC" on local screenshots.
- **A-PAFE / A-PC:** nothing to do. Report bugs in these screens to A-PF.
