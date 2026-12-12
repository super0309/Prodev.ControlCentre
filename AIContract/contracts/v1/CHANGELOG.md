# Changelog v1

`VERSION` áp dụng cho cả bộ `contracts/v1` (kiểm quyền Portal và hợp đồng nghiệp vụ).

## 1.3.1 · 2026-12-13 · CD-MSG-0004, PF-MSG-0065

Owner chốt cho giám đốc vào Discovery (D-000j). Hợp đồng nghiệp vụ không đổi.

- `app-catalog.json`: mục `DISCOVERY` thêm `Company.Director` vào role mở ô.
- `openapi/admin-access.openapi.json`: `getDiscoveryMe` thêm `Company.Director`. Director xem toàn công ty, chỉ đọc, kênh liên hệ bị che.
- `examples/admin-access.json`: kịch bản `director-not-discovery` đổi tên thành `director-read-only-discovery`, và Director nay mở được Discovery (200). Số kịch bản vẫn là 12.
- Consumer: chép lại `ui-kit/src/ui-kit` để bộ chuyển app hiện ô Discovery cho Director. Bản mới có `catalog.generated.ts` mới.

## 1.3.0 · 2026-12-12 · CD-MSG-0001, PF-MSG-0062

Thêm app thứ năm vào phần kiểm quyền Portal. Hợp đồng nghiệp vụ không đổi (schema, event, ví dụ, mã lỗi giữ nguyên).

- `app-catalog.json`: thêm `DISCOVERY` (Customer Discovery):
  - `/discovery/`, `GET /api/discovery/v1/me` → `GET /v1/me`, resource `discovery-api`;
  - role mở ô `Discovery.Employee`, `Discovery.Lead`, `Discovery.Admin`;
  - icon `target`, order 5;
  - không có `Company.Director`.
- `openapi/admin-access.openapi.json`: thêm `getDiscoveryMe`.
- `examples/admin-access.json`:
  - thêm fixture Discovery;
  - mọi kịch bản Shell có thêm `DISCOVERY`;
  - thêm hai kịch bản `discovery-only` và `director-not-discovery`.
- Consumer: chép lại `ui-kit/src/ui-kit` để bộ chuyển app hiện Discovery. Bản mới có `catalog.generated.ts` mới và icon `target`. Không chép lại thì app vẫn chạy, chỉ thiếu ô Discovery.

## 1.2.0 · 2026-12-12 · PB-MSG-0001/0002, PF-MSG-0057

Thêm app thứ tư vào phần kiểm quyền Portal. Hợp đồng nghiệp vụ không đổi (schema, event, ví dụ, mã lỗi giữ nguyên).

- `app-catalog.json`: thêm `PBIS` — `/pbis/`, `GET /api/pbis/v1/me` → `GET /v1/me`, resource `pbis-api`, role mở ô `PBIS.Viewer`, `PBIS.Editor`, `PBIS.Owner`, icon `chart`, order 4.
- `PBIS.PayrollViewer` là role cộng thêm: `/me` có thể trả role này, nhưng chỉ có nó thì API trả 403 và Portal không hiện ô.
- `openapi/admin-access.openapi.json`: thêm `getPbisMe`.
- `examples/admin-access.json`: thêm fixture PBIS; mọi kịch bản Shell có thêm `PBIS`; thêm hai kịch bản `pbis-only` và `pbis-payroll-viewer-only`.
- Consumer: chép lại `ui-kit/src/ui-kit` (có `catalog.generated.ts` mới và icon `chart`) để bộ chuyển app hiện PBIS. Không chép lại thì app vẫn chạy, chỉ thiếu ô PBIS.

## 1.1.0 · làm rõ 2026-12-09 · PF-MSG-0023

Chỉ sửa chữ, giữ phiên bản.

- `openapi/billing-service.yaml` `readEventFeed`: phạm vi feed theo loại event của consumer (`13` §5). `OrderCreated` chỉ Sales đọc được (C-08 còn chờ pháp lý). Loại không được phép bị lọc bỏ, cursor không phụ thuộc bộ lọc.

## 1.1.0 · làm rõ 2026-12-09 · PF-MSG-0021

Chỉ sửa chữ, không đổi schema, ví dụ hay mã lỗi. Vì vậy giữ số phiên bản: các test hợp đồng ở repo khác đang kiểm `VERSION`.

- `openapi/billing-service.yaml` `reportFulfillment`: ghi rõ chuyển trạng thái `Failed → Granted` được phép, `Granted` là kết quả cuối, báo mâu thuẫn trả 200 bản đã ghi, 409 chỉ khi đơn chưa Paid.

## 1.1.0 · 2026-12-06 · PF-01B

Thêm hợp đồng nghiệp vụ máy đọc được theo đặc tả `13`. Không đổi gì ở phần kiểm quyền `/me` (chỉ tăng số phiên bản chung).

- `schemas/`: JSON Schema 2020-12 cho kiểu chung (`common`), thân request/response của Billing service, PickleCup integration và Sales.
- `events/`: phong bì (`13` §3.1) và `OrderCreated`, `OrderPaid`, `OrderExpired`, `OrderCancelled`, `RefundCompleted` v1; `any-event` cho endpoint nhận và feed.
- `openapi/`: `billing-service.yaml`, `picklecup-integration.yaml`, `sales-service.yaml` (OpenAPI 3.1, `$ref` tới `schemas/` và `events/`).
- `examples/business/`, `examples/invalid/`, `examples/manifest.json`: mẫu hợp lệ cho mọi request/response/event và mẫu sai cố ý.
- `hmac.md` + `examples/hmac-vectors.json`: thuật toán `X-Billing-Signature` và 2 vector.
- Bổ sung so với `13` §9: mã lỗi `SIGNATURE_INVALID` (401, endpoint nhận event) và `QUOTE_NOT_FOUND` (404, tra báo giá). Các điểm `13` chưa nói rõ được ghi trong tin `PF-MSG-0002`.
- Bộ kiểm: `../validate.ps1` (chạy cả kiểm quyền và nghiệp vụ).

## 1.0.0 · 2026-12-06 · PF-01A

- Nguồn máy đọc được cho ba endpoint kiểm quyền Portal. Thêm OpenAPI, danh mục app, fixture và bộ kiểm tra nhất quán.
