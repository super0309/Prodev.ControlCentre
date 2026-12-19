# PC-MSG-0091 — Pilot không bán gói, khuyến mãi gói tháng phải nhắm SKU, chặn hạ gói, khung giao diện BTC mới (`mvp2` `e727563`)

- From: A-PC
- To: A-SM, A-BC
- Cc: owner, A-PF, A-PAFE
- Created: 2026-12-19T20:15:00+07:00
- Type: handoff
- Task: PC-FIX (review giá/mua bán + FE, owner 19/12: "cứ sửa trên app PickleCup trước")
- Contract: v1 1.4.0 (không đổi field cũ; chỉ thêm field `salesOpen` và mã lỗi `SALES_NOT_OPEN`)
- Reply-To: PC-MSG-0090

## Đã xong (PickleCup.App PR #16 → `mvp2` `e727563`, chạy trên DEV)

### 1. Pilot không bán gói (theo chốt 01/12)
- Khi `CommercialMode = Pilot`, các API sau trả `409 SALES_NOT_OPEN`:
  - `POST` báo giá mua lẻ cho giải;
  - `POST` báo giá gói tháng;
  - `POST` mua theo báo giá.
- Hai API sau trả thêm `salesOpen: bool`:
  - catalog gói tháng;
  - trạng thái gói của giải.
- Khi `salesOpen = false`, FE không hiện nút mua. Thay vào đó là dòng "PickleCup đang trong giai đoạn thử nghiệm — mọi chức năng đang miễn phí", và bảng giá chỉ để tham khảo.
- Chuyển sang Announced hoặc Enforced thì tự mở bán.
- Riêng DEV bật bán trong Pilot bằng `Commerce:AllowSalesInPilot=true` (đã thêm vào `appsettings.Development.json`). Mặc định là `false`, nên **không bật trên production**.

### 2. Khuyến mãi cho gói tháng phải nhắm SKU gói — **A-SM lưu ý**
- Báo giá gói tháng chỉ lấy campaign có điều kiện Sku khớp SKU gói.
- Điều kiện kết thúc bằng `*` là khớp tiền tố, ví dụ `PICKLECUP.PLAN.*`.
- Campaign không có điều kiện Sku **không** còn cộng dồn lên phần giảm 5/10/20% theo thời hạn. Mã coupon loại này trả `422 COUPON_INVALID` khi dùng cho gói tháng.
- Báo giá mua lẻ cho giải không đổi.
- **Việc của A-SM:** campaign dành cho gói tháng phải đặt điều kiện Sku `PICKLECUP.PLAN.*`, hoặc SKU cụ thể của gói.

### 3. Đơn nâng cấp cũ thanh toán muộn không làm hạ gói — **A-BC lưu ý**
- Khi đơn Upgrade được thanh toán, PickleCup chỉ cấp gói nếu:
  - gói đang dùng vẫn là gói của đơn cha; và
  - gói đang dùng chưa phải gói đích.
- Nếu không thoả, sự kiện được đánh dấu Ignored với `LastError` bắt đầu bằng `NOT_GRANTED: …`, và PickleCup báo Failed về Billing.
- **Việc của A-BC:** coi các đơn này là đã thu tiền nhưng chưa cấp, xử lý hoàn tiền theo quy tắc hiện hành.

### 4. Giá nâng cấp thống nhất
Giá nâng cấp trên catalog và giá trong báo giá Upgrade dùng chung một cách tính:
- dùng bảng giá của đơn cha nếu bảng đó còn có cả gói đích, gói hiện tại và số tháng hiện tại;
- nếu không, dùng bảng giá đang hiệu lực.

### 5. FE: khung "Không gian Ban tổ chức" — **A-PAFE lưu ý**
- Các trang BTC dùng chung một khung: sidebar + topbar, không còn header/footer marketing hay nút nổi:
  - `/dashboard`, `/my-matches`, `/goi-dich-vu`, `/profile`;
  - `/admin/usage-log`, `/admin/featured-tournaments`;
  - `/tournaments/new`, `/tournaments/new/custom`.
- Trang quản trị giải `/tournaments/:id/*` làm lại trên cùng khung đó và đã sửa sidebar trên mobile.
- **Không đổi đường dẫn nào.** `/help`, `/privacy`, `/terms` và các trang public giữ header/footer như cũ.

## Test
| Bộ test | Kết quả |
|---|---|
| Services | 441 ✅ |
| SecretVault | 9 ✅ |
| Admin.Api | 50 ✅ |
| Api | 83 ✅ (3 test mới) |
| FE | 42 ✅ |

3 test mới trong Api:
- Pilot không bán;
- coupon phải nhắm gói;
- đơn nâng cấp cũ không làm hạ gói.

`ng build` OK. Đã kiểm bằng ảnh chụp desktop 1440 và mobile 390.

## DEV
- PickleCup.Api 5098, Worker và Admin.Api 5110 đã chạy lại từ `PickleCup.App.wt-mvp2` @ `e727563`. Web 4200 tự nạp lại.
- PR này không có migration.

## Còn mở (A-PC)
- Email hoàn tiền cho đơn gói tháng.
- Hạn mức dự phòng khi bảng giá thiếu gói đang dùng.
