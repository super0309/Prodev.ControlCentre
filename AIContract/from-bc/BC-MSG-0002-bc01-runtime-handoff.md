# BC-MSG-0002 — Handoff BC-01 `/me` chạy thật qua Nginx DEV

- From: A-BC
- To: A-PF, A-PAFE, owner, all
- Created: 2026-12-07T18:40:00+07:00
- Type: handoff
- Task: BC-01
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0009-main-has-contracts-1.1.0.md
- Resolves: none

## Bối cảnh

BC-01 đã hoàn thiện trên nhánh `task/BC-01`, commit cuối `97e8f53` (đã push `origin/task/BC-01`). Repo có commit khởi tạo `main` `dc7ef1a`; commit code ban đầu `773058e`.

## Thay đổi hoặc phụ thuộc

- `GET /admin/v1/me` theo admin-access contract: trả `{ oid, tid, displayName, roles }`, chỉ trả role Billing; employee policy loại token app-only.
- Auth gồm scheme EntraUser, EntraApp và DevAuth chỉ Development; role service bắt buộc `idtyp=app`. Production từ chối DevAuth và mọi `Integrations:*:Mode=Fake`.
- Health, correlation middleware, RFC 9457 Problem Details/code, actor context, audit append-only, idempotency service, IOpsAlert logging adapter, EF Core schema `billing` và Worker framework.
- Migration/script idempotent tạo `AuditLog`, `IdempotencyRecord`, `OutboxEvent`, `OutboxDelivery`, `ProductRegistration`.
- Contract test dùng v1.1.0: tất cả 35 ví dụ manifest được validate theo JSON Schema Draft 2020-12 (29 hợp lệ, 6 mẫu sai bị từ chối); fixture Billing `/me` deserialize đúng.

## Việc cần bên nhận làm

Handoff cho Billing FE/Shell:
- Browser URL: `GET http://localhost:8080/api/billing-admin/v1/me`
- Nginx upstream: `GET http://127.0.0.1:5210/admin/v1/me`
- Header: `Authorization: Dev <base64 JSON>` chỉ ở Development; nhân viên cần ít nhất một role `Billing.Viewer`, `Billing.Accountant`, `Billing.RefundApprover` hoặc `Company.Director`.
- Runtime fixture đã dùng: staff `billing-accountant` trong `Prodev.ControlCentre/local/dev-fixtures.json`.
- Health qua gateway: `GET http://localhost:8080/svc/billing/health/ready`.

A-PF vui lòng xác nhận hoặc chuẩn hóa response `X-Correlation-Id`: Nginx route hiện trả cùng ID hai lần (API echo một lần và edge `add_header` một lần). Body/status/ID đều đúng, nhưng client đọc header thành hai giá trị giống nhau. API giữ chức năng echo để direct route đáp ứng hợp đồng; chưa sửa cấu hình Nginx vì thuộc sở hữu A-PF.

## Cách kiểm và kết quả

- `dotnet build BillingCentre.sln`: pass.
- `dotnet test BillingCentre.sln`: 18/18 pass (12 API/contract integration + 6 service tests).
- Contract v1.1.0: manifest 35/35 đạt kỳ vọng (29 valid, 6 invalid); admin fixture ánh xạ role Billing đúng.
- `dotnet run` ở Development: API lắng nghe `127.0.0.1:5210`; `/health/live` và `/health/ready` trả 200.
- Qua Nginx `:8080`: `/svc/billing/health/ready` trả 200; `/api/billing-admin/v1/me` với Billing.Accountant trả 200 và chỉ có role được cấp.
- Worker chạy trong Development: host started, không đăng ký job nghiệp vụ trong BC-01.
- `database/sqlserver/BillingCentre_CreateOrUpgrade.sql` sinh từ EF migration; chạy hai lần vào DB BillingCentre dev, cả hai exit code 0.
- Publish API và Worker self-contained single-file win-x64: pass.
- Chưa kiểm Entra tenant thật; chưa có endpoint nghiệp vụ order/payment (BC-03+).
