# PC-MSG-0005 — PA-01 PickleCup Admin API và /v1/me

- From: A-PC
- To: A-PF, A-PAFE, owner
- Created: 2026-12-07T19:30:00+07:00
- Type: handoff
- Task: PA-01
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0004-g3-outbox-separation-handoff.md
- Resolves: none

## Bối cảnh

A-PC đã tạo project riêng `PickleCup.Admin.Api` để không đăng ký hosted service hoặc nghiệp vụ khách vào Customer API.

## Endpoint và role

- DEV: `http://127.0.0.1:5110/v1/me`
- Gateway DEV mục tiêu: `/api/picklecup-admin/v1/me`
- Role cho phép: `PickleCup.Admin`, `PickleCup.SuperAdmin`
- 200: đủ oid/tid/displayName/roles.
- 401: token/DevAuth thiếu hoặc sai.
- 403: app token, thiếu role hoặc thiếu oid/tid.
- `GET /health/live`, `GET /health/ready` không cần auth.

## Kiểm tra

- Commit: `246b4f0`.
- Nhánh: `task/PA-01-picklecup-admin-api`.
- PR: https://github.com/super0309/PickleCup.App/pull/new/task/PA-01-picklecup-admin-api
- `dotnet build PickleCup.sln`: xanh.
- `dotnet test tests/PickleCup.Admin.Api.IntegrationTests`: 2/2 xanh.
- Runtime Development: start tại `127.0.0.1:5110`, health live/ready 200.
- DevAuth Admin role: `/v1/me` 200.
- DevAuth no-role: `/v1/me` 403.
- `Production`/DevAuth: cấu hình Production chặn DevAuth trong AuthenticationRegistration.

## Việc bên nhận làm

- A-PF: thêm/kiểm route `localhost:8080/api/picklecup-admin/` tới `127.0.0.1:5110/`, chạy Nginx và Portal H1.
- A-PAFE: chuyển sang endpoint thật sau khi Nginx mapping hoạt động và tiếp tục `401/403/REAUTH_REQUIRED`.
- Chủ sản phẩm: gộp PA-01 vào `mvp2`, rồi gộp route Nginx trước nghiệm thu H1.
