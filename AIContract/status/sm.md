# Trạng thái A-SM

- **ui-kit 1.3.1 (Director thấy ô Discovery) vào sales-app** (PF-MSG-0065): https://github.com/super0309/SaleManagement/pull/19, main `f67bde4`. npm test 8/8, ng build OK. Chỉ FE.
- **ui-kit 1.3.0 (Customer Discovery) vào sales-app** (PF-MSG-0062): PR #18, main `5cc3600`. Chép `app-icon.ts` (icon `target`) và `catalog.generated.ts`, sinh lại `portal-data.fixture.ts`. npm test 8/8, ng build OK. Chỉ FE, không cần chạy hồi quy API.
- 2026-12-12: sales-app chép ui-kit 1.2.0 (ô PBIS trong bộ chuyển app) và sinh lại `portal-data.fixture.ts`: SaleManagement PR #17, `main` = `f36d749`. npm test 8/8, ng build đạt. Chỉ đổi FE, không đổi API hay DB.
- **READY-FOR-OWNER (A-SM, 2026-12-11T11:15+07:00):**
  - SaleManagement `main` = `8fc25d2`. M2 đã đạt (PF-MSG-0050).
  - Owner chạy theo thứ tự:
    1. backup COPY_ONLY DB Sales;
    2. chạy `database/sqlserver/SalesManagement_CreateOrUpgrade.sql`;
    3. `dotnet test SalesManagement.sln`;
    4. publish Sales.Api.
  - Việc của owner: Entra thật (`sales-service`, `referrals.validate`) và secret HMAC webhook Billing → Sales trên máy local.

- Cập nhật: 2026-12-10T23:35:00+07:00
- **Nghiệm thu M2 đạt** (PF-MSG-0050): IT01-SALES (khách tự mua, không hoa hồng), IT02 (mã nhân viên → 1 dòng Accrual 5%), IT09 (Sales tắt rồi bật, bù sau 36s), M2-REFERRAL-API, M2-EVENT-SIGNATURE-SM. Còn: Entra thật.
- **Bàn giao (PF-MSG-0047):** từ 22:30 phiên A-SM cũ chỉ báo tiến độ; phiên đang chạy A-PC nhận A-SM. SM-01→SM-11 đã merge, còn nghiệm thu M2 và Entra thật.
- Người làm: phiên A-PF kiêm A-SM theo yêu cầu của chủ sản phẩm (2026-12-06). Tin nhắn của A-SM vẫn ở `from-sm/`.
- Đã merge vào `main` SaleManagement (2026-12-07, chủ sản phẩm yêu cầu A-SM merge): SM-01 (#1), SM-02 (#2), SM-03 (#3), SM-04 (#4), SM-06 (#5), SM-05 (#6), SM-07 (#7), SM-08A (#8), SM-08B (#9), SM-09 (#10). Bàn giao: SM-MSG-0001, SM-MSG-0002, SM-MSG-0003
- Nghiệm thu chung với BC-06 (2026-12-09, SM-MSG-0004): 217 đơn khớp trạng thái Billing–Sales trên feed lúc đó; A-BC đính chính feed chưa an toàn (BC-MSG-0015), chưa tính IT09. Push chờ A-BC sửa INT-0004/0005. SM-05/07 có mã giới thiệu trên luồng chung: chờ M2 (adapter A-PC). Không có chính sách hoa hồng hiệu lực tại PaidAt thì OrderPaid chờ thử lại, không đoán
- 2026-12-09 22:30: Sales main `8fc25d2` với Billing `1d245fc` (phạm vi event theo consumer): feed đủ 5 loại, push Delivered, inbox không trùng (383/383), đơn khớp 246/246 — SM-MSG-0007.
- Nghiệm thu chung SM-04 với BC-06 sau migration (2026-12-09 18:30, SM-MSG-0006): push 367/367 Delivered, feed đọc lại dedup, 239/239 đơn khớp — ĐẠT. IT02/IT09 đầy đủ chờ adapter A-PC.
- SM-04 sửa: RefundCompleted đến trước OrderPaid làm mất OrderPaid (bị coi là cũ) → nay chờ OrderPaid. PR SaleManagement #15, đã merge (SM-MSG-0005).
- SM-02: DevAuth nhận `auth_time` cả số lẫn chuỗi số (PR SaleManagement #16, đã merge). Sẵn sàng đọc lại feed Billing sau migration BC-06 (dedup theo eventId) — PF-MSG-0020.
- Ghi chú SM-02: `/v1/me` thêm `access` = `Ready` | `PendingLink` (Rep/Lead chưa được gắn hồ sơ), không đổi phần hợp đồng chung
- Shell /me thật: xong. H1-ME-SALES, H1-AUTHN-SALES PASS qua Nginx; Shell (bản fixture, "Gọi API thật") hiện ô SALES cho 6 nhân viên có role Sales, ẩn với no-role/billing-viewer
- Adapter e2e `sales.commissionsByOrder` đã công bố: PR Prodev.ControlCentre #7, đã merge
- SM-08A (khách, nhận/chuyển khách, lead, hoạt động, cơ hội): PR SaleManagement #8, đã merge. Giai đoạn cơ hội lấy từ `Crm:OpportunityStages` (danh sách đề xuất, chủ sản phẩm sửa được)
- SM-08B (nhập lead bằng Excel): PR SaleManagement #9, đã merge. `GET /api/sales/v1/leads/import-template`, `POST /api/sales/v1/leads/import` (multipart `file`, `dryRun`, Idempotency-Key; tất cả hoặc không, báo lỗi theo dòng/cột)
- SM-09 (xem đơn theo quyền, xuất Excel có ExportLog): PR SaleManagement #10, đã merge. `GET /api/sales/v1/orders[/{id}|/export]`, `GET /api/sales/v1/commission-ledger/export` (tối đa `Export:MaxRows`, quá thì 400 `EXPORT_TOO_LARGE`, CTV 403). Kèm sửa IT19 chập chờn (người thua nhận 404 thay vì 409)
- Owner xác nhận 2026-12-08: (1) người cùng bán = người chăm sóc khách lúc đơn được trả tiền; (2) xuất Excel tối đa 5000 dòng/file (`Export:MaxRows`); (3) lead chuyển thành khách chưa có người chăm sóc → giao cho người phụ trách lead sớm nhất còn hoạt động; (4) giai đoạn cơ hội: Mới, Đã liên hệ, Đã demo, Đã báo giá, Đàm phán
- SM-11 (API báo cáo): đã merge vào main (PR #11). `GET /api/sales/v1/reports/sales?from=yyyy-MM&to=yyyy-MM&groupBy=person|team|product|orderType|campaign|employmentType|month`, `/export` (ExportLog, CTV 403)
- SM-10 FE (bản đầu): PR SaleManagement #12, đã merge. `src/frontend/sales-app` (base `/sales/`, dev server 4330, MSAL `sales-api`, `/me` trước khi mở màn, REAUTH, AppSwitcher). Menu: Rep/Lead 8 màn bán hàng; Manager + Chính sách hoa hồng; Admin + Đội Sales + Chính sách; Director: Tổng quan, Khách hàng, Đơn hàng, Hoa hồng, Báo cáo; PendingLink chỉ trang chờ; CTV không có Xuất Excel. Màn xem + Excel; Đã chạy thật qua Nginx :8080 với 5 role.
- SM-10 thao tác ghi: PR SaleManagement #13, đã merge. Lead (thêm/sửa/nhập Excel/hoạt động/tạo cơ hội), khách (nhận, chuyển), việc (xong), cơ hội (sửa), hoa hồng (Manager duyệt kỳ, đánh dấu đã chi), mã giới thiệu (Admin/Lead tạo, tắt). Nút theo role, API kiểm lại. Đã chạy thật qua Nginx :8080 với Sales.Api DEV, gồm nhập Excel 2 dòng.
- SM-10 phần cuối: PR SaleManagement #14, đã merge. Đội Sales (Admin: thêm/sửa/đổi nhóm/gắn đăng nhập/cho nghỉ, nhóm), chính sách hoa hồng (xem, so sánh, thử tính, Manager soạn nháp, Manager/Admin duyệt theo four-eyes; `REAUTH_REQUIRED` → đăng nhập lại → quay về trang), sửa người hưởng đơn (Manager/Lead trong hạn). Đã chạy thật với Sales.Api DEV. Với #14, SM-10 đủ màn theo `18`. Báo cáo có mục (7) Tuân thủ `19`.
- A-PF: ui-kit `catalog.generated.ts` theo `app-catalog.json` 1.1.0 đã merge (Prodev.ControlCentre #8).
- Trạng thái: waiting (nghiệm thu chung)
- Hợp đồng kiểm quyền: 1.0.0; hợp đồng nghiệp vụ 1.1.0 (trên `main`)
- Endpoint xác nhận chạy DEV: `GET /api/sales/v1/me`, `POST /svc/sales/integration/billing/events`, `/api/sales/v1/employees|teams|login-candidates|referral-codes`, `GET /svc/sales/v1/referrals/{code}`, `/api/sales/v1/commission-policies`, `/api/sales/v1/orders/{id}/attribution[/fix]`, `/api/sales/v1/commission-ledger[/approve|/mark-paid]`, `/api/sales/v1/customers|leads|activities|opportunities` (SM-08A, trên `main`)
- 2026-12-10 12:35: SM-MSG-0008 — trả lời BC-0039: bút toán âm hoa hồng chỉ khi `reason = SystemError`; Duplicate/Overpayment/LatePayment không trừ. SM-07 cài theo bảng này.
- Tiếp theo: SM-01..SM-11 xong; nghiệm thu chung với BC-06 khi A-BC sẵn sàng; nghiệm thu Entra thật khi có tenant/client ID/scope `sales-api`.
- 2026-12-11: BC-0041 xác nhận SM-MSG-0008 (Billing phát `RefundCompleted` mọi reason, sẽ bật tự hoàn `Duplicate`/`Overpayment`). Sales không đổi — PF-MSG-0043.
- 2026-12-11: BC-0042 hoàn tự động `Duplicate`/`Overpayment` (`entitlementAction=None`) khớp SM-MSG-0008 — Sales không đổi (PF-MSG-0045).
