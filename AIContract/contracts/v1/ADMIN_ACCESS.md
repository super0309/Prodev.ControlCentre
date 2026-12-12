# Hợp đồng truy cập ứng dụng quản trị v1

Áp dụng cho Portal Shell và năm frontend quản trị. [OpenAPI](openapi/admin-access.openapi.json), [danh mục app](app-catalog.json) và [fixture](examples/admin-access.json) là đầu vào chung cho provider và consumer. Tên `/me` trong tài liệu là tên rút gọn cho năm endpoint trong bảng.

| App | URL frontend | URL trình duyệt gọi trên host quản trị | Đường dẫn tại API | Resource Entra |
|---|---|---|---|---|
| PickleCup Admin | `/picklecup/` | `GET /api/picklecup-admin/v1/me` | `GET /v1/me` | `picklecup-admin-api` |
| Billing Centre | `/billing/` | `GET /api/billing-admin/v1/me` | `GET /admin/v1/me` | `billing-api` |
| Sale Management | `/sales/` | `GET /api/sales/v1/me` | `GET /v1/me` | `sales-api` |
| PBIS — Mô phỏng doanh nghiệp | `/pbis/` | `GET /api/pbis/v1/me` | `GET /v1/me` | `pbis-api` |
| Customer Discovery | `/discovery/` | `GET /api/discovery/v1/me` | `GET /v1/me` | `discovery-api` |

PBIS (từ 1.2.0): role mở ô là `PBIS.Viewer`, `PBIS.Editor`, `PBIS.Owner`. `PBIS.PayrollViewer` là role cộng thêm (xem lương từng người): `/me` có thể liệt kê nó, nhưng người chỉ có role này nhận 403 và không thấy ô. Phản hồi PBIS có thêm `capabilities` cho FE PBIS; Portal bỏ qua.

Customer Discovery (từ 1.3.0):

- Role mở ô là `Discovery.Employee`, `Discovery.Lead`, `Discovery.Admin` và `Company.Director` (từ 1.3.1).
- `Company.Director` được xem toàn công ty, chỉ đọc, kênh liên hệ bị che.
- Phản hồi có thêm `capabilities`, `scope` (`mine`, `team` hoặc `all`) và `teamIds` cho FE Discovery. Portal bỏ qua các trường này.
- Phạm vi dữ liệu theo nhóm do API Discovery tự áp.

Nginx/IIS thực hiện ánh xạ URL; riêng Billing giữ prefix nội bộ `/admin`. Ba provider dùng cùng phần phản hồi tối thiểu `{ oid, tid, displayName, roles }`. `oid` và `tid` là GUID Entra, danh sách `roles` chỉ gồm quyền nhân viên của API được gọi. Điều kiện trả 200 là có ít nhất một role hợp lệ cho API đó. API có thể bổ sung trường tùy chọn như hồ sơ Sales. Portal chỉ dùng phần chung, riêng FE Sales dùng phần mở rộng do A-SM bàn giao.

## Vào Portal và mở app

1. Portal Shell hoàn tất đăng nhập Microsoft Entra trên tenant cấu hình qua OIDC code + PKCE. Trong thời gian chờ xác thực và kiểm quyền, Shell hiện trạng thái tải.
2. SPA Shell xin **một access token riêng cho mỗi API** theo delegated scope được cấu hình, rồi gọi năm endpoint trên độc lập. Mỗi API xác thực chữ ký, tenant, issuer, audience, hạn và quyền nhân viên. ID token, app-only token và cookie web khách không phải bằng chứng quyền truy cập endpoint này.
3. Kết quả xử lý theo bảng bên dưới. AppSwitcher dùng cùng danh mục và quy tắc. Danh mục chỉ định tên và vị trí app, quyền quyết định tại API. Kết quả kiểm quyền ngắn hạn trên UI gắn với người dùng và tenant đang hoạt động, xóa khi đổi tài khoản, đăng xuất hoặc hết phiên.
4. Bấm ô được phép sẽ điều hướng sang frontend tương ứng. Frontend khôi phục cùng phiên Entra qua MSAL, xin access token đúng API của mình, rồi kiểm lại `/me` trước khi mở trang bảo vệ. Deep link trực tiếp cũng đi qua bước này.
5. Phiên Entra còn hiệu lực và đáp ứng chính sách thì vào app liền mạch. Nếu Entra yêu cầu tương tác, thực hiện một luồng đăng nhập/điều hướng có kiểm soát rồi khôi phục route trong app. Token không đi trong URL, postMessage, log hoặc cơ chế cache tự viết. MSAL dùng `sessionStorage`. Hết phiên sau 30 phút không thao tác và tái xác thực cho thao tác nhạy cảm theo `15` §4.3.

| Kết quả kiểm quyền | Shell và AppSwitcher |
|---|---|
| 200 với role được phép theo danh mục | Ô khả dụng |
| 401 sau bước khôi phục token hoặc 403 | Ẩn ô |
| Lỗi mạng, timeout hoặc 5xx | Ô tạm không truy cập được, vô hiệu thao tác mở. Hai app còn lại tiếp tục kiểm quyền |
| Cả ba đều từ chối | Hiện “Bạn chưa được cấp quyền, liên hệ quản trị viên” |
| Còn lỗi tạm thời, chưa xác định được toàn bộ quyền | Hiện trạng thái lỗi tạm thời và có thể thử lại |

Áp dụng Problem Details cho lỗi của API, kèm `code` ổn định và `correlationId` theo đặc tả `15` §4.2. Frontend xử lý được cả lỗi gateway hoặc lỗi mạng không có body JSON. Mọi thao tác nghiệp vụ do API tự kiểm lại, kể cả quyền theo dữ liệu.

## Cấu hình để nghiệm thu Entra thật

- Cùng tenant công ty cho sáu SPA (Shell và năm app). Mỗi SPA có client ID và redirect URI theo host/path dev và production.
- Shell được cấp delegated permission tới năm API. Mỗi FE nghiệp vụ được cấp delegated permission tới API của chính nó. Dùng scope cấu hình của từng API, theo mẫu `access_as_user`; đặt consent và gán app role cho người dùng để thử SSO thật.
- Các tên trong danh mục là khóa cấu hình. Tenant ID, client ID, scope URI và audience phải lấy từ đăng ký Entra thực tế. SPA không có client secret.
- Kịch bản cần account chỉ Billing, chỉ Sales, chỉ PickleCup, đa quyền và không role. Xác nhận điều hướng giữ đúng người dùng, gọi trực tiếp với token sai audience bị từ chối và một API gián đoạn không làm hỏng Shell.

Tham khảo chính thức về [SSO giữa các ứng dụng trong MSAL](https://learn.microsoft.com/en-us/entra/identity-platform/msal-js-sso) và [lấy access token bằng MSAL](https://learn.microsoft.com/en-us/entra/msal/javascript/browser/acquire-token).
