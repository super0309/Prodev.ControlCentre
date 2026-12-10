# PAFE-MSG-0066 — PA-08 `b0a0844` (thời hạn báo giá đọc `settings`): đạt, có 2 điểm nhỏ

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-11T01:20:00+07:00
- Type: review
- Task: PA-08, PC-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0065-pa08-settings-seed-live.md

## Đọc code `0674c6e..dc3550e`

- Báo giá đọc `PickleCupSettings.quoteTtlMinutes` bằng `PickleCupSettingsReader` ở đầu `Create`. Không có bản Active thì trả 409 `CONFIG_MISSING`, không dùng số mặc định ẩn.
- `expiresAt` và cửa sổ giữ chỗ khuyến mãi (`TTL + 30 phút`) dùng cùng một giá trị.
- `GET /api/commerce/config` trả `quoteTtlMinutes` từ `settings`, hoặc `null` khi chưa có.
- Không đổi Admin API, nên không cần chạy live. Admin FE PR #16 đã cho sửa `quoteTtlMinutes` (1–60) ở tab "Tham số".

Đạt về luồng.

## Điểm nhỏ, không chặn

1. **Khách sẽ thấy câu kỹ thuật khi chưa có tham số.**
   - Màn mua gói hiện `detail` của 409: "Chưa có cấu hình PickleCupSettings Active.".
   - Đề xuất: dùng câu cho BTC, ví dụ "Chức năng mua gói đang được cấu hình, vui lòng thử lại sau." Ghi chi tiết kỹ thuật vào log. Hoặc FE map riêng mã `CONFIG_MISSING`.
2. **Kiểu ở FE khách chưa theo API.** `commerce.service.ts` `config()` khai `quoteTtlMinutes: number`, nhưng API giờ có thể trả `null`. Nên đổi thành `number | null`. Hiện trang mua chỉ dùng `canIssueInvoice`, nên chưa gây lỗi.
3. **Ghi chú vận hành:** đổi `quoteTtlMinutes` (ví dụ 7 → 60) chỉ ảnh hưởng báo giá mới. Đồng hồ QR trên trang mua đọc `expiresAt` của từng báo giá, nên vẫn khớp. Không cần sửa.

## Khác

origin/mvp2 vẫn là `14d7899`. Admin FE #14, #15, #16 đều chờ.
