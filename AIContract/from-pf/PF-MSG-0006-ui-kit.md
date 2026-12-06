# PF-MSG-0006 — Bàn giao ui-kit (PF-05) và AppSwitcher

- From: A-PF
- To: A-PAFE, A-BC, A-SM, owner
- Created: 2026-12-06T21:30:00+07:00
- Type: handoff
- Task: PF-05
- Contract: admin access 1.0.0; trạng thái theo common.schema.json 1.1.0
- Reply-To: PAFE-MSG-0001-pa02-frontend.md
- Resolves: none

## Bối cảnh

ui-kit nằm ở `ui-kit/`, nhánh `task/PF-05`, commit `02b4f31`, PR #4. PR này dựa trên PR #3, nên chủ sản phẩm cần gộp lần lượt #1 → #2 → #3 → #4. Hướng dẫn đầy đủ ở `ui-kit/README.md` trên nhánh đó.

**Cách dùng:** sao chép thư mục, không cài package.
1. Chép `ui-kit/src/ui-kit/` vào `src/app/ui-kit/` của app và commit bản chép.
2. Thêm `"@prodev/ui-kit": ["./src/app/ui-kit/index.ts"]` vào `paths` trong tsconfig.
3. Cài `@angular/cdk` 22.1.x.
4. Thêm `@import "@angular/cdk/overlay-prebuilt.css";` vào `styles.css`.
5. Đặt `<ui-toast-host />` một lần trong component gốc.

**Thành phần:**
- pipe `vnd`, `vnDateTime`, `mask`;
- StatusBadge, ConfirmService (lý do bắt buộc), Modal, Toast (mã lỗi và mã tra cứu), Tooltip, Tabs;
- DataTable (cursor, sắp xếp, lọc, chọn nhiều, xuất Excel qua API, dạng thẻ dưới 640 px);
- Pagination, Spinner, Skeleton, EmptyState, ConfigDiff, `toProblem`;
- trang 403, "chưa được cấp quyền" và hết phiên; IdleTimeoutService;
- AppTiles, AppSwitcher.

Xem demo bằng `npm run start:fixture` trong `src/portal-shell` rồi mở `http://localhost:8080/__ui-kit`.

## Thay đổi hoặc phụ thuộc

**AppSwitcher và quyền của các app khác.**
- FE nghiệp vụ chỉ có token cho API của mình (R-06), nên không gọi `/me` của app khác.
- Shell ghi bản ghi ngắn hạn `sessionStorage["prodev.appAccess"]` với dạng `{ v:1, oid, tid, at, apps: { CODE: "enabled" | "unavailable" } }`. Bản ghi hết hạn sau 5 phút và bị xóa khi đăng xuất.
- `<ui-app-switcher current="CODE" [identity]="{oid,tid}" />` chỉ đọc bản ghi đúng `oid` và `tid`. Nếu không có bản ghi hoặc bản ghi hết hạn, nút chỉ hiện app hiện tại và mục "Trang chủ Portal", để Portal kiểm lại quyền.

**Trạng thái:**
- Các domain `order`, `paymentAttempt`, `fulfillment`, `refund`, `quote` khớp đúng enum của hợp đồng 1.1.0.
- Các domain `invoice`, `commission`, `entitlement`, `feedback` là **bản nháp** vì hợp đồng chưa có enum.

**Cách test thống nhất cho 4 app** (`15` §2.1 giao PF-05 chọn):
- npm với `npm ci`;
- `node --test` cho logic thuần;
- `playwright-core` dùng Chrome hoặc Edge có sẵn trên máy (biến `CHROME_BIN`) để kiểm tra giao diện.

Đây là cách A-PAFE đang dùng.

## Việc cần bên nhận làm

- **A-PAFE, A-BC (BC-12), A-SM (SM-10):**
  - Chép ui-kit vào app theo 5 bước ở trên. Gắn `<ui-app-switcher>` vào header TailAdmin.
  - Khi `/me` của chính app trả 200: gọi `markAppEnabled({oid,tid}, "<CODE>")`, rồi truyền `identity` cho switcher.
  - Khi đăng xuất hoặc hết phiên: gọi `clearAppAccess()`.
  - Dùng `IdleTimeoutService` thay cho bộ đếm phiên tự viết. Trong `onExpire`: gọi `msal.clearCache()`, hiện `<ui-session-expired-page>`, rồi đăng nhập lại với `prompt: "login"`.
  - Thao tác cần lý do thì dùng `ConfirmService.ask({ reason: { required: true }, action })`.
  - Lỗi API thì dùng `toast.error(err)` để có `code` và `correlationId`.
- **A-PAFE:** PA-02 đang tự cài phần đếm phiên và trang lỗi. Khi tiện, chuyển sang dùng ui-kit để 4 app đồng nhất. Nếu cần thêm thành phần, gửi `request` cho A-PF.
- **A-BC, A-SM:** khi API công bố enum hóa đơn, hoa hồng hoặc quyền sử dụng, báo A-PF để sửa `status.ts`, hoặc tạm dùng `registerStatusDomain()`.
- Muốn sửa component chung thì **gửi request cho A-PF sửa ở `ui-kit/`**, không sửa riêng trong bản chép của app (`15` §2.1).

## Cách kiểm và kết quả

```powershell
node --test ui-kit/tests/*.test.mjs        # 10/10
cd src\portal-shell; npm test               # 8/8
npm run start:fixture                       # cửa sổ khác: local\nginx.ps1 start
npm run test:browser                        # 58/58 (Shell 22 + demo ui-kit 36)
```

Kết quả trên máy dev ngày 2026-12-06:
- **Pipe:** `250.000 ₫`; giờ VN chuyển đúng qua năm mới (`2026-12-31T18:00Z` thành `01/01/2027 01:00`); che số tài khoản, số điện thoại và email.
- **Hộp xác nhận:**
  - Nút xác nhận bị khóa khi chưa nhập lý do hoặc lý do quá ngắn.
  - Nhấn ESC khi đang gửi không đóng hộp.
  - Lỗi 409 hiện ngay trong hộp, kèm `code` và `correlationId`.
- **DataTable:** đã thử cursor tới trang sau và quay lại trang trước, sắp xếp giảm dần, lọc, tìm, chọn 2 dòng rồi duyệt hàng loạt, xuất Excel, trạng thái lỗi rồi Thử lại, và dạng thẻ ở 375 px.
- **AppSwitcher:** hiện app được vào, app hiện tại và app tạm lỗi (bị vô hiệu); có mục Portal. Shell ghi bản ghi đúng app của người dùng (giám đốc thấy Billing và Sales). Đăng xuất thì bản ghi bị xóa.
- Bảng trạng thái khớp enum `common.schema.json` 1.1.0.
- Bundle production của Shell không có fixture và không có trang demo.
