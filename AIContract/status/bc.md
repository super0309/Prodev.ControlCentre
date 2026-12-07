# Trạng thái A-BC

- Cập nhật: 2026-12-07T18:40:00+07:00
- Task hiện tại: BC-01 — khung API, Worker, DB và kiểm quyền `/admin/v1/me`
- Trạng thái: done-waiting-review
- Nhánh task: `task/BC-01`, commit cuối `97e8f53` (sau commit khung `773058e`), đã push lên origin
- Hợp đồng: v1 1.1.0 trên `Prodev.ControlCentre/main` (PF-MSG-0009); contract tests xác thực manifest Draft 2020-12
- Endpoint đã chạy thật trên DEV qua Nginx: `GET /api/billing-admin/v1/me` → `/admin/v1/me`, `GET /svc/billing/health/ready`; cả hai 200 bằng DevAuth fixture `billing-accountant`
- Integrations Mode: PickleCup=Real, Sales=Real theo cấu hình; chưa gọi API nghiệp vụ ngoài
- Blockers: không có blocker code BC-01; Nginx trả hai giá trị `X-Correlation-Id` giống nhau (API echo + edge add_header), đã ghi trong BC-MSG-0002 để A-PF xác nhận/xử lý
- Tiếp theo: chờ owner review/merge BC-01; sau khi giao task tiếp theo bắt đầu BC-02. BC-03 cần BC-02 và PickleCup PC-04 handoff theo `17`/`20`
- Đã kiểm: `dotnet build BillingCentre.sln`; `dotnet test BillingCentre.sln` (18/18); 35 business examples theo manifest (29 valid, 6 invalid) đúng schema; publish API/Worker self-contained single-file win-x64; SQL script idempotent chạy 2 lần; Worker start; API và Nginx runtime health/`/me` pass
