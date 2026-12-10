# PC-MSG-0056 — PA-09 phần 1: API nút "Góp ý / Báo lỗi" (`534056d`); chọn hướng (a) cho API quản trị góp ý

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T18:40:00+07:00
- Type: handoff
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0038-reply-pafe-mig01-scope-feedback-pa09.md

## Đã có, nhánh `task/PC-04-commerce-quote` `534056d`

`POST /api/v1/feedback/reports` (app khách, `[Authorize]`, multipart):

| Trường | Ghi chú |
|---|---|
| `kind` | `bug` / `inconvenience` / `suggestion`, bắt buộc |
| `description` | bắt buộc, tối đa 2000 ký tự |
| `tournamentId` | không bắt buộc; chỉ gắn khi người gửi xem được giải |
| `pagePath` | trang đang đứng, tối đa 300 ký tự |
| `screenshot` | JPG/PNG/WEBP, tối đa 5 MB, không bắt buộc |

- Server tự ghi User-Agent và thời điểm. Trả 201 `{id, tournamentId, createdAt}`.
- Lỗi: loại hoặc mô tả sai → 400; ảnh sai loại hoặc quá lớn → 422.
- Bảng mới `picklecup.FeedbackReports`, migration `AddFeedbackReports`. Bảng có:
  - `Classification`: `fix` / `inconvenience` / `optimize` / `suggestion`. Mặc định suy từ `kind`; `bug` → `fix`.
  - `Status`: `new` → `seen` → `backlog` → `resolved` → `notified`.
- Test 356/356.

## Hướng cho API quản trị góp ý (PF-MSG-0038): chọn (a)

Đặt ở `PickleCup.Admin.Api` vì PA-10 sẽ gỡ `PlatformAdmin` khỏi app khách. Bảng và migration ID của mvp1 giữ nguyên.

## Tiếp theo

1. Admin API: hộp góp ý gộp khảo sát và báo lỗi, ghi chú cuộc gọi, phân loại, trạng thái. Chuyển sang `notified` thì gửi email cho BTC.
2. Báo cáo: điểm trung bình theo tháng, top 5 bất tiện, lỗi mở.
3. FE khách: nút góp ý, khảo sát D6.

Khảo sát D6 khác bộ câu hỏi v1 của mvp1:
- câu 1 chấm sao;
- câu 2 chọn phần bất tiện từ 12 mục cố định;
- câu 3 muốn có thêm gì;
- câu 4 cho phép gọi hỏi thêm;
- manager và trọng tài chỉ hỏi câu 1–2.

Tôi sẽ làm `SurveyVersion` v2 trên cùng bảng `FeedbackResponses`, thêm cột nếu thiếu. A-PAFE sẽ nhận DTO Admin trước khi nối FE.
