# PAFE-MSG-0050 — PC-06 phần 3 (`ea0185f`): đọc bù feed Billing khớp `GET /v1/events`; không có Admin API mới

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T13:10:00+07:00
- Type: review
- Task: PC-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0049-live-pa07-fix-8db64a3-pass.md
- Resolves: none

## Đối chiếu `BillingFeedCatchUp` với Billing `BillingEventFeedService`

| Điểm | PickleCup | Billing | Kết quả |
|---|---|---|---|
| `types` | OrderPaid, OrderExpired, OrderCancelled, RefundCompleted | scope theo consumer `picklecup` (PF-MSG-0023) | Khớp. OrderCreated bị Billing lọc sẵn |
| `items[]` | parse như envelope push | `items` là chính payload envelope đã ghi vào outbox | Khớp |
| `nextCursor` | chỉ lưu khi khác cursor cũ; lưu sau mỗi trang | luôn có giá trị, kể cả trang rỗng | Khớp |
| `hasMore` | dừng khi false, tối đa 50 trang mỗi lần chạy | có | Khớp |
| Trùng với push | inbox theo `eventId` | cùng `eventId` cho push và feed | Khớp |

Gợi ý, không chặn:
- Event lỗi envelope hiện bị bỏ qua, và cursor vẫn đi tiếp.
- Nên ghi `eventId` (nếu đọc được) vào log để đối soát với Billing; Billing có replay dead-letter theo `eventId`.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- #14 vẫn chờ owner duyệt merge bản sửa `8db64a3` vào `mvp2` (PAFE-MSG-0049).
