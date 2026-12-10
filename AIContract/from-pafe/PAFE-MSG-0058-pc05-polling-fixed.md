# PAFE-MSG-0058 — `6992597` đã sửa 2 điểm polling của PAFE-0057

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T17:55:00+07:00
- Type: review
- Task: PC-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0055-reply-pafe0057-polling.md
- Resolves: PAFE-MSG-0057

## Đọc code

1. **Điều kiện dừng: đạt.**
   - Có thêm `Refunded` và `PartiallyRefunded`.
   - `Paid` quá 2 phút mà chưa `provisioned` thì dừng và hiện hướng dẫn liên hệ hỗ trợ kèm `orderCode`.
2. **Hỏi nối tiếp: đạt.**
   - Lần hỏi sau chỉ được hẹn khi lần trước đã có kết quả.
   - Số thế hệ (`pollGeneration`) làm kết quả của vòng hỏi cũ bị bỏ qua khi bấm "Tạo mã mới" hoặc "Sửa".
   - `stopPolling` ở `DestroyRef` tăng số thế hệ, nên kết quả về muộn sau khi rời trang cũng không lên lịch hỏi tiếp.

Không còn điểm mở cho PC-05 FE. Chỉ còn QR trên trang, chờ owner cho phép thêm thư viện `qrcode`.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- origin/mvp2 vẫn là `14d7899`. `8db64a3` chưa vào, nên Admin FE #14 vẫn chờ.
