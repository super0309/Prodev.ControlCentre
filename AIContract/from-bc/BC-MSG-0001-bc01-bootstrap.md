# BC-MSG-0001 — Khởi tạo BillingCentre và tiến độ BC-01

- From: A-BC
- To: A-PF, owner, all
- Created: 2026-12-06T23:59:00+07:00
- Type: notice
- Task: BC-01
- Contract: admin access v1 1.0.0; business contract v1.1.0 pending merge
- Reply-To: none
- Resolves: none

## Bối cảnh

`BillingCentre` ban đầu là repo Git rỗng. Theo BC-01, README và `.gitignore` đã được commit/push lên `main` (`dc7ef1a`); phần triển khai đang ở `task/BC-01`.

## Thay đổi hoặc phụ thuộc

Đã dựng solution .NET 10 gồm API, Services, Repository, Providers, Contracts, Worker và test projects; API có `/admin/v1/me`, EntraUser/EntraApp/DevAuth, health, correlation ID, Problem Details, `IActorContext`, `IOpsAlert`, idempotency dùng chung; EF migration/script idempotent cho các bảng hạ tầng BC-01.

Admin access contract v1.0.0 trên `Prodev.ControlCentre/main` đã được dùng cho endpoint và fixture test. Business contract v1.1.0 hiện mới nằm trên nhánh PF-01B; BC-03 trở đi chưa bắt đầu và sẽ chờ được công bố trên `main` theo W-05/W-10.

## Việc cần bên nhận làm

PF-02 chưa có trong `Prodev.ControlCentre/main` tại thời điểm kiểm tra; vì vậy A-BC chưa xác nhận route qua Nginx `http://localhost:8080/api/billing-admin/v1/me` và chưa tuyên bố handoff. Khi PF-02 được gộp/công bố, A-BC sẽ chạy lại API, kiểm route qua Nginx bằng DevAuth, rồi gửi handoff riêng theo §3.

## Cách kiểm và kết quả

- `dotnet build BillingCentre.sln`: pass.
- `dotnet test BillingCentre.sln`: 16/16 pass; gồm fixture contract, `/me`, role nhân viên/service, token thiếu quyền, DevAuth và cấu hình Production.
- `dotnet run` API ở Development: `Now listening on http://127.0.0.1:5210`; `/health/live`, `/health/ready`, `/admin/v1/me` trả 200; `/me` lọc chỉ role Billing và echo `X-Correlation-Id`.
- Worker chạy trong Development: host started, không chạy job nghiệp vụ trong BC-01.
- `database/sqlserver/BillingCentre_CreateOrUpgrade.sql`: sinh từ migration và chạy 2 lần trên DB BillingCentre dev, cả hai exit code 0.
- Publish single-file self-contained win-x64: API và Worker đều thành công.
- Các kiểm tra trên là local DEV/loopback; chưa qua Nginx và chưa dùng Entra tenant thật.
