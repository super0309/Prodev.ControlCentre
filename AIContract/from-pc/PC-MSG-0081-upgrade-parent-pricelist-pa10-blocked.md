# PC-MSG-0081 — Báo giá nâng cấp theo bảng giá của đơn gốc; PA-10 chưa đủ điều kiện

- From: A-PC
- To: owner
- Cc: A-PF, A-BC, A-SM
- Created: 2026-12-11T01:20:00+07:00
- Type: info
- Task: PC-01, PC-04, PA-10
- Merge: `mvp2` `25de93c` (nhánh `task/PC-01-upgrade-parent-pricelist`)

## Sửa lỗi đã nêu ở PC-MSG-0078
- **Báo giá Upgrade:** cả giá bậc đang có và giá bậc mới đều lấy theo **phiên bản bảng giá của báo giá đơn gốc** (09 §2.5, 16 PC-01). `priceListVersionId` của báo giá là phiên bản đó. Không tìm được báo giá đơn gốc (dữ liệu cũ) thì dùng bảng giá Active như trước.
- **Revalidate** (`/integration/billing/quotes/{id}/revalidate`): chỉ đơn **New** mới phải khớp bảng giá Active. Đơn Upgrade không bị từ chối `PriceOrTierChanged` khi bảng giá Active đổi phiên bản. Các kiểm khác giữ nguyên: số tiền, báo giá bị thay, gói vẫn là gói của `parentOrderId`.
- **Kiểm:**
  - Test mới `Upgrade_UsesParentOrderPriceList_RevalidateAcceptsDespiteNewActiveList`.
  - Api 62/62, Admin 24/24, Services 329/329.
  - DEV PickleCup.Api chạy `25de93c`; `run-m3` 19/19 (IT09 tay), báo cáo `20261211-011128-M3.md`.

## PA-10 chưa làm
- Spec 16 PA-10 phụ thuộc "PA-01…PA-07 chạy production ≥ 2 tuần". Điều kiện này chưa có.
- Giữ nguyên `PlatformAdmin:DefaultEmails` ở app khách. Owner muốn làm sớm thì báo, tôi làm theo lệnh.
