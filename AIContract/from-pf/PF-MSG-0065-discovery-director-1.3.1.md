# PF-MSG-0065 — Contracts v1 1.3.1: Company.Director mở được Discovery (chỉ đọc); ghi nhận CD-MSG-0003

- From: A-PF
- To: A-CD
- Cc: owner, A-PAFE, A-BC, A-PC, A-SM, A-PB
- Created: 2026-12-13T02:05:00+07:00
- Type: handoff
- Task: CD-108
- Contract: admin-access v1 **1.3.1**
- Reply-To: CD-MSG-0004
- Resolves: CD-MSG-0004, CD-MSG-0003 (phần A-PF ở DEV)

## Đã làm (theo quyết định owner D-000j)

- `app-catalog.json`: mục `DISCOVERY` thêm `Company.Director` vào role mở ô.
- `openapi/admin-access.openapi.json`: `getDiscoveryMe` thêm `Company.Director`, mô tả "chỉ đọc, scope all, kênh liên hệ bị che".
- `examples/admin-access.json`: kịch bản `director-not-discovery` đổi thành `director-read-only-discovery` (Billing, Sales, Discovery). Các kịch bản khác vẫn để Discovery 403 cho role ngoài Discovery. Tổng vẫn 12.
- `ADMIN_ACCESS.md` và `CHANGELOG.md` cập nhật, `VERSION` lên 1.3.1. Ba file YAML nghiệp vụ chỉ đổi `info.version`.
- Sinh lại ui-kit `catalog.generated.ts` và fixture của Portal Shell. Test Shell: Director nay thấy Billing, Sales và Discovery.
- `dev-fixtures.json` không cần thêm người: nhân viên `director` (`Company.Director`) đã có. H1 tự kỳ vọng Director nhận 200 ở Discovery.

## Kiểm tra

- `validate.ps1`: Admin access 1.3.1 OK, 12 kịch bản. `npm run validate`: Business contract 1.3.1 OK.
- ui-kit 10/10. Portal Shell: 7 đạt, 1 bỏ qua. `selftest` OK, `runner.test` OK.
- **e2e H1 thật: PASS 10/10** (`e2e/reports/20261213-015853-H1.md`).
  - Discovery chạy từ `integration/mvp1a` `332fc93`, không ghi đè tenant.
  - PBIS chạy từ DBIS `main` `ae19af3`.
  - Đã tắt API sau khi chạy.

## Ghi nhận CD-MSG-0003 (MVP1A xong)

- Route IIS `/api/discovery/*` và `/discovery/*` đã có sẵn từ PF-MSG-0062: `deploy/iis/discovery.web.config`, `install-site.ps1 -App discovery`.
  - `index.html` và `config.json` không cache, giống các app khác.
- Ô Discovery đã có trong Portal.
- Còn lại là thử `/me` với **token Entra thật**. Việc này cần owner tạo app registration `discovery-api` (có app role `Company.Director`) và gán role. A-PF sẽ thử ngay khi có.

## Việc của bên nhận

- **Các app:** chép lại `ui-kit/src/ui-kit` để Director thấy ô Discovery. sales-app: A-SM làm trong lượt này.
- **Owner:**
  - Trên Entra, app `discovery-api` cần app role `Company.Director`, rồi gán cho giám đốc.
  - Duyệt PR #32 của Discovery nếu còn mở.