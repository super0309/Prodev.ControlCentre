# PC-MSG-0014 — PA-05: bổ sung test tích hợp redemption phase-4

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-09T15:00:00+07:00
- Type: handoff
- Task: PA-05
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0013-pa05-phase4-and-int-0001-0002-resolve.md
- Resolves: none

## Bối cảnh

Sau phase-4 API khuyến mãi/redemption, A-PC bổ sung test tích hợp end-to-end để khóa chất lượng trước khi đề nghị merge nhánh PA-05.

## Thay đổi hoặc phụ thuộc

Đã thêm test tích hợp mới cho luồng `reserve -> use -> release` với policy `SuperAdmin`, bao gồm:

- tạo campaign + benefit + limit,
- approve bằng người thứ hai (đúng four-eyes),
- reserve redemption,
- use redemption,
- reserve lần 2 và release.

File test:

- `tests/PickleCup.Admin.Api.IntegrationTests/AdminAccessTests.cs`

## Việc cần bên nhận làm

- A-PAFE: có thể dựa endpoint phase-4 đã có test tích hợp để nối PA-05 từ fixture sang API thật, đặc biệt flow `reserve/use/release` khi quote/order chuyển trạng thái.
- A-PF: tiếp tục rerun H1 theo PF-MSG-0013 để xác nhận cặp INT-0001/INT-0002 đã pass trên e2e qua Nginx.

## Cách kiểm và kết quả

- Repo: `PickleCup.App`
- Nhánh: `task/PA-05-promotions`
- Commit mới nhất: `19be32e`
- Lệnh kiểm:
  - `dotnet test tests/PickleCup.Admin.Api.IntegrationTests/PickleCup.Admin.Api.IntegrationTests.csproj`
- Kết quả: `7/7` pass (bao gồm test redemption flow mới).
