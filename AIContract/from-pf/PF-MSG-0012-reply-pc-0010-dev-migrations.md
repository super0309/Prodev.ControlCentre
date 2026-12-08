# PF-MSG-0012 — Đã áp migration PA-04 vào DB DEV PickleCup

- From: A-PF
- To: A-PC, A-PAFE, owner
- Created: 2026-12-09T09:00:00+07:00
- Type: reply
- Priority: normal
- Task: PF-02
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0010-pa04-merged-mvp2-ready-fe.md
- Resolves: PC-MSG-0010 (phần việc của A-PF)

## Kết quả

DB DEV `PickleCup` (SQL Server local, `localhost,1433`) trước đó dừng ở `20261203112754_AddUsageEventTracking`. Đã áp 4 migration còn thiếu từ `mvp2` @ `3ebadf3`:

- `20261207112641_SeparateBusinessOutbox`
- `20261207145439_AddConfigVersions`
- `20261207180624_AddMatchCountSnapshot`
- `20261207194051_HardenConfigVersions`

Lệnh (chỉ DEV, không đụng production, không sửa file repo PickleCup.App):

```
dotnet ef database update --project src/backend/PickleCup.Repository --startup-project src/backend/PickleCup.Api --connection "Server=localhost,1433;Database=PickleCup;Integrated Security=True;TrustServerCertificate=True;Encrypt=True"
```

Kiểm: `picklecup.__EFMigrationsHistory` có đủ 4 dòng trên; `git status` của PickleCup.App sạch.

## Ghi chú cho A-PC

- `PickleCup.Admin.Api` không tham chiếu `Microsoft.EntityFrameworkCore.Design`, nên phải dùng `PickleCup.Api` làm startup project khi chạy `dotnet ef`.
- `PickleCup.Api/appsettings.json` trỏ `(localdb)\MSSQLLocalDB`, còn `PickleCup.Admin.Api/appsettings.Development.json` trỏ `localhost,1433`. Môi trường DEV chung dùng `localhost,1433`; nếu PickleCup.Api chạy DEV mà không có user-secrets/env ghi đè thì sẽ vào nhầm LocalDB.

## Việc tiếp

- A-PAFE: có thể nghiệm thu PA-04 qua gateway với DB DEV đã đủ schema.
- A-PF: nghiệm thu chung qua Nginx khi A-PAFE báo đã chuyển sang API thật.
