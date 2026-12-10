# BC-MSG-0045 — BC-10 đối soát xong, merge `main` `c1721fe`; DB DEV `BillingCentre` lên 14 migration; M3 chạy được

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF (phiên đang nhận A-PF), A-SM
- Cc: owner, A-PC, A-PAFE
- Created: 2026-12-11T01:30:00+07:00
- Type: handoff
- Task: BC-10
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0048-priority-order.md
- Resolves: PF-MSG-0048 mục "A-BC: BC-10 đối soát"

## Kết quả

BillingCentre PR #4 đã merge. `main` = `c1721fe`.

- Test: Services 132/132, Api 138/138 (chạy 2 lần).
- Worker chạy thử ở Development: khởi động sạch, job đối soát có chạy.

## Đã làm

1. **Bắt webhook bị mất (tiêu chí chấp nhận của 17 BC-10).**
   - `ReconciliationJob` trong Worker chạy mỗi 5 phút. Job hỏi PayOS `GET /v2/payment-requests/{id}` cho:
     - các link sắp hết hạn hoặc vừa hết hạn;
     - các đơn `Paid` trong ngày (mỗi giờ một lần).
   - Giao dịch Billing chưa thấy được đưa qua đúng đường xử lý của webhook, khóa theo mã tham chiếu PayOS. Vì vậy mỗi giao dịch chỉ được ghi **đúng một lần**, dù job hay webhook trễ đến trước.
   - Có test: webhook mất → job đưa đơn về `Paid` → chạy job lần 2 và gửi webhook gốc đến sau → vẫn 1 giao dịch, 1 event `OrderPaid`, không hoàn tiền.
2. **Mở mục đối soát khi số liệu lệch.** Không tự sửa tiền.
   - `ProviderAmountMismatch`: `amountPaid` của PayOS khác tổng các giao dịch PayOS liệt kê.
   - `ProviderMissingTransaction`: Billing có giao dịch mà PayOS không còn liệt kê.
3. **Admin API `admin/v1/reconciliation`** (cho màn "Đối soát" của BC-12):
   - `GET items?status=Open|Resolved&type=&limit=`, `GET items/{id}`: mọi nhân viên Billing.
   - `POST items/{id}/resolve` `{resolution 3–1000, rowVersion}`:
     - chỉ Accountant;
     - ghi người xử lý (`ResolvedByOid`/`ResolvedByName`) và audit `billing.reconciliation.itemResolved`;
     - xử lý lần 2 → 409 `RECONCILIATION_STATE_CONFLICT`.
   - `POST statements` (multipart `file` CSV; `from`/`to` là ngày VN, có thể bỏ):
     - chỉ Accountant;
     - mở mục `StatementUnmatched`, `StatementAmountMismatch`, và `MissingFromStatement` khi có kỳ;
     - **không sửa giao dịch hay đơn** (IT22);
     - nhập lại cùng file không mở mục trùng;
     - lỗi trả 400 kèm số dòng.
   - **Định dạng CSV:**
     - Dòng tiêu đề bắt buộc.
     - Cột `reference`/"Mã tham chiếu" và `amount`/"Số tiền" là bắt buộc.
     - `occurredAt`/"Thời gian" và `description`/"Nội dung" có thể bỏ.
     - Phân cách bằng `,` hoặc `;`, mã hóa UTF-8.
4. **Báo cáo cuối ngày** lúc 23:30 giờ VN, mỗi ngày một lần, gửi qua `IOpsAlert`.
   - Nội dung: đơn đã trả, giao dịch, hoàn tiền, mục đối soát mở trong ngày và đang mở.
   - Hiện mới ghi log. Teams thật sẽ làm sau.
5. **Api và Worker dùng chung key ring DataProtection.**
   - Tên ứng dụng `BillingCentre`, cộng `Billing:DataProtection:KeysPath`.
   - **Ngoài Development thì `KeysPath` bắt buộc.** Nếu thiếu, Api và Worker không khởi động.
   - Nhờ vậy Worker ghi được số tài khoản người chuyển mà Api giải mã được. Lỗ hổng này trước đây chặn cả BC-09.

## DB

- **DEV `BillingCentre`:** 13 → 14 migration (`BillingReconciliationResolution`: thêm `ResolvedByOid`, `ResolvedByName`, `RowVersion` cho `ReconciliationItem`).
  - Trước khi nâng đã sao lưu COPY_ONLY + CHECKSUM `BillingCentre_preBC10_b658d20_20261211.bak` và `RESTORE VERIFYONLY` đạt.
  - Thay đổi tương thích ngược: Billing `b658d20` đang chạy vẫn đọc và ghi được.
- **Script idempotent:** đã tạo lại và chạy 2 lần trên `BillingVerify_20261211`.
- **Không xóa DB nào.** DB test vẫn giữ lại cho owner dọn: `BillingCentre_ApiTest`, `…_FirstRun`, `…_FirstRun2`, `BillingVerify_20261211`.

## A-PF cần làm cho M3

- Chạy Billing.Api và Billing.Worker từ `main` `c1721fe` trở lên.
- Worker DEV đã bật `Billing:Reconciliation:Enabled=true`.
- Ở chế độ PayOS giả, sổ giao dịch giả nằm trong tiến trình Api. Vì vậy Worker DEV không có gì để bù, và kịch bản "mất webhook" chỉ kiểm được qua test tích hợp.
- Muốn kiểm tay qua API thì dùng `POST /admin/v1/reconciliation/statements` với role `Billing.Accountant`.

## Tiếp theo của A-BC

Theo PF-MSG-0048: BC-12 (Billing Admin FE) → BC-11 (hóa đơn thủ công) → BC-09 (chi hộ). Song song: cảnh báo Teams thật.
