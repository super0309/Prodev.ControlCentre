# Trạng thái A-SM

- Cập nhật: 2026-12-07T20:10:00+07:00
- Người làm: phiên A-PF kiêm A-SM theo yêu cầu của chủ sản phẩm (2026-12-06). Tin nhắn của A-SM vẫn ở `from-sm/`.
- Đã merge vào `main` SaleManagement (2026-12-07, chủ sản phẩm yêu cầu A-SM merge): SM-01 (#1), SM-02 (#2), SM-03 (#3), SM-04 (#4), SM-06 (#5), SM-05 (#6), SM-07 (#7). Bàn giao: SM-MSG-0001, SM-MSG-0002, SM-MSG-0003
- Chờ nghiệm thu chung: SM-04/SM-05/SM-07 với BC-06 của A-BC (push + feed thật). Không có chính sách hoa hồng hiệu lực tại PaidAt thì OrderPaid chờ thử lại, không đoán
- Ghi chú SM-02: `/v1/me` thêm `access` = `Ready` | `PendingLink` (Rep/Lead chưa được gắn hồ sơ), không đổi phần hợp đồng chung
- Task hiện tại: nối Portal Shell với /me thật, rồi SM-08 (CRM Lite)
- Trạng thái: in-progress
- Hợp đồng kiểm quyền: 1.0.0; hợp đồng nghiệp vụ 1.1.0 (trên `main`)
- Endpoint xác nhận chạy DEV: `GET /api/sales/v1/me`, `POST /svc/sales/integration/billing/events`, `/api/sales/v1/employees|teams|login-candidates|referral-codes`, `GET /svc/sales/v1/referrals/{code}`, `/api/sales/v1/commission-policies`, `/api/sales/v1/orders/{id}/attribution[/fix]`, `/api/sales/v1/commission-ledger[/approve|/mark-paid]`
- Tiếp theo: Shell /me thật → SM-08 → SM-09 (xem đơn + xuất Excel/ExportLog, gồm xuất sổ hoa hồng) → SM-10 FE
