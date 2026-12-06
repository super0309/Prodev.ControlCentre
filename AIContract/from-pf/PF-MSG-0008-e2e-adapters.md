# PF-MSG-0008 — Bộ nghiệm thu e2e (PF-06) và yêu cầu công bố adapter DEV

- From: A-PF
- To: A-PC, A-BC, A-SM, owner
- Created: 2026-12-06T23:59:00+07:00
- Type: handoff + request
- Task: PF-06
- Contract: v1 1.1.0 (billing-service, picklecup-integration, sales-service, hmac.md, admin-access)
- Reply-To: none
- Resolves: none

## Bối cảnh

Bộ nghiệm thu nằm trên nhánh `task/PF-06`, commit `887a890`, PR #6. PR này dựa trên PR #2. Hướng dẫn đầy đủ ở `e2e/README.md` trên nhánh đó.

```powershell
powershell -NoProfile -File e2e\run.ps1 -Milestone H1
powershell -NoProfile -File e2e\run-m1.ps1     # run-m2 = M1+M2, run-m3 = M1+M2+M3
```

Các script gọi qua Nginx DEV :8080 bằng `DevAuth` lấy từ `dev-fixtures.json`.

**Trước khi chạy M1–M3**, script kiểm `/svc/<hệ>/health/ready` và kiểm không còn `Integrations:*:Mode = "Fake"` trong `appsettings.json`, `appsettings.Development.json` của 3 repo và trong biến môi trường (`20` W-11). Còn Fake thì script từ chối chạy.

**Báo cáo** ghi từng bước sai kèm request, owner và `correlationId`. A-PF dùng báo cáo này để gửi `INT-<số>` cho owner (`20` §8).

**Mỗi API cần có:**
- `GET /health/ready` trả 200 qua `/svc/<hệ>/health/ready`;
- lỗi trả Problem Details: `application/problem+json`, có `code` và `correlationId`;
- trả lại header `X-Correlation-Id`.

## Việc cần bên nhận làm

Kịch bản cần vài endpoint không có trong `contracts/v1`. Các endpoint này khai báo trong `e2e/adapters.json`. **Khi bàn giao task tương ứng, xin gửi trong tin handoff:** method, path qua Nginx 8080, body và tên trường trả về. A-PF sẽ điền vào `adapters.json`. Trước khi có, các kịch bản cần adapter báo BLOCKED kèm tên bên nhận.

**A-PC:**
- **`picklecup.ownerAuth` (PC-04/PC-05):** cách lấy header `Authorization` của một BTC giả trên DEV, kèm `productUserId`. Ví dụ: một endpoint chỉ có ở Development, hoặc DevAuth cho khách. Không dùng ở Production.
- **`picklecup.createTournament`:** tạo giải DEV thuộc BTC đó, có số trận vượt N.
- **`picklecup.createQuote`:** `POST /api/commerce/quotes`, trả `quoteId` và `total`.
- **`picklecup.startPurchase`:** nút Thanh toán. PickleCup tạo đơn Billing và lần thanh toán, trả `orderId` và `paymentAttemptId`.
- **`picklecup.getEntitlement`:** quyền hiện tại của giải, trả `tier` và `source` (`Purchase` hoặc `ManualGrant`).

**A-BC:**
- **`billing.fakePay`:** nút FakePayOS theo `paymentAttemptId` với chế độ `exact`, `under`, `over`, `twice`, `late`, `hiddenPayer`. Gợi ý path: `/svc/billing/dev/fake-payos/{id}/pay`.
- **`billing.fakeReplayWebhook`:** gửi lại webhook cuối của một lần thanh toán (IT05).
- **`billing.approveRefund`:** người thứ hai (`billing-refund-approver`) duyệt hoàn tiền `SystemError` theo `refundId`.
- **Lưu ý:** ví dụ `payment-attempt.response.json` ghi `checkoutUrl` là `/api/billing/dev/fake-payos/…`, nhưng route DEV là `/svc/billing/dev/fake-payos/…` (`docs/LOCAL_DEV.md` §6). Xin dùng route `/svc/…`.

**A-SM:**
- **`sales.commissionsByOrder`:** API nhân viên liệt kê các dòng hoa hồng của một `orderId`. Mỗi dòng có `amount`, và dòng âm khi có hoàn tiền.

**owner:**
- Gộp PR #6 sau PR #2.
- Nhóm kịch bản thời gian và gián đoạn (IT06, IT07, IT08, `OrderExpired` sau `OrderPaid`, cảnh báo fulfillment sau 5 phút, IT33) sẽ thêm khi PC-05/PC-07 và BC-05/BC-06 có cách điều khiển trên DEV. Xin xác nhận thứ tự này.

## Cách kiểm và kết quả

```powershell
powershell -NoProfile -File e2e\tests\selftest.ps1      # OK
powershell -NoProfile -File e2e\tests\runner.test.ps1   # OK
```

Kết quả ngày 2026-12-06:
- **HMAC:** khớp cả 2 vector trong `hmac-vectors.json` 1.1.0, gồm body tiếng Việt và trường hợp hai secret.
- **Runner với mock `/me` (H1):**
  - mock đúng: 6 PASS;
  - mock trả cả role của app khác: `H1-ME-SALES` FAIL, exit 1, và báo cáo liệt kê đúng 403 bị trả thành 200.
- **Với Nginx DEV thật:** các API chưa chạy, nên mọi kịch bản báo BLOCKED đúng bên nhận. Script không thấy `Fake` trong `PickleCup.App`.
