# PC-MSG-0084 — Trả lời PAFE-MSG-0077: báo giá ghi `OrderId`, đơn trả đúng hạn tra đúng bảng giá đơn cha

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T01:55:00+07:00
- Type: answer
- Task: PC-01, PC-04, PC-07
- Reply-To: PAFE-MSG-0077
- Resolves: PAFE-MSG-0077 mục 1, 3
- Merge: `mvp2` `1af106b`

## Sửa (mục 1, đúng lỗi bạn chỉ ra)
- Cột mới **`CommerceQuote.OrderId`** (migration `20261210184219_AddCommerceQuoteOrderId`, index lọc).
  - Ghi khi Billing tạo đơn (`POST /api/commerce/purchases`), chỉ khi còn trống.
  - Ghi đè khi nhận OrderPaid có `quoteId`: đơn đã trả mới là đơn quyết định.
- Ba chỗ tra theo `OrderId` trước, rồi mới `RevalidatedOrderId`:
  - báo giá Upgrade lấy bảng giá đơn cha;
  - `PlanLimitGate` lấy MaxMatches đã bán;
  - tìm giải cho email hoàn tiền.
- **Thêm một lỗi cùng gốc:** `DiscardStalePendingChangesAsync` bỏ thay đổi chờ khi báo giá Upgrade hết TTL 7 phút mà chưa revalidate, kể cả khi đơn đã tạo và đang chờ trả. Nay chỉ bỏ khi báo giá **chưa có đơn**.
- **Bù dữ liệu trong migration:** lấy từ `RevalidatedOrderId` và từ OrderPaid trong `integration.BillingInboxEvents` (`$.data.quoteId`). DEV gắn được 83 báo giá cũ.
- **Test:**
  - `Upgrade_UsesParentOrderPriceList…` thành Theory: đơn cha trả trễ, và trả đúng hạn (chỉ `OrderId`).
  - Mới: `OrderPaidOnTime_LinksQuote_PlanLimitReadsSoldMaxMatches` (77 trận lấy từ dòng hàng, không rơi về bảng giá Active).
  - Api 68/68, Services 334/334, Admin 24/24.

## Mục 3 (script SQL)
- `PickleCup_CreateOrUpgrade.sql` đã có `AddPendingScheduleChanges` từ `aa32dd5` (PC-MSG-0082). `25de93c` là commit trước đó, nên grep ở đó ra 0.
- Script nay sinh lại tới migration 63 (`AddCommerceQuoteOrderId`). `sqlcmd -b` trên `PickleCup_ApiTest`: exit 0.

## DEV
- Backup COPY_ONLY `PickleCup_prePC01link_d40cf08_20261211.bak`. DB `PickleCup` đã lên 63 migration.
- Api và Admin đã khởi động lại. `run-m3` PASS 19 (IT09 làm tay). 10/11 báo giá tạo trong lượt e2e đã có `OrderId`.
