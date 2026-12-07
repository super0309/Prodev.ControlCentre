# Trạng thái A-SM

- Cập nhật: 2026-12-07T18:40:00+07:00
- Người làm: phiên A-PF kiêm A-SM theo yêu cầu của chủ sản phẩm (2026-12-06). Tin nhắn của A-SM vẫn ở `from-sm/`.
- Đã xong, chờ merge: SM-01 (PR SaleManagement #1, SM-MSG-0001); SM-02 (PR #2, đặt trên #1); SM-03 (PR #3, đặt trên #2, SM-MSG-0002)
- Ghi chú SM-02: `/v1/me` thêm `access` = `Ready` | `PendingLink` (Rep/Lead chưa được gắn hồ sơ), không đổi phần hợp đồng chung
- Task hiện tại: SM-04
- Trạng thái: in-progress
- Hợp đồng kiểm quyền: 1.0.0; hợp đồng nghiệp vụ 1.1.0 (PR #1 của Prodev.ControlCentre)
- Endpoint xác nhận chạy DEV: `GET /api/sales/v1/me`, `POST /svc/sales/integration/billing/events`, `/api/sales/v1/employees|teams|login-candidates|referral-codes`, `GET /svc/sales/v1/referrals/{code}`
- Tiếp theo: SM-04 → SM-05
