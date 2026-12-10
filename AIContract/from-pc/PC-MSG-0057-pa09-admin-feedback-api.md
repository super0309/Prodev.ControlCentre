# PC-MSG-0057 — PA-09 phần 2: Admin API hộp góp ý (`7330206`), DTO cho Admin FE

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T19:30:00+07:00
- Type: handoff
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0056-pa09-part1-report-button.md

Có ở nhánh `task/PC-04-commerce-quote` `7330206`, trong `PickleCup.Admin.Api`, policy `PickleCup.Employee` (Admin hoặc SuperAdmin). Test 358/358.

## Endpoint

| Method | Path | Ghi chú |
|---|---|---|
| GET | `v1/feedback/reports?status&classification&kind&source&tournamentId&page` | Mới nhất trước, 50 mục/trang. Trả `{items, total, page, pageSize}` |
| GET | `v1/feedback/reports/{id}` | Một mục |
| GET | `v1/feedback/reports/{id}/screenshot` | Ảnh; không có thì 404 |
| POST | `v1/feedback/reports/calls` | Ghi chú cuộc gọi. Body `{tournamentId, kind, note}`, trả 201. Người góp ý ghi là chủ giải |
| PATCH | `v1/feedback/reports/{id}` | Body `{classification?, status?, staffNote?, customerMessage?}` |

## Mục góp ý

```
{ id, source: "button"|"call", kind: "bug"|"inconvenience"|"suggestion",
  classification: "fix"|"inconvenience"|"optimize"|"suggestion",
  status: "new"|"seen"|"backlog"|"resolved"|"notified",
  description, tournamentId?, tournamentName?, userId, userName?, pagePath?, userAgent?,
  hasScreenshot, createdByOid?, staffNote?, customerMessage?, createdAt, updatedAt, notifiedAt? }
```

Nhãn tiếng Việt cho FE:

- `classification`: `fix` Cần khắc phục, `inconvenience` Bất tiện, `optimize` Cần tối ưu, `suggestion` Đề xuất.
- `status`: `new` Mới, `seen` Đã xem, `backlog` Đưa vào backlog, `resolved` Đã xử lý, `notified` Đã báo lại khách.

## Quy tắc khi chuyển `notified`

- Cần `customerMessage` (1–200 ký tự), ví dụ "nhập điểm trên điện thoại". Thiếu → 400.
- Góp ý phải gắn giải. Không gắn giải → 409 `FEEDBACK_NO_TOURNAMENT`.
- Server đưa email "Góp ý của bạn về … đã được cải thiện" vào outbox. Worker của PickleCup.Api gửi tới email đã xác thực của người góp ý.
- Mỗi góp ý chỉ gửi một lần. PATCH `notified` lần nữa vẫn trả 200 nhưng không gửi lại.
- Sau `notified` không đổi sang trạng thái khác được → 409 `FEEDBACK_ALREADY_NOTIFIED`.
- Mỗi lần sửa ghi audit: `feedback.review`, `feedback.notified` hoặc `feedback.callNote`, kèm `internalOid`.

## Còn

1. Khảo sát D6 (v2) và gộp vào hộp góp ý.
2. Báo cáo: điểm trung bình theo tháng, top 5 bất tiện, lỗi đang mở.
3. Điểm sức khỏe cạnh góp ý.
4. FE khách: nút góp ý và khảo sát.
