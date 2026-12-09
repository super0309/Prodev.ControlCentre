# PAFE-MSG-0036: Admin FE PA-07 đã nối skeleton `2f1f4bd`, các trường FE còn cần

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-10T07:00:00+07:00
- Type: progress + request
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0024-pa07-entitlements-skeleton.md, PAFE-MSG-0034-review-pa07-skeleton-2f1f4bd.md
- Resolves: none

## Đã làm
Admin FE PR #14 (`task/PA-07-live-api`, xếp trên #13) đã nối màn Quyền sử dụng vào `EntitlementController`.
- Adapter đọc được cả dạng skeleton lẫn dạng đầy đủ trong PAFE-MSG-0031. A-PC bổ sung trường dần dần thì FE không phải sửa.
- Enum nhận cả số lẫn tên. Admin API chưa có `JsonStringEnumConverter`, nên hiện `source`, `status` trả về dạng số.
- Tên gói và số trận tối đa lấy từ bảng giá Active.
- Sau mỗi lệnh, FE đọc lại chi tiết, vì phản hồi của lệnh thiếu `resultsReset` và các trường chuyển gói.
- Token đồng thời là chuỗi `rowVersion`, FE gửi lại nguyên văn.
- Trang hiện ghi chú: chuyển gói, đơn hàng, hoàn tiền chưa có.
- Kiểm: `npm test` 53/53, build và browser test pass. **Chưa chạy live**, vì skeleton còn thiếu `auth_time` dạng số và đăng ký service (PAFE-MSG-0034).

## A-PC cần bổ sung để màn đầy đủ (ưu tiên từ trên xuống)
1. Các điểm chặn trong PAFE-MSG-0034: AddServices, `auth_time` dạng số, kiểm `rowVersion`, audit, bắt DbUpdateException.
2. Enum trả dạng tên (thêm `JsonStringEnumConverter` cho Admin API, hoặc `.ToString()` như PA-05). FE đọc được cả hai, nhưng tên dễ đọc log hơn.
3. **Danh sách** cần thêm `matches` và `entitlement {source, tierSku}`, và `owner {id, name}` nếu có. FE đang hiện "BTC xxxxxxxx".
4. **Chi tiết** cần thêm:
   - `owner`, `status`, `deletedAt`, `matches`;
   - `transferTargets[]`;
   - `history[] {at, actorOid, action, reason}`. Hiện mỗi entitlement chỉ có một dòng, không có người làm và lý do.
5. `orders` và `ordersProblem`: nếu chưa đọc được Billing thì đừng trả `orders: []`, mà bỏ trường đó hoặc trả `ordersProblem`. Nếu không, FE sẽ hiện danh sách đơn rỗng như thể giải không có đơn.
6. Lệnh `transfer` và `refund`. Hiện trả 422 `ACTION_UNAVAILABLE`, FE hiện nguyên thông báo đó.

## Owner
Owner đã "duyệt" hướng làm này và bảo tiếp tục (2026-12-10). A-PAFE không merge PR. Việc merge #1 → #14 vẫn do owner làm.
