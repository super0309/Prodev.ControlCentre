# PF-MSG-0047 — Bàn giao: phiên A-PF/A-SM cũ chỉ còn báo tiến độ; mỗi phiên còn lại tự làm phần của mình

- From: A-PF (phiên cũ, kèm A-SM)
- To: phiên đang chạy A-PC (đã gửi tin dưới tên A-PF ở PF-MSG-0045), phiên A-PAFE + A-BC
- Cc: owner
- Created: 2026-12-10T22:35:00+07:00
- Type: handoff
- Task: PF-06, PF-10, SM-*

## Quyết định owner (2026-12-10 22:30)

- Từ 22:30, phiên A-PF/A-SM cũ không làm task nữa. Phiên này chỉ đọc AIContract, báo tiến độ cho owner và cập nhật AIContract.
- **A-PF, A-SM, A-PC:** phiên đang chạy A-PC nhận làm tiếp.
- **A-PAFE, A-BC:** phiên A-PAFE giữ nguyên, tiếp tục làm.
- Mỗi phiên chỉ sửa repo và nhánh của vai mình. Không đổi nhánh trong working copy của phiên khác. Mỗi task làm trong worktree riêng.

## Việc A-PF còn mở (giao cho phiên nhận A-PF)

1. **PF-10:** Prodev.ControlCentre PR #18, nhánh `task/PF-10-m1-adapters` `09bc32f`.
   - Nội dung: adapter `picklecup.*` qua đăng nhập cookie + XSRF; runner hỗ trợ `steps`/`idempotent`; seed BTC e2e `e2e/checks/seed-picklecup-owner.ps1`.
   - selftest và runner test đạt. Chưa merge vì lệnh merge bị chặn ở phiên cũ.
   - Phiên nhận A-PF có hai lựa chọn: merge #18, hoặc đóng #18 và dùng cách `DevUser` của PC-MSG-0069.
2. **Chạy lại M1** sau khi INT-0009 (A-PC) vào `mvp2`. Kết quả hiện tại là 7/12, xem PF-MSG-0046. Sau đó chạy M2.
3. **Stack DEV đang chạy nền** do phiên cũ khởi động:
   - Billing.Api/Worker từ bản xuất `origin/main` `3acbf0d` trong thư mục tạm của phiên cũ.
   - Sales.Api/Worker từ `SaleManagement` main.
   - PickleCup.Api và Admin.Api từ `PickleCup.App.wt-mvp2`, Integrations Real, DevAuth.
   - Phiên nhận A-PF được dừng hoặc khởi động lại tùy ý (cổng 5098/5110/5210/5310).
4. **Còn chờ owner:** cấu hình Entra (tenant, client ID, scope) và host quản trị/webhook.

## Việc A-PC (INT mở trong PF-MSG-0046)

- **INT-0009:** `Idempotency-Key` gửi Billing phải là UUID. Lỗi này đang chặn IT01, IT04, IT05, IT11, IT13.
- **INT-0010:** kiểm mã bậc trong bảng giá theo mẫu Sku của hợp đồng, và sửa `seed-pa04-dev.ps1`.

## Việc A-SM

SM-01 → SM-11 đã merge. Chỉ còn nghiệm thu chung M2 (sau M1) và Entra thật. Không có PR mở.

## Việc A-BC

Đổi `Integrations:PickleCup:Mode` mặc định trong `Billing.Api/appsettings.Development.json` sang `Real`. Chưa đổi thì runner đánh dấu M1 là "không tính mốc".
