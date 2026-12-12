# Portal Shell — PRODEV Control Centre

Nhân viên Prodev đăng nhập ở đây, tại `{ADMIN_HOST}/`, bằng Microsoft Entra ID (OIDC + PKCE). Sau khi đăng nhập, Shell gọi `/me` của từng ứng dụng quản trị và hiện ô theo quyền. Bấm một ô sẽ mở frontend của ứng dụng đó, và frontend tự kiểm tra lại quyền. Quy tắc đầy đủ ở [`AIContract/contracts/v1/ADMIN_ACCESS.md`](../../AIContract/contracts/v1/ADMIN_ACCESS.md).

Angular 22 và Tailwind 4, token màu lấy từ theme TailAdmin (giấy phép trong `LICENSE-TailAdmin.md`). Shell dùng MSAL Browser, MSAL lưu phiên trong `sessionStorage`. Ô ứng dụng, AppSwitcher, IdleTimeoutService và quy tắc kiểm quyền lấy từ [`ui-kit`](../../ui-kit/README.md). `npm run sync` chép ui-kit vào `src/app/ui-kit`; thư mục này không commit. Lệnh `start` và `build` tự chạy bước này.

## Chạy trên DEV

```powershell
cd src\portal-shell
npm ci
npm run start:fixture      # 127.0.0.1:4300, đăng nhập bằng nhân viên giả
# ở thư mục gốc repo:
powershell -NoProfile -File local\nginx.ps1 start
```

Mở http://localhost:8080/. Trang đăng nhập DEV có hai cách vào:

- **Nhân viên DEV.** Dùng 14 người trong `local/dev-fixtures.json`.
  - Mặc định Shell tự giả lập `/me` theo role trong `app-catalog.json`, nên không cần API nào chạy.
  - Chọn **Gọi API thật qua Nginx** thì Shell gọi `localhost:8080/api/<app>/me` với header `Authorization: Dev <base64>`, cùng định dạng với `local/devauth.ps1`. Khi API chưa chạy, Nginx trả 503 và ô hiện "Tạm không truy cập được".
- **Kịch bản Shell.** Dùng 8 kịch bản `shellScenarios` trong `contracts/v1/examples/admin-access.json`: billing-only, sales-only, picklecup-only, multi-app, denied, wrong-audience, billing-down và sales-timeout.

`local/run-all.ps1` chạy Shell ở chế độ fixture. Đặt `PRODEV_SHELL_MODE=entra` để chạy bằng Entra thật.

## Entra thật

Điền `public/config.json`. Khi deploy thì thay file này trên server, không cần build lại.

```json
{
  "tenantId": "<tenant GUID>",
  "clientId": "<client ID của SPA Portal Shell>",
  "scopes": {
    "PICKLECUP_ADMIN": "api://<picklecup-admin-api>/access_as_user",
    "BILLING_ADMIN": "api://<billing-api>/access_as_user",
    "SALES": "api://<sales-api>/access_as_user",
    "PBIS": "api://<pbis-api>/access_as_user",
    "DISCOVERY": "api://<discovery-api>/access_as_user"
  },
  "idleMinutes": 30
}
```

Đăng ký SPA với redirect URI `https://{ADMIN_HOST}/` (DEV: `http://localhost:8080/`). SPA không có client secret. Cấp delegated permission tới năm API và admin consent.

Khi thiếu cấu hình, trang đăng nhập báo lỗi cấu hình và không gọi Entra.

## Hành vi

| `/me` trả về | Ô |
|---|---|
| 200, đúng người đang đăng nhập (oid và tid), có role của app đó | Hiện, bấm được |
| 401 sau một lần làm mới token, hoặc 403 | Ẩn |
| Lỗi mạng, timeout 10 giây, 5xx hoặc body không hợp lệ | Hiện nhưng không bấm được, kèm mã tra cứu `correlationId` và nút Thử lại. Các app khác vẫn kiểm tra tiếp |
| 401 `REAUTH_REQUIRED` | Kết thúc phiên, đăng nhập lại với `prompt=login` |

- Mỗi API nhận một token riêng theo scope của nó. Token không đi qua URL hay log.
- Kết quả kiểm quyền chỉ giữ trong bộ nhớ, bị xóa khi đăng xuất hoặc hết phiên.
- Không thao tác 30 phút thì Shell xóa phiên cục bộ. Lần đăng nhập sau dùng `prompt=login`.
- Shell ghi bản ghi ngắn hạn `prodev.appAccess` để AppSwitcher của các app khác đọc. Bản ghi gắn với `oid` và `tid`, hết hạn sau 5 phút, bị xóa khi đăng xuất hoặc hết phiên.
- Bản fixture có trang demo ui-kit ở `/__ui-kit`.
- Bản production không chứa dữ liệu fixture: `driver-provider.fixture.ts` chỉ được dùng ở cấu hình `fixture` và `fixture-build`, test kiểm tra bundle để chắc chắn.

## Kiểm tra

```powershell
npm run build          # bản production (Entra)
npm test               # đối chiếu với hợp đồng: 8 kịch bản, bảng trạng thái, simulate /me, DevAuth, bundle sạch
npm run test:browser   # cần nginx DEV + npm run start:fixture: Shell 22 + demo ui-kit 36 kiểm tra. Đặt SHOTS_DIR để lưu ảnh chụp
```

`npm run sync` sinh lại `src/app/generated/*.ts` từ `app-catalog.json`, `admin-access.json` và `dev-fixtures.json`. Lệnh `start` và `build` tự chạy bước này, còn `npm test` báo lỗi nếu file sinh ra đã cũ.
