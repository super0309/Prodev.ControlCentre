# DR-AUTH-LOCAL: Đăng nhập nhân viên bằng DB (Prodev Identity) thay cho Entra

- Trạng thái: **TẠM GÁC (13/12).** Owner xin tài liệu cấu hình Entra trước (`docs/OWNER_ENTRA_SETUP.md`). Chưa agent nào làm. Agent **không** bắt đầu cho tới khi owner chốt.
- Người soạn: phiên báo cáo, theo yêu cầu của owner ngày 13/12: "nếu tôi ko dùng entra nữa mà sử dụng dữ liệu trong DB để đăng nhập… thay đổi thiết kế ấy mà".
- Thay đổi các quyết định cũ:
  - EA-03 (Entra ID);
  - C-07 (gọi giữa các hệ qua Entra app registration);
  - `14_PORTAL_MVP1` (app role trên Entra, không có Portal API/DB).
- Không đổi: đăng nhập của khách/BTC trong app PickleCup (tài khoản, Google, OTP), cũng như DevAuth trên DEV.

## 1. Nguyên tắc: giữ nguyên hình dạng token

Mọi API hiện đọc cùng một bộ claim (xem `ADMIN_ACCESS.md`, DevAuth):

- **Token nhân viên:** `oid`, `tid`, `name`, `roles[]`, `auth_time` (dùng cho REAUTH).
- **Token giữa các hệ:** `app`, `tid`, `roles[]`, `aud`.

Prodev Identity phát **JWT ký RS256 với đúng các claim đó**. Mỗi API chỉ đổi **nơi phát token** (issuer/authority) và khóa kiểm chữ ký. **Phân quyền theo role, các policy và REAUTH giữ nguyên.**

## 2. Thành phần mới: `Prodev.Identity`

- **Vị trí:** repo `Prodev.ControlCentre`, thư mục `src/identity`.
- **Công nghệ:** ASP.NET Core 10, ASP.NET Core Identity, OpenIddict, SQL Server.
- **DB:** `ProdevIdentity`, chạy sau Nginx tại `/identity/`, cổng DEV 5010.

### Bảng

- `StaffUser`:
  - `Oid` (Guid, cố định, dùng làm `oid` trong token);
  - email đăng nhập, tên, mật khẩu băm (Identity v3, PBKDF2);
  - trạng thái Active/Disabled;
  - số lần đăng nhập sai và thời điểm khóa;
  - `MustChangePassword`;
  - secret TOTP (tùy chọn).
- `StaffRole`: thông tin người dùng nào giữ role nào, kèm người gán và thời điểm gán. Danh sách role lấy từ `app-catalog.json`, gồm các role đang có:
  - `PickleCup.*`, `Billing.*`, `Sales.*`, `PBIS.*`, `Discovery.*`;
  - `Company.Director`.
- `ServiceClient`:
  - `app` (Guid);
  - client secret băm;
  - các audience được gọi, kèm role cho từng audience. Thay cho app registration của C-07.
- `SignInAudit`: nhật ký đăng nhập thành công/thất bại, IP, user agent. Không ghi mật khẩu.
- `tid`: một hằng cấu hình cho cả công ty. DEV dùng tenant chung `00000000-dead-4bee-8000-000000000001`.

### Endpoint

- OIDC chuẩn:
  - `/.well-known/openid-configuration`, JWKS;
  - `/connect/authorize` (Authorization Code + PKCE, cho Shell và các FE);
  - `/connect/token` (client credentials, cho các hệ gọi nhau);
  - `/connect/logout`.
- Màn đăng nhập riêng: email + mật khẩu, TOTP nếu đã bật, "quên mật khẩu" qua email SMTP đã có.
- `prompt=login` / `max_age`: đăng nhập lại để có `auth_time` mới. REAUTH hoạt động như với Entra.

### Quản trị

- Màn **Nhân viên & quyền** trong Portal, chỉ role mới `Prodev.IdentityAdmin` dùng được. Gồm:
  - tạo nhân viên, gán và bỏ role;
  - khóa và mở khóa;
  - đặt lại mật khẩu;
  - tạo và xoay secret của service client.
- Mọi thay đổi ghi audit.
- Seed ban đầu: 1 tài khoản owner có **tất cả role**. Mật khẩu tạm in ra một lần, bắt đổi ở lần đăng nhập đầu.

## 3. Thay đổi ở từng hệ

| Hệ | Việc | Agent |
|---|---|---|
| Prodev.Identity (mới), Shell, Nginx, IIS, e2e | Dựng dịch vụ, màn quản trị, Shell dùng OIDC (`oidc-client-ts` thay MSAL), `/identity/` trên Nginx/IIS, e2e H1 đăng nhập thật bằng Identity | A-PF |
| PickleCup.Admin.Api, PickleCup.Api (token giữa các hệ), PickleCup FE gọi Billing qua service | `Auth:Mode = Local` → JwtBearer authority = Prodev.Identity, audience giữ nguyên; client credentials lấy từ `/connect/token` | A-PC |
| Portal.PickleCup.Admin FE | MSAL → OIDC client chung, lấy từ ui-kit | A-PAFE |
| BillingCentre (API, Worker, billing-admin FE) | Như trên | A-BC |
| SaleManagement (API, Worker, sales-app FE) | Như trên | A-SM |
| PBIS | Như trên | A-PB |
| Customer Discovery | Như trên | A-CD |

- Giữ cả 3 chế độ qua cấu hình: `Auth:Mode = Local | Entra | DevAuth`.
  - `DevAuth` vẫn **chỉ chạy ở Development**.
  - `Entra` giữ lại code để sau này quay lại được, không xóa.
- ui-kit: thêm thư viện OIDC dùng chung cho các FE. Hợp đồng v1 tăng lên **1.4.0**, gồm:
  - `app-catalog.json` có `identity.authority`;
  - `ADMIN_ACCESS.md` ghi issuer mới;
  - fixture.

## 4. Bảo mật tối thiểu (bắt buộc trước production)

- Mật khẩu ≥ 12 ký tự, không trùng danh sách mật khẩu phổ biến. Khóa 15 phút sau 5 lần nhập sai.
- **TOTP bắt buộc** với người có role tiền bạc hoặc quản trị:
  - `Billing.Accountant`, `Billing.RefundApprover`;
  - `PickleCup.SuperAdmin`;
  - `Sales.Admin`;
  - `PBIS.Owner`;
  - `Prodev.IdentityAdmin`.
- Token truy cập sống 60 phút. Refresh token xoay vòng, sống 8 giờ.
- Khóa ký RS256 nằm trong kho chứng chỉ máy hoặc file PFX ngoài repo, xoay vòng có chồng lấn. **Không commit khóa hay secret.**
- Khóa một nhân viên thì refresh token của họ bị thu hồi ngay. Access token còn tối đa 60 phút.
- Chỉ dùng HTTPS ở production. Cookie đăng nhập đặt `Secure`, `HttpOnly`, `SameSite=Lax`.

## 5. Thứ tự và ước lượng

1. **A-PF:** Prodev.Identity, hợp đồng 1.4.0, ui-kit OIDC, Shell, Nginx. Khoảng 1,5–2 ngày.
2. **Các agent còn lại, làm song song**, mỗi hệ khoảng 0,5 ngày: đổi cấu hình kiểm token, client credentials, FE dùng ui-kit OIDC.
3. **A-PF:**
   - e2e H1 với Identity thật: mỗi role đăng nhập và thấy đúng ô app;
   - chạy lại M1–M3 với token giữa các hệ lấy từ Identity;
   - cập nhật `OWNER_MVP2_LOCAL_RUNBOOK.md`: bỏ bước Entra, thêm bước tạo nhân viên.

Tổng cộng khoảng **3–4 ngày** agent. Owner không còn phải cấu hình Entra.

## 6. Owner cần chốt trước khi giao

1. Duyệt thiết kế này: Prodev.Identity, giữ hình dạng token, giữ được chế độ Entra để quay lại.
2. Có bắt TOTP cho role tiền bạc và quản trị không. Đề xuất: **có**.
3. Email đăng nhập của nhân viên dùng domain nào. Có thể dùng email cá nhân ở giai đoạn đầu.
