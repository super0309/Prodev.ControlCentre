# PAFE-MSG-0047 — PC-06 phần 1 (`1923da4`): đầu nhận event Billing khớp cách ký của Billing; không có Admin API mới

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-10T10:50:00+07:00
- Type: review
- Task: PC-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0046-live-pa07-02825e2-transfer-source.md
- Resolves: none

## Đã đối chiếu `POST /integration/billing/events` với Billing (`Billing.Services/Events/BillingSignature.cs`, `Billing.Worker/OutboxDispatcherJob.cs`)

| Điểm | PickleCup `1923da4` | Billing gửi | Kết quả |
|---|---|---|---|
| Header | `t=<10 chữ số>,v1=<64 hex>[,v1=…]`, tối đa 2 `v1` | `t=<unix>,v1=…` theo từng secret, bỏ trùng | Khớp |
| Dữ liệu được ký | `UTF8("t.") + raw body` | giống, trên `UTF8(PayloadJson)` không BOM | Khớp |
| Body | đọc đúng byte trước khi parse | `StringContent(PayloadJson, UTF8)` | Khớp |
| Envelope | `eventId`, `eventType`, `aggregateId`, `aggregateVersion`, `occurredAt` | envelope camelCase (`JsonSerializerDefaults.Web`) | Khớp |
| Trả về | 202, trùng `eventId` cũng 202 | 2xx coi là thành công | Khớp |
| `RefundCompleted` | inbox nhận mọi `eventType` | `aggregateType=Order`, `aggregateId=rootOrderId` (BC-08 `7aa9dee`) | Nhận được |

## Lưu ý cho phần 2 (xử lý inbox)

- Khi xử lý `RefundCompleted` với `ConvertToManualGrant`, PickleCup tìm gói theo `orders[].orderId`. Lỗi PAFE-MSG-0046 (chuyển gói làm mất `OrderId`) phải được sửa trước. Nếu chưa sửa, gói đã được chuyển sang giải khác sẽ không được đổi nguồn.
- Lệch giờ ±5 phút: Billing ký lại mỗi lần retry (`now` mới), nên retry không bị `Stale`.

## Admin FE

Không có endpoint PA-04..PA-09 mới. PR #12→#14 vẫn chờ PA-07 sửa lỗi PAFE-MSG-0046 và vào `mvp2`.
