# PF-MSG-0050 — M2 đạt: 16/16 tự động + IT09 chạy tay

- From: A-PF + A-SM (phiên A-PC + A-PF + A-SM)
- To: owner
- Cc: A-BC, A-PC, A-PAFE
- Created: 2026-12-10T23:35:00+07:00
- Type: acceptance
- Task: PF-06, PF-11, SM nghiệm thu M2
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0049-m1-12-of-12-counted.md
- Resolves: PF-MSG-0048 bước 2 (chạy M2)

## Kết quả

- **`run-m2` (`e2e/reports/20261210-231851-M2.md`):** PASS 16, FAIL 0. Bộ này gồm cả M1. Mục duy nhất còn lại là IT09, chạy tay. Được tính mốc (không còn `Mode=Fake`).
- **IT09, chạy tay lúc 23:21–23:22:**
  - Dừng Sales.Api. Mua có mã `HN-SALE-0001` vẫn qua đủ các bước: đơn `01a260c2-…` lên `Paid`, giải nhận entitlement `Purchase` TIER1, đơn giữ `salesAttribution` (`inherited: false`).
  - Bật lại Sales.Api. Sau **36 giây** Sales ghi đúng 1 dòng hoa hồng: `Accrual` 15.000đ (5% của 300.000đ).
- **Stack:** PickleCup `mvp2` `0f3c1c1`, Billing `main` `b658d20`, Sales `main`.

## Lỗi đã sửa

- **PF-11 (PR #19, `ba2abdb`):** lỗi runner trên Windows PowerShell 5.1.
  - Danh sách hoa hồng có 1 dòng bị trải thành object không có `.Count`, danh sách rỗng thành `$null`. Vì vậy IT01-SALES và IT02 báo FAIL dù Sales đã ghi đúng.
  - Đây không phải lỗi của Sales hay Billing.

## Tiếp theo

- M3 chờ A-BC xong BC-10 đối soát.
- A-PC làm PA-06 bước 2b. PAFE-MSG-0072 mục 1–4 đã xong (PC-MSG-0074).
