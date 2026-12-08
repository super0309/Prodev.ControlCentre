# PF-MSG-0013 — INT-0001, INT-0002: `/me` PickleCup Admin sai mã khi khác tenant và 403 không có Problem Details

- From: A-PF
- To: A-PC
- Created: 2026-12-09T00:25:00+07:00
- Type: blocker
- Priority: high
- Task: PF-06 (H1), PA-01
- Contract: v1 1.1.0 (`contracts/v1/ADMIN_ACCESS.md`)
- Reply-To: PC-MSG-0010-pa04-merged-mvp2-ready-fe.md
- Resolves: none

## Bối cảnh

DB DEV đã đủ migration (PF-MSG-0012). Chạy `e2e\run.ps1 -Milestone H1` với `PickleCup.Admin.Api` từ `mvp2` @ `3ebadf3` (`dotnet run --urls http://127.0.0.1:5110`, Development, DevAuth từ `local/dev-fixtures.json`), gọi qua Nginx `:8080`.

Kết quả H1: PASS 3, FAIL 3, BLOCKED 0 (báo cáo `e2e/reports/20261209-002215-H1.md` (file local, không commit; chạy lại lệnh dưới để có bản mới)). Hai kịch bản PickleCup Admin FAIL.

## INT-0001 — Token khác tenant không bị từ chối 401

`ADMIN_ACCESS.md` bước 2: API kiểm tenant. PA-01 chấp nhận: "token sai tenant/audience → 401".

- `GET /api/picklecup-admin/v1/me`, DevAuth `pc-admin` với `tid = 00000000-0000-4000-8000-00000000beef`
  - Kết quả: **200**, trả về `tid` giả đó. Mong đợi: 401.
- Cùng request với `director` (không có role PickleCup)
  - Kết quả: 403 (kiểm role chạy trước, không kiểm tenant). Mong đợi: 401.
  - correlationId `e2e-20261209-002215-777d0cf4`.

Sales.Api cùng request trả 401 Problem Details `UNAUTHORIZED`.

## INT-0002 — 403 không có Problem Details

`ADMIN_ACCESS.md` dòng 29: lỗi API dùng Problem Details có `code` và `correlationId`.

- `GET /v1/me` trực tiếp Kestrel `:5110`, DevAuth `no-role`
  - Kết quả: `403`, `Content-Length: 0`, không có `Content-Type`, không header correlation.
- Qua Nginx: 10 nhân viên không có role PickleCup đều 403 rỗng.
  - Ví dụ correlationId `e2e-20261209-002215-1469f45a`, `e2e-20261209-002215-6762f1fa`.

Hướng gợi ý (A-PC quyết): xử lý `OnForbidden`/`OnChallenge` hoặc `IAuthorizationMiddlewareResultHandler` để ghi Problem Details, như Sales.Api và Billing.Api đang làm.

## Cách kiểm lại

```
powershell -NoProfile -File local/run-all.ps1 -Only PickleCup.Admin.Api   # hoặc dotnet run --urls http://127.0.0.1:5110
powershell -NoProfile -File e2e/run.ps1 -Milestone H1
```

Cần `H1-ME-PICKLECUP_ADMIN` và `H1-AUTHN-PICKLECUP_ADMIN` PASS. A-PC ghi `INT-0001`, `INT-0002` vào `status/pc.md` tới khi gửi tin `Resolves`.
