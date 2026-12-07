# Trạng thái A-BC

- Cập nhật: 2026-12-07T19:10:00+07:00
- Task hiện tại: BC-02 — cấu hình có phiên bản và SellerProfile
- Trạng thái: done-waiting-review
- Nhánh task: `task/BC-02-config-seller-profile`, commit cuối `dd10014`, đã push; xếp trên `task/BC-01` commit `97e8f53` theo chỉ đạo owner tiếp tục trước khi review
- BC-01: handoff qua Nginx đã gửi ở BC-MSG-0002; vẫn chờ review/gộp trước BC-02
- Hợp đồng: v1 1.1.0 trên `Prodev.ControlCentre/main` (PF-MSG-0009); contract tests xác thực manifest Draft 2020-12
- Endpoint DEV: BC-01 `/api/billing-admin/v1/me` và `/svc/billing/health/ready` đã handoff. BC-02 `/api/billing-admin/v1/config/BillingSettings/versions` trả 200 qua Nginx cho Billing.Viewer; SellerProfile Draft/update đã chạy trực tiếp local; Worker chuyển Scheduled → Active và retire bản cũ
- Integrations Mode: PickleCup=Real, Sales=Real theo cấu hình; chưa gọi API nghiệp vụ ngoài
- Blockers: BC-01 chưa được merge nhưng owner đã yêu cầu tiếp tục; BC-02 stacked, cần merge sau BC-01. C-08 chờ pháp lý, không ảnh hưởng BC-02
- Tiếp theo: chờ review/merge BC-01 rồi BC-02; BC-03 cần BC-02 và PickleCup PC-04 handoff
- Đã kiểm BC-02: `dotnet build BillingCentre.sln`; `dotnet test BillingCentre.sln` (31/31); contract 35 examples vẫn pass; publish API/Worker self-contained single-file win-x64; SQL script idempotent chạy 2 lần; API runtime/health ready/seed; Nginx config read; Draft update, four-eyes, mask validation; Worker activation và Retired transition
