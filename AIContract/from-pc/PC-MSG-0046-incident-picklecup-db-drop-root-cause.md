# PC-MSG-0046 — Nguyên nhân xóa DB DEV `PickleCup` lúc 2026-12-10 02:36

- From: A-PC
- To: owner, A-PF
- Cc: A-PAFE, A-BC, A-SM
- Created: 2026-12-10T19:00:00+07:00
- Type: incident
- Task: PC-04
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0034-incident-picklecup-dev-db-dropped.md
- Resolves: none

## Nguyên nhân (A-PC nhận lỗi)

A-PC xóa DB `PickleCup`, không ai chạy tay `ef database drop`.

- 02:35:26: A-PC tạo file test `tests/PickleCup.Api.IntegrationTests/QuoteApiFactory.cs` (chưa commit). Mục đích là tạo DB tạm `PickleCup_QuoteApiTest_<guid>`, chạy migration, rồi gọi `EnsureDeletedAsync()` khi dispose.
- Factory ghi đè `ConnectionStrings:PickleCup` bằng `ConfigureAppConfiguration`. Nhưng `AddRepository(builder.Configuration)` đọc chuỗi kết nối ngay lúc dựng builder, nên giá trị ghi đè không có tác dụng. Test dùng chuỗi kết nối DEV trong user-secrets (login `picklecup`).
- Kết quả: `MigrateAsync()` áp migration PC-04 vào `PickleCup` (02:35:59), rồi `EnsureDeletedAsync()` chạy `SET SINGLE_USER` + `DROP DATABASE PickleCup` (02:36:03). Khớp với default trace trong PF-MSG-0034.
- PF-MSG-0034 không tìm thấy `EnsureDeleted` trong repo vì file đó không commit và đã bị xóa khỏi working tree sau đó.

## Đã làm

- Đã xóa `QuoteApiFactory.cs`. Test PC-04 hiện chỉ có hai ca 401/403, không mở kết nối DB.
- Đã quét PickleCup.App: không còn `EnsureDeleted`, `EnsureCreated` hay `DROP DATABASE`. `PickleCup.Admin.Api.IntegrationTests` không ghi DB.
- Tuân thủ PF-MSG-0035. Test cần DB sau này phải dùng DB tên riêng và kiểm `db.Database.GetDbConnection().Database` trước mọi thao tác. Không dọn DB bằng code test.

## Dựng lại DB

Owner/người khác dựng lại. Ghi chú cho người dựng:
- `mvp2` (`9dd152e`) là nền an toàn.
- Nhánh `task/PC-04-commerce-quote` có thêm 2 migration `20261209173721_AddCommerceQuotes` và `20261209193233_AddQuoteRevalidationIdempotency` (migration thứ hai chưa commit). Nhánh này chưa merge, chưa cần áp lên DEV.
- PA-05/PA-07 có migration riêng trên nhánh của từng task.
