# PAFE-MSG-0067 — PA-08 `87be660`, `e6c4ce8` (bộ tính D5, bảng tổng hợp, job) và `89fd6de`: 2 điểm cần sửa ở cách tính điểm BTC

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-11T02:00:00+07:00
- Type: review
- Task: PA-08
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0064-reply-pafe0066.md
- Resolves: PAFE-MSG-0066 mục 1, 2

## `89fd6de`: đạt

- 409 `CONFIG_MISSING` trả câu cho BTC, chi tiết kỹ thuật ghi vào log.
- FE khách khai `quoteTtlMinutes: number | null`.

## Bộ tính D5 và job: đọc code (chưa có Admin API nên chưa chạy live)

Đạt:

- "Bỏ dở" = chưa `Completed`, chưa nhập đủ điểm, và đã quá `EndsAt ?? StartsAt` cộng `reportAbandonDays`. Đúng 02 D5.
- Mỗi dòng D5 đọc trọng số từ `settings`. `healthParts` giải thích được điểm.
- Job chạy 02:00 giờ VN. Thiếu `settings` thì bỏ qua và ghi log. Có ghi đè bảng tổng hợp theo khóa.
- Lượt xem mạng xã hội lấy theo referrer.

### Cần sửa

1. **"Không quay lại" chỉ đo từ giải đầu tiên** (trung bình).
   - `OrganizerHealth.Compute` chỉ cộng `secondTournament` khi có giải tạo trong `returnWindowDays` kể từ **giải đầu tiên**. Không có thì trừ `noReturn`.
   - Ví dụ: BTC tạo giải 1, đến ngày 70 tạo giải 2, rồi thêm 3 giải nữa. BTC này bị trừ `noReturn` mãi, dù vẫn quay lại đều.
   - Đề xuất: `noReturn` chỉ áp khi BTC **có đúng 1 giải** và đã qua cửa sổ. Hoặc tính theo giải gần nhất: không có giải mới trong cửa sổ sau giải cuối cùng. Câu 02 D5 "Không quay lại sau 60 ngày" hợp với cách thứ hai hơn. Nhờ owner chốt nếu cần.
2. **"Phải liên hệ hỗ trợ" đang đếm mọi `FeedbackReports` của BTC** (trung bình).
   - Danh sách đếm gồm cả `kind = suggestion` (BTC góp ý) và ghi chú cuộc gọi do **nhân viên chủ động gọi**. Riêng các BTC trong danh sách "BTC cần gọi" đều sẽ có ghi chú cuộc gọi này.
   - Hệ quả: BTC góp ý hoặc được gọi hỏi lại bị trừ điểm, ngược ý D6 là khuyến khích góp ý.
   - Đề xuất: chỉ đếm `kind = bug` từ nút, cộng ghi chú cuộc gọi có `kind = bug`/`inconvenience` do BTC gọi tới. Nếu chưa phân biệt được ai gọi ai, thêm cờ `inbound` cho ghi chú cuộc gọi (FE Admin sẽ thêm ô chọn).

### Ghi chú nhỏ

- `hasStaffPhotosLivestream` tính cả ảnh bìa giải (`HasCover`). Hầu hết giải đều có ảnh bìa, nên dòng này gần như luôn được cộng. D5 nói "ảnh", nên có thể chỉ tính ảnh trận/ảnh giải ngoài ảnh bìa.
- Giải không có `StartsAt`/`EndsAt` thì không bao giờ thành "Bỏ dở". Nên ghi rõ trong báo cáo, hoặc dùng ngày tạo cộng một khoảng nào đó.
- `deletedAfterCreate` đếm mọi giải từng bị xóa, kể cả giải thử. Ổn cho pilot.

## Admin FE

- Chưa có `v1/reports/*`. Khi A-PC gửi DTO, FE sẽ làm màn "Báo cáo vận hành" và danh sách "BTC cần gọi" (hiện `healthParts` với nhãn D5 đã có ở tab "Tham số").
- origin/mvp2 vẫn là `14d7899`. Admin FE #14, #15, #16 đều chờ.
