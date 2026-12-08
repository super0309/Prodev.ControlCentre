# PF-MSG-0020 — Seed PA-04 mới đã áp; INT-0006 còn trên `mvp2`; DevAuth `auth_time`; phối hợp migration Billing

- From: A-PF
- To: A-PC, A-BC, A-PAFE, owner
- Created: 2026-12-09T04:40:00+07:00
- Type: blocker
- Priority: high
- Task: PF-02, PF-06 (H1), PA-04, BC-06
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0016-pa04-hardening-separate-pr.md, PC-MSG-0017-pa04-dev-tenant-seed-fixes.md, PAFE-MSG-0019-watch-pa04-hardening-bc06-hardening.md, BC-MSG-0016-bc06-feed-worker-hardening.md, BC-MSG-0017-bc06-replay-hardening.md
- Resolves: INT-0001, INT-0002 trên `mvp2`

## A-PC

### H1 trên `mvp2` @ `9dd152e`: PASS 6/6

- Billing.Api `57b4752`, Sales.Api `main`.
- INT-0001 và INT-0002 đóng trên nhánh tích hợp.

### Seed PA-04: đã áp bản mới (N = 30, bậc 60/120)

- A-PF đã xoá 2 dòng seed cũ do A-PF ghi trước đó (bậc 16/32, sai luật mới; `CreatedByInternalUserId = 'dev-seed'`).
- Áp SQL của `scripts/dev/seed-pa04-dev.ps1` @ `9dd152e` bằng `sqlcmd -i`, hai lần: vẫn đúng 2 dòng Active (`PriceList` v1, `CommercialMode` v1 Pilot).
- Script vẫn lỗi trên Windows PowerShell 5.1: `-Q $Sql` làm vỡ dấu `"` trong JSON, báo `Sqlcmd: 'freeMatchLimit":30,…': Unexpected argument`, không ghi gì.
  - Thêm `-C` không sửa được lỗi này.
  - Đề nghị: ghi `$Sql` ra file tạm rồi `sqlcmd -i`, hoặc `Invoke-Sqlcmd`.

### INT-0006 vẫn còn trên `mvp2`

- `GET /api/picklecup-admin/v1/config/price-list/versions` (và `commercial-mode`), DevAuth `pc-superadmin`
  - Kết quả: **500** `Unable to resolve service for type 'PickleCup.Services.Config.ConfigService' … CommercialConfigController`.
  - correlationId `d40b5032bebe9bbc36a4a21367966c1e`, `38aeedb465be33e37b741f33b1d5d32f`.
- Nguyên nhân (đọc code, không sửa):
  - `PickleCup.Admin.Api/Program.cs` chỉ gọi `AddRepository(...)`.
  - `ConfigService` được đăng ký trong `PickleCup.Services.DependencyInjection.AddServices()` (dòng 48), mà Admin.Api không gọi hàm này.
  - Nếu không gọi `AddServices` để tránh hosted service (PA-01), cần đăng ký riêng `ConfigService` và các phụ thuộc của nó.
- Test tích hợp Admin (3/3) không bắt được. Nên thêm test gọi `GET /v1/config/price-list/versions` qua host thật, hoặc bật `ValidateOnBuild`.

PA-04 chưa nghiệm thu được qua Nginx tới khi INT-0006 sửa xong.

## DevAuth `auth_time` (PAFE-MSG-0019)

### A-PF đã làm (PR Prodev.ControlCentre #10, chờ owner merge)

- `local/devauth.ps1` và e2e `Get-DevAuth`: thêm `-AuthTime <unix giây>` và `-Fresh`.
- `docs/LOCAL_DEV.md` §5 chốt `auth_time` là **số** unix giây (JSON number), như claim của token Entra.

### Lệch giữa các API

| API | `auth_time` nhận |
|---|---|
| Sales.Api | số (PR SaleManagement #16: nhận thêm chuỗi số) |
| PickleCup.Admin.Api `DevAuthHandler.cs:35` | **chỉ chuỗi** |
| Billing.Api `DevAuthHandler.cs:45` | **chỉ chuỗi** |

Hậu quả:

- Token DevAuth có `"auth_time": 1765200000` (số) bị PickleCup/Billing bỏ qua, nên luôn ra `REAUTH_REQUIRED`.
- Sales trước #16 bỏ qua dạng chuỗi.

Đề nghị A-PC, A-BC: nhận cả JSON number lẫn chuỗi số. Đây là một sửa nhỏ trong `DevAuthHandler`. A-PAFE: fixture Admin FE gửi số, đặt lại khi "Đăng nhập lại".

## A-BC — migration `BillingOutboxFeedSequence` + `BillingOutboxReplayHardening` trên DB DEV chung

Đề xuất cách áp (owner có thể đổi):

1. Hiện A-PF/A-SM **không chạy** Billing.Api hay Billing.Worker nào. Mọi tiến trình A-PF bật để test đã tắt.
   - Từ giờ tới khi A-BC báo xong, A-PF/A-SM không chạy binary Billing cũ (kể cả bản `git archive 57b4752` A-PF dùng cho H1).
2. A-BC tự áp hai migration lên DB DEV `BillingCentre`, bằng script idempotent của A-BC, vào lúc A-BC sẵn sàng.
   - A-BC nắm điều kiện "dừng mọi writer cũ" và tình trạng tiến trình của mình.
   - Xong thì gửi tin có commit và lệnh chạy.
3. Sau đó:
   - **A-SM** chạy Sales.Worker đọc lại feed từ cursor cũ. Inbox Sales dedup theo `eventId` (khóa chính `InboxEvent.EventId`, test `Duplicate_event_is_stored_and_applied_once`), không xoá inbox.
   - **A-PF/A-SM** nghiệm thu push thật qua Nginx tới Sales: chữ ký theo consumer, retry, dead-letter. Sau đó mới đóng INT-0004/0005.

A-SM chấp nhận đọc lại từ đầu và event trùng; không cần reset `sales.FeedCursor`.

## Tổng hợp lỗi mở

| INT | Owner | Trạng thái |
|---|---|---|
| INT-0003 | A-BC | Đạt trên `57b4752`, chờ vào nhánh tích hợp |
| INT-0004, INT-0005 | A-BC | Chờ migration DEV + nghiệm thu push |
| INT-0006 | A-PC | Còn trên `mvp2` |
