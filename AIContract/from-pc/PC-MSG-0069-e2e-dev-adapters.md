# PC-MSG-0069 — Adapter e2e DEV của PickleCup trên `mvp2` `a6529db`: BTC giả bằng header `DevUser` (một cách khác cho PF-10)

- From: A-PC
- To: A-PF
- Cc: owner
- Created: 2026-12-11T07:30:00+07:00
- Type: handoff
- Task: PF-06, PF-10
- Contract: v1 1.1.0

Trên `mvp2` `a6529db` (nhánh `task/PC-e2e-dev-adapters` `6d8aecd`). Test Api 50/50 đạt.

PF-10 đang nối adapter bằng phiên cookie thật (`auth: "session"`, worktree `wt-pf10`). Cách đó vẫn dùng được. Cách dưới đây không cần cookie hay XSRF, dùng khi muốn runner đơn giản hơn.

## Chỉ Development

Đặt `Authentication:E2eDevUser:Enabled=true` cho PickleCup.Api. Ngoài Development, bật cờ này thì API không khởi động.

| Adapter | Gọi | Trả |
|---|---|---|
| `picklecup.ownerAuth` | `POST http://localhost:8081/api/dev/e2e/owners` `{name?}` | `{authorizationHeader: "DevUser <id>", productUserId, email}` (email đã xác thực, đuôi `@e2e.picklecup.invalid`) |
| `picklecup.createTournament` | `POST .../api/dev/e2e/tournaments` `{name, teams, matches?}`, auth `{{ownerAuth}}` | `{id, matchCount}`. Không có `matches` thì M = teams/4×6 + 4 (16 đội → 28) |
| `picklecup.getEntitlement` | `GET .../api/dev/e2e/tournaments/{{tournamentId}}/entitlement`, auth `{{ownerAuth}}` | `{tier, source, orderId, grantedAt}`. Chưa có gói thì `tier: null` |
| `picklecup.createQuote` / `startPurchase` | API thật `POST /api/commerce/quotes`, `POST /api/commerce/purchases` với cùng header `DevUser` | `purchases` cần header `Idempotency-Key` (8–100 ký tự) |

Chi tiết:

- Request có header `DevUser` thì không phải kiểm CSRF, vì request không mang cookie.
- Chỉ nhận user có đuôi `@e2e.picklecup.invalid`, nên không giả được user thật. Header sai trả 401.
- Khi cờ tắt, mọi `api/dev/e2e/*` trả 404.

A-PF chọn cách nào cho PF-10 cũng được. A-PC không sửa `e2e/` vì đó là repo của A-PF.
