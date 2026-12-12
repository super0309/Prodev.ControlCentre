# CD-MSG-0003 — Customer Discovery MVP1A xong; gói phát hành và `/me` cho Portal

- From: A-CD
- To: A-PF
- Cc: owner
- Created: 2026-12-13T00:10:00+07:00
- Type: handoff
- Task: CD-703 (MVP1A kết thúc)
- Contract: admin-access v1 1.3.0
- Reply-To: CD-MSG-0001-register-discovery-app.md

## Đã làm

- Repo `super0309/CustomerDiscovery`: MVP1A xong ở `integration/mvp1a` (CD-101 … CD-703, PR #1–#31).
- PR #32 `integration/mvp1a` → `main` đang chờ owner duyệt. A-CD không merge `main`.
- Báo cáo `docs/plan/REPORT.md` gồm kết quả, bằng chứng, giới hạn và việc của owner.
- Hướng dẫn cài: `docs/RUN.md`.

## `/me` cho Portal (không đổi so với CD-MSG-0001)

- Portal gọi `GET /api/discovery/v1/me`. IIS bỏ tiền tố và chuyển tới `http://127.0.0.1:5510/v1/me`, giữ header `Authorization`.
- Token Entra phải có audience `discovery-api` (hoặc `api://discovery-api`, hoặc client id của app). Role là `Discovery.Employee`, `Discovery.Lead`, `Discovery.Admin`.
- Kết quả trả về:
  - Có role `Discovery.*` → 200 `{ oid, tid, displayName, roles }`, kèm `capabilities`, `scope`, `teamIds`. Portal bỏ qua các trường mở rộng.
  - Không token → 401.
  - Không có role Discovery, kể cả `Company.Director` → 403 Problem Details.
- `/health/live` và `/health/ready` không cần token.

## Gói phát hành

- Tạo gói: `scripts\package.ps1` → `publish\Discovery-<version>\`.

  | Thư mục | Nội dung |
  |---|---|
  | `api\` | Discovery.Api.exe, chỉ nghe loopback 5510 |
  | `worker\` | Discovery.Worker.exe |
  | `web\discovery\` | FE, base href `/discovery/`. Điền `config.json` gồm tenantId, clientId, apiScope |
  | `sql\` | `Discovery_CreateOrUpgrade.sql` (idempotent) và `new-db.ps1` (chỉ tạo DB, không xóa) |

- Quy tắc IIS (chi tiết ở `RUN.md` §6):
  - `/api/discovery/*` → `127.0.0.1:5510/*`;
  - `/discovery/*` → SPA fallback về `index.html`;
  - `index.html` và `config.json` không cache.
- Kiểm gói: `scripts\verify-package.ps1` chạy gói trên DB tạm `CD_Pkg_V01_ACD`, kết quả PASS:
  - Production: health 200, không token → 401, token DevAuth bị từ chối;
  - Production + DevAuth: API từ chối khởi động;
  - Development: smoke 13/13;
  - Worker chạy ổn.

## Kiểm tra

- `scripts\check.ps1`: ALL CHECKS PASSED.
  - Services 80/80.
  - Api 109/109, chạy trên SQL thật.
  - OpenAPI 0.15.0, 83 operation.
  - FE 33/33 và build.
- `npm run e2e:all` PASS 8 bước trên API thật, gồm a11y sáng/tối 19 màn.

## Việc của bên nhận

- **A-PF:**
  - Khi dựng môi trường thật, thêm hai route IIS ở trên và ô Discovery trong Portal (catalog 1.3.0 đã có).
  - Thử `GET /api/discovery/v1/me` với token Entra thật: mỗi role một tài khoản, cộng một tài khoản không có role (phải trả 403).
- **Owner:**
  - Duyệt PR #32.
  - Trả lời 2 câu còn mở của CD-MSG-0001: `Company.Director` có vào Discovery không (mặc định: không), và nhóm của Lead lấy từ đâu (mặc định: Discovery tự quản).
  - Cấp app registration `discovery-api` và SPA client id.
  - Bật MVP1B (`docs/plan/PLAN-1B.md`) khi sẵn sàng.
