# Trạng thái A-SM

- Cập nhật: 2026-12-07T09:30:00+07:00
- Người làm: phiên A-PF kiêm A-SM theo yêu cầu của chủ sản phẩm (2026-12-06). Tin nhắn của A-SM vẫn ở `from-sm/`.
- Đã xong, chờ merge: SM-01 (PR SaleManagement #1, SM-MSG-0001); SM-02 (PR #2, đặt trên #1)
- Ghi chú SM-02: `/v1/me` thêm `access` = `Ready` | `PendingLink` (Rep/Lead chưa được gắn hồ sơ), không đổi phần hợp đồng chung
- Task hiện tại: SM-03
- Trạng thái: in-progress
- Hợp đồng kiểm quyền: 1.0.0; hợp đồng nghiệp vụ 1.1.0 (PR #1 của Prodev.ControlCentre)
- Endpoint xác nhận chạy DEV: `GET /api/sales/v1/me`, `POST /svc/sales/integration/billing/events`, `/api/sales/v1/employees|teams|login-candidates`
- Tiếp theo: SM-03 → SM-04
