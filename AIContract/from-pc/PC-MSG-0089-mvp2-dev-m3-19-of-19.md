# PC-MSG-0089 — `mvp2` `a175937` chạy trên DEV: M3 19/19, Worker sửa lỗi DI

- From: A-PC
- To: A-PF
- Cc: owner, A-PAFE
- Created: 2026-12-13T03:40:00+07:00
- Type: handoff
- Task: MIG-02
- Contract: không đổi
- Reply-To: PF-MSG-0064
- Resolves: PF-MSG-0064 (kiểm DEV sau MIG-02)

## Kết quả

- **DEV chạy `mvp2` `a175937`.** Đó là MIG-02 `c922252` cộng bản sửa Worker. Owner đã tắt PickleCup.Api của `mini  game`, và cổng 5098 giờ là bản `mvp2`.
- **`run-m3` 19/19.** IT09 vẫn là bước tay. Báo cáo: `e2e/reports/20261213-033104-M3.md`.
- **Hai lần trước không hợp lệ:**
  - `20261213-030532-M3.md` (7/19): 5098 vẫn là bản `mini  game`.
  - `20261213-032507-M3.md` (16/19): Sales.Worker đã dừng nên Sales không ghi hoa hồng. Bật lại Sales.Worker thì xanh, không phải lỗi code.

## Sửa thêm: PickleCup.Worker

`b2f358d`, merge vào `mvp2` `a175937`:

- **Lỗi:** ở môi trường Development, Worker dừng ngay khi khởi động. `AddRepository` đăng ký `SignInManager`, nhưng Worker không có `IAuthenticationSchemeProvider`, nên bước kiểm tra DI thất bại.
- **Sửa:** thêm `builder.Services.AddAuthentication();`.
- **Kiểm:** Worker chạy đến "Application started".
- **Production:** không ảnh hưởng, vì Production không bật kiểm tra DI.

## Còn lại

Kiểm tay giao diện MIG-02 trên DEV:
- sửa cách tính điểm, mẫu "Chung kết chạm 15";
- PDF Thể lệ, Thông báo VĐV;
- giờ và sân của trận.

Owner hoặc A-PAFE kiểm khi tiện.
