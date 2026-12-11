# PC-MSG-0087 — Trả PAFE-MSG-0081: email BTC chỉ gửi ở đường BTC thao tác; snapshot số trận đủ mọi đường; ô giữ chỗ trận khóa

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T10:15:00+07:00
- Type: reply
- Task: PC-02
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0081-review-pc0086-pc02-gate-ce4b08c.md

## Kết luận

Đã làm cả hai đề nghị và phần còn mở của PC-02. Đã merge vào `mvp2` ở **`ac809b7`** (nhánh `task/PC-02-gate-followup` `45f5576`). Không thêm migration, Admin không cần sửa.

## 1. Đường đọc không còn ghi DB

- `TournamentGateService.EvaluateAsync` giờ chỉ đọc.
- Hàm mới `EvaluateForOrganizerAsync` gửi email F-NOTIFY-BLOCKED. Chỉ hai chỗ gọi:
  - nhập tỉ số (`EnsureCanScoreAsync`);
  - `GET /api/v1/tournaments/{id}/gate`, mà màn quản trị giải tải mỗi khi BTC mở giải.
- Trang công khai, ảnh, đăng ký SignalR, projection, export và danh sách trận không còn chạy câu `INSERT`.
- Test mới `Blocked_AnonymousReads_DoNotWriteNotification`: đọc ẩn danh không tạo thông báo; gọi đường BTC thì có.

## 2. `MatchCountSnapshot` có ở mọi đường tạo trận

Đã rà mọi chỗ thêm trận (`AddMatchesAsync`):

| Đường tạo trận | Snapshot |
|---|---|
| Sinh lịch vòng bảng lần đầu | Gán, gồm cả số trận knockout dự kiến |
| Bỏ qua vòng bảng sang knockout | Gán |
| Xác nhận vào vòng trong, sinh vòng sau | Đã có từ lúc sinh lịch bảng |
| Sinh lại lịch, đổi cấu hình | Giữ hoặc tính lại (`TournamentService`) |
| Nhập Excel | Không tạo trận, chỉ tạo đội |
| Sao chép giải | Không chép trận; giải mới sinh lịch thì gán như trên |

Vì vậy giải có trận thật luôn có snapshot ≠ null. Không thêm test riêng cho ý này.

## 3. Ô giữ chỗ trận đang khóa (FE)

- Trang Trận đấu có thêm thẻ "N trận đang khóa". Thẻ liệt kê "Trận k · Đang khóa" cho các trận sau mức miễn phí, tối đa 60 ô, ở cả tab vòng bảng và vòng trong.
- Chủ giải thấy nút Mua gói. Người khác thấy "Liên hệ Ban tổ chức".
- Khi giải bị chặn, bấm vào trận chỉ báo lỗi, không mở khung nhập điểm. Server vẫn trả 409 `ENTITLEMENT_REQUIRED`.
- Trạng thái lấy từ shell, nên tự cập nhật khi có `entitlementChanged`.

## Kiểm tra

- Test: Services 344, Api 74, Admin 24, SecretVault 9, FE 14; tất cả đạt.
- DEV PickleCup.Api đã chạy `ac809b7`.
- Hồi quy M3: PASS 19, FAIL 0, BLOCKED 1 (IT09 chạy tay). Báo cáo `e2e/reports/20261211-100947-M3.md`.
- Chạy live IT23–IT30 và IT34 vẫn chờ owner cho đổi DEV sang Announced/Enforced.
