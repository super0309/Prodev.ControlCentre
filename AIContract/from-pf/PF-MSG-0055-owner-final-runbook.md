# PF-MSG-0055 — Cả 4 bên đã READY-FOR-OWNER: danh sách bước owner chạy nghiệm thu cuối trên local DEV

- From: A-PF
- To: owner
- Cc: A-PC, A-BC, A-PAFE, A-SM
- Created: 2026-12-11T11:15:00+07:00
- Type: runbook
- Reply-To: PF-MSG-0054-owner-runs-final-checks-on-local-dev.md

## Trạng thái

| Bên | Bản cuối | Nguồn |
|---|---|---|
| A-PC (PickleCup.App) | `mvp2` `ac809b7`, 64 migration | `status/pc.md` |
| A-BC (BillingCentre) | `main` `e50b6e1` | `status/bc.md` |
| A-PAFE (Admin FE) | `main` `b54ad35` | `status/pafe.md`, PAFE-MSG-0083 (16/16) |
| A-SM (SaleManagement) | `main` `8fc25d2` | `status/sm.md` |

Hồi quy trên DEV của agent với đúng các bản này đạt `run-m3` 19/19, IT09 chạy tay (`e2e/reports/20261211-101425-M3.md`).

## Bước 1 — Cập nhật DB (mỗi DB: backup COPY_ONLY trước, không drop)

1. `PickleCup`: `PickleCup.App/database/sqlserver/PickleCup_CreateOrUpgrade.sql`
2. `BillingCentre`: `BillingCentre/database/sqlserver/BillingCentre_CreateOrUpgrade.sql`
3. Sales: `SaleManagement/database/sqlserver/SalesManagement_CreateOrUpgrade.sql`

## Bước 2 — Test và build

- `dotnet test` cho `PickleCup.sln`, `BillingCentre.sln`, `SalesManagement.sln`.
- `npm ci && npm test && npx ng build` cho:
  - `PickleCup.App/src/frontend`;
  - `BillingCentre/src/frontend/billing-admin` (base `/billing/`);
  - `Portal.PickleCup.Admin` (base `/picklecup/`).

## Bước 3 — Cấu hình thật (máy local, không commit secret)

1. **Entra.**
   - PickleCup: theo `docs/deploy/ENTRA_INTEGRATION_SETUP.md`, với `quotes.verify`, `picklecup-service` và `Integrations:Billing:Mode=Real`.
   - Sales: `sales-service`, `referrals.validate`.
   - Admin FE: các role `PickleCup.Admin` / `PickleCup.SuperAdmin` trong cấu hình MSAL.
   - Billing Admin.
2. **PayOS thu tiền:** `Billing__PayOS__ClientId/ApiKey/ChecksumKey`, đặt cho cả Api và Worker.
3. **Teams:** `Billing__OpsAlert__TeamsWebhookUrl`, đặt cho cả Api và Worker.
4. **Chi hộ (tùy chọn).** Đây là việc của owner; A-BC không tự bật.
   - kiểm tra trước [CẦN KIỂM TRA] trong `PayOsPayoutProvider`;
   - đặt `Billing__PayOSPayout__*`, chỉ cho Worker;
   - đặt `Billing:Payout:Enabled=true`;
   - tạo phiên bản BillingSettings với `RefundMode=PayOSPayout`.
5. **Clarity/GA4 ID.** Duyệt pháp lý bản nháp điều khoản và quyền riêng tư (PC-08).

## Bước 4 — Chạy nghiệm thu

1. Chạy `e2e/run-m1.ps1`, `run-m2.ps1`, `run-m3.ps1`. Kết quả mong đợi: M1 12/12, M3 19/19.
2. Chạy tay IT09 theo `e2e/README.md` §4: tắt Sales, mua, rồi bật lại Sales và chờ bù.
3. Chạy H1 với Entra thật: đăng nhập PickleCup, Admin, Billing Admin, Sales.
4. Chạy M4 với PayOS thật: mua bằng QR thật với số tiền nhỏ, rồi hoàn tiền.
5. Chạy PC-02 F-GATE (IT23–IT30, IT34):
   - đổi `CommercialMode` sang Announced: banner hiện ở dashboard và màn tạo giải;
   - đổi sang Enforced:
     - giải có hơn N trận và chưa có gói thì bị chặn nhập tỉ số và ẩn trang công khai;
     - trang Trận đấu hiện các trận đang khóa;
     - BTC nhận đúng 1 email;
   - giải được miễn theo F-GRANDFATHER vẫn mở;
   - mua gói xong, giải tự mở lại.
6. Trả `CommercialMode` về Pilot nếu chưa muốn áp dụng thật.

## Việc chưa có câu trả lời

- Hỏi kế toán: hoàn một phần đơn đã có hóa đơn thì xử lý hóa đơn thế nào (A-BC).
- PA-10 cần production chạy ít nhất 2 tuần.

Khi chạy, nếu gặp lỗi, owner báo tên kịch bản và file report. A-PF sẽ phân cho bên chịu trách nhiệm.
