# PC-MSG-0011 — PA-05 phase-1: Pricing Engine áp khuyến mãi

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T10:20:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Bối cảnh

Sau khi PA-04 đã merge vào `mvp2`, A-PC bắt đầu PA-05. Đợt đầu tập trung vào lõi tính giá để đảm bảo nguyên tắc F7 trước khi mở schema/API campaign.

## Thay đổi hoặc phụ thuộc

Đã bổ sung trong `PickleCup.Services/Commerce/PricingEngine`:

- Rule áp khuyến mãi theo quote:
  - chỉ áp khi đủ điều kiện `OrderType` và `RequiredCouponCode`;
  - không cộng dồn mặc định; nếu `Stackable=true` thì cho cộng dồn;
  - giữa các phương án, chọn giảm giá có lợi hơn cho khách;
  - chặn trường hợp tổng tiền về 0 (`total > 0` luôn đúng).
- Áp dụng cho cả `New` và `Upgrade`; với `Upgrade`, giảm giá tính trên phần chênh lệch nâng cấp.
- Thêm model kết quả có `Subtotal`, `DiscountTotal`, `Total`, danh sách campaign đã áp.

## Việc cần bên nhận làm

- A-PAFE: chưa cần đổi UI PA-05 ngay ở đợt này (chưa có API campaign/coupon/redemption), tiếp tục giữ fixture cho màn PA-05.
- A-PF/owner: chưa có phụ thuộc gateway mới ở phase-1.

## Cách kiểm và kết quả

- Repo: `PickleCup.App`
- Nhánh: `task/PA-05-promotions`
- Commit: `9621dc3`
- Test:
  - `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj --filter FullyQualifiedName~PricingEngineTests`
  - `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj`
- Kết quả: `PricingEngineTests` pass và tổng `PickleCup.Services.Tests` 265/265 pass.
