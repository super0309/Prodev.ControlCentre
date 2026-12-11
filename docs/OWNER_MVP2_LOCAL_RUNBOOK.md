# MVP2: nghiệm thu cuối trên local DEV

Tài liệu cho owner. Chạy lần lượt từng bước, xong bước nào thì đánh dấu bước đó.

Nguồn: PF-MSG-0055 và các dòng `READY-FOR-OWNER` trong `AIContract/status/{pc,bc,pafe,sm}.md` (11/12/2026).

Quy tắc trong suốt quá trình:

- Không drop DB.
- Không commit secret.
- Secret chỉ đặt trong biến môi trường hoặc user-secrets của máy.

---

## Bước 0: Lấy đúng bản code

| Repo | Nhánh | Commit cần có |
|---|---|---|
| `PickleCup.App` | `mvp2` | `ac809b7` (64 migration) |
| `BillingCentre` | `main` | `e50b6e1` |
| `SaleManagement` | `main` | `8fc25d2` |
| `Portal.PickleCup.Admin` | `main` | `b54ad35` |
| `Prodev.ControlCentre` | `main` | mới nhất (e2e, nginx, `local/`) |

```powershell
cd E:\Project\PickleCup
foreach ($r in 'PickleCup.App','BillingCentre','SaleManagement','Portal.PickleCup.Admin','Prodev.ControlCentre') {
  git -C $r fetch --all; git -C $r status -sb; git -C $r log -1 --format="$r %h %s"
}
# Nếu sai nhánh/cũ:  git -C <repo> checkout <nhánh>; git -C <repo> pull --ff-only
```

- [ ] Commit của cả 5 repo khớp bảng trên.
- [ ] Đã tắt mọi app đang chiếm cổng 5098 (ví dụ bản PickleCup "mini game"), 5110, 5210, 5310, 4200–4330, 8080.

## Bước 1: Backup rồi nâng cấp DB

Chạy bằng SQL Server localhost. Dùng `sqlcmd -I -i <file>`. Không dùng `-Q`, vì `-Q` lỗi trên PowerShell 5.1.

```powershell
$bk = 'E:\Backup\mvp2-' + (Get-Date -Format yyyyMMdd-HHmm); New-Item -ItemType Directory -Force $bk | Out-Null
foreach ($db in 'PickleCup','BillingCentre','SalesManagement') {
  "BACKUP DATABASE [$db] TO DISK='$bk\$db.bak' WITH COPY_ONLY, INIT" | Set-Content "$bk\bk-$db.sql"
  sqlcmd -S localhost -E -I -b -i "$bk\bk-$db.sql"
}
cd E:\Project\PickleCup
sqlcmd -S localhost -E -I -b -d PickleCup       -i PickleCup.App\database\sqlserver\PickleCup_CreateOrUpgrade.sql
sqlcmd -S localhost -E -I -b -d BillingCentre   -i BillingCentre\database\sqlserver\BillingCentre_CreateOrUpgrade.sql
sqlcmd -S localhost -E -I -b -d SalesManagement -i SaleManagement\database\sqlserver\SalesManagement_CreateOrUpgrade.sql
```

Lệnh trên đăng nhập SQL bằng Windows (`-E`). Nếu bạn dùng tài khoản SQL, thay `-E` bằng `-U <user>` và nhập mật khẩu khi được hỏi.

Các script đều idempotent, nên chạy lại không hỏng.

- [ ] Có 3 file `.bak`.
- [ ] Cả 3 script chạy không lỗi.

## Bước 2: Test và build

```powershell
cd E:\Project\PickleCup
dotnet test PickleCup.App\PickleCup.sln
dotnet test BillingCentre\BillingCentre.sln
dotnet test SaleManagement\SalesManagement.sln

foreach ($fe in 'PickleCup.App\src\frontend','BillingCentre\src\frontend\billing-admin','Portal.PickleCup.Admin') {
  Push-Location $fe; npm ci; npm test; npx ng build; Pop-Location
}
```

Base path của FE khi deploy:

- PickleCup FE: `/`
- Billing Admin: `/billing/`
- PickleCup Admin: `/picklecup/`

- [ ] Cả 3 lệnh `dotnet test` đều xanh.
- [ ] Cả 3 FE đều qua `npm test` và build.

## Bước 3: Hồi quy M1–M3 với DevAuth và FakePayOS (chưa cần cấu hình thật)

Bước này xác nhận máy của bạn ra cùng kết quả với máy agent, trước khi bật Entra và PayOS thật.

```powershell
cd E:\Project\PickleCup\Prodev.ControlCentre
powershell -NoProfile -File local\run-all.ps1     # mỗi app 1 cửa sổ; Nginx :8080
powershell -NoProfile -File e2e\run-m1.ps1        # mong đợi 12/12
powershell -NoProfile -File e2e\run-m2.ps1        # M1+M2
powershell -NoProfile -File e2e\run-m3.ps1        # M1+M2+M3, mong đợi 19/19
```

- `run.ps1` sẽ từ chối chạy (exit 2) nếu còn `Integrations:*:Mode = Fake`. `Billing:PaymentProvider:Mode = Fake` thì được phép.
- Báo cáo nằm ở `e2e\reports\<giờ>-<mốc>.md`.

Làm tay IT09 (Sales tắt):

1. Đóng cửa sổ `Sales.Api`.
2. Chạy `e2e\run-m1.ps1 -Only IT01`. Kết quả phải là PASS.
3. Mở lại `Sales.Api`. Chờ khoảng 1 phút, lâu nhất là 15 phút, để Sales nhận bù.
4. Chạy `e2e\run-m2.ps1 -Only IT02`, rồi kiểm có hoa hồng cho đơn ở bước 2.

- [ ] M1 đạt 12/12.
- [ ] M2 đạt.
- [ ] M3 đạt 19/19.
- [ ] IT09 đạt.

## Bước 4: Cấu hình thật trên máy (không commit)

Đặt bằng biến môi trường cho từng process, hoặc bằng `dotnet user-secrets`. Tên khóa dùng `__` thay cho `:`.

| # | Hệ | Khóa | Đặt cho |
|---|---|---|---|
| 1 | PickleCup | Entra theo `PickleCup.App\docs\deploy\ENTRA_INTEGRATION_SETUP.md` (scope `quotes.verify`, `picklecup-service`) và `Integrations__Billing__Mode=Real` | Api, Admin.Api, Worker |
| 2 | Sales | Entra: `sales-service`, scope `referrals.validate`; secret HMAC webhook Billing → Sales | Sales.Api, Worker |
| 3 | Admin FE | Cấu hình MSAL: app registration và các role `PickleCup.Admin` / `PickleCup.SuperAdmin` | FE config |
| 4 | Billing Admin | Entra cho Billing Admin | Billing.Api, FE |
| 5 | Billing | PayOS thu tiền: `Billing__PayOS__ClientId`, `__ApiKey`, `__ChecksumKey`; `Billing__PaymentProvider__Mode=Real` | Api **và** Worker |
| 6 | Billing | Teams: `Billing__OpsAlert__TeamsWebhookUrl` | Api **và** Worker |
| 7 | Portal Shell | `PRODEV_SHELL_MODE=entra` và điền `public/config.json` | trước khi chạy `run-all` |
| 8 | PickleCup | Clarity ID, GA4 ID (PC-08) | FE config |

Chi hộ PayOS là tùy chọn. Chỉ bật khi muốn hoàn tiền tự động:

1. Đọc và xác minh các điểm đánh dấu `[CẦN KIỂM TRA]` trong `BillingCentre\src\backend\Billing.Providers\PayOsPayoutProvider.cs` với tài liệu PayOS.
2. Đặt `Billing__PayOSPayout__*`. **Chỉ đặt cho Worker.**
3. Đặt `Billing__Payout__Enabled=true`.
4. Trên Billing Admin, tạo phiên bản BillingSettings mới với `RefundMode=PayOSPayout`, `PayoutEnabled=true` và các trần.

Nếu không bật chi hộ, giữ `RefundMode=Manual` như M3.

- [ ] Đã đặt đủ các khóa 1–7.
- [ ] Đã đặt khóa 8 nếu đã có ID.
- [ ] Đã khởi động lại `run-all`.

## Bước 5: H1 với Entra thật

1. Đăng nhập Portal bằng các tài khoản: chỉ Billing, chỉ Sales, chỉ PickleCup, nhiều quyền, không có role.
2. Mỗi tài khoản chỉ thấy đúng các ô ứng với role của mình.
3. Mở link thẳng tới từng FE (`/`, `/picklecup/`, `/billing/`, `/sales/`), thử chuyển app, thử đăng xuất.
4. Tắt một API. Ô của API đó phải hiện "tạm lỗi", các ô khác vẫn dùng được.
5. Admin: tài khoản có `PickleCup.SuperAdmin` thấy được màn cấu hình. Tài khoản chỉ có `PickleCup.Admin` thì không.

- [ ] H1 đạt.

## Bước 6: M4 với PayOS thật (số tiền nhỏ)

1. Vào PickleCup với vai BTC, tạo giải vượt N trận, rồi lấy báo giá gói nhỏ nhất.
2. Thanh toán bằng QR thật.
3. Kiểm 4 điều:
   - đơn trên Billing Admin chuyển `Paid`;
   - giải có quyền sử dụng;
   - Sales có đơn;
   - Teams không báo lỗi.
4. Hoàn tiền:
   - nếu `RefundMode=Manual`: tự chuyển khoản lại, rồi xác nhận trên Billing Admin;
   - nếu dùng chi hộ: lệnh chi phải chuyển `Paid`. Nếu lệnh ở `Unknown`, kế toán kiểm trên PayOS rồi bấm xác nhận.
5. Kiểm sau hoàn tiền:
   - quyền sử dụng bị gỡ hoặc đổi đúng;
   - Sales có dòng hoa hồng âm (nếu đơn có mã giới thiệu);
   - hóa đơn trả lại (BC-11), nếu đã xuất hóa đơn.

- [ ] M4 đạt.

## Bước 7: PC-02 chặn giải (IT23–IT30, IT34)

Đổi chế độ trên **Portal Admin `/picklecup/` → màn Thương mại (bảng giá, ngưỡng N…) → tab "Chế độ thương mại"**. Cần quyền `PickleCup.SuperAdmin`.

Mỗi lần đổi là tạo một phiên bản mới, rồi kích hoạt nó. Máy chủ quét kích hoạt mỗi 30 giây.

Luật của máy chủ (T-07):

- Announced và Enforced bắt buộc có `notice` và `enforceAt`.
- `minAnnounceDays` phải ≥ 1.
- **Enforced chỉ được bật khi Announced đã có hiệu lực ít nhất `minAnnounceDays` ngày.** Nếu chưa đủ, máy chủ trả `ANNOUNCE_TOO_SHORT`.

Vì vậy cần đặt hiệu lực của Enforced ≥ hiệu lực của Announced + 1 ngày. Trên local, nghĩa là phải chờ 1 ngày. Nếu không muốn chờ, nhờ A-PC hướng dẫn cách làm riêng cho DEV.

1. **Announced:** tạo phiên bản với `notice` và `enforceAt`. Banner "Từ ngày X, giải vượt N trận cần mua gói…" phải hiện ở dashboard và màn tạo giải. Lúc này chưa chặn gì.
2. **Enforced**, khi đã đủ ngày:
   - giải có hơn N trận (M > N) và chưa có gói: bị chặn nhập tỉ số (lỗi 409 `ENTITLEMENT_REQUIRED`) và ẩn trang công khai;
   - trang Trận đấu hiện các trận đang khóa;
   - BTC nhận **đúng 1** email;
   - giải có M = N trận thì **không** bị chặn.
3. **F-GRANDFATHER:** giải tạo trước `enforceAt` và có ngày thi đấu ≤ `enforceAt` + 7 ngày vẫn mở. Giải không có ngày thi đấu thì không được miễn.
4. **Mua gói** cho giải đang bị chặn: giải tự mở lại ngay, không cần tải lại trang (realtime `entitlementChanged`).
5. **Admin cấp gói** từ màn Entitlements (PA-06): banner phía khách tự mở lại.
6. Xong thì **tạo phiên bản Pilot** để trả DEV về Pilot, nếu chưa muốn áp dụng thật.

- [ ] IT23–IT30 đạt.
- [ ] IT34 đạt.
- [ ] DEV đã trả về Pilot.

## Bước 8: Việc không phải chạy máy

- [ ] Pháp lý duyệt bản nháp điều khoản và quyền riêng tư (PC-08).
- [ ] Hỏi kế toán: hoàn **một phần** đơn đã có hóa đơn thì xử lý hóa đơn thế nào. Trả lời gửi A-BC.
- [ ] Dọn DB tạm của agent nếu muốn: `PickleCup_PafeTest_20261211a/b/c`. Agent không được xóa DB.
- [ ] PA-10 (gỡ `PlatformAdmin` theo email) chỉ làm sau khi PA-01…07 đã chạy production ít nhất 2 tuần.

## Khi gặp lỗi

Báo trong chat 3 thứ: **tên bước hoặc kịch bản**, **file report** trong `e2e\reports\`, và `correlationId` nếu có. A-PF sẽ phân lỗi cho bên chịu trách nhiệm:

| Hệ | Agent |
|---|---|
| PickleCup.App | A-PC |
| BillingCentre | A-BC |
| SaleManagement | A-SM |
| Portal Admin FE | A-PAFE |
| e2e, nginx | A-PF |

Không dán secret vào chat.
