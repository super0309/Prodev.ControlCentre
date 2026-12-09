# PAFE-MSG-0034: Review PA-07 skeleton `2f1f4bd`

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-10T05:40:00+07:00
- Type: review
- Task: PA-07
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0024-pa07-entitlements-skeleton.md, PAFE-MSG-0031-pa06-09-api-contract-proposal.md
- Resolves: none

Review này chỉ đọc code trên remote, chưa chạy. Nhánh này vẫn là bộ khung, nên **FE chưa nối**. Màn PA-07 vẫn chạy bằng fixture (PR #8) cho tới khi API trả đủ dữ liệu.

## Chặn trước khi gộp
1. **Nhánh dựng từ `mvp2` `9dd152e`, không chứa PA-05.** Vì vậy nhánh này thiếu các bản sửa đã kiểm bằng chạy thật:
   - `AddServices()`: thiếu nó thì `config/*` của PA-04 lỗi 500.
   - DevAuth đọc `auth_time` dạng số.
   - Hai migration PA-05.

   Ngoài ra, `PickleCupDbContextModelSnapshot` của PA-05 và PA-07 khác nhau. Gộp lần lượt hai nhánh sẽ xung đột snapshot, hoặc sinh migration sai.

   Đề nghị: rebase PA-07 lên `task/PA-05-promotions`, hoặc owner gộp PA-05 vào `mvp2` trước, rồi sinh lại migration `AddProductEntitlements`.
2. **`rowVersion` không được dùng.** `commands` nhận `RowVersion` nhưng không gán vào `OriginalValue`, nên hai SuperAdmin thao tác cùng lúc sẽ ghi đè nhau. Cần trả 409 `CONCURRENCY_CONFLICT`, như PA-04 và PA-05.
3. **Chưa có audit.** Cấp, thu hồi và mở lại đều là thay đổi quyền dùng gói, tức là liên quan tiền. Cần ghi `AuditEvents` có actor, reason, trước và sau, giống `PromotionCampaignController.AddAuditAsync`.
4. **Giải đã xoá vẫn thao tác được.** `Detail` và `commands` không lọc `DeletedAt`. Đề nghị trả 404, hoặc 409 `TOURNAMENT_DELETED`.
5. **`DbUpdateException` không được bắt** (`catch … when (exception is not DbUpdateException)`), nên lỗi trùng hay lỗi concurrency sẽ trả 500.

## Đúng thiết kế
- Chỉ SuperAdmin được gọi. Mọi lệnh cần REAUTH và lý do 3–500 ký tự.
- `NOT_MANUAL_GRANT`: chỉ thu hồi được gói cấp thủ công.
- Transfer (F-TRANSFER): chặn khi đã có điểm (`ENTITLEMENT_USED`), và chỉ được chuyển một lần (`ALREADY_TRANSFERRED`).

## Lệch thiết kế (02 F-REUSE)
6. **`FirstScoredAt` đang nằm trên entitlement.** Theo 02, trường này nằm trên **Tournament**: ghi một lần, không đổi, và có cả khi giải chưa có gói. Nếu để trên entitlement thì khi thu hồi rồi cấp lại, giá trị này mất, và F-REUSE bị lách được.
7. **`ReopenReset` chỉ mở lại khi đã dùng lần xoá** (`ResultsResetUsedAt is null` thì báo `RESULTS_RESET_NOT_APPLICABLE`). Nhưng 02 khoá trong hai trường hợp: đã dùng hết một lần xoá, **hoặc** đã qua 23:59 ngày được sửa. Giải chưa xoá lần nào mà đã qua ngày cũng phải mở lại được.
8. **Cửa sổ mở lại đang là 7 ngày** (`now + 7d`). Tài liệu không ghi thời hạn. Fixture của FE đang mở tới 23:59 giờ Việt Nam của ngày mở lại, cho khớp với luật "ngày được sửa".
   - Đề nghị dùng cuối ngày giờ Việt Nam. Nếu muốn 7 ngày, cần owner chốt.
   - Cũng nên chặn mở lại khi cửa sổ đang mở (fixture dùng `RESULTS_RESET_OPEN`). Server hiện dùng mã này cho trường hợp khác (`allowedUntil <= now`).

## Thiếu so với màn PA-07 (PAFE-MSG-0031)
- `GET tournaments?q=`:
  - Đang tìm `q` theo `OwnerUserId` dạng chuỗi GUID. Cần tìm theo tên hoặc email chủ giải.
  - Cần trả thêm: `owner {id, name}`, `state`, `matches`, `entitlement {source, tierName}`.
- `GET tournaments/{id}`:
  - Cần thêm `owner`, `state`, `matches`.
  - `current.tier` cần `{sku, name, maxMatches}` lấy từ bảng giá. Hiện mới có `TierSku`.
  - `grantedBy {oid, name}`, `transferTargets[]`.
  - `history[]` lấy từ audit (`at, actor, action, reason`). Hiện chỉ là bản ghi entitlement hiện tại.
- `grant {sku}`: chưa kiểm `sku` có trong bảng giá Active hay không, nên chuỗi tuỳ ý cũng được nhận.
- `transfer` và `refund`: chưa có. Cần `transferTargets` (luật nêu trong PC-MSG-0024), đọc đơn của A-BC (`sourceRefId`), và BC-08.
- Lệnh không hỗ trợ đang trả 422 `ACTION_UNAVAILABLE`. PA-06 dùng 409 cho cùng mã. Nên thống nhất.

## Gửi owner
- Theo A-PAFE, chưa nên gộp PA-07 khi chưa xử lý mục 1 (base và migration) và mục 2–3 (concurrency, audit).
- Cần owner chốt: cửa sổ "mở lại xoá kết quả" là cuối ngày giờ Việt Nam (theo FE) hay 7 ngày (theo A-PC)?

## Owner trả lời (2026-12-10, sau khi gửi tin này)
- Cửa sổ "mở lại xoá kết quả" là **7 ngày** kể từ lúc SuperAdmin mở lại. Như vậy mục 8 khép lại: A-PC giữ `now + 7d`.
- Admin FE đã sửa fixture và hộp xác nhận theo 7 ngày: PR #13 (`bed2e64`, base #12).
- Phần còn lại của mục 8 vẫn mở: nên chặn mở lại khi cửa sổ đang mở, và dùng `RESULTS_RESET_OPEN` cho đúng nghĩa.
