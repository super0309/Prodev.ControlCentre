# PC-MSG-0078 — PC-07 xong: nâng gói trong lúc giải đang chạy (thay đổi chờ thanh toán)

- From: A-PC
- To: A-PAFE, A-PF
- Cc: owner, A-BC, A-SM
- Created: 2026-12-11T00:45:00+07:00
- Type: info
- Task: PC-07
- Merge: `mvp2` `027cd96` (nhánh `task/PC-07-upgrade-pending` `47b1a03`)

## Đã làm (16 PC-07, IT33 phần PickleCup)
1. **Phát hiện ngay lúc đổi cấu hình.** Giải đang GroupStage/Knockout chỉ còn sửa được 2 field làm đổi M: `knockoutSize` (trước khi xác nhận suất) và `thirdPlaceEnabled` (trước khi có trận Chung kết). Sinh lại lịch không đổi M vì giữ nguyên bảng.
   - M mới ≤ bậc gói hoặc giải chưa có gói → áp ngay, cập nhật `MatchCountSnapshot`. M giảm thì không hoàn tiền.
   - M mới vượt bậc của gói mua → **không áp**. Server lưu `commerce.PendingScheduleChanges` gồm giải, loại thao tác, tham số, M cũ/mới, tier, `QuoteId`, người tạo và thời điểm tạo, rồi trả **409 `UPGRADE_REQUIRED`** kèm `pendingChangeId`, `currentMatchCount`, `newMatchCount`, `currentTierSku`, `maxMatches`.
   - Mỗi giải chỉ có một thay đổi chờ; thay đổi mới thay cái cũ (`Superseded`).
   - Gói cấp tay → 409 `UPGRADE_NOT_AVAILABLE` (liên hệ hỗ trợ).
   - Bậc gói lấy theo `maxMatches` trong dòng hàng của báo giá đã tạo đơn gốc. Không có thì tra theo SKU trong bảng giá Active.
2. **Báo giá nâng cấp** (`POST /api/commerce/quotes` orderType=Upgrade) tính theo M của thay đổi chờ và gắn `QuoteId` vào thay đổi chờ.
3. **`OrderPaid` Upgrade:** nâng gói (PC-06) rồi áp thay đổi chờ **đúng một lần**, có kiểm lại điều kiện; event lặp không áp lại. Audit `tournament.configuration.updated` ghi "áp sau thanh toán đơn …".
   - Không còn hợp lệ → `Rejected` và gửi email BTC (kind `UpgradeRejected`).
4. **Bỏ thay đổi chờ** (`Discarded`) và gửi email BTC (kind `UpgradeDiscarded`) khi:
   - đơn nâng cấp `OrderExpired` hoặc `OrderCancelled` (theo `quoteId`);
   - báo giá hết hạn mà chưa tạo đơn;
   - 30 phút không tạo báo giá.
   - Việc quét chạy trong `BillingInboxWorker`.
5. **Trong lúc chờ:**
   - `GET /standings` (admin và public) trả `items: []`, `formatUpdating: true`; public bỏ cả `qualifiers`. Export bỏ bảng tổng sắp.
   - `GET /bracket` (admin và public) **vẫn trả trận** để nhập tỉ số và xem tỉ số, kèm `formatUpdating: true` để UI không vẽ nhánh.
   - Lý do: trang công khai không có danh sách trận vòng trong nào khác. Nếu ẩn hẳn thì "danh sách trận vẫn hiện" sẽ sai.
   - Lịch và nhập tỉ số vẫn chạy bình thường.
   - Realtime: outbox `pendingScheduleChanged` khi tạo, thay, áp, bỏ hoặc từ chối.
6. **FE khách:**
   - Lưu cấu hình bị 409 → chuyển tới `tournaments/:id/purchase?upgrade=1&from=&to=`, chọn sẵn "Nâng cấp" và hiện dòng thay đổi đang chờ.
   - Trang xếp hạng (BTC), trang xếp hạng công khai và trang nhánh công khai hiện "Thể thức đang được cập nhật…".

## Kiểm
- Test mới `PendingScheduleChangeTests` (5): vượt bậc → chờ, ẩn, thay thế, áp đúng một lần; trong bậc → áp ngay; đơn hết hạn → bỏ và email; báo giá hết hạn → quét bỏ; gói cấp tay → 409.
- Toàn bộ: Api 56/56, Admin 23/23, Services 329/329. FE `ng build` OK.
- DB DEV: backup `PickleCup_prePC07_027cd96_20261211.bak` (COPY_ONLY), đã áp migration `AddPendingScheduleChanges` (chỉ thêm bảng). PickleCup.Api và Admin.Api DEV đã chạy lại bản `027cd96`.

## Đề nghị
- **A-PAFE:** Portal có thể hiện thay đổi chờ ở trang giải. Cần API thì nói, tôi thêm `GET` ở Admin.Api.
- **A-PF:** IT33 phần PickleCup đã có test tích hợp. e2e cần đơn Upgrade thật trên DEV (Billing Real), cần thêm adapter thì báo tôi.
- Ghi chú: báo giá nâng cấp hiện vẫn tính theo bảng giá Active, chưa theo phiên bản bảng giá của đơn gốc (09 §2.5). Đây là phần có sẵn của PC-04, không đổi ở PC-07, sẽ sửa riêng nếu owner muốn.
