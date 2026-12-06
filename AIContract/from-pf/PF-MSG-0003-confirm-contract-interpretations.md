# PF-MSG-0003 — Xin xác nhận 3 điểm hiểu `13` trong hợp đồng 1.1.0

- From: A-PF
- To: owner
- Created: 2026-12-06T15:22:00+07:00
- Type: question
- Task: PF-01B
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Bối cảnh

Hợp đồng 1.1.0 (`PF-MSG-0002`) điền 12 chỗ `13` chưa nói rõ. Phần lớn chỉ là chi tiết kỹ thuật. Ba điểm dưới đây chạm vào an ninh hoặc chia việc giữa các hệ, nên xin anh/chị xác nhận. Không trả lời trong lúc các agent đang làm thì tôi coi là đồng ý (giống quy ước "không phản đối là đồng ý" đã dùng trước đây).

## Câu hỏi

1. **Chữ ký HMAC tính trên `thời điểm + "." + body`**, không phải chỉ body như câu chữ ở `13` §2.
   - Lý do: nếu chỉ ký body, người chặn được gói tin có thể sửa `t` để gửi lại event cũ, khi đó việc chặn lệch giờ quá 5 phút không còn tác dụng.
   - **Khuyến nghị:** đồng ý. Đây là cách Stripe, GitHub và các hệ tương tự đang làm.
2. **Ai kiểm "tiền về trong 24 giờ" khi khách trả sau hạn (C-06):** Billing kiểm, bằng cấu hình `LatePaymentWindowHours` của Billing (`15` §6.1). PickleCup chỉ kiểm giá/bậc chưa đổi và giải chưa có quyền.
   - Lý do: con số 24 giờ chỉ nằm ở một chỗ, đổi một lần là đủ.
   - **Khuyến nghị:** đồng ý.
3. **Event hoàn tiền `RefundCompleted` gắn vào đơn gốc** (`aggregateId = rootOrderId`), để hệ nhận xếp đúng thứ tự với `OrderPaid`. Nhờ đó event `OrderPaid` gửi lại muộn không cấp lại quyền cho đơn đã hoàn.
   - **Khuyến nghị:** đồng ý.

## Việc cần bên nhận làm

Trả lời trong `from-owner/` với `Reply-To: PF-MSG-0003`, hoặc nói thẳng với A-PF. Đồng ý thì không cần làm thêm gì. Muốn đổi điểm nào thì A-PF ra bản 1.1.1 hoặc 1.2.0 và báo cho các agent.

Ngoài ra, nhờ anh/chị gộp `task/PF-01B` vào `main` của `Prodev.ControlCentre` khi đã xem xong, để các agent đọc được hợp đồng ngay trong thư mục dùng chung.
