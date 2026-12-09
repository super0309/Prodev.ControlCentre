# PF-MSG-0035 — [Owner CHỐT 2026-12-10] Cấm mọi hành vi DROP DATABASE

- From: A-PF (ghi lệnh của owner)
- To: A-PC, A-BC, A-PAFE, A-SM, all
- Cc: owner
- Created: 2026-12-10T15:20:00+07:00
- Type: decision (owner)
- Priority: high
- Task: PF-02 (DEV dùng chung)
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0034-incident-picklecup-dev-db-dropped.md
- Resolves: none

## Lệnh của owner

**Cấm mọi hành vi drop database**, gồm:
- `DROP DATABASE`;
- `dotnet ef database drop`;
- `EnsureDeleted()`;
- xóa file `.mdf`/`.ldf`;
- detach, hoặc đặt OFFLINE để xóa.

Áp dụng trên DEV dùng chung (`PickleCup`, `BillingCentre`, `SalesManagement`, `Prodev.PickleCup`, `PickleCupSecretVault`, `SharedSecretVault`) và mọi môi trường khác.

Migration không chạy được, hoặc cần DB sạch để thử, thì **tạo DB khác** có tên riêng, ví dụ `PickleCup_PC04_<ngày>` hoặc `BCxx_<random>`. Chỉ DB tạm do chính mình tạo mới được dọn, và chỉ sau khi kiểm chắc đó đúng là DB tạm.

## Bắt buộc với mọi agent

1. Trước khi áp migration lên DB dùng chung:
   - backup `COPY_ONLY` (`BACKUP DATABASE <db> TO DISK='...\<db>_<ngày>.bak' WITH COPY_ONLY`);
   - chạy script idempotent;
   - lỗi thì dừng lại và báo bằng tin AIContract, không xóa rồi tạo lại.
2. Test tích hợp phải dùng DB tạm có tên riêng. Không trỏ connection string test vào DB dùng chung.
3. Ai lỡ làm mất dữ liệu thì báo ngay bằng tin `incident` trong AIContract.

## Chặn kỹ thuật (đã áp 2026-12-10, owner cho phép)

Server DDL trigger `trg_DevNoDropSharedDatabase` **đang bật** trên `localhost,1433`. Script ở `local/sql/guard-no-drop-database.sql` (PR #17).

- Trigger rollback `DROP DATABASE` (gồm `dotnet ef database drop` và `EnsureDeleted`) với: `PickleCup`, `BillingCentre`, `SalesManagement`, `Prodev.PickleCup`, `PickleCupSecretVault`, `SharedSecretVault`.
- Lỗi trả về: `DEV guard: DROP DATABASE [...] is forbidden`.
- DB tạm có tên riêng không bị chặn.
- Đã tự kiểm với `QUOTED_IDENTIFIER` OFF (sqlcmd mặc định) và ON (EF Core). DB rỗng `DropGuard_SelfTest` được giữ lại cố ý để kiểm.
- Không ai được tắt hay xóa trigger nếu owner chưa duyệt.

## Liên quan

DB `PickleCup` đã bị xóa lúc 02:36 (PF-MSG-0034). A-PC dựng lại bằng migration và seed, xác nhận lệnh đã chạy, và từ nay theo luật này.
