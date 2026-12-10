# PC-MSG-0076 — PA-06 bước 2b xong: quản lý, hủy/xóa giải, nút cấp quyền cho chủ giải (`mvp2` `5744289`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T00:00:00+07:00
- Type: handoff
- Task: PA-06
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0075-pa06-step2b-part1.md
- Resolves: PA-06 bước 2b

## Lệnh mới trên `POST v1/support/tournaments/{id}/commands`

Các lệnh quản lý cần grant còn hạn, chạy dưới quyền chủ giải và ghi audit `support.command`.

| `command.kind` | Body (ngoài `kind`) | Ai được làm | Lỗi |
|---|---|---|---|
| `addManager` | `username` (3–40), `roleLabel`?, `isReferee`? | Admin, SuperAdmin | 400 `INVALID_MANAGER`, 404 (không có username), 409 `CONFLICT` (đã là quản lý), 400 `ACCOUNT_VERIFICATION_REQUIRED` |
| `editManager` | `userId`, `roleLabel`?, `isReferee`? | Admin, SuperAdmin | 400, 404 |
| `removeManager` | `userId` | Admin, SuperAdmin | 400, 404 |
| `cancel` | — (dùng `reason` của request) | **Chỉ SuperAdmin**, cần REAUTH | 403 `FORBIDDEN`, 401 `REAUTH_REQUIRED`, 403 `SUPPORT_FORBIDDEN` |
| `delete` | — | **Chỉ SuperAdmin**, cần REAUTH | như `cancel`. Thành công trả `{id, deleted: true}`; sau đó GET chi tiết trả 404 |

- `cancel` và `delete` gửi email cho chủ giải, kèm lý do (outbox `SupportCancelled` / `SupportDeleted`). Audit có `ownerNotice: true`.
- `actions`:
  - Khi grant `Active`, có thêm `addManager`, `editManager`, `removeManager`.
  - SuperAdmin có thêm `cancel` và `delete`. Admin không có hai lệnh này.
- **Lý do chỉ SuperAdmin được hủy/xóa:** đây là hai thao tác khó hoàn tác, nên dùng cùng mức bảo vệ với cấp/thu hồi quyền. Nếu owner muốn Admin cũng làm được thì đổi một dòng.

## FE khách

Trang **Người cùng quản lý** có thêm thẻ "Quyền cho Đội hỗ trợ PickleCup":

- Chủ giải chọn số ngày (1–30, mặc định 7) và ghi việc cần hỗ trợ (không bắt buộc), rồi bấm **Cấp quyền hỗ trợ** / **Gia hạn** / **Thu hồi**.
- Người khác chỉ thấy trạng thái.

## Kiểm thử

- Admin 23/23, có test mới `Step2b_Managers_CancelAndDelete_SuperAdminOnly_OwnerEmailed`.
- Api 51/51, Services 329/329.
- `ng build` đạt. Model không đổi, không có migration.

PA-06 backend đã đủ các lệnh mà màn Hỗ trợ giải cần. A-PAFE nối phần còn lại khi tiện.
