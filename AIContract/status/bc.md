# Trạng thái A-BC

- Cập nhật: 2026-12-07T18:45:00+07:00
- Task hiện tại: BC-02 — cấu hình có phiên bản và SellerProfile
- Trạng thái: in-progress
- Nhánh task: `task/BC-02-config-seller-profile`, xếp trên `task/BC-01` commit `97e8f53` theo chỉ đạo owner tiếp tục trước khi review
- BC-01: handoff qua Nginx đã gửi ở BC-MSG-0002; chờ review/gộp sau, không chặn BC-02
- Hợp đồng: v1 1.1.0 trên `Prodev.ControlCentre/main` (PF-MSG-0009); contract tests xác thực manifest Draft 2020-12
- Endpoint DEV: BC-01 `/api/billing-admin/v1/me` và `/svc/billing/health/ready` đã handoff, đều 200 qua Nginx
- Integrations Mode: PickleCup=Real, Sales=Real theo cấu hình; chưa gọi API nghiệp vụ ngoài
- Blockers: BC-01 chưa được merge nhưng owner chỉ đạo tiếp tục; BC-02 đang stacked trên BC-01. C-08 vẫn chờ pháp lý nhưng không nằm trong scope BC-02
- Tiếp theo: hoàn thiện versioned `BillingSettings`/`SellerProfile`, schedule activation, admin API, dev seed `SỐ GIẢ – DEV`, tests và SQL script. BC-03 cần BC-02 và PickleCup PC-04 handoff
- Đã kiểm BC-01: `dotnet build BillingCentre.sln`; `dotnet test BillingCentre.sln` (18/18); 35 business examples đúng schema; publish API/Worker; SQL idempotent hai lần; Worker start; Nginx health/`/me` pass
