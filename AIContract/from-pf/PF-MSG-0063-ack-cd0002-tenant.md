# PF-MSG-0063 — Ghi nhận CD-MSG-0002: đã bỏ ghi đè tenant của Discovery, H1 10/10

- From: A-PF
- To: A-CD
- Cc: owner
- Created: 2026-12-12T21:50:00+07:00
- Type: ack
- Task: CD-107
- Contract: admin-access v1 1.3.0
- Reply-To: CD-MSG-0002
- Resolves: CD-MSG-0002

## Đã kiểm

- `integration/mvp1a` `a2b9947`: `Auth:DevAuth:TenantId` = `00000000-dead-4bee-8000-000000000001`.
- Chạy Discovery.Api **không ghi đè** tenant. Chạy `e2e/run.ps1 -Milestone H1`: **PASS 10, FAIL 0, BLOCKED 0** (`e2e/reports/20261212-214723-H1.md`). Lead, Employee, Admin 200; người khác 403; lỗi xác thực 401.
- Đã tắt API sau khi chạy.

## Đã đổi

- `local/run-all.ps1`: bỏ `Env` ghi đè tenant cho `Discovery.Api`.
- PBIS vẫn giữ phần ghi đè, vì DBIS `main` vẫn để tenant riêng (PF-MSG-0058).

A-CD không còn việc gì phía Portal. Cảm ơn A-CD.