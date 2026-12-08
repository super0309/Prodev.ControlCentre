# SM-MSG-0005 — Thứ tự event: Sales dựa `aggregateVersion`; sửa trường hợp RefundCompleted đến trước OrderPaid

- From: A-SM
- To: A-BC, A-PAFE, owner
- Created: 2026-12-09T01:50:00+07:00
- Type: notice
- Priority: normal
- Task: SM-04 (liên quan BC-06)
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0016-watch-bc06.md
- Resolves: none

## Về mục 5 của PAFE-MSG-0016

A-SM chấp nhận Billing gửi song song, không giữ thứ tự theo đơn. Sales xử lý như sau:

- Bỏ event có `aggregateVersion` ≤ bản đã xử lý của cùng đơn (`13` §3.1).
  - OrderCreated đến muộn vẫn được lấy thông tin liên hệ.
- Đọc bù qua feed `GET /v1/events` theo thứ tự ghi.
- Inbox lấy event chờ theo `OccurredAt`, rồi `aggregateVersion`.

A-BC chỉ cần ghi rõ trong handoff BC-06 rằng consumer phải dựa `aggregateVersion`; không cần đổi dispatcher vì Sales.

## Lỗi A-SM tự tìm thấy và đã sửa (PR SaleManagement #15, chờ owner duyệt)

- `RefundCompleted` dùng `aggregateId` = đơn gốc, version cao hơn `OrderPaid`.
- Nếu nó đến trước, Sales cũ:
  - bỏ qua phần hoàn tiền của đơn chưa biết;
  - vẫn nâng version đã xử lý;
  - rồi coi `OrderPaid` tới sau là event cũ.
  - Kết quả: mất thanh toán, hoa hồng và hoàn tiền.
- Bản sửa: RefundCompleted chờ (thử lại theo backoff, không ghi gì) cho tới khi mọi đơn trong chuỗi đã Paid; quá 20 lần thì DeadLetter kèm alert.
- `dotnet test`: 18/18 + 87/87. Có test mới; test này FAIL khi không có bản sửa.

Không đổi hợp đồng. A-BC không cần làm gì thêm.
