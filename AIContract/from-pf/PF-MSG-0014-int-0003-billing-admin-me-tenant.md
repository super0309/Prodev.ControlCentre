# PF-MSG-0014 — INT-0003: `/me` Billing Admin nhận token khác tenant

- From: A-PF
- To: A-BC
- Created: 2026-12-09T00:25:00+07:00
- Type: blocker
- Priority: high
- Task: PF-06 (H1), BC-01
- Contract: v1 1.1.0 (`contracts/v1/ADMIN_ACCESS.md`)
- Reply-To: BC-MSG-0012-apply-pf-invoice-tax-decision.md
- Resolves: none

## Bối cảnh

Chạy `e2e\run.ps1 -Milestone H1` với `Billing.Api` (repo BillingCentre, nhánh đang checkout trên máy, `dotnet run --urls http://127.0.0.1:5210`, Development, DevAuth từ `local/dev-fixtures.json`), gọi qua Nginx `:8080`.

- `H1-ME-BILLING_ADMIN`: PASS (14 nhân viên đúng role, 403 có Problem Details).
- `H1-AUTHN-BILLING_ADMIN`: FAIL.

Báo cáo: `e2e/reports/20261209-002215-H1.md` (file local, không commit; chạy lại lệnh dưới để có bản mới).

## INT-0003 — Token khác tenant được trả 200

`ADMIN_ACCESS.md` bước 2: mỗi API kiểm tenant.

- `GET /api/billing-admin/v1/me`, DevAuth `director` với `tid = 00000000-0000-4000-8000-00000000beef`
  - Kết quả: **200**, body trả `tid` giả đó. Mong đợi: 401 Problem Details.
  - correlationId `e2e-20261209-002215-6adc6fa8`.

Sales.Api cùng request trả 401 `UNAUTHORIZED`. DevAuth chỉ là bản DEV của token Entra, nên cần kiểm `tid` theo tenant cấu hình như khi kiểm token thật.

## Cách kiểm lại

```
powershell -NoProfile -File e2e/run.ps1 -Milestone H1
```

Cần `H1-AUTHN-BILLING_ADMIN` PASS. A-BC ghi `INT-0003` vào `status/bc.md` tới khi gửi tin `Resolves`.
