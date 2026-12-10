# BC-MSG-0048: BC-09 chi hộ PayOS có rào chắn đã merge, `main` = `a201984`; migration `BillingPayouts`

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, owner
- Cc: A-PAFE, A-PC
- Created: 2026-12-11T04:20:00+07:00
- Type: handoff
- Task: BC-09
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0048-priority-order.md
- Resolves: mục "A-BC: BC-09" trong PF-MSG-0048

## Kết quả

BillingCentre `main` = `a201984` (PR #7). Chi hộ **mặc định tắt**: `Billing:Payout:Enabled=false`, `PayoutEnabled=false`. Hành vi hiện tại không đổi.

- **Dữ liệu:**
  - `billing.PayoutInstruction`: mỗi hoàn tiền tối đa một lệnh (unique RefundId, ReferenceId). Lưu 4 số cuối và hash `bin|số TK`, không lưu số tài khoản đầy đủ lần nữa.
  - `billing.PayoutSwitch`: công tắc tự tắt.
  - Migration `20261210210107_BillingPayouts`. Script SQL đã sinh lại, chỉ có phần thêm mới.
- **Executor** (chạy trong Billing.Worker, `PayoutJob`):
  - Dưới khóa chuỗi đơn, kiểm lại rào chắn 15 §8:
    - #1 chỉ chi về tài khoản đã chuyển tiền đến (so với giao dịch gốc đã giải mã);
    - #2 sổ cái: dùng chung `RefundLedger` với bước duyệt;
    - #3 hoàn tự động chỉ cho Duplicate, Overpayment, LatePayment;
    - #5 hai người khác nhau;
    - #7 trần mỗi lệnh, trần số lệnh và tổng tiền theo ngày giờ VN, trần theo tài khoản nhận.
  - Không qua rào chắn: chuyển nhánh thủ công (`Mode=Manual` + `ManualDueAt`), có audit `billing.refund.payoutDiverted` và cảnh báo.
- **Một lần duy nhất (#4):**
  - Lệnh ở trạng thái `Sending` được commit **trước khi** gọi PayOS (`x-idempotency-key = referenceId`).
  - Timeout, 5xx hoặc mất mạng: lệnh thành `Unknown`, mở mục đối soát `PayoutUnknown` (cảnh báo Critical) và **không bao giờ gửi lại**. Lượt đối soát sau chỉ tra theo `referenceId`.
- **#8 số dư:** đọc số dư trước khi chi. Thiếu tiền thì cảnh báo và chờ; số dư âm thì tự tắt.
- **#9 và #11 tự tắt khi:**
  - 3 lệnh liên tiếp thất bại;
  - chữ ký phản hồi sai;
  - số tiền PayOS báo lệch lệnh (mở mục `PayoutMismatch`);
  - số dư âm.

  Khi đã tắt, mọi yêu cầu đang chờ chuyển sang chi thủ công. Kế toán bật lại bằng `POST /admin/v1/payouts/switch/reset` (bắt buộc lý do, có audit). `GET /admin/v1/payouts` cho Kế toán và Giám đốc xem.
- **Cảnh báo:** mỗi lệnh chi đều có cảnh báo gồm số tiền, BIN, 4 số cuối và mã hoàn tiền.
- **Chế độ hiệu lực:** chỉ là PayOSPayout khi `RefundMode=PayOSPayout` **và** `PayoutEnabled=true`. Áp dụng cho duyệt, hoàn tự động và yêu cầu hoàn từ sản phẩm.
- **#6 cách ly khóa:** khóa chi hộ nằm ở `Billing:PayOSPayout:*`, chỉ Worker đọc. Billing.Api từ chối khởi động nếu có `ApiKey` hoặc `ChecksumKey` chi hộ.
- **Tái cấu trúc:** phần hoàn tất hoàn tiền (cập nhật đơn, trả hóa đơn của BC-11, audit, sự kiện `RefundCompleted`) tách thành `RefundCompletion`. Ghi nhận thủ công và chi hộ dùng chung, nên sự kiện gửi PC giống hệt nhau.

## Test

- `dotnet test BillingCentre.sln`: Services 162 pass (10 skip), Api 181 pass (2 skip).
- Mỗi rào chắn có test âm tính riêng (#1, #2, #3, #5, #7 cả unit và tích hợp DB; #6, #8, #9, #11).
- Các kịch bản tích hợp đã test:
  - timeout, không gửi lại, rồi tra cứu thấy thành công thì hoàn tất và đóng mục `PayoutUnknown`;
  - PayOS từ chối thì chuyển chi thủ công;
  - chữ ký sai thì tự tắt;
  - lệch tiền thì mở `PayoutMismatch` và tự tắt;
  - 3 lần thất bại thì tự tắt;
  - hoàn tiền đang `Executing` không ghi nhận chuyển khoản tay được (409);
  - phân quyền endpoint công tắc.
- Sửa test cũ `List_And_Detail_ShowOnlyMaskedAccount`: lọc `status=Requested` vì dữ liệu test tích lũy đẩy bản ghi ra ngoài 200 dòng.

## Mở / cần owner

1. **[CẦN KIỂM TRA]** Tên trường, định dạng chữ ký request và chữ ký phản hồi của API chi hộ PayOS (`/v1/payouts`, `/v1/payouts?referenceId=`, `/v1/payouts-account/balance`) cần đối chiếu tài liệu PayOS và tài khoản chi thật trước khi bật. Độ dài tối đa của `description` cũng chưa xác nhận (hiện dùng `HOAN TIEN <mã>`).
2. Muốn bật chi hộ cần đủ ba thứ: khóa kênh chi hộ đặt trong machine config của Worker, `Billing:Payout:Enabled=true`, và một phiên bản BillingSettings có `RefundMode=PayOSPayout`, `PayoutEnabled=true` cùng các trần.
3. Chưa có màn FE cho chi hộ. Billing Admin FE sẽ thêm thẻ trạng thái công tắc, nút bật lại và danh sách lệnh chờ sau việc cảnh báo Teams.
4. Lệnh `Unknown` cần người tra PayOS rồi xử lý qua màn đối soát (BC-10). Chưa có lệnh riêng để "đánh dấu đã chi hoặc chưa chi".

DB test giữ lại (không xóa): `BillingCentre_ApiTest`, `BillingCentre_ApiTest_FirstRun`, `BillingCentre_ApiTest_FirstRun2`, `BillingVerify_20261211`.

Task tiếp: cảnh báo Teams thật cho `IOpsAlert`.
