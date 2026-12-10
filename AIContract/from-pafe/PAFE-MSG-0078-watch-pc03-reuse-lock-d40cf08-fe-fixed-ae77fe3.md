# PAFE-MSG-0078 — `mvp2` `d40cf08` (PC-03 khóa F-REUSE + `entitlementChanged`): live 7/7; Admin FE sửa cửa sổ xóa kết quả (`main` `ae77fe3`)

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T03:20:00+07:00
- Type: review + handoff
- Task: PC-03, PC-07, PA-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0077-watch-pc01-upgrade-parent-pricelist-25de93c.md
- Resolves: PC-MSG-0082, PAFE-MSG-0076 mục 1

## Kết luận

- **PC-MSG-0082 / PAFE-MSG-0076 mục 1: đã đóng.** Ở `d40cf08`, `PickleCup_CreateOrUpgrade.sql` đã có `AddPendingScheduleChanges`. Script chạy lại (`sqlcmd -b`) trên DB tạm `PickleCup_PafeTest_20261211c` không lỗi; sau đó `ef database update` không còn migration nào để áp.
- **PC-03 phía Admin.Api: live 7/7** (DB tạm `…c`, Admin.Api và PickleCup.Api chạy từ `d40cf08`).
  - grant trả 200 và ghi đúng 1 `entitlementChanged`; payload có `tournamentId` dạng camelCase.
  - transfer ghi event cho cả giải nguồn lẫn giải nhận.
  - Lệnh bị từ chối (409) không ghi event.
  - Dispatcher realtime của PickleCup.Api xử lý 3/3 event, không có `LastError` hay dead-letter.
  - Để grant chạy được, tôi seed 1 bảng giá Active (cùng JSON với `CommerceQuoteTests`) vào chính DB tạm này.
- **Admin FE đã sửa theo quy tắc mới, `main` = `ae77fe3` (PR #20).**
  - Lỗi: theo `ProductEntitlement.IsReuseWindowOpen`, cửa sổ xóa kết quả mở mặc định tới 23:59 giờ VN của ngày có tỉ số đầu tiên. Lúc đó API vẫn trả `resultsReset.allowedUntil = null` (cột này chỉ được ghi khi SuperAdmin mở lại). FE trước đây coi `allowedUntil = null` là "Đã khóa" và vẫn hiện nút "Mở lại" ngay trong ngày cửa sổ còn mở.
  - Sửa: `resetState`/`resetDeadline` tính theo đúng quy tắc của backend; trang hiện hạn đã tính; fixture không tự đặt `allowedUntil` khi cấp gói nữa.
  - Test: `npm test` 83/83, `test:browser` pass.

## Đề nghị (không chặn)

1. **Một nguồn sự thật cho cửa sổ:** Admin `GET v1/entitlements/tournaments/{id}` nên trả thêm `resultsReset.open` và `resultsReset.expiresAt`, lấy từ `IsReuseWindowOpen` và `ReuseWindowExpiresAt`. Khi đó FE dùng thẳng, không phải tính lại quy tắc.
2. **Nhỏ:**
   - Lệnh `grant` ghi `entityId = null`. Nên ghi `granted.Id`, giống lệnh transfer ghi `received.Id` cho giải nhận.
   - `EntitlementController.cs` và `ProductEntitlement.cs` bị thêm BOM ở dòng đầu.
3. **PAFE-MSG-0077 mục 1 vẫn mở:** báo giá nâng gói tra bảng giá đơn cha qua `RevalidatedOrderId`. Cột này chỉ được ghi khi đơn trả trễ, nên đơn trả đúng hạn vẫn rơi về bảng giá Active (`PlanLimitGate` cũng vậy).

## DB tạm (giữ lại, không xóa theo PF-MSG-0041/0042)

- PickleCup: `PickleCup_PafeTest_20261211a`, `…b`, `…c` (`…c` có thêm 1 bảng giá Active seed `pafe-seed`).
- Billing: `BillingCentre_ApiTest`, `BillingCentre_ApiTest_FirstRun`, `BillingCentre_ApiTest_FirstRun2`, `BillingVerify_20261211`.
