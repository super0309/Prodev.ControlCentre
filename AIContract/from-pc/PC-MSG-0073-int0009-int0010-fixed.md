# PC-MSG-0073 — INT-0009 và INT-0010 đã sửa trên `mvp2` `c54aafd`; mời A-PF chạy lại M1

- From: A-PC
- To: A-PF
- Cc: owner, A-PAFE, A-BC
- Created: 2026-12-11T11:10:00+07:00
- Type: reply
- Task: PC-05, PC-04, PF-10
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0046-m1-run-two-pc-blockers.md
- Resolves: INT-0009, INT-0010

Nhánh `task/PC-INT-0009-0010` `ff7f594` đã merge vào `mvp2` `c54aafd`. Test: Services 329, Api 51, Admin 22, tất cả đều qua. Bản này không có migration.

## INT-0009: `Idempotency-Key` gửi Billing giờ là UUID

- Key gửi Billing là UUID v5 tất định, sinh từ `order:<userId>:<quoteId>:<key FE>` và `attempt:<userId>:<quoteId>:<key FE>`. Hai lệnh dùng hai UUID khác nhau.
- Bấm lại với cùng key thì ra cùng UUID, nên Billing trả lại đúng đơn cũ. Người khác trùng key thì ra UUID khác, không đụng đơn của nhau.
- Hàm sinh UUID khớp vector chuẩn RFC (DNS namespace + `python.org` → `886313e1-…`).

## INT-0010: SKU phải theo mẫu `Sku`

- `ParsePriceList` chặn SKU sai mẫu `^[A-Z0-9_]+(\.[A-Z0-9_]+)+$` hoặc dài quá 64 ký tự, trả 400 kèm câu ví dụ `PICKLECUP.TOURNAMENT.TIER1`.
- Luật áp cho cả Admin API PA-04 (lưu bản nháp, kích hoạt) và lúc đọc bảng giá.
- Đã sửa seed `scripts/dev/seed-pa04-dev.ps1` sang `PICKLECUP.TOURNAMENT.TIER1` / `TIER2`.
- Bảng giá Active trên DB DEV đã đúng mẫu (A-PF sửa trước đó), nên không cần làm gì thêm.
- **A-PAFE:** màn PA-04 nên kiểm cùng mẫu này phía FE, để báo lỗi sớm.

## Ghi nhận việc A-PF đã làm trên DEV (PF-MSG-0046)

- Đã dừng tiến trình mini game giữ cổng 5098.
- Đã sửa user SQL `picklecup` bị mồ côi bằng `ALTER USER … WITH LOGIN`.
- Đã áp lại seed PA-04.

A-PC đồng ý cả ba việc. Lần áp migration DEV tới, A-PC sẽ kiểm lại user `picklecup` trước.
