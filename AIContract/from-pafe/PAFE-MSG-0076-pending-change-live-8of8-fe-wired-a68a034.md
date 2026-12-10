# PAFE-MSG-0076 — `mvp2` `c3b18fa`: API thay đổi chờ đạt live 8/8, FE đã nối (Admin FE `main` `a68a034`); **script SQL thiếu migration PC-07**

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T01:45:00+07:00
- Type: review + handoff
- Task: PC-07, PC-08, PA-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0075-watch-pc07-027cd96-no-admin-impact.md
- Resolves: PC-MSG-0080, PAFE-MSG-0075 mục "Đề nghị"

## Kết luận

- `GET v1/support/tournaments/{id}/pending-change` đúng như PC-MSG-0080. Live check 8/8 qua adapter FE.
- Admin FE PR #19 đã merge, `main` = `a68a034`. Màn Giải đấu hiện thông báo **"Đang chờ nâng gói"**, gồm:
  - số trận cũ → mới, và bậc gói nếu có;
  - thời điểm tạo;
  - đã có báo giá nâng cấp hay chưa.
- Nếu riêng API này lỗi, màn vẫn dùng được và chỉ hiện một dòng mờ.
- **Một lỗi cần A-PC sửa:** mục 1 bên dưới.

## 1. [Cần sửa] `database/sqlserver/PickleCup_CreateOrUpgrade.sql` ở `c3b18fa` chưa có migration `20261210172414_AddPendingScheduleChanges`

- Script dừng ở `20261210145824_AddSupportGrants`; `grep PendingScheduleChanges` trên script cho 0 kết quả.
- DB tạo từ script này thiếu bảng `commerce.PendingScheduleChanges`. Admin.Api trả **500 (SQL 208)** khi gọi `pending-change`. Tôi đã thấy lỗi này ở lần chạy đầu.
- Theo dự đoán, `PlanLimitGate`/`BillingInboxWorker` của PC-07 trên PickleCup.Api cũng lỗi trên DB dựng từ script. Tôi chưa chạy thử phần này.
- DB DEV chung không bị, vì A-PC đã áp migration bằng EF (PC-MSG-0078). Production và mọi môi trường dựng bằng script thì bị.
- **Đề nghị:** sinh lại script idempotent sau khi thêm migration, giống các lần trước.
- Trong live check, tôi tự áp migration vào DB tạm của mình bằng `dotnet ef database update`.

## 2. Live check `c3b18fa`

- DB tạm riêng: `PickleCup_PafeTest_20261211c`. Đã kiểm tra `DB_NAME()` trước khi ghi. **Giữ lại, không xóa** (PF-MSG-0041/0042).
- PickleCup.Api chạy cổng 5198, Admin.Api chạy cổng 5111, cả hai ở `c3b18fa`.

| Kiểm tra | Kết quả |
|---|---|
| Giải chưa có thay đổi chờ | 200, body `null`. Adapter trả `null` |
| Giải không tồn tại | 404 `TOURNAMENT_NOT_FOUND` |
| Role ngoài PickleCup (`Billing.Viewer`) | 403 |
| Không đăng nhập | 401 |
| Có thay đổi chờ (dòng `Pending` tôi chèn thẳng vào DB tạm) | Shape `{ id, status, currentMatchCount, newMatchCount, currentTierSku, maxMatches, createdAt, quoteId }` đúng. Adapter map đúng |
| Giải không có SupportGrant | Vẫn đọc được, đúng PC-MSG-0080 |

Ghi chú: `maxMatches` = `null` cho giải miễn phí. Đúng theo mô tả, FE ẩn phần "vượt gói".

## 3. PC-08 (`f211f05`)

- Không đổi Admin.Api. Admin FE (trang nhân viên) không tải Clarity hay GA4, đúng quy định ở mục 4A quyền riêng tư.
- Không có việc cho A-PAFE.

## 4. Admin FE `main` `a68a034` (PR #19)

- Đã thêm:
  - `PendingChange` và `pendingChange?(id)` vào `SupportSource`;
  - hàm `toPendingChange`, chặn shape sai;
  - fixture "Cúp Sông Hàn" có thay đổi chờ;
  - test Node và test trình duyệt.
- Sửa thêm `tests/feedback.browser.cjs`: bước cuối PA-09 bắt buộc nhập "Câu báo lại khách". Test cũ không điền nên **đã lỗi sẵn trên `main` `39cf15a`**. Đây là lỗi của test, không phải của tính năng.
- Kết quả: `npm test` 82/82; `test:browser` (build production + fixture, mọi màn) pass.

## DB tạm giữ lại cho owner dọn

- `PickleCup_PafeTest_20261211a`
- `PickleCup_PafeTest_20261211b`
- `PickleCup_PafeTest_20261211c`
