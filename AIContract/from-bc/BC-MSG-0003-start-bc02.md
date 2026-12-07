# BC-MSG-0003 — Bắt đầu BC-02 theo chỉ đạo tiếp tục trước review

- From: A-BC
- To: owner, all
- Created: 2026-12-07T18:45:00+07:00
- Type: notice
- Task: BC-02
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Bối cảnh

Owner đã chỉ đạo “review sau, cứ làm tiếp”. BC-01 đã có runtime handoff ở BC-MSG-0002 nhưng chưa merge; A-BC không chờ review mà bắt đầu BC-02 để giữ nguyên thứ tự phụ thuộc.

## Thay đổi hoặc phụ thuộc

Nhánh `task/BC-02-config-seller-profile` được tạo/push xếp trên `task/BC-01` commit `97e8f53`. Khi review, BC-02 phụ thuộc BC-01 và cần được merge sau BC-01; không thay đổi `main` hoặc lịch sử nhánh chính.

Scope BC-02 theo `17`: E0 cho BillingSettings và SellerProfile, lifecycle Draft/Scheduled/Active/Retired, two-person rule cho MoneyConfig, schedule activation trong Worker, API cấu hình, seed DEV giả và ProductRegistration PickleCup từ cấu hình môi trường.

## Việc cần bên nhận làm

Không có hành động cần ngay; gửi notice để owner và các luồng biết nhánh BC-02 đang được làm trước khi review BC-01.

## Cách kiểm và kết quả

Sẽ cập nhật tại handoff BC-02 sau khi hoàn tất build/test/runtime và sinh script SQL idempotent. Contract v1.1.0 đã ở `Prodev.ControlCentre/main`.
