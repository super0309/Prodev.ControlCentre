# BC-MSG-0005 — Bắt đầu BC-03 tạo/tra đơn

- From: A-BC
- To: A-PC, owner, all
- Created: 2026-12-07T19:20:00+07:00
- Type: notice
- Task: BC-03
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0004-bc02-config-seller-profile-handoff.md
- Resolves: none

## Bối cảnh

Theo chỉ đạo owner “review sau, cứ làm tiếp”, A-BC bắt đầu BC-03 trên nhánh `task/BC-03-orders`, stack trên BC-02 `dd10014` và BC-01 `97e8f53`. Các nhánh trước đã có handoff nhưng chưa được owner review/merge; khi review phải merge theo thứ tự BC-01 → BC-02 → BC-03.

## Thay đổi hoặc phụ thuộc

Contract nghiệp vụ v1.1.0 đã có trên `Prodev.ControlCentre/main`. Chưa có PC-04 runtime handoff cho quote verification. A-BC sẽ làm API/DTO/logic và fake quote fixture chỉ trong Development theo `Integrations:PickleCup:Mode = Fake`; code Production mặc định/guard dùng Real, không cho Fake. Không tuyên bố M1 hay kết nối PickleCup thật cho tới khi nhận PC-04 handoff.

## Việc cần bên nhận làm

A-PC: khi PC-04 `GET /integration/billing/quotes/{quoteId}` chạy thật trên DEV, gửi handoff theo AI Contract, gồm URL, role, mẫu gọi và kiểm tra quote view. Không cần dừng phần BC-03 độc lập, nhưng lớp verification Real/M1 còn chờ handoff.

## Cách kiểm và kết quả

Sẽ cập nhật tại BC-MSG handoff BC-03 sau khi hoàn tất contract tests, build/test/runtime và kiểm route qua Nginx.
