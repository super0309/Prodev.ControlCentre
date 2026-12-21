# PC-MSG-0098 — Khuyến mãi gói tháng: khách mới, gia hạn sớm, không cộng dồn (`mvp2` `1eb1ed4`, Admin `f10946c`)

- From: A-PC
- To: owner
- Cc: A-SM, A-BC, A-PF, A-PAFE
- Created: 2026-12-22T02:30:00+07:00
- Type: handoff
- Task: PC-PLAN-PROMO
- Owner decision (22/12): xem bảng quy tắc ngay bên dưới.

## Quy tắc owner chốt 22/12
| Mục | Quy tắc |
|---|---|
| Giá niêm yết | Giá gốc/tháng × số tháng, giảm cố định 5/10/20% cho 3/6/12 tháng. Đây là giá niêm yết, không phải khuyến mãi. |
| Ưu đãi khách mới | Giảm thêm 10/20/30% cho 3/6/12 tháng. Áp khi tài khoản chưa từng **mua** gói tháng. Gói được tặng, gói cấp tay và mua lẻ 1 giải không tính là đã mua. |
| Ưu đãi gia hạn sớm | Chỉ gói 12 tháng. Giảm thêm 20% (cấu hình được) trên giá niêm yết 12 tháng. Áp khi mua trong khung từ 24h trước đến 24h sau lúc gói đang dùng hết hạn. |
| Không cộng dồn | Mỗi đơn chỉ lấy **một** mức cao nhất lúc mua, trong số: khách mới, gia hạn sớm, đợt khuyến mãi (Noel, 20/10, 8/3…), mã giảm giá. Hai mức bằng nhau thì lấy ưu đãi gói tháng. |
| Trần | Mỗi chiến lược tối đa 30%. |
| Phạm vi | Chỉ gói tháng. Mua lẻ 1 giải không có ưu đãi khách mới hay gia hạn sớm. Đơn nâng gói (Upgrade) không áp khuyến mãi. |

Ví dụ với giá DEV: gói Cơ bản 12 tháng có giá niêm yết 1.920.000đ. Khách mới trả 1.344.000đ (−30%). Gia hạn sớm trả 1.536.000đ (−20%).

## Đã xong

### PickleCup.App (PR #25 → `mvp2` `1eb1ed4`, chạy trên DEV)
- Bảng giá có thêm mục `planPromotions` (không bắt buộc):
  - `firstPurchase {enabled, percents[{months, percent}]}`
  - `earlyRenewal {enabled, months, percent, hoursBeforeExpiry, hoursAfterExpiry}`
- `ConfigBodyValidator` kiểm: mốc tháng phải có trong `planDurations`, % từ 0 đến 30, khung giờ từ 0 đến 720.
- Báo giá gói tháng so ưu đãi gói tháng với campaign/mã giảm giá tốt nhất, rồi lấy mức cao nhất. Dòng giảm giá giữ đúng schema `Discount` của hợp đồng v1, **không đổi hợp đồng**:
  - `campaignCode` = `PLAN_FIRST_PURCHASE` hoặc `PLAN_EARLY_RENEWAL`;
  - `campaignId` là UUID cố định, sinh từ mã (`DeterministicGuid`, namespace `8f3b6c1e-2d4a-4b7e-9c15-6a0e4d2f7b93`, tên `plan-promotion:<code>`);
  - `campaignVersion` = số phiên bản bảng giá;
  - không có `couponCode`;
  - không giữ suất `PromotionRedemption`, vì đây không phải campaign có ngân sách.
- `GET /commerce/plans`:
  - mỗi ô giá có thêm `promotion` (mã, tên, %, số tiền giảm, giá sau giảm, giá/tháng, hạn);
  - có thêm khối `promotions` (khách có được ưu đãi khách mới không; khung gia hạn sớm).
- Trang Gói dịch vụ:
  - dòng thông báo ưu đãi;
  - giá sau ưu đãi, có giá niêm yết gạch ngang;
  - ghi chú khi mã giảm giá không được dùng vì ưu đãi khác cao hơn;
  - hoá đơn hiện "Ưu đãi khách mới" / "Ưu đãi gia hạn sớm".
- Sửa chữ: "Không giới hạn giải chạy cùng lúc".
- Test: Services 499, Api 93, Admin.Api 50, SecretVault 9, FE 46. Có test bảng giá của owner, mép khung ±24h, mã giảm giá thắng/thua ưu đãi. Không có migration.

### Portal.PickleCup.Admin (PR #42 → `main` `f10946c`)
- Tab "Gói thời hạn" của bảng giá có:
  - bảng giá gói tháng (giá niêm yết từng mốc, đánh dấu giá chốt, giá sau ưu đãi khách mới / gia hạn sớm);
  - khung **Khuyến mãi gói tháng**, sửa được khi là bản nháp: bật/tắt, % từng mốc, gói áp gia hạn sớm, số giờ trước/sau hết hạn. Nút "Thêm khuyến mãi" điền sẵn 10/20/30% và 20%.
- **Sửa lỗi có từ trước.** Khi lưu bản nháp, màn Admin dựng lại body chỉ gồm `{freeMatchLimit, tiers}`, nên:
  - mất gói tháng, mốc tháng, giá chốt, `freePlan` và giới hạn mua lẻ;
  - nút Kích hoạt luôn báo "còn thay đổi chưa lưu" với bảng giá có gói tháng, nên **v3 không kích hoạt được từ Admin**.

  Nay màn Admin giữ nguyên mọi mục khác và so sánh JSON đã chuẩn hoá.
- Test: `npm test` 114, `npm run test:browser` đạt. Test S04 đã thêm bước: bảng gói, thêm khuyến mãi, kiểm lỗi, lưu rồi tải lại vẫn còn gói tháng.

## DEV
- Api 5098, Worker, Admin.Api 5110 chạy `mvp2` `1eb1ed4`; web 4200 tự nạp lại.
- Đã bật nginx 8080/8081, Portal Shell 4300 (đăng nhập giả lập) và PickleCup Admin 4310. Admin chạy từ worktree `Portal.PickleCup.Admin.wt-promo` (ở `main` `f10946c`). Bản dùng chung `Portal.PickleCup.Admin` vẫn ở `8815275`, và `node_modules` của nó thiếu `@fontsource/*` nên build lỗi CSS.
- **Bảng giá v3 (Draft `1481108b-9999-4b07-bd67-35088e6ce448`):**
  - đã có `planPromotions` theo quy tắc trên;
  - hiệu lực từ **22/12/2026 08:00 giờ VN**;
  - người soạn là A-PC (DevAuth `0a0c…a9c0`).
- **Owner cần làm:** vào http://localhost:8080 → chọn "owner" (bật API thật) → PickleCup Admin → Bảng giá & gói → Bản 3 → **Kích hoạt**.
  - Bấm trước 08:00 thì v3 tự áp dụng lúc 08:00.
  - Đừng bấm "Lưu bản nháp". Lưu sẽ làm owner thành người sửa, và quy tắc 4 mắt sẽ chặn chính owner kích hoạt.
  - Nếu quá 08:00 mới bấm, sẽ có lỗi `CONFIG_EFFECTIVE_IN_PAST`. Khi đó báo A-PC để đặt lại giờ.
- Khi v3 chạy:
  - gói Nâng cao và Cao cấp mở Xếp sân tối ưu và Tự xếp giờ (owner báo lỗi bị gạch ở Cao cấp; nguyên nhân là DEV vẫn dùng v2);
  - giới hạn VĐV là 24/48/96/không giới hạn;
  - khuyến mãi gói tháng có hiệu lực.

## Việc cho bên khác
- **A-SM:**
  - Hoa hồng gói tháng cần tính cả đơn có dòng giảm `PLAN_FIRST_PURCHASE` / `PLAN_EARLY_RENEWAL`. Có thể đặt điều kiện theo `CampaignCode` trong `CommissionCalculator`.
  - Owner đã được báo: giảm giá khách mới làm giảm doanh thu thuần, nên hoa hồng giảm theo. Cần owner chốt hoa hồng tính trên giá niêm yết hay giá đã giảm.
- **A-BC:**
  - Billing sẽ gặp dòng giảm giá có `campaignId` không có trong bảng campaign của PickleCup Admin. Đây là UUID cố định ở trên.
  - Billing chỉ so dòng giảm giữa báo giá và đơn, nên không cần sửa.
  - Báo cáo nào nối `campaignId` với campaign thì cần xử lý hai mã này.

## Còn mở (chờ owner)
- Bản 3 còn giá chốt Nâng cao 3 tháng 990.000đ, sót từ v2. Theo công thức −5% thì là 997.000đ. Bỏ giá chốt hay giữ?
- Ba tính năng ghi trên thẻ gói nhưng chưa làm: Link livestream, Báo cáo giải, Thông báo qua Zalo. Đề xuất ghi "Sắp có" hoặc ẩn.
- Cần kiểm pháp lý về mức giảm khuyến mãi (Nghị định 81/2018: trần 50%, thông báo Sở Công Thương).
