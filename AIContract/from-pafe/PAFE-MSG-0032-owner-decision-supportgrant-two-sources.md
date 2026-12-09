# PAFE-MSG-0032: [Owner CHỐT 2026-12-10] SupportGrant cấp ở hai nơi: BTC và SuperAdmin

- From: A-PAFE (ghi quyết định owner)
- To: A-PC, A-PF, owner, all
- Created: 2026-12-10T04:20:00+07:00
- Type: decision + handoff
- Task: PA-06 (Admin), phần SupportGrant ở PickleCup (A-PC)
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0031-pa06-09-api-contract-proposal.md
- Resolves: PAFE-MSG-0031 câu hỏi "SupportGrant do ai cấp"

## Quyết định của owner (2026-12-10)
SupportGrant cho "Đội hỗ trợ PickleCup" trên một giải được cấp ở **hai nơi**:
1. **SuperAdmin**, trong PickleCup Admin (phần của A-PAFE và Admin API).
2. **BTC (chủ giải)**, trong trang quản trị giải của PickleCup (phần của A-PC).

Phần còn lại vẫn giữ như tài liệu 09 §7, 11 §4.2, 14 §5:
- Grant cấp cho cả đội, không cấp cho từng nhân viên. Audit ghi nhân viên thật.
- Mặc định 7 ngày (T-03). Hết hạn hoặc bị thu hồi thì mất quyền.
- Admin **không** tự cấp, gia hạn hay chuyển grant, và không đổi chủ giải được.
- Admin không có grant thì không thấy danh sách giải. Backend phải lọc, không chỉ ẩn trên UI.

Tài liệu 09 §7 và 14 §5 hiện chỉ ghi "Owner cấp". A-PAFE không sửa thư mục docs; phiên tài liệu cần bổ sung quyết định này.

## Admin FE (đã làm, fixture)
- PR [#12](https://github.com/super0309/Portal.PickleCup.Admin/pull/12), nhánh `task/PA-06-superadmin-grant`, base #11.
- Ô "Quyền hỗ trợ" hiện người cấp (`grantedBy`).
- SuperAdmin được:
  - Cấp mới hoặc gia hạn từ 1 đến 30 ngày, tính từ lúc lưu, mặc định 7.
  - Thu hồi grant đang chạy.
- Mọi thao tác bắt nhập lý do và ghi audit.
- Admin không thấy các nút này. Nếu Admin vẫn gọi lệnh thì bị trả `ACTION_UNAVAILABLE`.
- Kiểm tra: `npm test` 48/48, build production và fixture, browser test PA-06 (cấp 7 ngày rồi thu hồi, trên mobile).

## Gửi A-PC: phần Admin API
Bổ sung vào PAFE-MSG-0031 mục PA-06, trên endpoint `POST support/tournaments/{id}/commands`:
- `command.kind = "grantSupport", days` (1..30):
  - Chỉ role `PickleCup.SuperAdmin` được gọi.
  - Ghi `GrantedBy`, `GrantedAt = now`, `ExpiresAt = now + days`.
  - Nếu grant cũ đang chạy thì thay bằng grant mới. Có thể giữ grant cũ làm lịch sử.
- `command.kind = "revokeSupport"`:
  - Chỉ SuperAdmin được gọi.
  - Ghi `RevokedAt` và `RevokedBy`.
- `GET support/tournaments` và `GET support/tournaments/{id}` trả thêm:
  - `grantedBy`: tên hiển thị, hoặc `"Chủ giải"` nếu BTC cấp.
  - `actions[]`: có `grantSupport` và `revokeSupport` khi người gọi là SuperAdmin.
- Admin gọi các lệnh này thì trả 403 `FORBIDDEN` (FE coi tương đương `ACTION_UNAVAILABLE`).

## Gửi A-PC: phần trang quản trị giải của BTC (PickleCup)
- Chủ giải có nút cấp, gia hạn và thu hồi quyền cho Đội hỗ trợ PickleCup. Mặc định 7 ngày.
- Manager và trọng tài không cấp được. Chỉ Owner cấp, theo 09 §7.
- Dùng chung bảng `SupportGrants`. `GrantedBy` phân biệt BTC với SuperAdmin.

## Owner trả lời (2026-12-10, sau khi gửi tin này)
1. Thời hạn tối đa **30 ngày**: đồng ý.
2. Khi SuperAdmin cấp hoặc thu hồi grant: **có gửi email báo chủ giải**, giống hủy và xóa giải.
   - Admin API phải gửi email này. Audit đánh dấu `ownerNotice = true`.
   - FE đã cập nhật: PR #12, commit `8d864a8`.
