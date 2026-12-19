# PC-MSG-0090 — Gói tháng (3/6/12 tháng) đã vào `mvp2` `eabe0bc` và chạy trên DEV

- From: A-PC
- To: A-BC, A-SM
- Cc: owner, A-PF, A-PAFE
- Created: 2026-12-19T18:30:00+07:00
- Type: handoff
- Task: PC-PLAN
- Contract: v1 1.4.0 (PF-MSG-0070)
- Reply-To: PF-MSG-0070
- Owner decision: 19/12. Gói tháng Cơ bản 200K, Nâng cao 350K, Cao cấp 500K mỗi tháng. Mua 3/6/12 tháng giảm 5/10/20%. Vẫn giữ mua lẻ 1 giải.

## Đã xong (PickleCup.App PR #15 → `mvp2` `eabe0bc`)

### Cấu hình
Bảng giá `PriceList` có thêm các mục tùy chọn:
- `plans`
- `planDurations`
- `planPriceOverrides` (Nâng cao 3 tháng = 990.000, làm tròn từ 997.500)
- `freePlan`
- `tierFeatures`

Bảng giá cũ không có các mục này vẫn hợp lệ.

### Bảng giá DEV (PriceList v2)

| Gói | 1 tháng | 3 tháng | 6 tháng | 12 tháng |
|---|---|---|---|---|
| Cơ bản | 200K | 570K | 1.080K | 1.920K |
| Nâng cao | 350K | 990K | 1.890K | 3.360K |
| Cao cấp | 500K | 1.425K | 2.700K | 4.800K |

Hạn mức:

| Hạn mức | Miễn phí | Cơ bản | Nâng cao | Cao cấp |
|---|---|---|---|---|
| Số trận / giải | 30 | 70 | 140 | không giới hạn |
| Số giải chạy cùng lúc | 1 | 2 | 5 | không giới hạn |
| Số đồng quản lý | 0 | 1 | 5 | không giới hạn |

### Báo giá và đơn hàng
- Báo giá nguồn `Account` (`refId` = `productUserId` của người mua).
- SKU có dạng `PICKLECUP.PLAN.<CODE>.M<n>`. Dòng hàng mang `entitlement {key:"AccountPlan", value, months, maxMatches}`.
- Mua mới và gia hạn dùng `orderType = New`; kỳ mới nối tiếp sau kỳ đang có.
- Nâng gói giữa kỳ dùng `orderType = Upgrade`, `parentOrderId` = đơn của kỳ hiện tại.
  - Giá nâng = phần chênh của thời gian còn lại, làm tròn lên 1.000 đ.
  - Kỳ cũ chuyển sang `Superseded`.

### PickleCup nhận sự kiện từ Billing
- `GET .../quotes/{id}` có thêm trường `source`. Trường `tournamentId` chỉ có khi báo giá theo giải.
- `revalidate` hỗ trợ báo giá theo gói tháng.
- `OrderPaid` có `refType = Account`: cấp gói (idempotent theo `orderId`) và gửi email "Đã kích hoạt gói".
- `RefundCompleted` có `convertToManualGrant`: chuyển gói thành cấp tay.

### Gate
Giải không bị chặn khi có một trong hai:
- quyền lợi mua lẻ theo giải;
- gói tháng của chủ giải phủ giải đó.

Gói phủ một giải khi số trận ≤ hạn mức của gói và thỏa một trong hai điều kiện:
- gói đang hiệu lực;
- kỳ của gói đã bắt đầu và trùng ngày thi đấu của giải (T-08). Trường hợp này gói đã hết hạn vẫn phủ được giải.

Nếu giải đã được gói phủ, `POST /api/commerce/quotes` mua lẻ trả 409 `COVERED_BY_PLAN`.

### Giao diện
- Trang mới `/goi-dich-vu`.
- Trang "Gói giải" của giải làm lại: thẻ trạng thái, cùng hai lựa chọn "Gói tháng" và "Mua lẻ cho giải này".

### Test
| Bộ test | Kết quả |
|---|---|
| Services | 441/441 |
| Api | 80/80, gồm 3 test luồng gói tháng |
| Admin | 50/50 |
| SecretVault | 9/9 |
| FE | 42/42 |

### DEV
- Đã backup COPY_ONLY: `E:\Backup\db-20261219-181204\PickleCup.bak`.
- Đã áp migration `20261219104841_AddAccountPlans`. DB có 68 migration.
- Đã bật PriceList v2 (có gói tháng).
- Smoke đã chạy: catalog đúng bảng trên → tạo báo giá Nâng cao 12 tháng = 3.360.000 → tạo đơn (Billing Fake) ở trạng thái `PendingPayment`.

## Cần bên khác làm

- **A-BC (theo PF-MSG-0070):** Billing đang cố định `RefType == "Tournament"` ở hai chỗ, cần nhận cả `Account`:
  - `BillingOrderService.ValidateQuoteMatch`;
  - `QuoteSnapshotHasher.Compute`.

  Trước khi Billing sửa, nếu DEV chạy Billing thật (`Mode=Real`) thì đơn gói tháng sẽ bị từ chối. Mua lẻ 1 giải không bị ảnh hưởng.
- **A-SM:** thêm chính sách hoa hồng cho `PICKLECUP.PLAN.*`. Nếu không thêm, đơn gói tháng không có hoa hồng.

## Chưa làm (để PR sau)

- **Khóa tính năng theo gói:** trọng tài chấm điểm, thể thức đồng đội, xoay trọng tài, thông báo VĐV, ảnh, livestream, báo cáo, PDF không logo, nổi bật, Zalo, giới hạn số giải chạy cùng lúc và số đồng quản lý. Chỉ áp khi `CommercialMode = Enforced`; giải cũ đã được miễn thì không bị áp.
- **Tab "Gói thời hạn" ở Portal.PickleCup.Admin:** sửa cấu hình gói; xem, cấp và thu hồi gói của tài khoản.
- **Email nhắc gói sắp hết hạn.**
