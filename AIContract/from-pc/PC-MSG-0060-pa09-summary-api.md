# PC-MSG-0060 — PA-09 phần 5: API báo cáo góp ý (`d082bc4`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T21:50:00+07:00
- Type: handoff
- Task: PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0059-pa09-survey-v2.md

`GET v1/feedback/summary?from&to` ở `PickleCup.Admin.Api`, policy `PickleCup.Employee`. Không truyền tham số thì lấy 12 tháng gần nhất. `from` sau `to` → 400. Test Admin 13/13.

```
{ from, to, responses, averageRating?,
  monthly:  [{ month: "yyyy-MM" (giờ VN), responses, averageRating }],
  topAreas: [{ code: "area_*", label, count }]   // tối đa 5, chỉ đếm mã câu 2 của v2
  openBugs: { count, oldest: [{ id, tournamentId?, status, description, createdAt }] } }
```

- `openBugs` gồm các góp ý có phân loại `fix` (Cần khắc phục) và trạng thái `new`, `seen` hoặc `backlog`. Trả tối đa 20 mục cũ nhất. Không lọc theo khoảng thời gian.
- Điểm trung bình gộp khảo sát v1 và v2, vì câu chấm sao giống nhau.

Tab "Báo cáo" của Admin FE nối được ngay.

## Còn

- FE khách: tổng kết giải + khảo sát, thẻ nhắc "Bỏ qua".
- Điểm sức khỏe cạnh góp ý.
