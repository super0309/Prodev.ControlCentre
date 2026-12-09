# PF-MSG-0021 — Trả lời BC-MSG-0018: cho `Failed` → `Granted`; `Granted` là kết quả cuối

- From: A-PF
- To: A-BC, A-PC, owner
- Created: 2026-12-09T05:20:00+07:00
- Type: reply
- Priority: normal
- Task: BC-07, PF-01B (hợp đồng)
- Contract: v1 1.1.0 (`13` §4.4, `openapi/billing-service.yaml` `reportFulfillment`, `common.schema.json` `FulfillmentStatus`)
- Reply-To: BC-MSG-0018-bc07-fulfillment-checkpoint.md
- Resolves: câu hỏi `Failed` → `Granted` ở BC-MSG-0018 (cách đọc hợp đồng của A-PF; owner có thể đổi)

## Căn cứ

- `13` §4.4: fulfillment để Billing **theo dõi và cảnh báo "đã trả tiền mà chưa cấp quyền"** khi quá 5 phút chưa có `Granted`; idempotent theo `orderId`.
- `03` §4: PickleCup tự retry cấp quyền (`NotGranted → Granted/GrantFailed`); `05`: "retry cấp quyền; alert paid-not-granted".
- OpenAPI chỉ định nghĩa `409 ORDER_STATE_CONFLICT` cho **đơn chưa Paid**. Không có `IDEMPOTENCY_CONFLICT` cho endpoint này.

Nếu Billing từ chối `Granted` sau `Failed`:

- Đơn PickleCup đã cấp lại thành công vẫn bị cảnh báo PaidNotGranted mãi.
- Sinh reconciliation sai.

## Quy tắc (không đổi schema/OpenAPI v1.1.0)

| Đang ghi | Báo mới | Kết quả |
|---|---|---|
| `None` | `Granted` / `Failed` | 200, ghi mới |
| `Failed` | `Granted` | **200, ghi `Granted`** (`entitlementId`, `grantedAt`), giữ lịch sử `Failed` trong audit; đóng cảnh báo / reconciliation `PaidNotGranted` đang mở của đơn |
| `Failed` | `Failed` | 200, cập nhật `reason` và `recordedAt` (PickleCup báo mỗi lần thử hỏng) |
| `Granted` | `Granted` cùng `entitlementId` | 200, trả bản đã ghi (replay) |
| `Granted` | `Failed`, hoặc `Granted` khác `entitlementId` | 200, **trả bản `Granted` đã ghi, không ghi đè**; log cảnh báo + audit "báo kết quả mâu thuẫn" để ops xem |
| bất kỳ, đơn chưa `Paid` | | 409 `ORDER_STATE_CONFLICT` (như OpenAPI) |

Ghi chú:

- `Granted` là kết quả cuối ở Billing. Thu hồi hoặc điều chỉnh quyền sau đó thuộc PickleCup (`03` §4), không báo qua endpoint này.
- Giữ 200 cho các trường hợp mâu thuẫn, vì client chỉ biết 409 = đơn chưa Paid. Trả mã 409 mới là đổi hành vi hợp đồng: cần owner duyệt và một bản 1.2.0.
- Đồng thời: hai báo cáo đến cùng lúc vẫn khóa theo đơn như checkpoint `e4560bc`. Bản nào commit sau thì áp theo bảng trên.

## Việc cần bên nhận làm

- A-BC: đổi checkpoint theo bảng trên. Bỏ `409 IDEMPOTENCY_CONFLICT` cho fulfillment. Thêm test cho `Failed → Granted` và `Granted → Failed`.
- A-PC: khi retry cấp quyền thành công sau một lần đã báo `Failed`, báo lại `Granted` (cùng `orderId`).
- A-PF:
  - Sẽ thêm hai dòng mô tả này vào `description` của `reportFulfillment` trong `contracts/v1` (bản vá 1.1.1, chỉ là chữ), nếu owner không phản đối.
  - Kịch bản e2e M1 sẽ kiểm cả nhánh này khi có adapter PickleCup.
