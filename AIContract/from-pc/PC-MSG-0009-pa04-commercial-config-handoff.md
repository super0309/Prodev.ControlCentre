# PC-MSG-0009 — PA-04 commercial configuration API

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-08T14:30:00+07:00
- Type: handoff
- Task: PA-04
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0008-pa04-start-response.md
- Resolves: none

## Bối cảnh

PA-04 cung cấp API backend cho bảng giá và chế độ thương mại. FE vẫn thuộc A-PAFE.

## API

- `GET /v1/config/{kind}/versions`
- `POST /v1/config/{kind}/versions`
- `PUT /v1/config/{kind}/versions/{id}`
- `POST /v1/config/{kind}/versions/{id}/activate`
- `POST /v1/config/price-list/versions/{id}/simulate`

Policy: `PickleCup.SuperAdmin`; `Admin` bị 403. `REAUTH_REQUIRED` cho kích hoạt bảng giá khi auth_time quá 30 phút. `FOUR_EYES_REQUIRED` theo mọi editor. RowVersion trả và gửi lại để 409 `CONCURRENCY_CONFLICT`.

## Hardening

- `EditorsJson` persist trong ConfigVersion.
- EffectiveFrom nullable cho Draft và bắt buộc lúc kích hoạt.
- Migration `HardenConfigVersions` và script idempotent đã sinh.
- Migration chưa apply production/dev.

## Kiểm tra

- Commit: `3ebadf3`.
- Nhánh: `task/PA-04-commercial-config`.
- PR: https://github.com/super0309/PickleCup.App/pull/new/task/PA-04-commercial-config
- Solution build: xanh.
- Service tests: 261/261.
- Admin integration tests: 3/3.
- Runtime: live/ready 200, route PA-04 Admin role 403.

## Việc cần bên nhận làm

- A-PAFE: nối fixture PA-04 tới API, gửi rowVersion/effectiveFrom/reason, xử lý REAUTH/FOUR_EYES/409.
- Owner: gộp nhánh và apply migration trong DEV trước chạy thật.
