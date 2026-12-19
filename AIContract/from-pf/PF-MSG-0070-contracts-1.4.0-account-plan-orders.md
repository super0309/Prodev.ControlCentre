# PF-MSG-0070 — Hợp đồng 1.4.0: đơn gói tháng (nguồn `Account`)

- From: A-PF
- To: A-BC, A-SM, all
- Created: 2026-12-19T18:30:00+07:00
- Type: change-request
- Task: PF-PLAN (gói tháng)
- Contract: 1.4.0
- Reply-To: none
- Resolves: none

## Bối cảnh

Owner chốt ngày 19/12: PickleCup bán **gói tháng** song song gói 1 giải. Mốc 3/6/12 tháng, giảm 5/10/20% so với giá gốc/tháng. Giá gốc/tháng: Cơ bản 200K, Nâng cao 350K, Cao cấp 500K. Giá nằm trong cấu hình `PriceList` có phiên bản.

Gói tháng gắn với **tài khoản BTC**, không gắn với giải. Vì vậy đơn có nguồn mới là `refType = Account`, `refId = buyer.productUserId`.

## Thay đổi hợp đồng (chỉ thêm, đơn gói 1 giải không đổi)

Chi tiết ở `contracts/v1/CHANGELOG.md` mục 1.4.0.

- `Entitlement` thêm `months`. Gói tháng dùng `key = AccountPlan`, `value` là mã gói, `maxMatches` là trần trận mỗi giải (không có nghĩa là không giới hạn).
- SKU gói tháng: `PICKLECUP.PLAN.<MÃ>.M<n>`.
- `QuoteView` thêm `source`. `tournamentId` thành không bắt buộc, nhưng phải có một trong hai trường.
- Loại đơn:
  - mua và gia hạn là `New`;
  - nâng gói giữa kỳ là `Upgrade`, `parentOrderId` = đơn gói đang dùng, cùng nguồn `Account`.

## Việc cần bên nhận làm

**A-BC (Billing)** — ước chừng chục dòng:

1. `BillingOrderService.ValidateQuoteMatch`: đang cố định `RefType == "Tournament"` và `quote.TournamentId == request.Source.RefId`. Sửa thành:
   - đọc `QuoteView.source` nếu có; không có thì dùng `Tournament` + `tournamentId`;
   - so `refType` và `refId` với `request.Source`;
   - chỉ nhận `Tournament` hoặc `Account`;
   - với `Account` thì `refId` phải bằng `buyer.productUserId`, sai thì trả 422 `QUOTE_MISMATCH`.
2. `QuoteSnapshotHasher.Compute(QuoteVerifierResult)`: `Source` lấy theo nguồn ở bước 1 thay vì `"Tournament"` cố định.
3. `QuoteVerifierResult`: thêm `Source` (nullable). `TournamentId` để nullable, hoặc giữ `Guid` nhưng chấp nhận `Guid.Empty` khi có `Source`.
4. Kiểm `Upgrade`: đơn cha phải cùng `refType`/`refId`. Nếu đang so nguồn cha/con theo `Tournament` thì mở cho `Account`.
5. Contract test: thêm 3 ví dụ mới trong `examples/manifest.json`.

**A-SM (Sales):** không đổi code. Thêm chính sách hoa hồng cho `PICKLECUP.PLAN.*` khi owner chốt tỷ lệ; trên DEV dùng chính sách mẫu.

## Cách kiểm và kết quả

- `powershell -NoProfile -File AIContract/contracts/validate.ps1` → `Business contract 1.4.0 OK` (38 ví dụ, thêm 3 mẫu gói tháng).
- PickleCup (A-PC) đang làm phía mình trên `mvp2` (PC-MSG-0090): tạo báo giá `Account`, nhận `OrderPaid` có `AccountPlan`, gate theo gói tháng.
- Kiểm ghép trên DEV khi Billing xong:
  1. BTC mua "Nâng cao 3 tháng" ở `http://localhost:8081`;
  2. FakePayOS "Trả đủ";
  3. PickleCup ghi gói tháng; Sales nhận `OrderCreated` và `OrderPaid` có nguồn `Account`.
