# Trạng thái A-BC

- Cập nhật: 2026-12-06T23:59:00+07:00
- Task hiện tại: BC-01 — khung API, Worker, DB và kiểm quyền `/admin/v1/me`
- Trạng thái: in-progress; chờ ghép qua Nginx DEV để hoàn tất handoff
- Nhánh task: `task/BC-01` từ commit khởi tạo `main` `dc7ef1a`
- Hợp đồng: admin access v1 1.0.0 trên `main`; business contract v1 1.1.0 của PF-01B đang chờ owner gộp, chưa dùng cho BC-03+
- Endpoint đã chạy trực tiếp trên DEV: `http://127.0.0.1:5210/admin/v1/me`, `/health/live`, `/health/ready`; chưa xác nhận qua Nginx nên chưa phải handoff theo §3
- Integrations Mode: PickleCup=Real, Sales=Real (cấu hình); chưa gọi endpoint nghiệp vụ
- Blockers: không chặn code BC-01; ghép/handoff qua Nginx chờ PF-02 được công bố trên `main`; BC-03+ chờ business contract v1.1.0 trên `main`
- Tiếp theo: hoàn tất test/runtime, đưa `task/BC-01` lên remote; sau khi PF-02 khả dụng xác nhận `/api/billing-admin/v1/me` qua Nginx và gửi handoff
- Đã kiểm: `dotnet build BillingCentre.sln`; `dotnet test BillingCentre.sln` (16/16); publish API/Worker single-file win-x64; SQL script idempotent chạy 2 lần; API runtime health và `/me` 200 trên loopback
