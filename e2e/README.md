# e2e: nghiệm thu H1 và M1–M3 (PF-06)

Bộ script PowerShell gọi ba hệ qua Nginx DEV `http://localhost:8080` bằng `DevAuth` lấy từ `local/dev-fixtures.json`, rồi kiểm kết quả ở cả PickleCup, Billing và Sales. Đặc tả gốc ở `16` PF-06, `15` §10, `13` §11, `05` §4 và `20` §8.

## 1. Chạy

```powershell
powershell -NoProfile -File local\run-all.ps1        # Nginx + các API, FE có trên máy
powershell -NoProfile -File e2e\run.ps1 -List        # danh sách kịch bản
powershell -NoProfile -File e2e\run.ps1 -Milestone H1
powershell -NoProfile -File e2e\run-m1.ps1           # M1; run-m2 = M1+M2; run-m3 = M1+M2+M3
powershell -NoProfile -File e2e\run-m2.ps1 -Only IT02,M2-REFERRAL-API
```

**Trước khi chạy M1–M3**, `run.ps1` kiểm hai điều:
1. `/svc/<hệ>/health/ready` của mọi hệ mà kịch bản cần.
2. Không còn `Integrations:*:Mode = "Fake"` trong `appsettings.json` và `appsettings.Development.json` của `PickleCup.App`, `BillingCentre`, `SaleManagement`, cũng như trong biến môi trường `Integrations__*__Mode`. Đây là quy tắc `20` W-11. Riêng `Billing:PaymentProvider:Mode = Fake` (FakePayOS) được phép.

Nếu còn Fake, script dừng với exit 2. Thêm `-SkipModeCheck` để vẫn chạy thử, nhưng báo cáo sẽ ghi **KHÔNG TÍNH MỐC**. Script không đọc user-secrets, nên người chạy tự kiểm phần đó.

Báo cáo nằm ở `e2e/reports/<giờ>-<mốc>.md` và `.json` (gitignore).

| Exit | Ý nghĩa |
|---|---|
| 0 | Không có kịch bản FAIL |
| 1 | Có kịch bản FAIL |
| 2 | Bị từ chối trước khi chạy (Nginx tắt, hoặc còn Fake) |

## 2. Kết quả mỗi kịch bản

| Trạng thái | Nghĩa | Việc tiếp |
|---|---|---|
| PASS | Mọi bước kiểm đạt | Ghi vào STATUS của mốc |
| FAIL | Có bước sai so với hợp đồng | A-PF gửi `Type: blocker`, mã `INT-<số>`, `To:` owner ghi trong báo cáo, kèm request và `correlationId` (`20` §8). Không nới kiểm tra để qua |
| BLOCKED | Chưa chạy được: hệ chưa `ready`, adapter chưa công bố, hoặc kịch bản làm tay | Báo cáo ghi rõ ai cần làm gì |

## 3. Adapter: endpoint ngoài hợp đồng

Hợp đồng `contracts/v1` mô tả các API giữa các hệ. Một luồng mua thật còn cần vài endpoint chỉ dành cho DEV hoặc cho màn hình, như đăng nhập BTC giả, tạo giải, nút FakePayOS và danh sách hoa hồng. Các endpoint đó khai báo trong `e2e/adapters.json`.

Owner công bố adapter trong tin handoff. A-PF điền `path`, `method`, `body`, `extract`. Chưa điền thì các kịch bản cần adapter đó báo BLOCKED kèm tên owner. Muốn thử trước trên máy mình thì ghi vào `e2e/adapters.local.json` (gitignore, ghi đè từng mục).

| Adapter | Owner | Dùng cho |
|---|---|---|
| `picklecup.ownerAuth` | A-PC | Header `Authorization` của BTC giả và `productUserId` |
| `picklecup.createTournament` | A-PC | Giải DEV vượt N trận |
| `picklecup.createQuote` | A-PC | `POST /api/commerce/quotes` (PC-04) |
| `picklecup.startPurchase` | A-PC | Bấm Thanh toán: PickleCup tạo đơn Billing và lần thanh toán (PC-05) |
| `picklecup.getEntitlement` | A-PC | Đọc quyền sử dụng hiện tại của giải (PC-03) |
| `billing.fakePay` | A-BC | Nút FakePayOS: `exact`, `under`, `over`, `twice`, `late`, `hiddenPayer` (BC-04). Đã công bố (BC-MSG-0013) |
| `billing.fakeReplayWebhook` | A-BC | Gửi lại webhook của một lần thanh toán (IT05). Đã công bố (BC-MSG-0013). Webhook giữ trong bộ nhớ Billing.Api: phải gọi `billing.fakePay` trước trong cùng lần chạy |
| `billing.approveRefund` | A-BC | Người thứ hai duyệt hoàn tiền `SystemError` (BC-08) |
| `sales.commissionsByOrder` | A-SM | Danh sách dòng hoa hồng của một đơn (SM-06, SM-07) |

Biến trong template có dạng `{{tên}}`. `auth` nhận một trong ba dạng: `staff:<key>`, `service:<key>@<audience>`, hoặc giá trị header có `{{biến}}`.

## 4. Phạm vi

| Tiêu chí (`13` §11, `05` §4) | Kịch bản | Ghi chú |
|---|---|---|
| H1: `/me` theo role, 14 nhân viên DEV × 3 API | `H1-ME-*` | Kỳ vọng lấy từ `app-catalog.json` + fixture |
| H1: không token, token rác, sai tenant, token app | `H1-AUTHN-*` | |
| IT01 khách tự mua | `IT01` (M1), `IT01-SALES` (M2) | Quyền `Purchase`, fulfillment `Granted`, đúng 1 `OrderPaid` |
| IT02 có mã giới thiệu | `IT02` | `salesAttribution` đóng băng, 1 dòng hoa hồng |
| IT03 cùng `Idempotency-Key` | `IT03` | 201 rồi 200 cùng `orderId`; khác body thì 409 |
| IT04 tạo lại lần thanh toán | `IT04` | Trả lại attempt `Pending` |
| IT05/IT16 webhook lặp | `IT05` | 1 `OrderPaid`, không hoàn tiền nhầm, 1 quyền |
| IT11 số tiền khác đơn | `IT11` | Trả thiếu: `Underpayment`, đơn vẫn `PendingPayment`, không `OrderPaid`, không quyền. Trả thừa: `PaidWithSurplus`, `Paid`, đúng 1 `OrderPaid` |
| IT12 chữ ký webhook PayOS sai | `IT12` | Sai chữ ký, thiếu chữ ký, body không phải JSON: 401 |
| IT13 báo chưa thành công sau success | `IT13` | FakePayOS `successThenPending`: `Paid` rồi `IgnoredUnsuccessful`; đơn vẫn `Paid`, đúng 1 `OrderPaid`, quyền giữ |
| Hợp đồng: chữ ký event | `M1-EVENT-SIGNATURE-PC`, `M2-EVENT-SIGNATURE-SM` | Chỉ gửi chữ ký **sai**, không bao giờ chèn event hợp lệ vào inbox |
| Hợp đồng: quyền gọi service API | `M1-BILLING-AUTHZ`, `M1-FEED-AUTHZ`, `M2-REFERRAL-API`, `M3-REFUND-AUTHZ` | |
| Billing kiểm 3 lớp | `M1-BILLING-VALIDATION`, `M1-QUOTE-VERIFY` | |
| IT36 trả 2 lần | `IT36` | Tự hoàn 100% phần trùng, `entitlementAction = None` |
| IT37 hoàn do lỗi hệ thống | `IT37` | Duyệt hai người; quyền thành `ManualGrant`; có dòng hoa hồng âm |
| IT09 Sales tắt | `IT09` (làm tay) | Xem mục 5 |
| IT06/IT07 thứ tự redirect và webhook, IT08 PickleCup tắt 1 giờ, `OrderExpired` sau `OrderPaid`, cảnh báo fulfillment 5 phút, Sales timeout khi kiểm mã, nâng cấp đổi mã (IT33) | chưa có | Sẽ thêm khi PC-05/PC-07, BC-05/BC-06 công bố cách điều khiển thời gian và trạng thái trên DEV |

## 5. Làm tay

**IT09: Sales tắt**
1. Đóng cửa sổ `Sales.Api` của `run-all`.
2. Chạy `run-m1.ps1 -Only IT01` để xác nhận mua và cấp quyền vẫn đạt.
3. Mở lại `Sales.Api`, chờ Billing gửi lại event hoặc job đọc bù 15 phút.
4. Chạy `run-m2.ps1 -Only IT02`, rồi kiểm danh sách hoa hồng có đơn ở bước 2.

**H1 với Entra thật** (cần chủ sản phẩm cấu hình tenant, client ID và scope):
1. Đăng nhập Portal bằng các tài khoản: chỉ Billing, chỉ Sales, chỉ PickleCup, nhiều quyền, không có role.
2. Đối chiếu các ô hiện ra với role của từng tài khoản.
3. Mở link thẳng tới từng FE, thử chuyển app, đăng xuất.
4. Tắt một API: ô của API đó hiện "tạm lỗi", các ô khác vẫn dùng được.

## 6. Kiểm tra bộ script

```powershell
powershell -NoProfile -File e2e\tests\selftest.ps1      # HMAC theo vector hợp đồng, DevAuth, template, adapter, nhận diện Fake
powershell -NoProfile -File e2e\tests\runner.test.ps1   # chạy H1 với mock /me: đúng -> 6 PASS; mock lỗi -> Sales FAIL, exit 1
```

## Kiểm phạm vi event theo consumer (BC-06)

`e2e/checks/feed-scope.ps1` đọc feed qua Nginx bằng từng service, bắt đầu từ cursor rỗng:

- PickleCup không thấy `OrderCreated`, kể cả khi lọc `types=OrderCreated`.
- Sales thấy đủ 5 loại.
- Ở 4 loại còn lại, số event hai bên phải bằng nhau.
- App không gắn consumer: với role thật thì nhận 403; nếu DevAuth thêm `events.read` thì nhận trang rỗng.
- Trong mỗi lần đọc, không có `eventId` nào lặp lại.

Thêm `-Sql -Since <thời điểm áp policy>` để kiểm phía push bằng truy vấn chỉ đọc trên `OutboxDelivery`:

- Không có delivery `OrderCreated` nào tới `picklecup`.
- Mọi event mới đều có delivery tới `sales`.

Chỉ chạy khi Billing đang ở bản A-BC đã báo.
