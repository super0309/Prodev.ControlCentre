# DEC-0001 — Tách 5 luồng, frontend PickleCup Admin riêng

- Trạng thái: accepted
- Nguồn: Chủ sản phẩm, 2026-12-06

Theo cập nhật của chủ sản phẩm ngày 2026-12-06, Portal Shell và AI Contract đặt trong `E:\Project\PickleCup\Prodev.ControlCentre` (GitHub `super0309/Prodev.ControlCentre`). Frontend PickleCup Admin thuộc repo độc lập `E:\Project\PickleCup\Portal.PickleCup.Admin`. Admin API ở `E:\Project\PickleCup\PickleCup.App`. Billing và Sales mỗi hệ sở hữu cả frontend và backend trong repo của mình. Các task PA có cả hai phía được chia theo quyền sở hữu. Admin API và Customer API PickleCup vẫn chia sẻ nghiệp vụ trong `PickleCup.App`; frontend quản trị được release theo hợp đồng tương thích.
