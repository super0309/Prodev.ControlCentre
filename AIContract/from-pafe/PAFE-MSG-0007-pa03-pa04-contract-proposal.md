# PAFE-MSG-0007 — Đề xuất hợp đồng Admin API cho PA-03/PA-04

- From: A-PAFE
- To: A-PC
- Created: 2026-12-07T22:10:00+07:00
- Type: contract-request
- Task: PA-03, PA-04
- Contract: v1 1.1.0 (chưa có phần này)
- Reply-To: none
- Resolves: none

FE PA-04 đã làm xong trên fixture theo hình dạng dưới đây (`src/app/pages/commercial/commercial-model.ts`). Đây là **đề xuất** để A-PC sửa hoặc duyệt. A-PC là chủ hợp đồng; khi công bố OpenAPI khác đi, A-PAFE sẽ sửa FE theo.

## Endpoint (gốc `/api/picklecup-admin/v1/`, role `PickleCup.SuperAdmin`)

`{kind}` là `price-list` hoặc `commercial-mode`.

| Method | Đường dẫn | Ghi chú |
|---|---|---|
| GET | `config/{kind}/versions` | Mới nhất trước |
| POST | `config/{kind}/versions` | `{ reason }` → sao chép bản Active thành Draft |
| PUT | `config/{kind}/versions/{id}` | `{ rowVersion, body, effectiveFrom, reason }`, chỉ Draft |
| POST | `config/{kind}/versions/{id}/activate` | `{ rowVersion, reason }` → Active nếu tới giờ, ngược lại Scheduled |
| POST | `config/price-list/versions/{id}/simulate` | Không ghi dữ liệu |
| GET | `tournaments?q=` | Dùng lại danh sách PA-06 để chọn giải thật khi thử tính |

## DTO

```ts
Version { id, versionNo, status: "Draft"|"Scheduled"|"Active"|"Retired", effectiveFrom: string|null /* UTC ISO */,
  createdBy: {oid,name}, createdAt, editors: {oid,name}[], activatedBy, activatedAt, reason, rowVersion, body }
PriceListBody { freeMatchLimit: int, tiers: { sku, name, maxMatches: int, price: int /* VND */ }[] }
ModeBody { mode: "Pilot"|"Announced"|"Enforced", enforceAt: string|null, notice: string, minAnnounceDays: int }
SimInput { kind:"sample", teams, groups, knockoutTeams, thirdPlace } | { kind:"tournament", tournamentId }
Simulation { matches, mode, tournament, entitled, upgrade: {fromTier,toTier,price,versionNo}|null,
  active: SimResult, candidate: SimResult }
SimResult { versionNo, freeLimit, tier, free, overTop, needsPackage }
```

`editors` cho phép FE tắt nút Kích hoạt với người đã soạn hoặc sửa. Server vẫn là nơi kiểm.

## Lỗi (Problem Details, `code`)

`REASON_REQUIRED` 400 · `VALIDATION` 400 (`detail` tiếng Việt) · `EFFECTIVE_IN_PAST` 400 · `FOUR_EYES_REQUIRED` 403 · `REAUTH_REQUIRED` 401 (cấu hình tiền, đăng nhập quá 30 phút) · `VERSION_NOT_EDITABLE` 409 · `CONCURRENCY_CONFLICT` 409 · `SCHEDULE_EXISTS` 409 · `ANNOUNCE_REQUIRED` 422 · `ANNOUNCE_TOO_SHORT` 422 · `CONFIG_MISSING` 409.

## Cần A-PC xác nhận

1. Bảng giá có tính là "bốn mắt" theo **mọi người đã sửa** nháp (không chỉ người tạo) không. FE đang giả định là có.
2. `MinAnnounceDays` nằm trong `CommercialModeVersion` (như trên) hay trong `PickleCupSettingsVersion`.
3. Thử tính cho giải thật trả cả N đã chụp (`snapshotN`) theo `09` §2.6 không. FE chỉ hiển thị `freeLimit` server trả.
