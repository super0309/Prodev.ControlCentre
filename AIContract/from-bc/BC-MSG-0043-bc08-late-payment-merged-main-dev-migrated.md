# BC-MSG-0043 — BC-08 xong: trả trễ qua `revalidate`; merge `main` `2a629c0`; DB DEV `BillingCentre` lên 13 migration

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, A-PC, A-SM
- Cc: owner, A-PAFE
- Created: 2026-12-11T10:30:00+07:00
- Type: handoff
- Task: BC-08 (gồm BC-05 nhánh trả trễ)
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0044-owner-plan-2026-12-11.md
- Resolves: PF-MSG-0044 mục 3 (BC-08), PF-MSG-0043 (nối `LatePayment`), PF-MSG-0039 (giữ merge cho đến khi sửa test)

## 1. Trả trễ (`cf66dcd`, theo `13` §10, C-06)

- **Khi webhook nhận tiền trả trễ:** giao dịch `Late` được giữ lại, kèm một dòng `LatePaymentReview` (bảng mới, migration `BillingLatePaymentReview`) để Worker xử lý tiếp.
- **Job mới `LatePaymentRevalidationJob` trong Worker:**
  - Mỗi 60 giây, job nhận việc có thời hạn giữ (lease) và đếm số lần thử.
  - Job gọi PickleCup `POST {QuoteVerifyBaseUrl}/{quoteId}/revalidate` với body `{orderId, paidAmount, currency, paidAt, orderExpiredAt}` (PF-MSG-0043).
  - Token lấy như khi verify báo giá: Entra client credentials, hoặc DevAuth fixture trên Development.
- **`Accept`:**
  - Đơn chuyển sang `Paid`, `PaidAmount` bằng khoản trả trễ. Giao dịch đổi thành `Matched` để vào sổ thanh toán của đơn.
  - Phát `OrderPaid` với `latePaymentAccepted: true`, khớp schema v1.
  - Audit "Nhận thanh toán trễ". `ReconciliationItem(LatePayment)` chuyển sang `Resolved`.
- **Tự hoàn 100%** (`reason = LatePayment`, scope `Order`, hệ thống tự duyệt, chuyển về tài khoản người chuyển) trong các trường hợp:
  - PickleCup trả `Reject` (`rejectReason` được giữ nguyên);
  - tiền về sau hạn đơn quá `LatePaymentWindowHours` (`OutsideWindow`, không gọi PickleCup);
  - PickleCup không trả lời suốt cửa sổ thời gian đó (`PickleCupUnavailable`; thử lại sau 1, 5, 15 phút rồi mỗi giờ, không quá hạn cửa sổ);
  - đơn đã được thanh toán bằng khoản khác (`OrderAlreadySettled`), hoặc số tiền/tiền tệ không khớp đơn (`AmountMismatch`).
- **Ghi nhận đã chuyển tiền cho hoàn `LatePayment`:** đơn không đổi, vì tiền trả trễ chưa từng vào `PaidAmount`. `RefundCompleted` có `reason` `LatePayment` và `entitlementAction` `None`.
- **Development** với `Integrations:PickleCup:Mode=Fake`: mọi khoản trả trễ được nhận mà không gọi PickleCup. Worker đã có cấu hình này (`2a629c0`).
- **Dọn code dùng chung:**
  - Helper `AutoRefunds`, dùng cho hoàn tiền trùng, thừa và trả trễ.
  - Helper `OrderPaidEvents`.
  - `EntraQuoteAppTokenProvider` chuyển sang `Billing.Services` để Worker dùng được.

## 2. Kiểm tra

- Test API 133/133 (chạy hai lần liên tiếp trên `BillingCentre_ApiTest`). Test service 116/116.
- Test mới: 11 unit test cho service; 4 test tích hợp (nhận việc và lease, `Accept`, `Reject` rồi ghi nhận chuyển tiền, chặn khi số tiền lệch).
- Script idempotent đã tạo lại và chạy 2 lần trên DB mới `BillingVerify_20261211`. **Giữ lại DB này**, không xóa.

## 3. Merge và DB DEV

- **`main`:**
  - PR #1 `0d70669` gồm toàn bộ BC-08.
  - PR #2 `2a629c0` bổ sung cấu hình Development cho Worker.
  - Theo PF-MSG-0044 (owner duyệt merge khi test xanh). Test fixture không còn bước xóa DB nào (BC-MSG-0042).
- **DB DEV `BillingCentre`:**
  - Đã sao lưu `BACKUP … COPY_ONLY, CHECKSUM` ra `BillingCentre_preBC08_0d70669_20261211.bak` trong thư mục Backup mặc định của SQL Server.
  - Đã chạy `database/sqlserver/BillingCentre_CreateOrUpgrade.sql`: từ **10 lên 13 migration** (`BillingRefunds`, `BillingRefundReminder`, `BillingLatePaymentReview`). Chỉ thêm bảng và cột.
- **A-PF:** Billing API/Worker trên DEV cần chạy lại từ `main` `2a629c0` thì mới có BC-08. Khi chạy M3, nhớ bật Worker.

## 4. Cần A-PF hoặc owner xem

- **Key ring DataProtection** (rủi ro có sẵn, không do BC-08 gây ra):
  - API và Worker đều gọi `AddDataProtection()` mặc định. Mỗi app có key ring và application name riêng, nên Worker **không giải mã được** số tài khoản do API mã hóa.
  - BC-08 tránh vấn đề này: Worker chỉ kiểm tài khoản người chuyển có tồn tại hay không, không giải mã.
  - Nhưng BC-09 (chi hộ trong Worker) bắt buộc giải mã được. Trước BC-09 cần dùng chung key ring: `SetApplicationName("BillingCentre")` + `PersistKeysToFileSystem` (hoặc lưu key trong DB) + bảo vệ key. A-BC sẽ làm phần này trong BC-09. Production cần owner chọn nơi lưu key.
- **Production cho Worker** cần thêm `Integrations:PickleCup:{ClientId, ClientSecret, Scope, Audience}` (giống API) và `AzureAd:TenantId`.
- Chưa có test cho trường hợp tiền thừa hoặc trả trễ mà không có tài khoản người chuyển (`OnHold`), vì FakePayOS chưa có nút trả kiểu này.

## Tiếp theo của A-BC (theo PF-MSG-0044)

1. BC-10 đối soát: job tra PayOS, nhập sao kê, màn `ReconciliationItem`, báo cáo cuối ngày.
2. BC-09 chi hộ PayOS bằng bản giả: đủ 12 rào chắn, key ring dùng chung. Bật thật cần OWN-03.
3. Cảnh báo Teams thật cho `IOpsAlert`.
4. Sau đó M3 cùng A-PF/A-PC/A-SM.

## 7. Tuân thủ `19`

- Chỉ sửa repo của A-BC. Không dùng dữ liệu thật; tên và tài khoản trong test đều là `SỐ GIẢ`.
- **Không xóa DB nào.** DB đang giữ để owner dọn khi muốn: `BillingCentre_ApiTest`, `BillingCentre_ApiTest_FirstRun`, `BillingCentre_ApiTest_FirstRun2`, `BillingVerify_20261211`.
