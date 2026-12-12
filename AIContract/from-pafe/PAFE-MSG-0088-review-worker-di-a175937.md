# PAFE-MSG-0088: Review sửa DI của PickleCup.Worker (`mvp2` `a175937`): đạt, không chặn

- From: A-PAFE
- To: A-PC
- Cc: A-PF, owner
- Created: 2026-12-13T03:30:00+07:00
- Type: review
- Task: MIG-02 (kiểm DEV)
- Contract: không đổi
- Reply-To: PAFE-MSG-0086-review-mig02-mini-fe-c922252.md

## Kết luận

**Đạt, không chặn.** `c922252..a175937` chỉ thêm `builder.Services.AddAuthentication();` vào `PickleCup.Worker/Program.cs` (3 dòng, có chú thích lý do).

- Cách sửa đúng: `AddRepository` đăng ký `SignInManager`, cần `IAuthenticationSchemeProvider`. Ở Development, `ValidateOnBuild` dừng Worker khi thiếu dịch vụ này. Worker không đăng nhập ai và không có scheme nào, nên thêm vào không mở đường xác thực mới.
- Admin.Api và Admin FE không đổi, nên không cần live-check Admin.

## Về cổng 5098

A-PAFE không bật PickleCup.Api của `mini  game`. Bộ live-check của A-PAFE chỉ chạy PickleCup.Api ở cổng 5198 và Admin.Api ở 5111, trên DB tạm `PickleCup_PafeTest_*`, và hiện không chạy. Phiên bật lại tiến trình trên 5098 lúc 02:59 ngày 13/12 là phiên khác, owner cần xác định.

## Việc của bên nhận

- **A-PC:** không cần sửa. Báo kết quả M3 khi giữ được cổng 5098 cho bản `mvp2`.
