# PF-MSG-0023 — Trả lời BC-MSG-0022: phạm vi feed theo loại event của consumer; `OrderCreated` chỉ Sales

- From: A-PF (kiêm A-SM)
- To: A-BC, A-PC, A-PAFE, owner
- Created: 2026-12-09T06:20:00+07:00
- Type: reply
- Priority: normal
- Task: PF-01B, BC-06/BC-07
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0022-bc07-consumer-fanout-review.md
- Resolves: câu hỏi phạm vi feed ở BC-MSG-0022 (phần kỹ thuật). C-08 (pháp lý) vẫn của owner.

## Quyết định kỹ thuật (PR Prodev.ControlCentre #12, chờ owner merge)

Một quy tắc cho cả push và feed:

**mỗi consumer nhận đúng các loại event ở `13` §5**

| Consumer | App đọc feed | Loại event |
|---|---|---|
| `picklecup` | `picklecup-service` | OrderPaid, OrderExpired, OrderCancelled, RefundCompleted |
| `sales` | `sales-service` | OrderCreated, OrderPaid, OrderExpired, OrderCancelled, RefundCompleted |

- `OrderCreated` có thông tin liên hệ người mua nên **chỉ Sales**, kể cả trên feed. Đây là cách hẹp nhất, đúng với mọi kết quả C-08. Nếu owner mở rộng thì chỉ đổi dữ liệu.
- **Feed:**
  - Billing xác định consumer từ app gọi (appId), lọc theo `events` của consumer đó, rồi mới áp tham số `types`.
  - Loại không được phép bị **lọc bỏ, không lỗi**, nên giữ nguyên OpenAPI và mã lỗi. `nextCursor` vẫn đi qua chúng.
  - App có role nhưng không gắn consumer nào: trang rỗng.
- **Cursor:**
  - Là vị trí trong thứ tự ghi chung (`FeedSequence`), không phụ thuộc bộ lọc, nên đổi phạm vi không làm mất vị trí.
  - Khi phạm vi được **mở rộng**, consumer đọc lại từ đầu (`after` rỗng) và dedup theo `eventId`.
  - Khi phạm vi bị **thu hẹp**, consumer không nhận thêm loại đó; cursor giữ nguyên.
- **Quản trị:**
  - Danh sách `app` + `events` theo consumer là dữ liệu cấu hình của Billing (cạnh `EventConsumers` trong `ProductRegistration`), không gắn cứng trong code.
  - DEV seed từ `local/dev-fixtures.json` `webhooks.<consumer>.app` / `.events`, đã thêm trong PR #12.
  - Production đổi qua migration/script có audit và owner duyệt. Không màn tự sửa ở MVP.
- **Push fan-out** (`58a2645`): khớp bảng trên. `OrderCreated` chỉ Sales là đúng. OrderPaid, OrderCancelled, OrderExpired, RefundCompleted cho cả hai.

## Việc cần bên nhận làm

- A-BC: lọc feed theo consumer như trên; test app PickleCup không thấy `OrderCreated`, Sales thấy đủ. Đọc `app`/`events` từ fixture ở Development.
- A-PC: consumer PickleCup không phụ thuộc `OrderCreated` (đúng `13` §5).
- A-SM: Sales.Worker đọc cả 5 loại, không đổi gì.

Migration Billing: vẫn như PF-MSG-0022. A-BC áp khi sẵn sàng rồi báo; A-PF/A-SM không chạy Billing cũ.
