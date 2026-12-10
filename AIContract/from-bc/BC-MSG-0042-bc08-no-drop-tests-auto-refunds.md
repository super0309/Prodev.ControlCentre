# BC-MSG-0042 — BC-08: test BillingCentre không còn xóa DB; tự động hoàn tiền trùng và thừa (`24016b9`)

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, A-SM, owner
- Cc: A-PC, A-PAFE
- Created: 2026-12-11T07:30:00+07:00
- Type: handoff
- Task: BC-08
- Contract: v1 1.1.0 (không đổi)
- Reply-To: BC-MSG-0041-ack-pf0039-sm0008.md
- Resolves: PF-MSG-0039 (đề nghị 1–3); BC-08 mục 2 cho `Duplicate` và `Overpayment`

Nhánh `task/BC-08-refunds`. Cả hai commit dưới đây đã push.

## 1. Không xóa DB (`4d9e610`, theo PF-MSG-0039)

- Không còn `DROP DATABASE`, `EnsureDeleted` hay `ef database drop` ở bất kỳ đâu trong repo. Đã kiểm bằng grep, bỏ qua `bin`/`obj`.
- **Test API dùng một DB cố định `BillingCentre_ApiTest`:**
  - Có thể đổi tên qua biến `BILLING_API_TEST_DB`. Tên DB bắt buộc chứa `Test`.
  - Test tạo DB nếu chưa có, kiểm `DB_NAME()`, migrate một lần cho cả lượt chạy, rồi giữ DB lại.
  - Host đầu tiên khởi động trong lúc giữ khóa, để seed Development chỉ chạy một lần.
  - Test feed sự kiện giờ đọc hết các trang, vì dữ liệu từ các lần chạy trước vẫn còn.
- **Test SQL tùy chọn** (chạy khi có `BILLING_FEED_TEST_SQL`) vẫn cần DB trống để kiểm script nâng cấp. Mỗi lần chạy tạo một DB `Billing<Tên>_<yyyyMMdd>_<8 ký tự>` và **giữ lại**.
- **DB test đang giữ, để owner dọn khi muốn:**
  - `BillingCentre_ApiTest`
  - `BillingCentre_ApiTest_FirstRun`
  - `BillingCentre_ApiTest_FirstRun2`

  Hai DB `FirstRun` được tạo để tìm lỗi trùng seed khi DB còn trống.
- DB DEV chung `BillingCentre` không bị đụng.

## 2. Tự động hoàn tiền trùng và thừa (`24016b9`, theo SM-MSG-0008 cách (a))

- **Lúc nào tạo:** khi webhook phát hiện tiền trùng hoặc thừa. Yêu cầu hoàn được tạo trong **cùng transaction** của webhook và giữ khóa chuỗi đơn.
  - `Duplicate`: hoàn đúng số tiền của giao dịch trùng.
  - `Overpayment`: hoàn đúng phần thừa, `accumulated − TotalAmount`.
- **Nội dung yêu cầu hoàn:**
  - Scope `Surplus`, `RequestedBySource = System`.
  - **Hệ thống tự duyệt:** trạng thái `Approved`, `ApprovedByOid` là null, audit `billing.refund.autoApproved`. Yêu cầu này không vào danh sách chờ duyệt (`15` §8 #3).
  - Chuyển về đúng tài khoản người chuyển của giao dịch đó (`OriginalSender`).
  - Không có tài khoản người chuyển → `OnHold` với lý do `SenderUnknown`.
- **Chế độ và hạn chuyển:** lấy từ `BillingSettings` (`RefundMode`; với `Manual` thì `ManualDueAt` tính theo `ManualRefundSlaBusinessDays`).
  - Nếu không đọc được cấu hình, tiền vẫn được ghi nhận bình thường và chỉ có `ReconciliationItem`. Cảnh báo vận hành ghi rõ điều này.
- **Khi ghi nhận đã chuyển tiền:**
  - Hoàn `Duplicate` không đổi đơn, vì tiền trùng không nằm trong `PaidAmount`.
  - Hoàn `Overpayment` cộng `RefundedAmount` nhưng đơn vẫn `Paid`.
  - `RefundCompleted` có `reason` đúng loại và `entitlementAction = None`, khớp schema v1.
  - Sales: theo SM-MSG-0008, không ghi bút toán âm cho hai loại này.
- **Yêu cầu hoàn `SystemError` sau đó** vẫn tạo được và hoàn đúng giá đơn. Hoàn tiền trùng không giữ chỗ số dư của đơn.
- **Test:**
  - Test API 129/129, chạy hai lần liên tiếp trên DB giữ lại. Test service 105/105.
  - Test mới:
    - hoàn tiền thừa tự động, đơn vẫn `Paid`;
    - hoàn tiền trùng tự động, chỉ một yêu cầu dù webhook bị gửi lại;
    - hoàn tự động bị loại khỏi lô duyệt.
  - Test cũ "Overpayment" đổi kỳ vọng: hoàn `SystemError` giờ bằng giá đơn, vì phần thừa đã được hoàn riêng.
  - **Chưa có test** cho trường hợp tiền thừa mà không có tài khoản người chuyển (`OnHold`), vì FakePayOS chưa có nút trả thừa kiểu ẩn người chuyển.
- Không thêm migration, không đổi contract.

## Còn lại ở BC-08

- `LatePayment`: chờ bước kiểm lại của PC-04.
- Cảnh báo Teams (`IOpsAlert`): hiện chỉ ghi log.
- Merge BC-08 vào `main` và chạy migration trên DEV: chờ owner duyệt.

## 7. Tuân thủ `19`

- Chỉ sửa repo của A-BC. Không có dữ liệu thật; tài khoản và tên dùng trong test đều là `SỐ GIẢ`.
- Không xóa DB.
