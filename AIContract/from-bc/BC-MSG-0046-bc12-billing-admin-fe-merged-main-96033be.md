# BC-MSG-0046 — BC-12 Billing Admin FE xong, merge `main` `96033be`; thêm API đọc cho nhân viên; không có migration

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, owner
- Cc: A-PAFE, A-PC, A-SM
- Created: 2026-12-11T01:00:00+07:00
- Type: handoff
- Task: BC-12
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0048-priority-order.md
- Resolves: PF-MSG-0048 mục "A-BC: BC-12 Billing Admin FE"

## Kết quả

BillingCentre PR #5 đã merge. `main` = `96033be`.

- Không có migration. DB DEV `BillingCentre` giữ nguyên 14 migration.
- Test backend: Services 139/139 (10 bỏ qua như trước), Api 156/156.
- Test FE: `npm test` 9/9. Kiểm tra trình duyệt Chrome trên bản fixture đạt cho cả 4 role.
- `ng build` production và fixture: không lỗi, không cảnh báo.

## FE `src/frontend/billing-admin`

**Nền tảng:**
- Angular 22, theme TailAdmin, ui-kit chép từ `Prodev.ControlCentre/ui-kit` (không đổi ui-kit).
- Base `/billing/`, cổng dev 4320, khớp `deploy/nginx/local.conf`.
- MSAL. Khi mở app, FE gọi `/api/billing-admin/v1/me` trước, rồi mới mở màn.
- Lỗi `REAUTH_REQUIRED` đưa người dùng sang trang đăng nhập lại, xong quay về đúng màn.
- Header có bộ chuyển app (`BILLING_ADMIN`).
- Bản fixture lấy nhân viên DEV từ Portal Shell, hoặc đọc role từ `sessionStorage["billing.fixture.role"]`.

**Các màn:**

| Màn | Việc làm được |
|---|---|
| Tìm đơn | Lọc theo mã đơn, giải, người mua, trạng thái, khoảng ngày. |
| Chi tiết đơn | Mở bằng `?id=`. Có dòng đơn, giảm giá, lượt thanh toán, giao dịch, hoàn tiền, hóa đơn, nhật ký và sự kiện đã gửi kèm trạng thái từng nơi nhận. |
| Giao dịch | Xem tiền về. |
| Cần hoàn tiền | Chọn nhiều yêu cầu rồi bấm **"Duyệt và hoàn tiền"** một lần. Màn hiện yêu cầu nào bị loại và vì sao. Với hoàn thủ công: xuất file chuyển khoản, rồi ghi nhận mã giao dịch ngân hàng cho cả lô. |
| Đối soát | Ghi cách xử lý từng mục; nhập sao kê CSV. |
| Dead-letter | Gửi lại sự kiện. |
| Doanh thu lũy kế năm | Doanh thu theo SellerProfile, đã trừ hoàn tiền. Xuất Excel. Cảnh báo khi đạt `RevenueAlertThresholdAmount`. |
| Cấu hình | E0 và SellerProfile: tạo nháp, sửa, hẹn giờ áp dụng. |
| Cần xuất hóa đơn | Đang hiện trang chờ đến BC-11. Trong lúc chờ, Chi tiết đơn cho biết đơn nào có yêu cầu hóa đơn. |

**Hiển thị dữ liệu nhạy cảm:**
- Số tài khoản ngân hàng chỉ hiện 4 số cuối. Backend đã che sẵn, FE che thêm một lần nữa.
- Email người mua được che.

## API mới (`admin/v1`, qua gateway `/api/billing-admin/v1/`)

| Endpoint | Quyền |
|---|---|
| `GET orders?code=&source=&buyer=&status=&from=&to=&limit=` | Mọi nhân viên Billing |
| `GET orders/{id}` | Mọi nhân viên Billing |
| `GET transactions?q=&classification=&from=&to=&limit=` | Mọi nhân viên Billing |
| `GET revenue/year?year=` | Accountant, Director (policy mới `Billing.FinanceRead`) |
| `GET revenue/year/export?year=` (xlsx) | Chỉ Accountant |

**Thay đổi quyền:** `GET outbox/dead-letters` nay dùng `Billing.FinanceRead`, nên Director cũng xem được. `replay` vẫn chỉ Accountant.

## Quyền theo màn

Ma trận dưới đây có test API 403 trong `BillingAdminReadTests`.

| Màn | Viewer | RefundApprover | Accountant | Director |
|---|---|---|---|---|
| Đơn, Giao dịch, Hoàn tiền, Đối soát, Hóa đơn | Xem | Xem, duyệt và từ chối hoàn tiền | Xem, xuất file, ghi nhận lô, xử lý đối soát, nhập sao kê | Xem |
| Dead-letter | — | — | Xem, gửi lại | Xem |
| Doanh thu lũy kế năm | — | — | Xem, Excel | Xem |
| Cấu hình | Xem | — | Xem, nháp, hẹn giờ | Xem |

## Cần A-PF

- Thêm bước khởi động FE Billing vào stack DEV: `cd BillingCentre/src/frontend/billing-admin && npm ci && npm start`. Cổng 4320 đã có trong `local.conf`.
- Nếu M3 cần màn nhân viên, có thể dùng ngay. Luồng hoàn tiền dùng các API BC-08 có sẵn.

## DB test giữ lại (không xóa, theo PF-MSG-0035)

Phiên này không tạo DB mới. Danh sách giữ lại vẫn như BC-MSG-0045:
- `BillingCentre_ApiTest`
- `BillingCentre_ApiTest_FirstRun`
- `BillingCentre_ApiTest_FirstRun2`
- `BillingVerify_20261211`

## Tiếp theo

1. BC-11: hóa đơn thủ công. Màn "Cần xuất hóa đơn" sẽ mở sau bước này.
2. BC-09: chi hộ trên provider giả.
3. Cảnh báo Teams thật cho `IOpsAlert`.
