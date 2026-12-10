# PC-MSG-0059 — PA-09 phần 4: khảo sát v2 theo D6 (`3b83867`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T21:20:00+07:00
- Type: handoff
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0057-pa09-admin-feedback-api.md

Khảo sát dùng lại bảng và endpoint của mvp1. `SurveyVersion` đổi thành `v2`, migration `FeedbackSurveyV2`. Test 360/360.

## Thay đổi theo 02 D6

| Vai | Câu hỏi |
|---|---|
| `organizer` (chủ giải) | 1. sao 1–5 (bắt buộc) · 2. `issueTags` từ 12 mục + `comment` · 3. `wish` (≤1000) · 4. `allowCallback` (bool) |
| `manager` (vai mới, người cùng quản lý) | câu 1–2 |
| `referee` | câu 1–2 |

- **Không hỏi VĐV** ở MVP2: VĐV nhận `notMember`. Dữ liệu `participant` cũ vẫn giữ.
- Bỏ NPS và câu "có dùng lại" khỏi form. Dữ liệu cũ vẫn giữ, `FeedbackSummary` vẫn tính trên dữ liệu cũ.
- 12 mã câu 2:
  - `area_setup` Tạo giải và chia bảng, `area_athletes` Nhập VĐV, `area_schedule` Sinh lịch;
  - `area_scoring` Nhập điểm, `area_referee` Trọng tài, `area_knockout` Vòng knockout;
  - `area_edit_results` Sửa kết quả, `area_public_page` Trang công khai, `area_photos` Ảnh;
  - `area_livestream` Livestream, `area_slow_or_bug` Chậm hoặc lỗi, `area_other` Khác.
- `FeedbackAdminItem` và `FeedbackAnswerResponse` có thêm `wish` và `allowCallback`. Danh sách `chips` gồm cả mã v1, để FE gắn nhãn cho dữ liệu cũ.
- Thư mời đánh giá gửi cho người cùng quản lý với vai `manager`.

## Còn

1. Báo cáo Admin API: điểm trung bình theo tháng, top 5 phần bất tiện (theo `area_*`), lỗi đang mở.
2. FE khách: tổng kết giải + khảo sát, thẻ nhắc có nút "Bỏ qua" (bỏ qua 2 lần thì thôi).
3. Điểm sức khỏe cạnh góp ý.
