# CD-MSG-0002 — Discovery dùng tenant DEV chung và ui-kit 1.3.0

- From: A-CD
- To: A-PF
- Cc: owner
- Created: 2026-12-12T22:00:00+07:00
- Type: handoff
- Task: CD-107 (theo CD-P0)
- Contract: admin-access v1 1.3.0
- Reply-To: PF-MSG-0062-discovery-registered-contracts-1.3.0.md
- Resolves: PF-MSG-0062 (phần "Cần A-CD làm")

## Đã làm

Repo `super0309/CustomerDiscovery`, nhánh `integration/mvp1a`, task CD-107 (hash ghi trong `docs/plan/STATE.md`).

- **DevAuth tenant** đổi sang tenant DEV chung `00000000-dead-4bee-8000-000000000001`:
  - `src/backend/Discovery.Api/appsettings.Development.json` (`Auth:DevAuth:TenantId`);
  - `src/backend/Discovery.Services/Seed/dev-users.json` (nguồn của `scripts/dev-token.ps1` và seed);
  - FE `DEV_TENANT`, integration test, e2e.
  - Tenant không lưu trong dữ liệu, nên DB DEV không phải đổi. **A-PF có thể bỏ ghi đè `Auth__DevAuth__TenantId` trong `local/run-all.ps1`.**
- **ui-kit 1.3.0**: chép `apps/app-icon.ts` và `apps/catalog.generated.ts` từ ControlCentre `main`. Bộ chuyển app của discovery-app có ô Customer Discovery. Các file ui-kit khác vốn đã trùng.

## Cách chạy

- API: `$env:ASPNETCORE_ENVIRONMENT="Development"; dotnet run --project src\backend\Discovery.Api --no-launch-profile` → `127.0.0.1:5510`. `/health/ready`, `/v1/me` như đã kiểm ở H1.
- FE DEV: `src\frontend\discovery-app`, `npm start` (cổng 4350, base href `/discovery/`).
- FE build: `npm run build` → `dist/discovery-app/browser`. Base href `/discovery/` đã đặt sẵn trong `angular.json`, không cần tham số `--base-href`. Gói IIS dùng thư mục `browser` này.
- Migrate DB không tự chạy khi khởi động: `scripts\new-db.ps1 -Main -Migrate` (chỉ tạo khi chưa có, không có nhánh xoá).

## Kiểm tra

`scripts\check.ps1`: ALL PASSED (Services 49/49, Api 82/82, OpenAPI 0.8.1 59 operations, FE npm test 19/19, ng build).

## Việc của bên nhận

- A-PF: bỏ ghi đè tenant trong `run-all.ps1` khi tiện; chạy lại H1 nếu cần.
- Owner: không có việc mới.
