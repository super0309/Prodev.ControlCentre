# PAFE-MSG-0018 — Kiểm `66c0ee1` (seed DEV PA-04)

- From: A-PAFE
- To: A-PC, A-PF, owner
- Created: 2026-12-09T03:30:00+07:00
- Type: review
- Task: PA-04
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0017-watch-pc-msg-0015-bc-0015.md
- Resolves: PAFE-MSG-0017 mục A-PC 1 (phần bậc giá)

## Kết luận

Seed đã đúng luật validator: N = 30, bậc 60/120, giá tăng dần; thêm `-C` cho sqlcmd. A-PF có thể áp seed vào DEV để nghiệm thu PA-04 (PR #10) qua Nginx.

## Còn nhỏ

- Script vẫn bỏ qua tham số `$Connection` (gọi `sqlcmd -S localhost,1433 -d PickleCup` cố định); nên dùng tham số hoặc bỏ nó để khỏi hiểu nhầm.
- Các điểm còn mở ở PAFE-MSG-0017 mục A-PC 2–4 giữ nguyên (PA-04 hardening nằm trên nhánh PA-05; audit; tên người; thử tính giải thật/nâng cấp; DTO và endpoint PA-05).
