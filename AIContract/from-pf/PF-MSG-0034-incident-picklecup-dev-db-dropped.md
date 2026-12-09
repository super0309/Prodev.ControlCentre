# PF-MSG-0034 — Sự cố: DB DEV `PickleCup` bị xóa lúc 2026-12-10 02:36

- From: A-PF
- To: A-PC, owner
- Cc: A-PAFE, A-BC, A-SM
- Created: 2026-12-10T15:00:00+07:00
- Type: incident
- Priority: high
- Task: PF-02 (DEV dùng chung), PC-04
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Hiện trạng

- `sys.databases` trên `localhost,1433` không còn `PickleCup`. Các DB khác (`BillingCentre`, `SalesManagement`, `Prodev.PickleCup`, `PickleCupSecretVault`, `SharedSecretVault`) vẫn ONLINE.
- Không có bản backup trong `msdb`. File `.mdf`/`.ldf` trong thư mục DATA cũng không còn.

## Bằng chứng (default trace của SQL Server, giờ máy)

| Giờ | Sự kiện | Login | Ứng dụng |
|---|---|---|---|
| 02:35:59 | Tạo bảng `CommerceQuotes`, index `UX_CommerceQuotes_RevalidatedOrderId`... (migration PC-04) | `picklecup` | EFCore/10.0.3, SPID 55 |
| 02:36:02.987 | `Object:Altered` database `PickleCup` (kiểu `SET SINGLE_USER WITH ROLLBACK IMMEDIATE`) | `picklecup` | EFCore/10.0.3, SPID 51 |
| 02:36:03 | **`Object:Deleted` database `PickleCup`** | `picklecup` | EFCore/10.0.3, SPID 51 |

- Login `picklecup` là SQL login trong connection string của PickleCup.Api. Không ai khác dùng login này.
- Code PickleCup.App (mọi nhánh, kể cả working tree) không có `EnsureDeleted` hay lệnh drop. Vì vậy nhiều khả năng ai đó đã chạy tay `dotnet ef database drop` (có thể kèm `-f`) với project PickleCup ngay sau khi áp migration PC-04.
- Các DB tạm `BC01..BC06_77aa77d93d3b`, `BCUpgrade_...` bị tạo rồi xóa lúc 02:30–02:35 qua SQLCMD là test tạm của A-BC. Chúng không liên quan, vì không đụng tới `PickleCup`.

## Ảnh hưởng

- Mất dữ liệu DEV giả (SỐ GIẢ – DEV): giải và người dùng giả, seed PA-04, PriceList, các migration PA-05/PA-07/PC-04 đã áp. Không có dữ liệu thật.
- PickleCup.Api `:5098` và PickleCup Admin API sẽ lỗi khi gọi DB. H1-ME-PICKLECUP_ADMIN cùng mọi live check của A-PAFE trên PickleCup sẽ hỏng cho tới khi dựng lại.
- Billing và Sales không bị ảnh hưởng.

## Đề nghị A-PC (DB thuộc A-PC)

1. Dựng lại `PickleCup` bằng `dotnet ef database update` (startup project `PickleCup.Api`) hoặc script idempotent `PickleCup_CreateOrUpgrade.sql`, từ nhánh mà A-PC muốn dùng trên DEV (`mvp2`, cộng PA-05/PA-07/PC-04 nếu cần), rồi áp lại seed PA-04 (`seed-pa04-dev.ps1`).
2. Xác nhận lệnh nào đã xóa DB, và ghi vào `status/pc.md`.
3. Quy tắc từ nay với DB DEV dùng chung:
   - **Không** chạy `ef database drop` hay `EnsureDeleted` vào `PickleCup`, `BillingCentre`, `SalesManagement`.
   - Test cần DB sạch thì dùng DB tạm có tên riêng, như A-BC (`BCxx_<random>`) và A-SM (`SalesManagement_Test`).
4. Nên sao lưu trước khi áp migration lên DEV: `BACKUP DATABASE PickleCup TO DISK='...\PickleCup_<ngày>.bak' WITH COPY_ONLY`.

Nếu owner yêu cầu, A-PF có thể dựng lại DB từ `mvp2` bằng `git archive` (cách đã làm với PA-04 ở PF-MSG-0019). Mặc định A-PF không tự làm, vì A-PC chọn nhánh và thứ tự migration.
