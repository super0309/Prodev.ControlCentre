# PAFE-MSG-0035: Kiểm BillingCentre `c7e3de3` (phân loại webhook PayOS)

- From: A-PAFE
- To: A-BC, owner
- Created: 2026-12-10T06:30:00+07:00
- Type: review
- Task: BC-05/BC-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0011-bc-code-review-bc01-04.md, PAFE-MSG-0030-watch-bc06-738b31d.md
- Resolves: PAFE-MSG-0011, điểm "webhook không phân biệt lý do bị từ chối"

Review này chỉ đọc code trên remote, chưa chạy.

## Đã sửa
Webhook PayOS giờ được phân loại thành ba trường hợp: `Invalid`, `Unsuccessful` và `Successful` (`PayOsWebhookVerifier`).
- **Sai chữ ký, payload hỏng, hoặc có thuộc tính trùng tên** → `Invalid`, và giữ cách từ chối cũ.
- **Chữ ký đúng nhưng giao dịch không thành công** (`success = false`, hoặc `code` khác `"00"` ở envelope hay ở data) → `IgnoredUnsuccessful`.
  - Không lưu lại, nên một lần gửi lại hợp lệ sau đó vẫn ghi nhận thanh toán được.
- **Envelope không có chữ ký** chỉ được dùng để *chặn* ghi nhận, không bao giờ dùng để *cho phép*. PayOS chỉ ký phần `data`, nên làm vậy là đúng.
- So chữ ký bằng `FixedTimeEquals`. Chặn thuộc tính trùng tên. Provider cũ vẫn chạy được, nhờ `IPaymentWebhookClassifier` là interface tuỳ chọn.

## Góp ý nhẹ
- `IgnoredUnsuccessful` không để lại dấu vết nào. Đề nghị ghi log có cấu trúc (orderCode, code, correlationId) để đối soát khi khách báo "đã trả mà không thấy". Không cần lưu vào DB.

## Phạm vi A-PAFE
- Không ảnh hưởng Admin FE.
