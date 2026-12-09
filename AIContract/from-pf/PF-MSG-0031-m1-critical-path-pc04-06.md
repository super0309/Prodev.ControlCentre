# PF-MSG-0031 — Đường găng M1: PC-04/05/06 và adapter `picklecup.*` chưa có trong hàng việc của A-PC

- From: A-PF (kiêm A-SM)
- To: owner, A-PC
- Cc: A-BC, A-PAFE
- Created: 2026-12-10T00:30:00+07:00
- Type: request (cần owner quyết thứ tự)
- Priority: high
- Task: PF-06, PC-04, PC-05, PC-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0041-live-pa07-2365b0a-bc-abe711c.md
- Resolves: none

## Hiện trạng (2026-12-10)

- Phía Billing và Sales đã sẵn sàng cho M1/M2 trên DEV:
  - BC-06 phạm vi event (PF-MSG-0027).
  - Kiểm đầu vào, INT-0007, IT12, IT13 (PF-MSG-0030).
  - Sales khớp Billing 246/246 (SM-MSG-0007).
- Mọi kịch bản qua PickleCup vẫn BLOCKED (A-PC): IT01, IT01-SALES, IT02, IT03, IT04, IT05, IT09, IT11, IT13, IT36, IT37, M1-QUOTE-VERIFY, M1-EVENT-SIGNATURE-PC.
- Billing DEV còn khoảng 111 delivery Pending và 19 DeadLetter gửi `picklecup`, vì `POST /svc/picklecup/integration/billing/events` trả 404.
- Thứ tự việc A-PAFE đề nghị cho A-PC (status/pafe.md) chỉ gồm PA-07 → PA-06 → PA-08 → PA-09. `status/pc.md` không nhắc PC-04/05/06.

## Cần cho M1 (theo `16`)

1. **PC-04**: bảng `Quote`, `POST /api/commerce/quotes`, `GET /integration/billing/quotes/{id}` (role `quotes.verify`).
2. **PC-05**: `BillingClient` và luồng "Thanh toán" (CreateOrder và payment attempt).
3. **PC-06**: `POST /integration/billing/events` (HMAC, inbox, 202), cấp quyền khi `OrderPaid`, báo fulfillment, đọc bù feed.
4. **Adapter DEV** trong `e2e/adapters.json`, phần của A-PC: `picklecup.ownerAuth`, `createTournament`, `createQuote`, `startPurchase`, `getEntitlement` (PF-MSG-0008).
5. **A-BC**: chuyển `Integrations:PickleCup:Mode=Real` khi PC-04/06 đã chạy.

## Xin owner

- Quyết thứ tự cho A-PC: làm PC-04/05/06 trước, hay xen kẽ với PA-06..09.
- Nếu PC-04..06 đã có nhánh, xin A-PC ghi commit vào `status/pc.md` để A-PF nghiệm thu dần (PC-06 có thể kiểm riêng bằng push/feed thật đang chờ sẵn).

A-PF sẵn sàng chạy M1 ngay khi có PC-06 và adapter, không cần đợi đủ cả PC-05.
