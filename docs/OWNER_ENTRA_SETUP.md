# Cấu hình Microsoft Entra cho Prodev (Portal và 5 app)

Tài liệu cho owner. Làm lần lượt trên **https://entra.microsoft.com**. Xong bước nào thì đánh dấu bước đó.

Nguồn đối chiếu:

- `AIContract/contracts/v1/ADMIN_ACCESS.md`, `app-catalog.json` 1.3.1;
- `local/dev-fixtures.json`;
- `PickleCup.App/docs/deploy/ENTRA_INTEGRATION_SETUP.md`;
- `appsettings.json` của từng API.

Quy tắc trong suốt quá trình:

- **Không** dán client secret vào chat, AIContract, repo hay `appsettings*.json`. Secret chỉ đặt qua biến môi trường hoặc kho secret trên máy chủ.
- Đặt tên app registration **đúng như trong bảng**, để các agent dò lỗi dễ hơn.
- Ghi các ID (tenant, client ID) vào bảng ở cuối mục 9. Các ID này không phải secret.

---

## 0. Chuẩn bị

- [ ] Tài khoản có quyền **Application Administrator**, hoặc **Global Administrator**, trên tenant công ty.
- [ ] Ghi lại **Tenant ID**: Entra → Overview → *Tenant ID*.
- [ ] Danh sách nhân viên sẽ dùng Portal. Mỗi người cần một tài khoản trong tenant. Tài khoản không cần license M365, và có thể là guest.
- [ ] Host chạy thật. DEV là `http://localhost:8080`. Production là `https://<host-quản-trị>`, ví dụ `https://admin.prodev.vn`.

## 1. Tổng quan: 16 app registration

| Nhóm | Tên app registration | Dùng cho |
|---|---|---|
| **API** (6) | `picklecup-admin-api` | PickleCup.Admin.Api |
|  | `picklecup-integration-api` | PickleCup.Api, phần `/integration` (Billing gọi vào) |
|  | `billing-api` | Billing.Api |
|  | `sales-api` | Sales.Api |
|  | `pbis-api` | PBIS.Api |
|  | `discovery-api` | Discovery.Api |
| **SPA** (6) | `portal-shell-web` | Portal Shell `/` |
|  | `picklecup-admin-web` | `/picklecup/` |
|  | `billing-admin-web` | `/billing/` |
|  | `sales-web` | `/sales/` |
|  | `pbis-web` | `/pbis/` |
|  | `discovery-web` | `/discovery/` |
| **Service** (4) | `picklecup-service` | PickleCup.Api gọi Billing và Sales |
|  | `picklecup-admin-service` | PickleCup.Admin.Api gọi Billing (yêu cầu hoàn tiền) |
|  | `billing-service` | Billing gọi PickleCup (kiểm báo giá) |
|  | `sales-service` | Sales.Worker đọc đơn và event của Billing |

---

## 2. Tạo 6 app API

Làm lần lượt cho từng API: `picklecup-admin-api`, `picklecup-integration-api`, `billing-api`, `sales-api`, `pbis-api`, `discovery-api`.

1. **App registrations → New registration**
   - Name: đúng tên trong bảng.
   - Supported account types: **Accounts in this organizational directory only (Single tenant)**.
   - Redirect URI: để trống. Bấm **Register**.
   - Ghi lại **Application (client) ID**.
2. **Expose an API → Application ID URI → Add** → đặt `api://<tên>`, ví dụ `api://billing-api`.
3. **Expose an API → Add a scope**:
   - Áp dụng cho mọi API **trừ** `picklecup-integration-api`, vì API đó chỉ cho các hệ gọi nhau.
   - Scope name: `access_as_user`.
   - Who can consent: **Admins only**. State: **Enabled**.
4. **App roles → Create app role**: tạo từng role theo bảng mục 3.
   - Display name, Value và Description đều ghi đúng giá trị role.
   - *Allowed member types* chọn theo cột trong bảng.
5. **Token configuration → Add optional claim**:
   - Token type: **Access**.
   - Chọn `idtyp`. Nếu được hỏi thêm Microsoft Graph permission thì đồng ý.
   - Billing và PickleCup dựa vào `idtyp = app` để nhận biết token giữa các hệ.
6. **Manifest** → đặt `"requestedAccessTokenVersion": 2` → **Save**.

## 3. App role của từng API

**Users/Groups** = role cho nhân viên. **Applications** = role cho các hệ gọi nhau.

| API | Role cho nhân viên (Users/Groups) | Role cho các hệ gọi nhau (Applications) |
|---|---|---|
| `picklecup-admin-api` | `PickleCup.Admin`, `PickleCup.SuperAdmin` | — |
| `picklecup-integration-api` | — | `quotes.verify` |
| `billing-api` | `Billing.Viewer`, `Billing.Accountant`, `Billing.RefundApprover`, `Company.Director` | `orders.write`, `orders.read`, `events.read`, `refunds.request` |
| `sales-api` | `Sales.Rep`, `Sales.Lead`, `Sales.Manager`, `Sales.Admin`, `Company.Director` | `referrals.validate` |
| `pbis-api` | `PBIS.Viewer`, `PBIS.Editor`, `PBIS.Owner`, `PBIS.PayrollViewer` | — |
| `discovery-api` | `Discovery.Employee`, `Discovery.Lead`, `Discovery.Admin`, `Company.Director` | — |

`Company.Director` tạo riêng trên từng API có liệt kê nó (Billing, Sales, Discovery). Giá trị phải trùng nhau.

- [ ] Đã tạo xong 6 app API, có đủ scope, role, `idtyp` và v2 token.

## 4. Tạo 6 app SPA (frontend)

Làm cho từng SPA trong bảng mục 1.

1. **New registration**
   - Single tenant.
   - Redirect URI: platform **Single-page application (SPA)**.
   - URI theo bảng bên dưới.
2. **Authentication**:
   - thêm đủ các redirect URI DEV và production;
   - **không** bật *Implicit grant*;
   - *Front-channel logout URL* để trống.
3. **API permissions → Add a permission → My APIs** → chọn API → **Delegated** → `access_as_user`. Sau đó bấm **Grant admin consent for <tenant>**.
4. **Không** tạo client secret cho SPA.

| SPA | Redirect URI DEV | Redirect URI production | Quyền Delegated `access_as_user` trên |
|---|---|---|---|
| `portal-shell-web` | `http://localhost:8080/` | `https://<host>/` | **cả 5 API nhân viên**: picklecup-admin-api, billing-api, sales-api, pbis-api, discovery-api |
| `picklecup-admin-web` | `http://localhost:8080/picklecup/` | `https://<host>/picklecup/` | picklecup-admin-api |
| `billing-admin-web` | `http://localhost:8080/billing/` | `https://<host>/billing/` | billing-api |
| `sales-web` | `http://localhost:8080/sales/` | `https://<host>/sales/` | sales-api |
| `pbis-web` | `http://localhost:8080/pbis/` | `https://<host>/pbis/` | pbis-api |
| `discovery-web` | `http://localhost:8080/discovery/` | `https://<host>/discovery/` | discovery-api |

- [ ] Đã tạo 6 SPA và grant admin consent.

## 5. Tạo 4 app service (các hệ gọi nhau)

1. **New registration**: single tenant, không cần redirect URI.
2. **Certificates & secrets → New client secret**:
   - Hạn 12 hoặc 24 tháng. Ghi hạn vào lịch để xoay secret trước khi hết.
   - Chép **Value** ngay vào kho secret của máy chủ. Trang Entra chỉ hiện giá trị này một lần.
3. **API permissions → Add a permission → My APIs** → chọn API → **Application permissions** → tick role → **Grant admin consent**.

| Service | Application permission |
|---|---|
| `picklecup-service` | `billing-api`: `orders.write`, `orders.read`, `events.read`; `sales-api`: `referrals.validate` |
| `picklecup-admin-service` | `billing-api`: `refunds.request` |
| `billing-service` | `picklecup-integration-api`: `quotes.verify` |
| `sales-service` | `billing-api`: `orders.read`, `events.read` |

- [ ] Đã tạo 4 service, mỗi service có secret trong kho, và đã grant admin consent.

## 6. Gán quyền cho nhân viên

Làm trên **Enterprise applications** (không phải App registrations) → mở **app API** → **Users and groups → Add user/group** → chọn người → chọn role.

- Mỗi API gán riêng. Ví dụ: người làm kế toán được gán `Billing.Accountant` trên `billing-api`.
- **Tài khoản owner:** để thấy đủ 5 ô trong Portal, owner cần ít nhất một role trên **mỗi** API:

| API | Role cho owner (đề xuất) |
|---|---|
| picklecup-admin-api | `PickleCup.SuperAdmin` |
| billing-api | `Billing.Accountant` và `Billing.RefundApprover`, hoặc `Company.Director` nếu chỉ cần xem |
| sales-api | `Sales.Admin` |
| pbis-api | `PBIS.Owner` và `PBIS.PayrollViewer` |
| discovery-api | `Discovery.Admin` |

- Nên dùng **nhóm** (Groups) để gán theo phòng ban thay vì gán từng người. Lưu ý: gán quyền theo nhóm cần gói Entra ID P1. Gói Free chỉ gán được từng người.
- Duyệt hoàn tiền cần 2 người khác nhau, nên cần ít nhất 2 người có `Billing.RefundApprover`.
- [ ] Đã gán role cho owner và nhân viên.
- [ ] Đã tạo các tài khoản thử: chỉ Billing, chỉ Sales, chỉ PickleCup, nhiều quyền, không có role.

## 7. Điền cấu hình vào từng hệ

Đặt bằng biến môi trường. Trên IIS, đặt trong *Configuration Editor → environmentVariables* của site, hoặc kho secret. **Tắt DevAuth** ở mọi hệ: `*DevAuth*Enabled=false`, đây là mặc định ở Production.

### 7.1 API (kiểm token nhân viên)

| Hệ | Biến môi trường |
|---|---|
| PickleCup.Admin.Api | `AzureAd__TenantId=<tenant>`, `AzureAd__ClientId=<client ID picklecup-admin-api>`, `AzureAd__Audience=api://picklecup-admin-api` |
| PickleCup.Api (phần `/integration`) | `AzureAd__TenantId`, `AzureAd__ClientId=<client ID picklecup-integration-api>`, `AzureAd__Audience=api://picklecup-integration-api` |
| Billing.Api | `AzureAd__TenantId`, `AzureAd__ClientId=<client ID billing-api>`, `AzureAd__Audience=api://billing-api` |
| Sales.Api | `Entra__TenantId`, `Entra__ClientId=<client ID sales-api>`, `Entra__Audience=api://sales-api`. Thêm `Auth__ServiceCallers__<client ID picklecup-service>=picklecup-service` |
| PBIS.Api | `Entra__TenantId`, `Entra__ClientId=<client ID pbis-api>`, `Entra__Audience=api://pbis-api` |
| Discovery.Api | `Entra__TenantId`, `Entra__ClientId=<client ID discovery-api>`, `Entra__Audience=api://discovery-api` |

### 7.2 Các hệ gọi nhau (client credentials)

| Hệ | Biến môi trường |
|---|---|
| PickleCup.Api → Billing | `Integrations__Billing__Mode=Real`, `__Auth=Entra`, `__TenantId`, `__ClientId=<picklecup-service>`, `__ClientSecret=<kho secret>`, `__Scope=api://billing-api/.default`, `__BaseUrl=<URL nội bộ Billing>` |
| PickleCup.Api → Sales | `Integrations__Sales__…`: giống dòng trên, nhưng `Scope=api://sales-api/.default` |
| PickleCup.Admin.Api → Billing | Như PickleCup.Api → Billing, nhưng dùng client `picklecup-admin-service` |
| Billing (Api và Worker) → PickleCup | `Integrations__PickleCup__Mode=Real`, `__ClientId=<billing-service>`, `__ClientSecret=<kho secret>`, `__Scope=api://picklecup-integration-api/.default`, `__Audience=picklecup-integration-api`, `__BaseUrl` |
| Sales.Worker → Billing | `Entra__TenantId`, `Entra__ClientId=<sales-service>`, `Entra__ClientSecret=<kho secret>`, `Integrations__Billing__Scope=api://billing-api/.default`, `Integrations__Billing__BaseUrl` |

Webhook Billing → PickleCup và Billing → Sales vẫn ký bằng HMAC, không dùng Entra. Xem `ENTRA_INTEGRATION_SETUP.md` §4.

**Billing còn một bước riêng.** Billing xác định hệ nào đang gọi nó dựa vào client ID của token, và danh sách client ID này lưu trong DB Billing (`ClientAppIds` của phần đăng ký sản phẩm). Sau khi tạo service, nhờ **A-BC** thêm client ID của `picklecup-service`, `picklecup-admin-service` và `sales-service` vào DB đó. A-BC sẽ hướng dẫn làm qua màn hình hay script.

### 7.3 Frontend (`public/config.json` của từng app, không có secret)

Áp dụng cho Admin FE, Billing Admin, Sales, PBIS và Discovery:

```json
{
  "tenantId": "<tenant>",
  "clientId": "<client ID của SPA tương ứng>",
  "apiScope": "api://<api tương ứng>/access_as_user",
  "idleMinutes": 30
}
```

Portal Shell (`Prodev.ControlCentre/src/portal-shell/public/config.json`):

```json
{
  "tenantId": "<tenant>",
  "clientId": "<client ID portal-shell-web>",
  "scopes": {
    "PICKLECUP_ADMIN": "api://picklecup-admin-api/access_as_user",
    "BILLING_ADMIN": "api://billing-api/access_as_user",
    "SALES": "api://sales-api/access_as_user",
    "PBIS": "api://pbis-api/access_as_user",
    "DISCOVERY": "api://discovery-api/access_as_user"
  },
  "idleMinutes": 30
}
```

**Chạy trên local với Entra thật:**

- Shell: đặt `PRODEV_SHELL_MODE=entra` trước khi chạy `local\run-all.ps1`.
- Các FE chạy ở cấu hình **không phải fixture** (`npm start`).
- Các API chạy với `ASPNETCORE_ENVIRONMENT=Development` nhưng `DevAuth Enabled=false`, cộng các biến ở mục 7.1 và 7.2.

## 8. Kiểm tra

1. **Token nhân viên:** đăng nhập Portal, mở DevTools → Network → request `/me` → chép token → dán vào **https://jwt.ms**. Token phải có:
   - `aud` = client ID hoặc `api://…` của đúng API;
   - `tid` = tenant;
   - `roles` chứa role đã gán;
   - `scp` = `access_as_user`.
2. **Token giữa các hệ:** dùng client credentials của `billing-service` với scope `api://picklecup-integration-api/.default`. Token phải có `roles` chứa `quotes.verify` và `idtyp` = `app`.
3. **Portal:** tài khoản owner thấy đủ 5 ô. Tài khoản "chỉ Billing" chỉ thấy Billing. Tài khoản không có role thấy dòng "Bạn chưa được cấp quyền".
4. **Vào từng app** từ Portal: không phải đăng nhập lại (SSO). Đăng xuất ở một app thì Shell cũng hết phiên.
5. **E2E:** chạy `e2e\run.ps1 -Milestone H1`, rồi làm tay mục 5 trong `e2e/README.md`.
6. **Lỗi thường gặp:**

| Triệu chứng | Nguyên nhân |
|---|---|
| 401 | Sai `Audience`, sai tenant, hoặc chưa đặt `requestedAccessTokenVersion: 2` |
| 403 | Chưa gán role cho người dùng, hoặc chưa grant admin consent |
| `AADSTS50011` | Redirect URI không khớp; kiểm cả dấu `/` cuối |
| `AADSTS65001` | Chưa consent |

## 9. Bảng ghi ID (điền rồi gửi cho agent, **không ghi secret**)

| Mục | Giá trị |
|---|---|
| Tenant ID | |
| picklecup-admin-api | |
| picklecup-integration-api | |
| billing-api | |
| sales-api | |
| pbis-api | |
| discovery-api | |
| portal-shell-web | |
| picklecup-admin-web | |
| billing-admin-web | |
| sales-web | |
| pbis-web | |
| discovery-web | |
| picklecup-service | |
| picklecup-admin-service | |
| billing-service | |
| sales-service | |

## 10. Bảo trì

- **Xoay secret:** tạo secret mới, đổi biến môi trường, khởi động lại hệ, rồi mới xóa secret cũ.
- **Nhân viên nghỉ việc:** chặn đăng nhập trên Entra (*Block sign in*). Mọi app mất quyền khi token hết hạn, tối đa khoảng 1 giờ.
- **Thêm app mới sau này:** tạo thêm 1 app API và 1 app SPA theo mục 2–4, rồi thêm scope vào `portal-shell-web`.
