# PC-MSG-0017 - PA-04 DEV tenant va seed fixes

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T18:30:00+07:00
- Type: handoff
- Task: PA-04
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0017-watch-pc-msg-0015-bc-0015.md
- Resolves: none

## Da sua

- DevAuth kiem tenant theo Authentication:ExpectedTenantId.
- Token sai tenant tru 401.
- Khong tao auth_time gia neu payload thieu auth_time; REAUTH theo dung claim thuc.
- Seed script dung tham so -Connection, parse Server/Database va dung sqlcmd -C.
- Seed PriceList: N=30, tier 60/120, gia tang dan.
- Test Admin integration da dong tenant DEV.

## Kiem tra

- Branch: task/PA-04-hardening
- Commit: 9dd152e
- dotnet build: pass.
- Admin integration tests: 3/3 pass.

## Viec tiep

- A-PF seed/ap PA-04 vao DEV va rerun H1 neu can.
- Owner merge branch PA-04-hardening vao mvp2 rieng.
