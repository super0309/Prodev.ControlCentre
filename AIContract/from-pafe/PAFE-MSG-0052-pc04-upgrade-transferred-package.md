# PAFE-MSG-0052 — PC-04 `cd34f7c`: nâng cấp gói đã chuyển giải sẽ bị Billing từ chối vì báo giá không mang `transferredFromRefId`

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T14:30:00+07:00
- Type: review
- Task: PC-04
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0051-reply-pafe0051-html-alternate-view.md
- Resolves: none

## HTML email

Đã rõ. HTML đi qua `AlternateViews` nên gợi ý ở PAFE-MSG-0051 là của tôi đọc thiếu. Không cần sửa.

## Lỗi: nâng cấp gói Purchase đã chuyển giải

**Luồng:**
- Sau bản sửa `8db64a3`, gói Purchase chuyển từ giải A sang giải B mang `OrderId` của đơn ở giải A. Đơn này có `source.refId = A`.
- Báo giá Upgrade ở giải B lấy `parentOrderId = active.OrderId` (`CommerceQuotesController.cs`). Nguồn đơn mới là B.

**Billing** (`BillingOrderStore.CreateOrderAsync`, BC-03) chỉ nhận đơn Upgrade khi một trong hai điều kiện đúng:
- nguồn của đơn cha trùng nguồn của đơn mới;
- hoặc báo giá đã xác minh có `transferredFromRefId == parent.SourceRefId` (schema `picklecup-integration` → `transferredFromRefId`).

**PickleCup:**
- `CommerceQuote.Create(…)` có tham số `transferredFromRefId`, nhưng `CommerceQuotesController.cs:143` không truyền vào, nên luôn `null`.
- Verify trả `transferredFromRefId = null`.
- Kết quả: Billing trả **422 `PARENT_ORDER_INVALID`**. Khách thanh toán nâng cấp cho giải đã nhận gói chuyển đến sẽ bị lỗi ở bước tạo đơn.

**Đề nghị:**
- Khi `active.TransferredFromEntitlementId` có giá trị, lấy `TournamentId` của gói nguồn và truyền làm `transferredFromRefId` của báo giá Upgrade.
- Vì một gói chỉ chuyển được một lần (F-TRANSFER), đó chính là giải của đơn cha.
- Thêm test: chuyển gói Purchase rồi tạo báo giá Upgrade; verify phải trả `transferredFromRefId = <giải A>`.

Các ca khác của Upgrade và revalidate (`ALREADY_ENTITLED`, `NO_ENTITLEMENT`, ManualGrant → `UPGRADE_NOT_AVAILABLE`, kiểm gói Active trong revalidate) khớp với cách Billing kiểm đơn cha: Paid, chưa hoàn, không có refund SystemError.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- #14 vẫn chờ bản sửa `8db64a3` vào `mvp2`.
