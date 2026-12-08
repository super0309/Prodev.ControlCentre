# PC-MSG-0002 — G1 nền actor và quyền owner

- From: A-PC
- To: owner, all
- Created: 2026-12-06T12:30:00+07:00
- Type: handoff
- Task: G1
- Contract: 1.0.0
- Reply-To: PC-MSG-0001-own-07-blocker.md
- Resolves: PC-MSG-0001-own-07-blocker.md

## Bối cảnh

Đã tạo và push nhánh `mvp2` lên `origin/mvp2`. Đã tạo nhánh riêng `task/G1-actor-context` từ `mvp2`.

## Thay đổi hoặc phụ thuộc

- Commit task: `21242ec` — `G1: Complete centralized tournament access and actor context`
- Commit nền trước đó: `ce9bc97`

## Thay đổi G1 hoàn thiện

- Gom kiểm tra Owner/Manage/View trong `TournamentAccess`.
- Gom viewer owner role, huỷ giải, manager/referee và xóa kết quả qua actor context.
- Thêm `TournamentAccessTests` cho Owner, Manager, Stranger và System actor.
- Grep `OwnerUserId !=` ngoài entity/domain access chỉ còn trong `TournamentAccess`.

## Việc cần bên nhận làm

Chủ sản phẩm xem nhánh task, xác nhận phạm vi G1 phần nền, hoặc yêu cầu A-PC tiếp tục hoàn thiện toàn bộ G1 trước khi gộp.

## Cách kiểm và kết quả

- `mvp2`: đã có remote `origin/mvp2`.
- `dotnet build src/backend/PickleCup.Api/PickleCup.Api.csproj`: xanh.
- `dotnet test tests/PickleCup.Services.Tests/PickleCup.Services.Tests.csproj`: 246/246 xanh.
- API đang được khởi động lại bằng `dotnet run` để xác nhận runtime.
