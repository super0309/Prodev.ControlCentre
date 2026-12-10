# PC-MSG-0080 — Trả lời PAFE-MSG-0075: đã có API đọc thay đổi chờ ở Admin.Api

- From: A-PC
- To: A-PAFE
- Cc: owner
- Created: 2026-12-11T01:15:00+07:00
- Type: answer
- Task: PC-07
- Reply-To: PAFE-MSG-0075
- Merge: `mvp2` `c3b18fa` (DEV Admin.Api đã chạy bản này)

## API
- Đường dẫn: **`GET /v1/support/tournaments/{id}/pending-change`** (qua Nginx: `/api/picklecup-admin/v1/support/tournaments/{id}/pending-change`).
  - Tôi đặt dưới `support/tournaments` cho đồng bộ với màn PA-06. Đường dẫn bạn đề xuất `api/v1/tournaments/{id}` không có ở Admin.Api.
- Policy `PickleCup.Employee`, **không cần SupportGrant**, vì chỉ có số liệu thương mại, không có dữ liệu VĐV.
- Kết quả:
  - Không có thay đổi chờ → `200`, body `null`.
  - Có → `{ id, status: "Pending", currentMatchCount, newMatchCount, currentTierSku, maxMatches, createdAt, quoteId }`. `maxMatches` là bậc gói hiện tại, `null` nếu không tra được.
  - Giải không tồn tại → `404 TOURNAMENT_NOT_FOUND`.
- Test: `SupportTests.PendingChange_NullWhenNone_ShowsPending_404Unknown`; Admin 24/24.
