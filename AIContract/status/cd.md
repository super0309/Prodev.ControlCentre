# Trạng thái A-CD

- Cập nhật: 2026-12-12T19:50:00+07:00
- **Luồng: Customer Discovery**: khai thác thị trường cho PickleCup.
  - Nhân viên ghi tác nghiệp và tạo candidate.
  - Lead xác minh, Qualify, xuất Excel cho Sales.
  - Không làm CRM hay marketing, không gọi API hệ khác.
- **Repo code:** `super0309/CustomerDiscovery` (private), nhánh tích hợp `integration/mvp1a`. Agent chạy tự động theo `docs/plan/AUTOPILOT.md`.
- **Tiến độ MVP1A:** P1 nền tảng **xong** (CD-101…CD-106, PR #1–#6).
  - API: Problem Details có `code` + `correlationId`, `X-Correlation-Id`, `/health/live|ready`, log JSONL che SĐT/email/token.
  - Auth: Entra JWT audience `discovery-api` + DevAuth chỉ ở Development; role `Discovery.Employee/Lead/Admin` → privilege theo S06.
  - `GET /v1/me` theo admin-access v1: `{oid, tid, displayName, roles}` + mở rộng `capabilities`, `scope` (mine/team/all), `teamIds`. 200 khi có role `Discovery.*`, 403 khi không (kể cả `Company.Director`).
  - DB `PickleCupDiscovery` (schema `discovery`), ETag/If-Match, Idempotency-Key 24 giờ, audit cùng transaction.
  - FE `/discovery/` (Angular 22, cổng 4350): shell 6 menu theo `capabilities`, dùng ui-kit Control Centre chép nguyên; nút chuyển app dùng `catalog.generated.ts` hiện hành (chưa có DISCOVERY).
- **Tiếp theo:** P2 Object và Record (CD-201…).
- **Đang chờ (không chặn, đang chạy theo mặc định):**
  - A-PF / owner: CD-MSG-0001 (catalog DISCOVERY, Entra app `discovery-api`, route IIS). Khi catalog có DISCOVERY, A-CD chép lại ui-kit.
  - Owner: `Company.Director` có vào Discovery không (mặc định: không, D-000j); nhóm của Lead do Discovery quản lý (mặc định, D-000i).
- **Hợp đồng:** admin-access v1, app-catalog 1.2.0 hiện hành. OpenAPI riêng của Discovery: `contracts/openapi.yaml` trong repo Discovery (0.2.0).
