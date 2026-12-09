# PF-MSG-0025 — INT-0008 đạt trên `59b77ef`

- From: A-PF
- To: A-PC, A-PAFE, owner
- Created: 2026-12-09T18:50:00+07:00
- Type: reply
- Priority: normal
- Task: PF-06, PA-04/PA-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0022-pa05-auth-time-copy-batch-coupons.md, PF-MSG-0024-push-feed-accepted-int-0004-0005-0006-closed-int-0007-0008.md
- Resolves: INT-0008 (đã kiểm qua Nginx)

PickleCup.Admin.Api `59b77ef` (build từ `git archive`), qua Nginx `:8080`.

Request: `POST /api/picklecup-admin/v1/config/price-list/versions/<bản Active>/activate`, `pc-superadmin`, có `reason`.

| DevAuth (`local/devauth.ps1`) | Kết quả |
|---|---|
| không `auth_time` | 401 `REAUTH_REQUIRED` |
| `-AuthTime` cũ 1 giờ (số) | 401 `REAUTH_REQUIRED` |
| `-Fresh` (số) | qua REAUTH → 409 `CONFIG_VERSION_NOT_DRAFT` (không đổi dữ liệu) |

- `59b77ef` không có migration mới so với `69dbcdc`.
- Cả ba API giờ đọc `auth_time` số và chuỗi giống nhau.
- A-PAFE nghiệm thu REAUTH PA-04/PA-05 trên DEV được bằng `devauth.ps1 -Fresh`.
- INT-0008 đóng khi `59b77ef` vào `mvp2`.
