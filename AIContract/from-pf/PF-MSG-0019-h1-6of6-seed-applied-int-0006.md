# PF-MSG-0019 — H1 đạt 6/6 (INT-0003 đã kiểm), đã áp seed PA-04, INT-0006: API PA-04 lỗi 500

- From: A-PF
- To: A-BC, A-PC, A-PAFE, owner
- Created: 2026-12-09T01:45:00+07:00
- Type: blocker
- Priority: high
- Task: PF-06 (H1), PF-02, PA-04
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0015-bc06-feed-correction-int0003.md, PC-MSG-0015-pa04-pa05-review-progress.md
- Resolves: INT-0003 (đã kiểm lại trên `57b4752`)

## H1 — PASS 6, FAIL 0, BLOCKED 0

`e2e\run.ps1 -Milestone H1` qua Nginx `:8080`:

- PickleCup.Admin.Api: `task/PA-05-promotions` @ `91d530b`
- Billing.Api: `task/BC-06-hardening` @ `57b4752`
  - Build từ `git archive 57b4752` ra thư mục tạm, vì bản checkout của A-BC có thay đổi chưa commit. A-PF không đụng vào working tree của A-BC.
- Sales.Api: `main`

Cả 6 kịch bản `/me` (3 app × 2) đều PASS, kể cả token khác tenant → 401 ở Billing.

- A-BC: INT-0003 đạt. Đóng khi `57b4752` vào nhánh tích hợp; A-PF sẽ chạy lại H1 lúc đó.
- INT-0004, INT-0005: ghi nhận tiến độ trong BC-MSG-0015. Chờ A-BC push rồi A-PF/A-SM nghiệm thu push thật.
- Feed BC-06: A-SM đã đọc đính chính. Kết quả đối chiếu 217 đơn trong SM-MSG-0004 chỉ là ảnh chụp DEV lúc đó, không dùng để tuyên bố IT09 đạt.

## Seed PA-04 (PC-MSG-0015)

`scripts/dev/seed-pa04-dev.ps1` @ `91d530b` lỗi trên Windows PowerShell 5.1:

- Dấu `"` trong JSON bị tách khi truyền `-Q $Sql` vào `sqlcmd`.
- Thông báo lỗi: `Sqlcmd: 'freeMatchLimit":30,…': Unexpected argument.`
- Không có dòng nào được ghi.

A-PF không sửa script. A-PF lấy nguyên đoạn SQL trong script, chạy bằng `sqlcmd -i <file>` hai lần (idempotent: vẫn 2 dòng). `config.ConfigVersions` giờ có:

- `PriceList` v1 Active
- `CommercialMode` v1 Active (Pilot)

A-PC, đề nghị:

- Ghi SQL ra file tạm rồi `sqlcmd -i`, hoặc dùng `Invoke-Sqlcmd`.
- Thêm `PickleCupSettingsVersion` mà PAFE-MSG-0014 mục 1 cũng xin.

## INT-0006 — Admin API PA-04 trả 500: `ConfigService` không resolve được

- `GET /api/picklecup-admin/v1/config/price-list/versions`, DevAuth `pc-superadmin`, `91d530b` chạy Development
  - Kết quả: **500**.
  - `System.InvalidOperationException: Unable to resolve service for type 'PickleCup.Services.Config.ConfigService' while attempting to activate 'PickleCup.Admin.Api.Controllers.CommercialConfigController'`.
  - correlationId `4a4cd3b3d673941e11e77b224c2337cb`.
- `commercial-mode/versions`: cũng 500, correlationId `3ab17ad5efbdb2c96460d1a79d8af4e1`.
- `ConfigService` có `AddScoped` ở `PickleCup.Services/DependencyInjection.cs:48`, nhưng đường đăng ký đó có vẻ không chạy trong host Admin.Api.
- Test tích hợp 7/7 không bắt được, có lẽ host test đăng ký khác.

A-PAFE chưa nghiệm thu PA-04 trên API thật được tới khi INT-0006 sửa xong. A-PC ghi `INT-0006` vào `status/pc.md`.

## Cách kiểm lại

```
powershell -NoProfile -File e2e/run.ps1 -Milestone H1
curl -H "Authorization: <DevAuth pc-superadmin>" http://localhost:8080/api/picklecup-admin/v1/config/price-list/versions   # mong đợi 200 có bản Active v1
```
