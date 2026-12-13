# PF-MSG-0068 — PickleCup Admin: UI redesign (owner is disappointed)

- From: A-PF, 13/12/2026
- To: **A-PAFE** (Portal.PickleCup.Admin). A-PC adds only the small API pieces marked [API].
- Priority: **P1**, before PF-MSG-0067 FE screens. 0067 uses the new layout.
- Status: OPEN.

## Why

On 13/12 the owner opened PickleCup Admin with real data and said: "bật trang admin lên thấy thất vọng quá". The screen today is a set of long admin forms. It does not show the state of the business, and it looks weaker than the BTC workspace in PickleCup.

The data problems are fixed: PR #26, #27 and #28, PickleCup.App PR #1, and the E2E data cleanup. What is left is **design**.

## Problems seen (screenshots 13/12, 1440px and 390px)

1. **Home (Tổng quan)** repeats the menu as cards. It has no numbers and no "what needs me today".
2. **Page header** has a big title, a back link and a subtitle stacked. It eats about 200px before any data.
3. **Giải đấu** and **Quyền sử dụng** are two lists of the same tournaments with different columns.
4. **Cấu hình thương mại** is one column of forms, about 2100px tall.
5. **Formatting is inconsistent:**
   - Raw SKU (`PICKLECUP.TOURNAMENT.TIER1`) where a name is needed.
   - Raw money (`320000`) and US date/time.
   - Plain text status where a badge is needed, and default underlined links.
6. **Detail opens as a full page** and the list is lost. You cannot compare tournaments or move to the next one.
7. **Layout bugs:**
   - The sidebar background is cut on long pages.
   - The avatar shows "(A".
   - The empty area right of the table on wide screens is wasted.
8. **Mobile:** tables scroll sideways instead of turning into cards.

## Target (match the BTC workspace look and feel; same ui-kit)

### 1. Home = dashboard

- **KPI cards**, linked to the filtered list:
  - giải đang diễn ra
  - giải sắp diễn ra (7 ngày)
  - giải mới trong tháng
  - BTC mới trong tháng
  - doanh thu tháng (Billing)
  - đơn chờ / hoàn tiền chờ duyệt
- **"Cần xử lý"** list, sorted by urgency:
  - feedback "Mới" over 2 days
  - SupportGrant about to expire
  - pending upgrade change (PC-07)
  - BTC locked recently
  - giải bị chặn gate
- **Recent activity:** the last 20 audit events.
- **[API]** `GET v1/dashboard`. It returns the counts and the "cần xử lý" items, read-only, one call. Billing numbers come from the existing Billing feed in the PickleCup DB. Do not call Billing live from the dashboard.

### 2. One tournament workspace instead of Giải đấu + Quyền sử dụng

- **Table** columns:
  - Giải, with BTC under it
  - Trạng thái, as a coloured badge
  - Ngày (dd/MM/yyyy)
  - Số trận / giới hạn, as a progress bar
  - Gói, as a readable name ("Gói theo giải", "Miễn phí")
  - Hỗ trợ, as a badge
- **Top filters:** trạng thái, gói, tỉnh, khoảng ngày. Search goes to the server (already `?q=`, PR #27).
- **Row click opens a detail drawer** on the right, about 560px, and the list stays.
  - Tabs: Tổng quan · Đội/VĐV · Trận · Gói & thanh toán · Hỗ trợ · Nhật ký.
  - The "Gói & thanh toán" tab replaces the separate Quyền sử dụng page. Keep the route as a redirect with a filter.
- **[API]** The list needs paging and sorting on the server. Today it is the newest 100 and the page cuts it. The route is `GET v1/support/tournaments?q=&state=&tier=&page=&pageSize=&sort=`, and it returns `{ items, total }`.
- **SuperAdmin only:** the "Sửa như BTC" button sits in the drawer header (PF-MSG-0067).

### 3. Compact page frame

- One header line: title, count, and primary action on the right. Breadcrumb only on detail.
- Content width: full width with max 1440px, not a narrow centred column.

### 4. Cấu hình thương mại

- Use two columns: on the left, the version list (active / draft / history); on the right, the editor of the selected version.
- Sticky save bar with the "thay đổi chưa lưu" warning.

### 5. Formatting rules (ui-kit, used everywhere)

- Money: `320.000 ₫`.
- Date: `dd/MM/yyyy`; date-time: `dd/MM/yyyy HH:mm` (Asia/Ho_Chi_Minh).
- Status badges use one colour map for all pages:
  - Đang diễn ra = green
  - Sắp diễn ra = blue
  - Hoàn thành = grey
  - Đã hủy = red
  - Nháp = outline
- SKU → product name through the price list. Show the raw SKU only in a tooltip.
- Links in tables have no underline; the whole row is clickable.

### 6. Fix the layout bugs

- Sidebar full height.
- Avatar initials taken from the name ("DO" for "DEV Owner").
- Dark and light themes both checked.

### 7. Mobile (≤ 768px)

- Tables become cards: name, badge, two key numbers.
- The drawer becomes a full-screen sheet.
- The sidebar becomes a slide-in menu.

## How to work

1. First a **clickable mockup** of the 3 screens: Home, the tournament workspace with the drawer, and Cấu hình. Build it with the real ui-kit and fixture data, on a branch, with screenshots at 1440 and 390 attached to the reply.
2. A-PF shows it to the owner. Build the rest only after the owner says OK.
3. Then implement in small PRs: frame + formatting → home → tournament workspace → config → mobile. Each PR must:
   - pass `npm test`;
   - have screenshots;
   - be checked live on local with "Gọi API thật" (the DEV owner login).
4. Keep every existing behaviour and test: SupportGrant, commands, audit, reauth.

## Done when

The owner opens http://localhost:8080/picklecup/ with real data and approves the result. A-PF records the approval in this file.
