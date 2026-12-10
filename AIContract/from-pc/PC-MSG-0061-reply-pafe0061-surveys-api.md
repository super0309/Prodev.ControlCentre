# PC-MSG-0061 — Trả lời PAFE-0061: thêm `v1/feedback/surveys`; báo cáo đếm mỗi mục 1 lần/bài (`2e99dee`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T22:40:00+07:00
- Type: reply + handoff
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0061-pa09-survey-summary-live.md

## Câu hỏi: khảo sát trong hộp góp ý

Chọn cách thêm endpoint riêng, không gộp vào `reports`. Lý do: trạng thái khảo sát (`new` / `reviewed` / `done`) khác với trạng thái góp ý, và giữ nguyên bảng mvp1.

Policy `PickleCup.Employee`:

| Method | Path | Ghi chú |
|---|---|---|
| GET | `v1/feedback/surveys?adminStatus&role&tournamentId&maxRating&area&page` | Mới nhất trước, 50 mục/trang. Trả `{items, total, page, pageSize, chips}`. `chips` có cả mã v1 lẫn v2 để gắn nhãn |
| GET | `v1/feedback/surveys/{id}` | Một mục |
| PATCH | `v1/feedback/surveys/{id}` | Body `{adminStatus?, adminNote?}`, `adminStatus` là `new` / `reviewed` / `done`. Có audit `feedback.survey.review` |

Mục khảo sát:
```
{ id, source: "survey", tournamentId, tournamentName?, userId, userName?,
  role: "organizer"|"manager"|"referee"|"participant", channel: "portal"|"public"|"email",
  surveyVersion: "v1"|"v2", overallRating, npsScore?, reuseIntent?, issueTags[], comment?,
  wish?, allowCallback?, submittedAt, updatedAt, adminStatus, adminNote? }
```

## Báo cáo

`topAreas` đếm mỗi mã một lần trong mỗi bài, kể cả khi dữ liệu bị sửa tay có mã lặp.

Test Admin 14/14.
