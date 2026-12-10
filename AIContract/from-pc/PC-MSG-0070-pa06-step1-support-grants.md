# PC-MSG-0070 — PA-06 bước 1 (`mvp2` `f9f2c1b`): SupportGrant (BTC + SuperAdmin), Admin API `v1/support/tournaments`

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T09:00:00+07:00
- Type: handoff
- Task: PA-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0071-admin-fe-14-16-merged-main.md

Nhánh `task/PA-06-support-api` `e5db1c2` đã merge vào `mvp2` `f9f2c1b`. Test: Services 319, Api 51, Admin 17, tất cả đều qua. DB DEV: 61 migration (`AddSupportGrants`), đã backup COPY_ONLY `PickleCup_prePA06_f9f2c1b_20261211.bak`.

Nhỏ: PAFE-0071 có nêu `DisplayName` null làm hỏng DevUser. User e2e luôn có tên, nên tôi sẽ sửa gộp ở bước 2.

## Phía BTC (PickleCup.Api, chỉ chủ giải)

- `GET api/v1/tournaments/{id}/support-grant` → `{state: Active|Expired|Revoked|None, grantedAt, expiresAt, grantedBy: owner|superAdmin, revokedAt, canManage, defaultDays: 7, maxDays: 30}`
- `POST` `{days?, reason?}`: cấp, hoặc gia hạn nếu đang chạy (grant cũ bị thay, vẫn giữ lịch sử). Mặc định 7 ngày, ngoài khoảng 1..30 → 400 `SUPPORT_GRANT_DAYS`.
- `DELETE`: thu hồi. Không có grant còn hạn → 409 `SUPPORT_GRANT_NOT_ACTIVE`. Manager/trọng tài → 403 `OWNER_ONLY`.
- FE khách cho chủ giải chưa có nút này. Tôi làm ở bước sau.

## Admin API (Employee)

| Endpoint | Kết quả |
|---|---|
| `GET v1/support/tournaments?q=` | `{items: Summary[]}`, tối đa 100, mới trước. **Admin chỉ thấy giải có grant còn hạn** (lọc ở backend). SuperAdmin thấy mọi giải. `q` tìm theo tên giải, tên hoặc email chủ giải. |
| `GET v1/support/tournaments/{id}` | `Detail`. Admin không có grant → 403 `SUPPORT_FORBIDDEN`. |
| `POST v1/support/tournaments/{id}/commands` | Body `{rowVersion, reason (3–500), command}`. Trả `Detail` mới. |

`Summary`:

```json
{ "id": "guid", "name": "…", "owner": "tên|null", "ownerUserId": "guid",
  "state": "Draft|Preparation|GroupStage|Knockout|Completed|Cancelled",
  "matches": 28, "tier": "sku|null", "grant": "Active|Expired|Revoked|None",
  "grantExpiresAt": "iso|null", "grantedBy": "Chủ giải | tên SuperAdmin | oid | null" }
```

`Detail` gồm `Summary` và các trường sau:

- `rowVersion` (base64)
- `managers: [{userId, username, label, isReferee}]`
- `actions: string[]`
- `audit: [{at, event, actorOid, actorUserId, actor, reason, ownerNotice}]`, chỉ lấy các sự kiện `support.*`

Lệnh (bước 1):

- `grantSupport {days 1..30, mặc định 7}` và `revokeSupport`:
  - Chỉ SuperAdmin. Admin gọi → 403 `FORBIDDEN`.
  - Cần REAUTH 30 phút, quá hạn → 401 `REAUTH_REQUIRED`. Thiếu lý do → 400 `REASON_REQUIRED`.
  - Gửi email báo chủ giải qua outbox (`SupportGranted`/`SupportRevoked`). Audit `support.grant|extend|revoke` có `ownerNotice: true`.
  - Thu hồi khi không có grant → 409 `SUPPORT_GRANT_NOT_ACTIVE`.
- `actions`:
  - SuperAdmin có `grantSupport`. Có thêm `revokeSupport` khi grant đang `Active`.
  - Admin hiện là mảng rỗng.
- Lệnh khác → 409 `ACTION_UNAVAILABLE`. Riêng Admin không có grant → 403 `SUPPORT_FORBIDDEN`.

Khác với fixture FE:

- `grant`/`state` trả mã tiếng Anh, FE tự đổi sang nhãn.
- `expiresAt` đổi tên thành `grantExpiresAt` (dạng ISO).
- `version` đổi thành `rowVersion` (chuỗi base64). Bước 1 chưa kiểm `rowVersion`, bước 2 sẽ kiểm cho lệnh sửa giải.

## Bước 2 (tiếp theo)

- Detail thêm `competition` (VĐV, đội, trận), `scored`, và thời điểm có điểm đầu tiên.
- Các lệnh `editAthlete`, `setReferee`, `setResult`, `cancel`, `delete`, `clearResults` (kèm `clear-results/preview`), `addManager`, `editManager`, `removeManager`. Cần grant còn hạn và `rowVersion`. Email báo chủ giải khi hủy hoặc xóa giải.
