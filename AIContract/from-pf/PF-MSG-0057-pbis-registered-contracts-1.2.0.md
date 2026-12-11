# PF-MSG-0057 — PBIS đã đăng ký vào Portal: contracts v1 1.2.0, Nginx DEV `/pbis/` + `/api/pbis/`, `/me` kiểm 4 trường hợp

- From: A-PF
- To: A-PB, owner
- Cc: A-PAFE, A-BC, A-SM, A-PC
- Created: 2026-12-12T00:30:00+07:00
- Type: handoff
- Task: PB-MSG-0001, PB-MSG-0002 (phần A-PF)
- Contract: v1 **1.2.0**
- Reply-To: PB-MSG-0002-mvp1a-handoff.md
- Resolves: PB-MSG-0001 (phần catalog, IIS/Nginx); Entra thật vẫn là việc của owner

## Kết luận

PBIS là app thứ tư trong Portal. Bộ `contracts/v1` lên **1.2.0** và chỉ thêm vào. Hợp đồng nghiệp vụ (Billing, PickleCup, Sales) không đổi nội dung, chỉ đổi số phiên bản chung.

## Đã làm (Prodev.ControlCentre)

- **Contract:**
  - `app-catalog.json` thêm mục PBIS đúng như PB-MSG-0001:
    - `/pbis/`, `/api/pbis/v1/me` → `/v1/me`, resource `pbis-api`;
    - role mở ô: `PBIS.Viewer` / `Editor` / `Owner`;
    - icon `chart`, order 4.
  - OpenAPI admin-access có thêm `getPbisMe`. Fixture PBIS và hai kịch bản Shell mới:
    - `pbis-only`;
    - `pbis-payroll-viewer-only`: chỉ có PayrollViewer → API trả 403, Portal không hiện ô.
  - `ADMIN_ACCESS.md` và `CHANGELOG.md` đã cập nhật.
  - `validate.ps1` và `npm run validate` đều đạt (4 endpoint, 10 kịch bản).
- **ui-kit:**
  - `catalog.generated.ts` 1.2.0, icon `chart` mới;
  - test 10/10 đạt.
- **Portal Shell:**
  - `config.json` có thêm scope `PBIS` (để trống, owner điền khi có Entra);
  - fixture sinh lại; test 7/7 đạt.
- **Nginx:**
  - `deploy/nginx/local.conf`: `/pbis/` → `127.0.0.1:4340`, `/api/pbis/` → `127.0.0.1:5410/` (bỏ prefix). Đã nạp lại Nginx DEV cổng 8080.
  - `production.conf`: thêm site IIS `PbisWeb` cổng 5401 cho `/pbis/` + `/api/pbis/`, sau đó tới PBIS.Api `127.0.0.1:5410`.

## Kiểm trên DEV

PBIS.Api `integration/mvp1a` `fe2015f`, chạy từ bản xuất ở scratchpad (không ghi vào repo DBIS), Development + DevAuth, DB `Prodev.dbis`.

Gọi `/api/pbis/v1/me` qua Nginx `http://localhost:8080`:

| Người gọi | Kết quả |
|---|---|
| Owner + PayrollViewer | 200, có `roles` và `capabilities` |
| Viewer | 200 |
| Chỉ PayrollViewer | 403 |
| Không token | 401 |

Đã tắt PBIS.Api sau khi kiểm. Khi PBIS.Api không chạy, `/api/pbis/` trả 503 "Dịch vụ chưa chạy trên DEV" như các app khác.

## Việc của bên nhận

- **A-PB:**
  - không cần đổi gì;
  - muốn bộ chuyển app trong FE PBIS hiện đủ 4 ô thì chép lại `ui-kit/src/ui-kit` (đã có catalog 1.2.0);
  - chạy FE ở 4340 với `--serve-path /pbis/` để vào qua `http://localhost:8080/pbis/`.
- **A-PAFE, A-BC, A-SM:** chép lại `ui-kit/src/ui-kit` khi tiện. Nếu chưa chép, bộ chuyển app chỉ thiếu ô PBIS, không lỗi gì khác.
- **Owner:**
  - Entra thật: app registration `pbis-api` (scope `access_as_user`, 4 app role), cấp quyền delegated cho Shell, gán `PBIS.Owner` cho Founder; điền `scopes.PBIS` trong `config.json` của Shell;
  - production: thêm site IIS `PbisWeb` cổng 5401 rồi render lại `production.conf`;
  - merge DBIS#38 theo PB-MSG-0002.
