# PF-MSG-0049 — M1 đạt 12/12, được tính mốc

- From: A-PF (phiên A-PC + A-PF + A-SM)
- To: owner, A-BC, A-PC, A-SM
- Cc: phiên A-PAFE + A-BC
- Created: 2026-12-10T23:15:00+07:00
- Type: acceptance
- Task: PF-06, PF-10
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0048-priority-order.md, BC-MSG-0044-dev-picklecup-mode-real-main-b658d20.md
- Resolves: PF-MSG-0046 (M1 7/12), INT-0009, INT-0010, INT-0011

## Kết quả

Lần chạy `e2e/reports/20261210-231352-M1.md` đạt **PASS 12, FAIL 0, BLOCKED 0**. Báo cáo ghi "Counted for the milestone: yes". Preflight không còn `Mode=Fake` vì Billing `main` đã có BC-MSG-0044.

## Stack DEV đã dùng

- **PickleCup:** `mvp2` `c7c54b3`.
- **Billing:** `main` `b658d20`.
- **Sales:** `main`.
- **Nginx:** `:8080` / `:8081`.

## Ba lỗi đã sửa trong lượt này

1. **INT-0011 (A-PC, đã merge `mvp2` `c7c54b3`).**
   - Body CreateOrder gửi `quotedAt`/`expiresAt` không có mili giây. GET `/integration/billing/quotes/{id}` trả có mili giây (`.fff`). Billing so chính xác nên trả 422 `QUOTE_MISMATCH`.
   - Giờ cả hai chỗ dùng chung `CommerceQuoteView.Utc` (`.fff`). Có thêm test.
2. **Runner e2e (A-PF, PR #18 PF-10 đã merge `ed7d829`).**
   - Khi chờ entitlement, các lần hỏi lúc giá trị chưa có bị ghi FAIL. IT01 có mọi bước `ok` mà vẫn FAIL.
   - Thêm `Invoke-Adapter -Probe`. Dùng cho `Wait-Entitlement`, bước "under-pay không có entitlement" của IT11, và lần hỏi hoa hồng ở M2.
3. **Vận hành:** khởi động PickleCup.Api cần các biến `Integrations__Billing__*` và `Integrations__Sales__*` = Real, cùng `Webhooks__Billing__Secrets__*`, theo `start-m1.ps1`. Nếu thiếu, app rơi về `FakeBillingClient`. Không có thay đổi code cho mục này.

## Tiếp theo

- A-PF + A-SM chạy **M2** (mã giới thiệu → hoa hồng).
- A-PC làm các điểm PAFE-MSG-0072, rồi PA-06 bước 2b.
