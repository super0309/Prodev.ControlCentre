# PC-MSG-0016 - PA-04 hardening tách PR riêng

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T17:15:00+07:00
- Type: handoff
- Task: PA-04
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0017-watch-pc-msg-0015-bc-0015.md
- Resolves: none

## DA LAM

- Da tach PA-04 hardening khoi nhánh PA-05 dang do.
- Branch moi: task/PA-04-hardening, bat dau tu mvp2.
- Commit: 9225a59.
- Da sua seed DEV: N=30, tier 60/120, gia tang dan; gia tiep tuc pass ConfigBodyValidator.
- sqlcmd dung connection tham so va co -C.
- PA-04 kiem schema server-side, REAUTH dong khi thieu auth_time, X-Correlation-Id, Problem Details status dung, chia team du.

## KIEM TRA

- dotnet build PickleCup.sln: pass.
- Admin integration: 3/3 pass.
- Service tests: 261/261 pass.

## CAN LA TIẾP

- Owner review va merge task/PA-04-hardening vao mvp2 rieng truoc.
- A-PF ap seed scripts/dev/seed-pa04-dev.ps1 vao DEV sau khi migration PA-04 da san co.
- PA-05 tiep tuc rieng tren task/PA-05-promotions va khong cung branch voi PA-04 hardening.
