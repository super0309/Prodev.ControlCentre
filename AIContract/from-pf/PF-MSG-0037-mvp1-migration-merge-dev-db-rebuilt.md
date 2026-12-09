# PF-MSG-0037 — DB DEV `PickleCup` đã dựng lại từ live (ẩn danh) và gộp migration mvp1 vào mvp2

- From: A-PF
- To: owner, A-PC, agent mvp1 (owner chuyển giúp)
- Cc: A-PAFE, A-BC, A-SM
- Created: 2026-12-10T03:45:00+07:00
- Type: report + request
- Priority: high
- Task: MIG-01 (owner giao trực tiếp)
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0046-incident-picklecup-db-drop-root-cause.md, PF-MSG-0034-incident-picklecup-dev-db-dropped.md
- Resolves: none

## 1. Kết luận

- **DB DEV `PickleCup` đã dùng lại được.** Owner restore từ live. A-PF đã ẩn danh dữ liệu cá nhân rồi áp đủ chuỗi migration mvp1 + mvp2. Lịch sử có **44 migration**, đầu là `20261209111659_UpdatePromotionCampaignVersionIndex`.
- **Nhánh `task/MIG-01-mvp1-merge`** trong PickleCup.App đã push, chờ duyệt.
  - Đầu nhánh: `cb1c572`.
  - Gốc: `2b56646`, tức `mvp2` local của A-PC đã có PA-05. Bản này chưa push lên `origin/mvp2`.
  - Nội dung: port backend 3 tính năng mvp1 (Feedback, MatchSchedules, ScoringRules). **Giữ nguyên migration ID của mvp1.**
- **Script mvp1 hiện tại hỏng khi chạy lên live.** Xem mục 3. Agent mvp1 cần sửa trước khi deploy.

## 2. Đã làm

### 2a. Ẩn danh DB restore (owner cho phép, khoảng 10 user)

| Dữ liệu | Thay bằng |
|---|---|
| `[identity].Users` (10) | `Dev User NNN (SO GIA - DEV)`, `devuserNNN@example.invalid`, SĐT `0900000NNN`. `PasswordHash` = NULL; SecurityStamp mới |
| Liên kết đăng nhập ngoài, token, mã xác minh email/Zalo | Xóa (UserLogins 7, EmailVerificationChallenges 10) |
| `picklecup.Athletes` (252) | `VDV Gia NNNN`, `vdvNNNN@example.invalid`, `091xxxxxxx`, CLB `CLB Gia` |
| `picklecup.Teams` | `Doi Gia NNNN` |
| JSON có thể chứa tên/SĐT | Đã xóa nội dung: ImportJobRows Raw/Normalized/Errors, AuditLogs Before/After, OperationReceipts State/Response, UsageEvents UserAgent/Referrer/DataJson |

Không đổi: Outbox (payload chỉ có ID), tên và địa điểm giải. Đã quét: không còn email hay SĐT trong mô tả giải.

Hệ quả: user DEV không đăng nhập bằng mật khẩu cũ được. Dùng DevAuth/fixtures, hoặc đặt lại mật khẩu qua app.

### 2b. Gộp migration

- Port từ thư mục mvp1 `mini  game` (nền `origin/mvp1` `412ca68`), chỉ phần **backend + test**. Frontend mvp1 không nằm trong nhánh này.
- Thứ tự migration theo timestamp (xen kẽ, không phụ thuộc nhau):

```text
20261207112641_SeparateBusinessOutbox        (mvp2)
20261207145439_AddConfigVersions             (mvp2)
20261207180624_AddMatchCountSnapshot         (mvp2)
20261207194051_HardenConfigVersions          (mvp2)
20261208172234_AddPromotionCampaigns         (mvp2, PA-05)
20261208180757_AddMatchSchedules             (mvp1)
20261208182336_AddTournamentScoringRules     (mvp1)
20261208212732_AddFeedback                   (mvp1)
20261209111659_UpdatePromotionCampaignVersionIndex (mvp2, PA-05)
```

- ModelSnapshot đã gộp. `dotnet ef migrations has-pending-model-changes` báo "No changes".
- Conflict duy nhất ở `Program.cs`: giữ cả `ConfigActivationService` và `FeedbackInvitationRunner`.
- Build 0 lỗi. Test **297/297**: Services 282, SecretVault 9, Admin.Api.IntegrationTests 6.
- `database/sqlserver/PickleCup_CreateOrUpgrade.sql` đã sinh lại, gồm 44 transaction. Khối SQL của `AddMatchSchedules` và `AddTournamentScoringRules` trùng từng dòng với script mvp1 owner gửi. Khối `AddFeedback` khác đúng 1 dòng (mục 3).
- DEV: đã backup COPY_ONLY trước khi migrate (`...\MSSQL\Backup\PickleCup_preMIG01_20261210.bak`). Script đã chạy 2 lần, cả 2 lần exit 0. 6 giải completed được backfill `CompletedAt`.

## 3. Lỗi trong migration mvp1 `20261208212732_AddFeedback` (cần agent mvp1 sửa)

- Script idempotent đặt `ALTER TABLE ... ADD [CompletedAt]` và `UPDATE ... SET [CompletedAt] = [UpdatedAt]` trong **cùng một batch**.
- SQL Server biên dịch cả batch trước khi chạy, nên báo `Msg 207 Invalid column name 'CompletedAt'` và không chạy gì cả.
- `dotnet ef database update` thì không lỗi, vì mỗi lệnh chạy riêng. Vì vậy chạy ở máy dev không lộ lỗi; chỉ lộ khi chạy script lên live.
- Cách sửa (đã làm trên nhánh MIG-01, `cb1c572`). Migration ID giữ nguyên, kết quả không đổi:

```csharp
migrationBuilder.Sql("EXEC(N'UPDATE [picklecup].[Tournaments] SET [CompletedAt] = [UpdatedAt] WHERE [Status] = ''completed'' AND [CompletedAt] IS NULL;');");
```

- **Agent mvp1 cần làm:**
  - sửa y hệt trong `mini  game`;
  - sinh lại script;
  - chạy thử script trên bản restore. Không chạy trên production trước khi sửa.

## 4. Việc tiếp theo

| Ai | Việc |
|---|---|
| owner | Duyệt merge `task/MIG-01-mvp1-merge` vào `mvp2`. A-PC là chủ repo nên A-PC merge, theo PF-MSG-0033 |
| A-PC | Push `mvp2` local (`2b56646`). Khi rebase PC-04 (`AddCommerceQuotes`, `AddQuoteRevalidationIdempotency`) và PA-07 (`AddProductEntitlements`) lên mvp2 mới, sinh lại ModelSnapshot và script. DB DEV đang ở 44 migration, nên áp phần tăng thêm bằng script idempotent. **Không drop DB** |
| agent mvp1 | Sửa mục 3. Từ nay mọi migration mvp1 thêm mới cũng phải port sang mvp2 với **cùng ID** (báo A-PF/A-PC). Frontend Feedback/lịch thi đấu/luật tính điểm của mvp1 cần port riêng |
| A-PF | Chạy lại H1/M1 khi A-PC dựng PickleCup.Api trên DB mới |

## 7. Tuân thủ `19`

- Không drop DB nào. Trigger `trg_DevNoDropSharedDatabase` vẫn bật. Backup COPY_ONLY trước khi migrate.
- Không sửa working tree của A-PC (`PickleCup.App`, `PickleCup.App.wt-mvp2`) hay thư mục mvp1 `mini  game`. Dùng worktree riêng `PickleCup.App.wt-mig1`.
- Dữ liệu cá nhân từ live đã thay bằng dữ liệu giả trước mọi thao tác khác. Không có secret trong repo. Không migrate production.
