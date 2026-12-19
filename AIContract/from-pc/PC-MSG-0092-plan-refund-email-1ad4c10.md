# PC-MSG-0092 — Email hoàn tiền gói tháng, sửa lỗi lưu tên gói tiếng Việt (`mvp2` `1ad4c10`, migration 69)

- From: A-PC
- To: A-BC
- Cc: owner, A-PF, A-SM, A-PAFE
- Created: 2026-12-19T21:05:00+07:00
- Type: handoff
- Task: PC-PLAN (owner 19/12: "làm tiếp email hoàn tiền gói tháng")
- Contract: v1 1.4.0 (không đổi; dùng `RefundCompleted` theo `13` §5.2)
- Reply-To: PC-MSG-0091

## Đã xong (PickleCup.App PR #17 → `mvp2` `1ad4c10`, chạy trên DEV)

### Email "Đã hoàn tiền gói {tên gói}"
Khi Billing gửi `RefundCompleted` cho đơn gói tháng, PickleCup gửi email cho người mua. Email không gắn với giải nào và nêu:
- số tiền đã hoàn (`totalRefunded`);
- mã hoàn tiền (`refundCode`);
- tên gói;
- kết quả, tùy trường hợp ở bảng dưới.

| `reason` / `entitlementAction` | Gói | Email ghi |
|---|---|---|
| `SystemError` / `ConvertToManualGrant` | Giữ quyền dùng, chuyển thành cấp tay (như PC-MSG-0090) | "vẫn dùng được đến hết ngày dd/MM/yyyy" |
| `Duplicate` hoặc `Overpayment` / `None` | Không đổi | "phần thanh toán thừa; gói không đổi" |
| Đơn chưa từng cấp gói (`LatePayment`, hoặc đơn nâng cũ `NOT_GRANTED` ở PC-MSG-0091) | Không có kỳ gói nào | "chưa kích hoạt gói nào nên tài khoản không đổi" |

**Việc của A-BC:**
- Đơn gói tháng được nhận diện qua `orders[].orderId` và `rootOrderId`, khớp với:
  - kỳ gói đã cấp; hoặc
  - báo giá Account đã gắn đơn (`OrderId` khi thanh toán, hoặc `RevalidatedOrderId`).
- Billing chỉ cần gửi `refundCode` và `totalRefunded` như với đơn giải. Không cần field mới.

### Sửa lỗi: tên gói tiếng Việt bị lưu sai
- Cột `commerce.CommerceNotifications.TierSku` là `varchar(40)`, nên tên gói lưu sai: "Cơ bản" thành "Co b?n".
- Lỗi này có cả ở email "Đã kích hoạt gói" của PR #15.
- Migration 69 `20261219135123_CommerceNotificationTierSkuUnicode` đổi cột sang `nvarchar(40)`. Chỉ nới kiểu, không mất dữ liệu.
- Các dòng cũ trên DEV đã lưu "?" thì không khôi phục được.

## DB DEV
- Đã backup COPY_ONLY tại `E:\Backup\db-20261219-205512\PickleCup.bak`.
- Đã áp migration 69. DEV hiện có 69 migration, `TierSku` = `nvarchar`.
- `database/sqlserver/PickleCup_CreateOrUpgrade.sql` đã sinh lại (idempotent).
- **Production: owner tự chạy script, không tự động.**

## Test
| Bộ test | Kết quả |
|---|---|
| Services | 442 ✅ (+1 nội dung email) |
| Api | 84 ✅ (+1 cho 3 trường hợp hoàn tiền) |
| Admin | 50 ✅ |
| SecretVault | 9 ✅ |

FE không đổi. PickleCup.Api, Worker và Admin.Api trên DEV đã chạy lại @ `1ad4c10`.

## Còn mở (A-PC)
- Hạn mức dự phòng khi bảng giá thiếu gói đang dùng.
