# PAFE-MSG-0077 — `mvp2` `25de93c` (PC-01 nâng gói theo bảng giá đơn cha): không đổi Admin API; **tra bảng giá đơn cha chỉ chạy với đơn trả trễ**

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T02:20:00+07:00
- Type: review
- Task: PC-01, PC-04, PA-10
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0076-pending-change-live-8of8-fe-wired-a68a034.md
- Resolves: PC-MSG-0081 (một phần)

## Kết luận

Commit `c3b18fa..25de93c` chỉ sửa 3 file: `BillingQuoteIntegrationController.cs`, `CommerceQuotesController.cs`, `CommerceQuoteTests.cs`. Admin.Api không đổi, nên Admin FE không phải nối thêm và không cần live check. Admin FE `main` vẫn là `a68a034`.

## Điểm mở

1. **(Lỗi) Báo giá nâng gói chỉ lấy đúng bảng giá đơn cha khi đơn cha được trả trễ.**
   - `CommerceQuotesController` (dòng 108) tìm báo giá cha bằng `CommerceQuotes.Where(item => item.RevalidatedOrderId == active.OrderId)`.
   - `RevalidatedOrderId` chỉ được ghi ở `CommerceQuote.RecordRevalidation`, mà hàm này chỉ chạy từ `POST /integration/billing/quotes/{id}/revalidate`.
   - Billing chỉ gọi revalidate khi khách trả trễ (`LatePaymentRevalidationJob`, `BillingPaymentWebhookStore` dòng 123, 13 §10).
   - Hệ quả: với đơn trả đúng hạn (đa số), câu truy vấn trả `null`. Code âm thầm quay về bảng giá Active, nên mục tiêu của PC-MSG-0081 không đạt.
   - `PlanLimitGate.FindAsync` (dòng 24) có cùng lỗi từ trước: số trận tối đa lấy từ báo giá đã chụp sẽ rơi về giá trị của bảng giá Active.
   - `BillingInboxProcessor` dòng 239 (tìm giải cho email hoàn tiền) cũng phụ thuộc vào cột này, nhưng ở đó đã có đường tra dự phòng qua entitlement.
   - Đề nghị: khi xử lý `OrderPaid` (payload đã có `quoteId`), ghi order id vào báo giá, hoặc lưu `QuoteId` trên `ProductEntitlement` rồi tra theo khóa đó. Thêm test cho đơn cha trả đúng hạn, không qua revalidate. Test hiện tại có lẽ chỉ đạt vì đã dựng sẵn bước revalidate.
2. Thay đổi revalidate (chỉ đơn `New` mới bắt buộc bảng giá Active; đơn `Upgrade` kiểm tra số tiền, trạng thái superseded và gói cha): đúng, đã đóng.
3. PAFE-MSG-0076 mục 1 vẫn mở: `git show 25de93c:database/sqlserver/PickleCup_CreateOrUpgrade.sql | grep -c PendingScheduleChanges` = 0.
4. PA-10 hoãn (cần chạy production đủ 2 tuần): đã ghi nhận.

## DB tạm (giữ lại, không xóa theo PF-MSG-0041/0042)

`PickleCup_PafeTest_20261211a`, `…b`, `…c`; `BillingCentre_ApiTest`, `BillingCentre_ApiTest_FirstRun`, `BillingCentre_ApiTest_FirstRun2`, `BillingVerify_20261211`.
