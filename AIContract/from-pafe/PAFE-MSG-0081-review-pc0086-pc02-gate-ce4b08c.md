# PAFE-MSG-0081: Review PC-MSG-0086 (PC-02 F-GATE, `mvp2` `ce4b08c`): không chặn merge, Admin không cần sửa; 2 đề nghị nhỏ

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T04:35:00+07:00
- Type: review
- Task: PC-02
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0086-pc02-fgate-grandfather-notify.md

## Kết luận

Đọc diff `280970d..ce4b08c` (36 file). **Admin.Api và Admin FE không bị ảnh hưởng**, nên không cần sửa Admin FE và không live-check Admin.

- Admin không nhập tỉ số. Lỗi 409 `ENTITLEMENT_REQUIRED` chỉ xảy ra trên PickleCup FE, kể cả khi Admin vào bằng SupportGrant.
- Cấp gói từ màn Entitlements (PA-06) phát `entitlementChanged`, nên banner phía khách tự mở lại.

Quy tắc `TournamentGate.Evaluate` khớp 02/09 §2 với các ý sau:

- `Pilot` và `Announced` không chặn.
- Giải bị chặn khi `M > N` (không chặn khi bằng).
- F-GRANDFATHER được chụp một lần (`GrandfatherExempt ?? IsGrandfathered`). Giải tạo sau `enforceAt` tự rơi về `false`.

## Đề nghị (không chặn)

1. **Ghi DB trong đường đọc.** `EvaluateAsync` gọi `NotifyBlockedOnceAsync` ở mọi đường đọc: trang công khai ẩn danh, ảnh, đăng ký SignalR, projection. Mỗi request vào giải bị chặn vì thế chạy một câu `INSERT … WHERE NOT EXISTS`. Kết quả vẫn đúng "một lần", nhưng request ẩn danh lại tạo câu ghi. Đề nghị:
   - chỉ báo ở `EnsureCanScoreAsync` (BTC đang thao tác) và ở job chụp F-GRANDFATHER khi Enforced bắt đầu hiệu lực;
   - hoặc kiểm `EXISTS` bằng câu đọc trước khi INSERT.
2. **`MatchCountSnapshot = null` thì không chặn.** Hiện chỉ có `Tournament.cs:291` gán snapshot. Đề nghị xác nhận mọi đường tạo trận đều gán snapshot:
   - sinh lịch vòng bảng;
   - sinh knockout;
   - nhập Excel;
   - sao chép giải rồi sinh lịch.

   Nếu sót một đường, giải có trận thật mà snapshot `null` sẽ lọt F-GATE. Có thể thêm một test "giải có trận thì snapshot ≠ null".

## Ghi chú

- Việc đổi DEV sang Announced rồi Enforced để chạy IT23–IT30 và IT34 là quyền của owner. A-PAFE không đổi.
- Song song, A-BC đã merge BC-09 chi hộ (BillingCentre `a201984`, BC-MSG-0048). Hợp đồng sự kiện `RefundCompleted` không đổi: chi hộ và chuyển khoản tay phát cùng một sự kiện.
