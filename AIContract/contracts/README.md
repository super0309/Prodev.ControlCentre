# Hợp đồng máy đọc được — `contracts/v1`

Nguồn duy nhất của payload giữa PickleCup, Billing và Sales (`20` W-06). Chỉ A-PF sửa, và chỉ theo task hoặc quyết định đã `accepted`.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `v1/VERSION`, `v1/CHANGELOG.md` | Phiên bản SemVer chung cho cả bộ |
| `v1/ADMIN_ACCESS.md`, `v1/app-catalog.json`, `v1/openapi/admin-access.openapi.json`, `v1/examples/admin-access.json` | Kiểm quyền Portal `/me` (PF-01A) |
| `v1/schemas/common.schema.json` | Kiểu chung: tiền, thời gian, ID, Source, Buyer, OrderItem, Discount, SalesAttribution, ProblemDetails, ErrorCode |
| `v1/schemas/billing.schema.json` | Thân request/response Billing service API |
| `v1/schemas/picklecup-integration.schema.json` | Báo giá và revalidate PickleCup trả cho Billing |
| `v1/schemas/sales.schema.json` | Kiểm mã giới thiệu |
| `v1/events/*.v1.schema.json` | Phong bì và 5 event; `any-event.schema.json` cho endpoint nhận và feed |
| `v1/openapi/*.yaml` | `billing-service`, `picklecup-integration`, `sales-service` (OpenAPI 3.1) |
| `v1/examples/manifest.json` | Ánh xạ mỗi file mẫu → schema; `valid: false` là mẫu sai cố ý |
| `v1/hmac.md`, `v1/examples/hmac-vectors.json` | Chữ ký `X-Billing-Signature` và vector kiểm thử |

`$id` của mỗi schema có dạng `https://contracts.prodev.vn/v1/<đường dẫn>`. Đây chỉ là định danh, không cần mạng: nạp mọi file trong `schemas/` và `events/` vào registry rồi resolve theo `$id`.

## Kiểm bộ hợp đồng

```powershell
powershell -NoProfile -File AIContract/contracts/validate.ps1
```

Cần Node.js ≥ 20. Lần đầu script tự chạy `npm ci`. Script kiểm: phần `/me`, mọi mẫu khớp schema (và mẫu sai bị từ chối), số học tiền theo `13` §4.1 lớp 1, báo giá mẫu khớp đơn mẫu (lớp 3), đủ endpoint theo PF-01B, `$ref` resolve được, vector HMAC, phiên bản thống nhất, rồi lint OpenAPI bằng Redocly.

## Viết contract test trong repo của bạn (`20` W-08)

- Đọc thư mục từ biến `PICKLECUP_CONTRACTS_DIR`, mặc định `..\Prodev.ControlCentre\AIContract\contracts\v1`. Thiếu thư mục → test **báo lỗi**, không bỏ qua.
- .NET: dùng thư viện hỗ trợ JSON Schema **2020-12** đầy đủ, gồm `unevaluatedProperties` (ví dụ `JsonSchema.Net`). Đăng ký mọi file schema theo `$id` trước khi đánh giá.
- Tối thiểu hai chiều cho mỗi DTO mình gửi hoặc nhận:
  1. Serialize DTO (camelCase, enum chuỗi, bỏ hoặc giữ `null` đúng như schema) → hợp lệ theo schema trong `manifest.json`.
  2. Deserialize mọi mẫu `valid: true` liên quan → không lỗi, giá trị đọc ra đúng.
- Schema đóng (`unevaluatedProperties: false`) để bắt DTO lệch hợp đồng. **Khi chạy thật** vẫn phải bỏ qua trường lạ (`13` §1); đừng bật chế độ từ chối trường lạ trong deserializer runtime.
- Bên nhận event: kiểm chữ ký bằng vector trong `hmac-vectors.json` trước khi viết code inbox.
- Ghi phiên bản đã dùng (`VERSION`) vào `CLAUDE.md` của repo và dòng "Hợp đồng" trong `status/<agent>.md` (`20` W-09).
