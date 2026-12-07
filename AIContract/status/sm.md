# Trạng thái A-SM

- Cập nhật: 2026-12-08T10:30:00+07:00
- Người làm: phiên A-PF kiêm A-SM theo yêu cầu của chủ sản phẩm (2026-12-06). Tin nhắn của A-SM vẫn ở `from-sm/`.
- Đã merge vào `main` SaleManagement (2026-12-07, chủ sản phẩm yêu cầu A-SM merge): SM-01 (#1), SM-02 (#2), SM-03 (#3), SM-04 (#4), SM-06 (#5), SM-05 (#6), SM-07 (#7), SM-08A (#8), SM-08B (#9), SM-09 (#10). Bàn giao: SM-MSG-0001, SM-MSG-0002, SM-MSG-0003
- Chờ nghiệm thu chung: SM-04/SM-05/SM-07 với BC-06 của A-BC (push + feed thật). Không có chính sách hoa hồng hiệu lực tại PaidAt thì OrderPaid chờ thử lại, không đoán
- Ghi chú SM-02: `/v1/me` thêm `access` = `Ready` | `PendingLink` (Rep/Lead chưa được gắn hồ sơ), không đổi phần hợp đồng chung
- Shell /me thật: xong. H1-ME-SALES, H1-AUTHN-SALES PASS qua Nginx; Shell (bản fixture, "Gọi API thật") hiện ô SALES cho 6 nhân viên có role Sales, ẩn với no-role/billing-viewer
- Adapter e2e `sales.commissionsByOrder` đã công bố: PR Prodev.ControlCentre #7, đã merge
- SM-08A (khách, nhận/chuyển khách, lead, hoạt động, cơ hội): PR SaleManagement #8, đã merge. Giai đoạn cơ hội lấy từ `Crm:OpportunityStages` (danh sách đề xuất, chủ sản phẩm sửa được)
- SM-08B (nhập lead bằng Excel): PR SaleManagement #9, đã merge. `GET /api/sales/v1/leads/import-template`, `POST /api/sales/v1/leads/import` (multipart `file`, `dryRun`, Idempotency-Key; tất cả hoặc không, báo lỗi theo dòng/cột)
- SM-09 (xem đơn theo quyền, xuất Excel có ExportLog): PR SaleManagement #10, đã merge. `GET /api/sales/v1/orders[/{id}|/export]`, `GET /api/sales/v1/commission-ledger/export` (tối đa `Export:MaxRows`, quá thì 400 `EXPORT_TOO_LARGE`, CTV 403). Kèm sửa IT19 chập chờn (người thua nhận 404 thay vì 409)
- Owner xác nhận 2026-12-08: (1) người cùng bán = người chăm sóc khách lúc đơn được trả tiền; (2) xuất Excel tối đa 5000 dòng/file (`Export:MaxRows`); (3) lead chuyển thành khách chưa có người chăm sóc → giao cho người phụ trách lead sớm nhất còn hoạt động; (4) giai đoạn cơ hội: Mới, Đã liên hệ, Đã demo, Đã báo giá, Đàm phán
- SM-11 (API báo cáo): đã merge vào main (PR #11). `GET /api/sales/v1/reports/sales?from=yyyy-MM&to=yyyy-MM&groupBy=person|team|product|orderType|campaign|employmentType|month`, `/export` (ExportLog, CTV 403)
- Task hiện tại: SM-10 FE, nhánh `task/SM-10`: `src/frontend/sales-app` (khung PA-02 + ui-kit PF-05 `02b4f31`, base `/sales/`, dev server 4330, MSAL scope `sales-api`, `/api/sales/v1/me` trước khi mở màn, PendingLink chỉ hiện trang chờ). Menu: mọi role Sales + Director: Tổng quan, Khách hàng, Đơn hàng, Hoa hồng, Báo cáo; Rep/Lead/Manager/Admin thêm Lead, Việc cần làm, Cơ hội, Mã giới thiệu; Đội Sales chỉ Admin; Chính sách hoa hồng Manager/Admin. Bản đầu: màn đọc + xuất Excel, thao tác ghi làm tiếp sau.
- Trạng thái: in-progress
- Hợp đồng kiểm quyền: 1.0.0; hợp đồng nghiệp vụ 1.1.0 (trên `main`)
- Endpoint xác nhận chạy DEV: `GET /api/sales/v1/me`, `POST /svc/sales/integration/billing/events`, `/api/sales/v1/employees|teams|login-candidates|referral-codes`, `GET /svc/sales/v1/referrals/{code}`, `/api/sales/v1/commission-policies`, `/api/sales/v1/orders/{id}/attribution[/fix]`, `/api/sales/v1/commission-ledger[/approve|/mark-paid]`, `/api/sales/v1/customers|leads|activities|opportunities` (SM-08A, trên `main`)
- Tiếp theo: SM-10 FE; nghiệm thu chung với BC-06 khi A-BC sẵn sàng
