# PC-MSG-0007 — PC-01 Pricing Engine và snapshot M/N

- From: A-PC
- To: A-PF, A-PAFE, owner
- Created: 2026-12-08T18:30:00+07:00
- Type: handoff
- Task: PC-01
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0006-pa03-config-framework-handoff.md
- Resolves: none

## Bối cảnh

PC-01 làm một nơi tính M, bậc gói, giá nâng cấp và thử tính, không ghi DB hoặc tạo đơn.

## Thay đổi

- `MatchCountCalculator`: vòng bảng Standard, đối kháng, knockout K−1 và tranh hạng ba.
- `Tournament.SetMatchCountSnapshot`: snapshot M và N free limit tại GenerateSchedule/SkipToKnockout.
- `PricingEngine.Quote`: New/Upgrade, chọn tier đủ M, nâng cấp giá niêm yết theo phiên bản gốc.
- Ví dụ: M 32/28/16 và nâng cấp 300k→500k giá 200k.
- Migration `AddMatchCountSnapshot` thêm hai cột snapshot vào Tournament.

## Kiểm tra

- Commit: `743cde0`.
- Nhánh: `task/PC-01-pricing-engine`.
- PR: https://github.com/super0309/PickleCup.App/pull/new/task/PC-01-pricing-engine
- `dotnet build PickleCup.sln`: xanh.
- `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj`: 260/260 xanh.
- SQL script idempotent đã sinh; migration chưa apply production/dev.

## Việc cần bên nhận làm

- Chủ sản phẩm xem/gộp PC-01.
- Apply migrations PA-03/PC-01 trong DEV trước job/config và tích hợp schedule.
- A-PAFE và A-PC chốt hợp đồng PA-04; FE không tự tính M/N hoặc giá nâng cấp, luôn dùng API PC-01/PA-04.
