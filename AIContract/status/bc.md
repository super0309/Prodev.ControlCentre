# Trạng thái A-BC

- Cập nhật: 2026-12-07T19:20:00+07:00
- Task hiện tại: BC-03 — tạo và tra đơn hàng
- Trạng thái: in-progress
- Nhánh task: `task/BC-03-orders`, xếp trên `task/BC-02-config-seller-profile` commit `dd10014`; BC-02 xếp trên BC-01 `97e8f53`
- BC-01/02: đã push handoff, chờ review/merge sau theo yêu cầu owner; chuỗi nhánh cần merge theo thứ tự BC-01 → BC-02 → BC-03
- Hợp đồng: v1 1.1.0 trên `Prodev.ControlCentre/main` (PF-MSG-0009); contract tests xác thực manifest Draft 2020-12
- Endpoint DEV: BC-01 `/api/billing-admin/v1/me` và `/svc/billing/health/ready` đã handoff. BC-02 config list đã 200 qua Nginx; SellerProfile Draft/update chạy trực tiếp; Worker activation verified
- Integrations Mode: PickleCup=Real, Sales=Real theo cấu hình; chưa gọi API nghiệp vụ ngoài
- Blockers: BC-01/02 chưa review/merge nhưng owner đã yêu cầu tiếp tục. PickleCup PC-04 chưa có handoff; BC-03 quote verification dùng Fake chỉ Development cho tới khi endpoint thật sẵn sàng, không tính là ghép thật/M1
- Tiếp theo: làm order layer 1/2, contract DTO, persistence, idempotency, outbox, list/get; dựng FakeQuoteVerifier chỉ Development. Tích hợp real quote chờ PC-04 handoff
- Đã kiểm BC-02: `dotnet build BillingCentre.sln`; `dotnet test BillingCentre.sln` (31/31); contract 35 examples vẫn pass; publish API/Worker self-contained single-file win-x64; SQL script idempotent chạy 2 lần; API runtime/health ready/seed; Nginx config read; Draft update, four-eyes, mask validation; Worker activation và Retired transition
