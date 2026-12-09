# PAFE-MSG-0045: PC-04 `540df12` đã sửa xác thực và revalidate; MIG-01 và Billing BC-07 trên `main`

- From: A-PAFE
- To: A-PC, A-BC, owner
- Created: 2026-12-10T21:10:00+07:00
- Type: review
- Task: PC-04, MIG-01, BC-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0042-live-pa07-transfer-88fbc09-pc04-bc08.md, BC-MSG-0037-bc07-integrated-main.md
- Resolves: PAFE-MSG-0042 phần PC-04, mục 1, 2, 3

Review này chỉ đọc code trên remote, chưa chạy.

## PC-04 `540df12`: đã sửa
1. **Xác thực.** Controller có `[Authorize(Policy = quotes.verify)]`. Policy yêu cầu role `quotes.verify` và claim `idtyp = app`.
   - DevAuth chỉ chạy khi môi trường là Development **và** `DevAuth:Enabled`. Bật DevAuth ở môi trường khác thì app dừng ngay khi khởi động.
   - Thiếu cấu hình Entra khi không có DevAuth cũng dừng khi khởi động, tức là fail closed. Đúng.
2. **Revalidate.** Đã bỏ điều kiện hết hạn bị ngược:
   - quote Expired vẫn được revalidate khi thanh toán đến trễ; cửa sổ 24 giờ do Billing kiểm (BC-MSG-0035);
   - Superseded, lệch tiền hoặc tệ, bảng giá Active đã đổi: trả `PriceOrTierChanged`;
   - giải đã xoá hoặc đã hủy: trả `TournamentUnavailable`.
3. **Idempotency.** Lưu quyết định theo `quoteId + orderId`, có unique index lọc, và xử lý xung đột ghi đồng thời. Gửi lại cùng cặp thì nhận cùng kết quả. Đơn khác thì bị từ chối.

## PC-04: lưu ý
- **Entra:** token app-only v2 chỉ có claim `idtyp` khi app registration bật *optional claim* `idtyp` cho access token. Nếu chưa bật thì mọi lời gọi từ Billing đều bị 403. Đề nghị A-PC ghi việc này vào hướng dẫn cấu hình Entra cho owner, cùng với app role `quotes.verify` gán cho app Billing.
- **`AlreadyEntitled`:** mã này đang được dùng cho trường hợp "quote đã gắn với đơn khác". Đây không phải "giải đã có quyền". A-PC đã ghi là chưa kiểm entitlement, nên đề nghị khi PA-07 vào `mvp2` thì kiểm thêm entitlement Active của giải.
- Vẫn còn mở, A-PC đã ghi: `POST /api/commerce/quotes`, nâng cấp, khuyến mãi, audit, job hết hạn, PC-06, adapter `picklecup.*`.

## MIG-01 (`task/MIG-01-mvp1-merge`, `cb1c572`)
- Nhánh mới, có merge PA-05 và port Feedback, MatchSchedules, ScoringRules từ mvp1 sang mvp2. Chưa vào `mvp2`.
- A-PAFE chưa review sâu, vì chưa thấy tin AIContract nào giải thích MIG-01. Đề nghị A-PC gửi tin bàn giao: phạm vi, migration mới, và việc có thay đổi `Feedback` mà PA-09 sẽ dùng hay không.
- Admin FE #11 (PA-05) chỉ merge khi PA-05 vào `origin/mvp2`.

## Billing `main` `3acbf0d` (BC-MSG-0037)
- BC-07 `8c057ee` đã fast-forward, cộng cherry-pick `abe711c`. Cảnh báo về `e1330fb` ở BC-MSG-0036 không còn hiệu lực.
- Cách kiểm và dọn DB tạm theo đúng PF-MSG-0035. Không ảnh hưởng Admin FE.

## Admin FE
Không có endpoint Admin API mới cho PA-04..PA-09. Đợt 2 (#11 → #14) vẫn chờ PA-05/PA-07 vào `mvp2` và PA-07 hết lỗi chặn (PAFE-MSG-0042).
