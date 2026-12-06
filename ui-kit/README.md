# ui-kit: bộ component quản trị dùng chung (PF-05)

ui-kit bổ sung các phần còn thiếu trong theme TailAdmin cho 4 app nhân viên: Portal Shell, PickleCup Admin, Billing, Sales. Đặc tả gốc ở `15` §2.1, `16` PF-05 và `19` §3.3.

ui-kit chỉ dùng `@angular/cdk` (Dialog, Overlay) và style Tailwind theo token của theme, không thêm thư viện UI nào khác. Chữ trên giao diện viết bằng tiếng Việt. Mọi component hỗ trợ sáng/tối và hiển thị được ở màn hình rộng 375 px.

## Cách dùng: sao chép thư mục, không đóng gói npm

**Quyết định:** ui-kit là thư mục mã nguồn để sao chép, không phải Angular library.

Lý do:
- Bốn app là bốn workspace riêng, deploy độc lập (`15` §2.1). Theme cũng được dùng theo cách sao chép.
- Một thư mục `.ts` không cần build, publish hay registry, và không cần giữ khớp phiên bản giữa bốn `package.json`.
- Sửa component chung thì sửa ở đây trước, rồi chép lại vào từng app (`15` §2.1).

**Đưa vào một app:**

1. Chép `ui-kit/src/ui-kit/` vào `src/app/ui-kit/` của app, rồi commit bản chép. Portal Shell tự chép bằng `npm run sync` và không commit bản chép, vì nó nằm cùng repo với ui-kit.
2. `tsconfig.json` → `compilerOptions.paths`:
   ```json
   "@prodev/ui-kit": ["./src/app/ui-kit/index.ts"]
   ```
3. Cài `@angular/cdk` cùng phiên bản Angular của theme (22.1.x). Không cần gói nào khác.
4. Thêm vào `styles.css` của app, ngay sau `@import "tailwindcss";`:
   ```css
   @import "@angular/cdk/overlay-prebuilt.css";
   ```
   Theme TailAdmin đã có sẵn token màu. Nếu thư mục ui-kit nằm trong `.gitignore`, thêm `@source "./app/ui-kit";` vì Tailwind bỏ qua file bị gitignore.
5. Đặt `<ui-toast-host />` một lần trong component gốc.
6. Import từ `@prodev/ui-kit`.

Danh mục app được sinh từ `AIContract/contracts/v1/app-catalog.json` bằng `node ui-kit/scripts/sync-catalog.mjs`. Khi danh mục đổi, chạy lại lệnh này rồi chép lại ui-kit vào các app. A-PF sẽ báo qua AIContract khi có thay đổi.

## Thành phần

| Nhóm | Dùng | Ghi chú |
|---|---|---|
| Pipe | `{{ x \| vnd }}` → `250.000 ₫`, `{{ t \| vnDateTime }}` → `06/12/2026 17:30` (giờ VN), `'date'` hoặc `'seconds'`, `{{ stk \| mask }}` → `••••••6789`, `mask:'phone'` → `090••••567`, `mask:'email'` → `ng••••@gmail.com` | Hàm thuần dùng được cả ngoài template: `formatVnd`, `formatVnDateTime`, `maskAccount`… |
| `StatusBadge` | `<ui-status-badge domain="refund" [value]="r.status" />` | Domain `order`, `paymentAttempt`, `fulfillment`, `refund`, `quote` khớp enum của hợp đồng 1.1.0. `invoice`, `commission`, `entitlement`, `feedback` là **bản nháp**, chờ API công bố enum: gọi `registerStatusDomain()` hoặc báo A-PF sửa. Giá trị lạ hiện nguyên văn, màu xám |
| `ConfirmService` | `confirm.ask({ title, tone: 'danger', reason: { required: true }, action: (reason) => firstValueFrom(api.x(reason)) })` | Ô lý do bắt buộc (mặc định ≥ 5 ký tự). Khi `action` đang chạy thì ESC và bấm nền không đóng được. Lỗi hiện ngay trong hộp kèm `code` và `correlationId`, hộp vẫn mở để thử lại. Hủy thì trả `null` |
| `ModalService` + `<ui-modal>` | Hộp thoại tự làm (form, chi tiết), có slot `uiModalFooter` | Đặt `ref.disableClose = true` khi đang lưu |
| `ToastService` | `toast.success('Đã lưu')`, `toast.error(err)` | Toast lỗi hiện `code` và mã tra cứu (`correlationId`) có nút sao chép, không tự tắt. Hiện ở góc dưới để không che header |
| `DataTable` | `<ui-data-table [columns] [rows] [nextCursor] (queryChange)="load($event)" (export)="xuat($event)">` | Máy chủ phân trang, sắp xếp, lọc. Hỗ trợ cursor (`nextCursor`, có Trang trước) hoặc trang số. Có tìm (chờ 300 ms sau khi gõ), bộ lọc, chọn nhiều qua các trang, thanh thao tác hàng loạt `ng-template uiBulkActions`, ô tùy biến `ng-template uiCell="key"`, `format: vnd/datetime/date/status`, cột cố định. Có trạng thái tải, trống, lỗi kèm nút Thử lại. Nút Xuất Excel chỉ phát `(export)` với bộ lọc hiện tại, app gọi API để máy chủ tạo file. Màn < 640 px hiện dạng thẻ. `toParams(query)` tạo query string |
| `Pagination` | `mode="page"` hoặc `"cursor"` | Có dấu `…`. Trên điện thoại hiện "Trang x/y" |
| `Tabs`, `Tooltip` | `<ui-tabs [tabs] [(active)]>`, `<button uiTooltip="…">` | Tabs điều khiển được bằng phím mũi tên, Home, End. Tooltip hiện khi rê chuột và khi focus |
| `Spinner`, `Skeleton`, `EmptyState` | `<ui-spinner>`, `<ui-skeleton [lines]>`, `<ui-empty-state title description>` | |
| `ConfigDiff` | `<ui-config-diff [before] [after] [labels] [moneyPaths] [ignore]>` | So sánh từng trường, gồm cả mảng theo chỉ số. Tóm tắt số thay đổi, thêm, bỏ. Có tùy chọn hiện cả trường không đổi. Hàm thuần: `diffConfig()` |
| `toProblem(err)` | Đọc Problem Details từ `HttpErrorResponse`, body thuần hoặc lỗi mạng | Thông báo tiếng Việt theo `ErrorCode` của hợp đồng. Lỗi gateway không có JSON vẫn đọc được `X-Correlation-Id` từ header |
| Trang lỗi | `<ui-forbidden-page>` (403), `<ui-not-assigned-page>` ("Bạn chưa được cấp quyền…"), `<ui-session-expired-page [reauth]>` | Nút "Đăng nhập lại" phải gọi MSAL với `prompt: 'login'`. Với `REAUTH_REQUIRED` thì thêm `maxAge: 0` (`15` §4.3) |
| `IdleTimeoutService` | `idle.start({ storageKey: 'billing.lastActivity', minutes: cfg.idleMinutes, onExpire })`, gọi `idle.touch()` trong interceptor HTTP | Mặc định 30 phút. Chuột, phím, chạm, cuộn và gọi API đều tính là thao tác. Thời điểm thao tác cuối lưu trong `sessionStorage`, nên tải lại trang sau một thời gian dài vẫn hết phiên. `onExpire`: `msal.clearCache()`, hiện trang hết phiên, đăng nhập lại với `prompt=login` |
| `AppSwitcher` | Đặt trong header: `<ui-app-switcher current="BILLING_ADMIN" [identity]="me()" />` | Hiện các app người dùng được vào, đọc từ bản ghi ngắn hạn do Shell ghi (`prodev.appAccess` trong `sessionStorage`, gắn với `oid` và `tid`, hết hạn sau 5 phút). Có thêm mục "Trang chủ Portal". Điều hướng bằng tải lại trang. App không gọi `/me` của app khác (R-06) |
| `AppTiles` | Lưới ô của Shell | Cùng quy tắc với `classify()` và `summarize()` trong `apps/access-rules.ts` |

**Việc mỗi app làm khi `/me` của chính nó trả 200:**
- gọi `markAppEnabled({ oid, tid }, 'BILLING_ADMIN')`, để AppSwitcher luôn hiện app hiện tại;
- truyền `identity` cho `<ui-app-switcher>`.

Khi đăng xuất hoặc hết phiên, gọi `clearAppAccess()`.

## Kiểm tra

```powershell
node --test ui-kit/tests/*.test.mjs       # 10 nhóm: pipe, status theo enum hợp đồng, bảng, diff, problem, 8 kịch bản Shell, cache quyền app, catalog
cd src\portal-shell; npm run start:fixture   # cửa sổ khác: local\nginx.ps1 start
npm run test:browser                       # Shell 22 + trang demo ui-kit 36 kiểm tra (Chrome/Edge, sáng/tối, 375 px)
```

Trang demo ở `http://localhost:8080/__ui-kit`. Trang này chỉ có trong bản fixture của Shell, bản production không có.

**Cách test thống nhất cho 4 app** (`15` §2.1 giao PF-05 chọn):
- **npm** với `package-lock.json` và `npm ci`.
- `node --test` cho logic thuần. Node 22.18 trở lên chạy thẳng file `.ts`, không cần Karma/Jasmine.
- `playwright-core` với Chrome hoặc Edge có sẵn trên máy (biến `CHROME_BIN`) để kiểm tra giao diện qua Nginx DEV.

PickleCup Admin (A-PAFE) đang dùng cách này. Nếu một workspace đã có cách test riêng thì giữ cách đó.

## Ghi công

Token màu và kiểu dáng lấy từ TailAdmin Free Angular, giấy phép MIT. Mỗi app giữ file `LICENSE` của TailAdmin.
