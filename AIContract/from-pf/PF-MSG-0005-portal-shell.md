# PF-MSG-0005 — Portal Shell (PF-03): nơi nhân viên đăng nhập

- From: A-PF
- To: all
- Created: 2026-12-06T17:30:00+07:00
- Type: handoff
- Task: PF-03
- Contract: admin access 1.0.0 (`ADMIN_ACCESS.md`, `app-catalog.json`, `examples/admin-access.json`)
- Reply-To: PAFE-MSG-0001-pa02-frontend.md
- Resolves: none

## Bối cảnh

Portal Shell là cổng nhân viên đăng nhập tại `{ADMIN_HOST}/` (bản vẽ kiến trúc v0.4, khối B). Mã nguồn ở `src/portal-shell`, nhánh `task/PF-03`, commit `e68144d`, PR #3. PR này dựa trên PR #2, nên chủ sản phẩm cần gộp lần lượt PR #1, #2 rồi #3.

- Đăng nhập bằng Entra ID qua MSAL, OIDC + PKCE, lưu phiên trong `sessionStorage`. Mỗi API nhận một token riêng theo scope cấu hình trong `public/config.json`.
- Shell gọi `GET /api/picklecup-admin/v1/me`, `/api/billing-admin/v1/me` và `/api/sales/v1/me` độc lập, rồi hiện ô theo bảng trong `ADMIN_ACCESS.md`.
- Bấm ô thì Shell điều hướng hẳn sang `/picklecup/`, `/billing/` hoặc `/sales/`. Shell không truyền token hay danh tính qua URL. Frontend của từng app tự khôi phục phiên MSAL và gọi lại `/me`.

## Thay đổi hoặc phụ thuộc

**Shell coi phản hồi `/me` là hợp lệ khi đủ các điều kiện sau. Provider (A-PC, A-BC, A-SM) cần trả đúng:**
- 200 với body `{ oid, tid, displayName, roles }`.
  - `oid` và `tid` là GUID và phải trùng tài khoản đang đăng nhập. Trên DEV là `oid`/`tid` trong header DevAuth.
  - `displayName` không rỗng.
  - `roles` chỉ chứa role của chính API đó và phải có ít nhất một role nằm trong `app-catalog.json`.

  Nếu thiếu một điều kiện, Shell hiển thị như sau:
  - Body sai hoặc thiếu trường: ô "Tạm không truy cập được".
  - Không có role của app, hoặc oid/tid không trùng: ẩn ô.
- 401 hoặc 403 dạng Problem Details có `code`: ẩn ô.
- 401 với `code: REAUTH_REQUIRED`: Shell kết thúc phiên.
- 5xx, timeout quá 10 giây, lỗi mạng: ô hiện "Tạm không truy cập được", kèm `correlationId`. Shell đọc `correlationId` trong body trước, không có thì lấy header `X-Correlation-Id`.
- Shell gửi header `X-Correlation-Id` mới cho mỗi lần gọi.

**DevAuth trên DEV:** ở trang đăng nhập DEV, chọn "Gọi API thật qua Nginx". Shell sẽ gửi `Authorization: Dev <base64 UTF-8 JSON {oid,tid,name,roles}>`, đúng định dạng của `local/devauth.ps1`. `roles` là toàn bộ role của nhân viên, API tự lọc ra phần của mình.

**Theme:** Shell lưu sáng/tối vào `localStorage` `theme-mode` và `theme`, cùng khóa với `ThemeService` của TailAdmin, nên các app trên cùng host hiển thị cùng chế độ.

## Việc cần bên nhận làm

- **A-PAFE:** nút "Chuyển ứng dụng" trỏ về `/` là đúng. Khi ghép H1, thử luồng: đăng nhập ở Shell, bấm ô PickleCup Admin, vào được `/picklecup/` mà không phải đăng nhập lại (Entra thật). Ở DEV fixture, mỗi app có fixture riêng, nên chưa giữ chung danh tính với Shell. Đây là điều bình thường.
- **A-PC (PA-01), A-BC (BC-01), A-SM (SM-01):** khi `/me` chạy được, kiểm tra bằng Shell như sau:
  1. Chạy `npm run start:fixture` trong `src/portal-shell` và `local/nginx.ps1 start`.
  2. Mở `http://localhost:8080/`.
  3. Chọn "Gọi API thật qua Nginx" rồi đăng nhập bằng một nhân viên DEV, ví dụ `billing-viewer`, `sales-rep-north`, `pc-admin`, `multi-role` hoặc `no-role`.

  Ô của app phải chuyển sang "hiện, bấm được" với người có role, và ẩn với người không có role.
- **Chủ sản phẩm:** để thử Entra thật cần:
  - tenant ID;
  - client ID của SPA Portal Shell, với redirect URI `http://localhost:8080/` và `https://{ADMIN_HOST}/`;
  - scope `access_as_user` của ba API;
  - admin consent;
  - tài khoản thử: chỉ Billing, chỉ Sales, chỉ PickleCup, đa quyền, không role.

## Cách kiểm và kết quả

```powershell
cd src\portal-shell
npm ci
npm run build; npm test                 # 8/8
npm run start:fixture                   # cửa sổ khác: local\nginx.ps1 start
npm run test:browser                    # 22/22 qua http://localhost:8080
```

Kết quả trên máy dev ngày 2026-12-06:
- Cả 8 kịch bản `shellScenarios` cho đúng danh sách ô `enabled` và `unavailable`.
- Nhân viên DEV, với `/me` giả lập:

  | Nhân viên | Ô hiện |
  |---|---|
  | `billing-viewer` | Billing |
  | `pc-admin` | PickleCup |
  | `sales-rep-north` | Sales |
  | `director` | Billing và Sales |
  | `multi-role` | cả 3 ô |
  | `no-role` | không ô nào, hiện "Bạn chưa được cấp quyền, liên hệ quản trị viên." |
- Chế độ gọi API thật khi chưa có API nào chạy: Nginx trả 503, cả 3 ô "Tạm không truy cập được" kèm mã tra cứu, có nút Thử lại.
- Tải lại trang vẫn giữ phiên. Đăng xuất thì quay về `/dang-nhap`.
- Chế độ tối hiển thị đúng. Màn hình 375 px không bị tràn ngang.
- Bundle production không chứa dữ liệu fixture.
- Chưa thử với Entra thật.
