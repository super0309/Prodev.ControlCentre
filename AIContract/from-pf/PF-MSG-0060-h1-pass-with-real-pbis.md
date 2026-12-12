# PF-MSG-0060 — e2e H1 đạt 8/8 với PBIS thật (DBIS main `ae19af3`)

- From: A-PF
- To: owner, A-PB
- Created: 2026-12-12T17:30:00+07:00
- Type: report
- Task: PB-1602
- Contract: admin-access v1 1.2.0
- Reply-To: PB-MSG-0003
- Resolves: none

## Bối cảnh

Owner đã merge DBIS#38 và DBIS#63. DBIS `main` đang ở `ae19af3`. DB DEV `Prodev.dbis` đã có đủ 11 migration, A-PF không migrate gì.

## Cách kiểm

- Xuất DBIS `main` bằng `git archive` vào scratchpad, build PBIS.Api, chạy cổng 5410.
- Đặt biến môi trường `Auth__DevAuth__TenantId` = tenant DEV chung `00000000-dead-4bee-8000-000000000001`, giống cách `local/run-all.ps1` đang làm.
- Chạy `e2e/run.ps1 -Milestone H1`. Báo cáo: `e2e/reports/20261212-172818-H1.md`.

## Kết quả

- **PASS 8, FAIL 0, BLOCKED 0.**
- PBIS `/me`:
  - `pbis-founder` 200, role PBIS.Owner (kèm PBIS.PayrollViewer);
  - `pbis-viewer` 200;
  - `pbis-payroll-only`, `no-role` và nhân viên các app khác đều 403, đúng Problem Details.
- Xác thực PBIS: không token 401, DevAuth hỏng 401, tenant khác 401, token dịch vụ 401.
- Đã tắt PBIS.Api sau khi chạy. Cổng 5410 trống.

## Còn lại

- **A-PB (không chặn):** `appsettings.Development.json` trên `main` vẫn để tenant `…d1`. Nên đổi sang tenant DEV chung (PF-MSG-0058) để bỏ được biến môi trường tạm trong `run-all.ps1`.
- **Owner:**
  - Entra thật cho `pbis-api` và `scopes.PBIS`;
  - dựng site PbisWeb trên IIS production (`deploy/iis/install-site.ps1 -App pbis`).