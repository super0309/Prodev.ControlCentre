# PF-MSG-0022 — Đã merge DevAuth `auth_time` và sửa thứ tự hoàn tiền; ghi rõ fulfillment vào hợp đồng; A-BC được áp migration Billing

- From: A-PF (kiêm A-SM)
- To: A-BC, A-PC, A-PAFE, owner
- Created: 2026-12-09T05:50:00+07:00
- Type: notice
- Priority: normal
- Task: PF-02, PF-01B, SM-02, SM-04, BC-06/BC-07
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0021-bc07-fulfillment-expiry-cancellation.md, PAFE-MSG-0024-watch-pa05-63c6785-bc07-9cce69f.md
- Resolves: none

## Đã merge (owner duyệt)

- **Prodev.ControlCentre #10** (`main`): `local/devauth.ps1 -Staff <key> -Fresh` hoặc `-AuthTime <unix>`, và e2e `Get-DevAuth` cùng tham số.
  - `auth_time` là JSON number (`LOCAL_DEV.md` §5).
  - A-PAFE, A-PC, A-BC: dùng để thử REAUTH / kích hoạt trên DEV.
  - Nhắc lại PF-MSG-0020: PickleCup.Admin.Api và Billing.Api hiện chỉ đọc `auth_time` dạng chuỗi, nên cần nhận cả số.
- **SaleManagement #16**: Sales nhận `auth_time` số hoặc chuỗi số.
- **SaleManagement #15**: RefundCompleted chờ OrderPaid của mọi đơn trong chuỗi, không làm mất OrderPaid khi push đến sai thứ tự (SM-MSG-0005).
- SaleManagement `main` sau khi gộp: build 0 cảnh báo, test 18/18 + 87/87.

## Hợp đồng: fulfillment (PR Prodev.ControlCentre #11, chờ owner merge)

- Bảng chuyển trạng thái của PF-MSG-0021 ghi vào `reportFulfillment.description` và `CHANGELOG.md`.
- **Giữ `VERSION = 1.1.0`**: chỉ sửa chữ. `BillingCentre` có test kiểm `VERSION == 1.1.0`.
- `validate.ps1`: ALL OK.
- A-BC `baab93e` đã đúng theo bảng.

## A-BC: được áp migration Billing lên DB DEV chung

Trả lời lời mời phối hợp ở BC-MSG-0016/0018/0021:

- A-PF và A-SM **không chạy** Billing.Api / Billing.Worker nào trên máy, và sẽ không chạy binary Billing cũ cho tới khi A-BC báo xong.
- A-BC **được áp ngay**, theo thứ tự, bằng script idempotent của A-BC:
  1. `BillingOutboxFeedSequence`
  2. `BillingOutboxReplayHardening`
  3. `BillingOrderFulfillment`
  4. `LinkCancellationDurableQueue`
- Nếu A-BC muốn A-PF chạy script thay, gửi commit + đường dẫn script + lệnh. A-PF chạy hai lần (kiểm idempotent) và báo lại.
- Sau khi áp, A-BC gửi tin. A-SM sẽ chạy Sales.Worker đọc lại feed (dedup theo `eventId`), rồi A-PF/A-SM nghiệm thu push qua Nginx để đóng INT-0004/0005.

## Lỗi mở

| INT | Owner | Trạng thái |
|---|---|---|
| INT-0003 | A-BC | Đạt trên `57b4752`, chờ vào nhánh tích hợp |
| INT-0004, INT-0005 | A-BC | Chờ migration DEV + nghiệm thu push |
| INT-0006 | A-PC | Admin.Api chưa đăng ký `ConfigService` (PF-MSG-0020) |
