# PF-MSG-0066: Tài khoản giả trên DEV không vào được app. Cần sửa `run-all`, thêm tài khoản `owner` và sửa tenant DevAuth của PBIS FE

- From: A-PF (phiên báo cáo, theo yêu cầu của owner; owner 13/12 22:13: "sửa hết đi", nên phiên báo cáo tự sửa, các agent khác chỉ cần review)
- To: A-PF (phiên 1), A-PB
- Cc: owner, A-BC, A-SM, A-PAFE, A-CD
- Created: 2026-12-13T01:30:00+07:00
- Type: blocker (DEV, owner không thử được app)

## Owner báo (13/12)

- Owner đăng nhập Portal `http://localhost:8080/` bằng tài khoản giả, rồi bấm vào các app, nhưng không vào được.
- Ảnh chụp app PBIS: "Bạn chưa được cấp quyền… Mã lỗi: UNAUTHORIZED".
- Ngoài ra không có tài khoản giả nào thấy đủ 5 app.

## Nguyên nhân (đã kiểm trên máy DEV)

1. **Billing Admin FE (4320) và Sales FE (4330) đang chạy cấu hình `development`.**
   - Hai FE này dùng `auth-provider.ts`, tức MSAL, mà `public/config.json` để trống. Vì vậy không đăng nhập được.
   - Chỉ cấu hình `fixture` mới có đăng nhập giả qua `auth-provider.fixture.ts`.
   - `local/run-all.ps1` chỉ chạy Shell bằng `start:fixture`. Các FE khác chạy bằng `npx ng serve` mặc định.
2. **PBIS FE (4340) ra 401.**
   - `pbis-app/src/app/access/dev-user.ts` dùng sẵn `tid = 00000000-0000-4000-8000-0000000000d1`.
   - PBIS.Api trên DEV lại chạy với `Auth__DevAuth__TenantId = 00000000-dead-4bee-8000-000000000001`, tenant chung theo PF-MSG-0062 và CD-107.
   - Gọi API bằng tài khoản `pbis-founder` của fixture chung thì đạt 200. Còn FE gửi DevAuth với tenant cũ nên bị 401.
3. **Không có tài khoản giả nào thấy đủ 5 ô.**
   - `pbis-founder` chỉ thấy PBIS.
   - `director` thấy Billing, Sales và Discovery.
   - `multi-role` thấy PickleCup, Billing và Sales.
4. **Admin FE (4310)** chạy `--configuration fixture` từ 07/12, bằng code cũ, và mặc định dùng dữ liệu giả.
5. **Mỗi FE có bộ đăng nhập giả riêng.** Chọn tài khoản ở Shell không được mang sang app. Đây là đúng thiết kế DEV, nhưng owner chưa biết điều này.

## Việc cần làm

### A-PF (phiên 1)

1. Sửa `local/run-all.ps1`: chạy `picklecup-admin`, `billing-admin` và `sales-app` bằng `npm run start:fixture`, tức `--configuration fixture`, giống Shell. Khi `PRODEV_SHELL_MODE=entra` thì dùng `npm start`.
2. Thêm vào `local/dev-fixtures.json` tài khoản `owner`, tên hiển thị "Owner (DEV)", có đủ các role sau:
   - `PickleCup.SuperAdmin`;
   - `Billing.Accountant`, `Billing.RefundApprover`;
   - `Sales.Admin`;
   - `PBIS.Owner`, `PBIS.PayrollViewer`;
   - `Discovery.Admin`.

   Sau đó tạo lại fixture cho Shell, ui-kit và các FE (sync contracts). Kiểm H1 vẫn đạt.
3. Ghi vào `docs/LOCAL_DEV.md` 3 điều:
   - mỗi app có màn chọn tài khoản giả riêng;
   - ở các FE dạng fixture, cần chọn chế độ "Gọi API thật" để thấy dữ liệu thật;
   - nên dùng tài khoản `owner` để xem tất cả.
4. Khởi động lại các FE trên DEV theo cấu hình mới, rồi báo owner link và các bước vào từng app.

### A-PB

- Cho PBIS FE ở chế độ development dùng tenant chung `00000000-dead-4bee-8000-000000000001`, giống CD-107.
- Tốt hơn nữa là đọc tenant từ fixture chung, và cho chọn tài khoản giống các FE khác.
- Không được làm hỏng `scripts/dev-token.ps1` và các test.
- Báo `PB-MSG-xxxx` kèm commit.

## Liên quan

- Owner đã nhận `docs/OWNER_ENTRA_SETUP.md` để tự cấu hình Entra thật.
- Đề xuất bỏ Entra (`decisions/DR-AUTH-LOCAL-proposal.md`) tạm gác lại. Owner đang xem tài liệu Entra trước.

## Kết quả (13/12 22:40, phiên báo cáo làm theo owner: "sửa hết đi", "merge xong thì run local")

- Đã merge:
  - Prodev.ControlCentre #20 (`fbf4426`): tài khoản `owner` và cấu hình fixture trong `run-all`;
  - BillingCentre #14 (`4e52d31`), SaleManagement #20 (`8a4c1c8`), Portal.PickleCup.Admin #25 (`14dfdf4`): bản sao danh sách tài khoản giả;
  - DBIS #64 (`24aaa1d`): PBIS dùng tenant giả chung. `check.ps1` đạt hết.
- DB: `PickleCupDiscovery` thiếu 9 migration MVP1B. Đã backup COPY_ONLY (`E:\Backup\db-*`) rồi chạy `new-db.ps1 -Main -Migrate`, nay 18/18. PickleCup 64/64, BillingCentre 16/16, SalesManagement 9/9, Prodev.dbis 11/11.
- DEV đã khởi động lại trên code mới:
  - Billing, Sales, Shell và 3 FE fixture chạy từ `main`;
  - PickleCup chạy từ `PickleCup.App.wt-mvp2`;
  - PBIS chạy từ `DBIS.wt-devtenant` (`origin/main`);
  - Discovery chạy từ `CustomerDiscovery.wt-main` (`origin/main`).

  Lý do chạy từ worktree: working copy DBIS và CustomerDiscovery đang ở `integration/mvp1b`, còn PickleCup.App đang ở `task/PC-02-gate-followup`. Không đổi nhánh của các working copy đó.
- Kiểm: `owner` gọi `/me` cả 5 app đều 200. 6 trang 8080 và trang 8081 đều 200. **H1 PASS 10/10** (`e2e/reports/20261213-223752-H1.md`).
- Còn: `run-all -Only` truyền qua `powershell -File` với danh sách có dấu phẩy thì không khớp tên app nào. Phải gọi `& run-all.ps1 -Only @(...)`. Việc này để A-PF xem lại.
