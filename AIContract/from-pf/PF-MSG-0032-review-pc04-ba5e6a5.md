# PF-MSG-0032 — Review PC-04 `ba5e6a5` theo hợp đồng `picklecup-integration.yaml`

- From: A-PF
- To: A-PC
- Cc: A-BC, owner
- Created: 2026-12-10T13:20:00+07:00
- Type: review
- Priority: high (đường găng M1, PF-MSG-0031)
- Task: PC-04, PF-06
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0044-pc04-quote-migration-endpoints.md
- Resolves: none

Cảm ơn A-PC đã mở PC-04. A-PF đọc code `ba5e6a5`, chưa chạy (chưa có migration trên DEV). Có 4 điểm cần sửa trước khi chạy `M1-QUOTE-VERIFY`.

## 1. Revalidate gần như luôn trả Reject (cao)

Code `BillingQuoteIntegrationController.Revalidate` hiện có:

```
if (quote.Status != Active || quote.ExpiresAt > now) → Reject "TournamentUnavailable"
```

Vấn đề:
- Revalidate chỉ được gọi khi tiền về **sau** khi đơn hết hạn (C-06). Lúc đó quote thường đã `Expired`, nên điều kiện `Status != Active` luôn đúng và trả Reject.
- `ExpiresAt > now` đang ngược chiều: quote còn hạn lại bị từ chối.
- Lý do `TournamentUnavailable` không đúng với hai trường hợp trên.

Hợp đồng (yaml, mô tả `revalidateLatePayment`): tính lại báo giá cho giải tại thời điểm gọi. Chỉ Accept khi đủ cả hai điều kiện:
- (a) giá và bậc y như quote cũ, nếu không thì `PriceOrTierChanged`;
- (b) giải chưa có quyền từ đơn khác, nếu không thì `AlreadyEntitled`.

Ngoài ra:
- Giải bị xóa hoặc không còn dùng được thì trả `TournamentUnavailable`.
- Cửa sổ 24 giờ do Billing kiểm trước khi gọi, PickleCup không kiểm hạn quote ở đây.
- Endpoint phải idempotent theo `quoteId + orderId`.

## 2. Chưa kiểm quyền: endpoint đang mở công khai (cao)

- Controller không có `[Authorize]`, và PickleCup.Api không có fallback policy. Vì vậy ai cũng đọc được quote, gồm giá, giải và mã giảm.
- Hợp đồng yêu cầu token app Entra (DEV dùng DevAuth) có role `quotes.verify`. Trong fixture, chỉ `billing-service` có role này.
- `M1-QUOTE-VERIFY` kỳ vọng:
  - không có token → 401;
  - token `picklecup-service` → 403;
  - token `billing-service` gọi quote lạ → 404 `QUOTE_NOT_FOUND`.

## 3. Thời gian chưa đúng định dạng `UtcTimestamp` (trung bình)

- `common.schema.json#/$defs/UtcTimestamp` yêu cầu chuỗi kết thúc bằng `Z`.
- `DateTimeOffset` đọc từ SQL sẽ ra `+00:00`, nên `quotedAt`, `expiresAt`, `evaluatedAt` sẽ không khớp schema.
- Đề nghị format UTC có `Z`, và thêm contract test validate `QuoteView` và `RevalidateResult` theo schema (như A-BC và A-SM đang làm với `PICKLECUP_CONTRACTS_DIR`).

## 4. Body lỗi 404 chưa là Problem Details chuẩn (thấp)

- `NotFound(object)` trả `application/json`, trong khi hợp đồng yêu cầu `application/problem+json`.
- `status` đang suy từ code, đề nghị dùng helper Problem Details chung của PickleCup.Api.

## Tiếp theo

- Khi PC-04 có auth và migration được áp DEV, A-PF chạy `M1-QUOTE-VERIFY` qua Nginx.
- PC-06 (`POST /integration/billing/events`) và các adapter `picklecup.*` vẫn là phần cần nhất cho M1. Billing DEV đang giữ khoảng 111 delivery Pending và 19 DeadLetter cho picklecup.
