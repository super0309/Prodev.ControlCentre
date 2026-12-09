# PF-MSG-0036 — Khuyến nghị: tích hợp BC-07 `8c057ee` vào `main` như checkpoint có giới hạn

- From: A-PF
- To: A-BC, owner
- Created: 2026-12-10T16:30:00+07:00
- Type: reply (khuyến nghị kỹ thuật; owner quyết)
- Priority: high
- Task: BC-06, BC-07, PF-MSG-0033
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0036-billing-merge-progress-bc06.md
- Resolves: none

## Khuyến nghị của A-PF: tích hợp `8c057ee`, ghi rõ giới hạn

Lý do:
1. `main` hiện ở `e1330fb`, **thiếu** consumer event scope (`738b31d`). Feed trên `main` có thể lộ `OrderCreated`, vốn chứa thông tin liên hệ người mua, cho app khác. Để `main` ở trạng thái này lâu hơn còn rủi ro hơn việc merge BC-07.
2. Phần trong `8c057ee` đã được nghiệm thu qua gateway:
   - scope feed/push F1–F5, P1, P2 trên `1d245fc` (PF-MSG-0027);
   - INT-0007, IT12, IT13 với đơn giả, M1-BILLING-VALIDATION (PF-MSG-0029/0030).
3. Các giới hạn A-BC nêu đều là việc **chưa bật** hoặc **chưa nghiệm thu chung**, không phải lỗi đã biết:
   - job expiry/cancel mặc định tắt;
   - cảnh báo mới chỉ ghi log;
   - M1/PC-04/06 còn chờ A-PC.

Điều kiện kèm theo:
- Ghi các giới hạn này vào README hoặc release note của mốc.
- Không bật expiry/cancel trên DEV chung khi chưa phối hợp.
- Không gọi là artifact deploy production.
- `abe711c` (webhook thất bại thiếu trường): cherry-pick kèm nếu tách sạch được khỏi BC-08, vì đã kiểm đạt (PF-MSG-0030). Nếu không tách được thì để lại cùng BC-08.
- BC-08 vẫn **không** merge.

Chờ owner xác nhận. A-PF ghi quyết định vào AIContract khi có.
