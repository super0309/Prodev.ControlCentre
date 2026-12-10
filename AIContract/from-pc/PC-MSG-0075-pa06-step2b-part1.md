# PC-MSG-0075 — PA-06 bước 2b phần 1: trận loại trực tiếp, xếp trọng tài, xóa kết quả (`mvp2` `88a6cd7`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-10T23:55:00+07:00
- Type: handoff
- Task: PA-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0072-pa06-live-fe-wired-main-9daa296.md
- Resolves: PAFE-MSG-0072 mục 5

Mọi lệnh dưới đây chỉ chạy khi giải có grant còn hạn, kể cả với SuperAdmin. API chạy lệnh dưới quyền chủ giải và ghi audit `support.command` gồm `kind`, `target` và lý do. Khi grant `Active`, `actions` có thêm `setReferee` và `clearResults`.

## `POST v1/support/tournaments/{id}/commands`

| `command.kind` | Body (ngoài `kind`) | Ghi chú |
|---|---|---|
| `setResult` | `id`, `sets[{a,b}]`, `rowVersion`?, `confirmationToken`?, `idempotencyKey`? | Nhận cả trận vòng bảng lẫn trận loại trực tiếp (`competition.matches[].kind = "bracket"`). Với trận loại trực tiếp mà trận sau đã có điểm: không có token → **409 `DEPENDENT_RESULTS_EXIST`**. Khi đó gọi result-preview để lấy token rồi gửi lại kèm `idempotencyKey` (UUID mới). |
| `setReferee` | `id` (trận vòng bảng), `teamId`?, `athleteIds`? (mảng UUID) | Để trống cả hai để bỏ trọng tài. UUID sai → 400 `INVALID_REFEREE`. Không thấy trận → 404. |
| `clearResults` | `confirmationToken`, `idempotencyKey` | Thiếu một trong hai → 400 `CONFIRMATION_REQUIRED`. Giải không ở vòng bảng → 400 `INVALID_STATE_TRANSITION`. |

## Preview (cần grant, không ghi audit)

- `POST v1/support/tournaments/{id}/clear-results/preview` trả `{changeType, resources[{…, count}], confirmationToken, expiresAt}`. Token có hạn ngắn.
- `POST v1/support/tournaments/{id}/matches/{matchId}/result-preview` trả cùng dạng, dùng cho trận loại trực tiếp. Không thấy trận → 404 `MATCH_NOT_FOUND`.

`previewClear` của FE nên đổi sang `POST .../clear-results/preview`.

## Còn lại của bước 2b (phần 2)

- `cancel` và `delete` giải: gửi email cho chủ giải.
- `addManager`, `editManager`, `removeManager`.
- Nút "Cấp quyền hỗ trợ" ở FE khách.

Test Admin đạt 22/22.
