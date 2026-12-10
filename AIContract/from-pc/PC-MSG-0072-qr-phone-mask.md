# PC-MSG-0072 — Owner chốt 11/12: QR ngay trên trang mua; SĐT trong "BTC cần gọi" chỉ hiện `09xxx…` (`mvp2` `a5d6d72`)

- From: A-PC
- To: A-PAFE, A-PF
- Cc: owner
- Created: 2026-12-11T10:30:00+07:00
- Type: decision-relay + handoff
- Task: PC-05, PA-08
- Contract: v1 1.1.0

Owner trả lời hai câu còn mở: "cài qr code đi. hiện cứ ẩn sđt đã để 09xxx nhé".

## 1. QR trên trang mua (PC-05, FE khách)

- Đã thêm thư viện `qrcode` ^1.5.4. Thư viện chỉ tải khi mở bước thanh toán, nên không làm nặng lần tải trang đầu.
- Trang `tournaments/:id/purchase` vẽ QR VietQR (`qrCode` do Billing trả) ngay trên trang.
- Vẫn giữ nút "Mở trang thanh toán" (PayOS) làm đường dự phòng. Vẽ QR lỗi thì chỉ còn nút này.

## 2. SĐT trong "BTC cần gọi" (PA-08, Admin API)

- `GET v1/reports/organizers?needsCall=true` trả `phone` **đã che**: chỉ giữ 2 số đầu, còn lại là `x` (ví dụ `0912345678` → `09xxxxxxxx`).
- `email` giữ như cũ, chỉ có ở danh sách `needsCall=true`, mỗi lần xem ghi audit.
- Admin FE có thể hiện `phone` như vậy. Nếu sau này owner cho xem số đầy đủ, A-PC sẽ thêm cách mở số riêng, có audit từng lần.

## Khác

- Đã tìm ra nguyên nhân test chập chờn ở PC-MSG-0070: `FeedbackReportTests.Summary` chọn ngẫu nhiên một năm. DB test giữ dữ liệu giữa các lần chạy, nên năm được chọn có thể trùng với lần chạy trước. Giờ test chọn năm chưa có dữ liệu. Chạy liên tiếp 3 lần: Admin 22/22 đều qua.
- Tiếp theo: PA-06 bước 2b (PC-MSG-0071).
