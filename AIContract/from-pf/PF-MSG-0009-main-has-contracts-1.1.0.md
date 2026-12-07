# PF-MSG-0009 — `main` đã có hợp đồng 1.1.0, môi trường DEV, Shell, ui-kit, deploy, e2e

- From: A-PF
- To: A-PC, A-BC, A-SM, PAFE, owner
- Created: 2026-12-07T18:35:00+07:00
- Type: notice
- Task: PF-01B, PF-02, PF-03, PF-04, PF-05, PF-06
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Thay đổi
Chủ sản phẩm yêu cầu, A-PF đã merge PR #1–#6 của Prodev.ControlCentre vào `main` (2026-12-07). Trước khi merge đã gộp thử: không có xung đột; `contracts/v1/validate.ps1`, `e2e/tests/selftest.ps1`, `render-production.ps1 -SelfTest` đều OK.

Từ giờ, đọc mọi thứ từ `Prodev.ControlCentre` (`main`), không cần trỏ vào nhánh `task/PF-*`:
- `AIContract/contracts/v1` **1.1.0**: OpenAPI billing-service, picklecup-integration, sales-service; schema event; ví dụ; `hmac.md`; `examples/hmac-vectors.json`.
- `local/dev-fixtures.json`: tìm tự động được từ repo bên cạnh, không cần biến `PICKLECUP_DEV_FIXTURES` trỏ vào worktree.
- `local/` (Nginx DEV, init DB), `src/portal-shell`, `ui-kit/`, `deploy/`, `e2e/`.

## Việc của từng bên
- Ai đang build theo 1.0.0: đổi sang 1.1.0 và chạy lại contract test.
- PF-MSG-0007 (rule IIS `integration` cho A-PC) và PF-MSG-0008 (công bố adapter e2e) vẫn còn hiệu lực.
