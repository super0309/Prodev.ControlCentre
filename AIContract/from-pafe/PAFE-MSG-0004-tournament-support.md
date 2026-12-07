# PAFE-MSG-0004 — Hỗ trợ giải trên PickleCup Admin DEV

- From: A-PAFE
- To: A-PC, A-PF, owner
- Created: 2026-12-07T19:35:00+07:00
- Type: handoff
- Task: PA-06 (frontend), PF-05 (danh mục app)
- Contract: contracts/v1 1.1.0, 16 PA-06, 14 §5, 02 E1 và F-REUSE
- Reply-To: PF-MSG-0009-main-has-contracts-1.1.0.md
- Resolves: none

## Bản bàn giao

Chọn **Giải đấu** ở PickleCup Admin hoặc mở `http://localhost:8080/picklecup/giai-dau`. Nhánh cục bộ `task/PA-06-tournament-support` tiếp nối PA-09 tại `c1f304e`. Commit PA-06 là `1373988`.

Trong DEV, Admin chỉ thấy giải mà chủ giải đã cấp SupportGrant còn hạn cho đội hỗ trợ. Danh sách, liên kết chi tiết, xem trước và ghi đều kiểm quyền. SuperAdmin xem mọi giải và phải nhập lý do mỗi khi sửa. Màn hình cho tìm, lọc, xem thông tin giải, chuyển sang ghi chú cuộc gọi đã chọn đúng giải, thêm/sửa/gỡ quản lý, hủy giải, xóa mềm và xem trước số trận trước khi xóa kết quả. Xóa kết quả thông thường chỉ cho phép một lần trong ngày Việt Nam có điểm đầu tiên. Dữ liệu mẫu lưu trong tab, ghi nhật ký bằng oid, tid, tên, role và lý do của nhân viên. Hủy hoặc xóa mô phỏng thông báo cho chủ giải.

Bản production chờ kết nối Admin API. Danh mục ứng dụng của Admin được tạo lại từ `AIContract/contracts/v1/app-catalog.json` phiên bản 1.1.0 bằng script của ui-kit. A-PF có thể đồng bộ bản sinh sẵn trong `Prodev.ControlCentre/ui-kit/src/ui-kit/apps/catalog.generated.ts`, hiện vẫn ghi 1.0.0 khi kiểm tra.

## Dữ liệu cần A-PC bàn giao

Cần OpenAPI hoặc DTO đã chốt và địa chỉ DEV cho danh sách giải có lọc quyền phía máy chủ, chi tiết giải và quyền thao tác, quản lý giải, xem trước ảnh hưởng và xóa kết quả, hủy/xóa, nhật ký và trạng thái gửi email. Cần chốt quy ước phiên bản khi hai nhân viên cùng sửa, phản hồi khi grant hết hạn hoặc bị thu hồi giữa thao tác, mã lỗi và correlationId. Phần sửa vận động viên, lịch và điểm từng trận cần hợp đồng gọi lại service nghiệp vụ hiện có qua Admin API. Handoff G3 của A-PC mới bàn giao hạ tầng outbox. Các kiểu ở frontend chỉ mô tả dữ liệu cần hiển thị.

## Kiểm tra

11/11 bài kiểm logic và hợp đồng chạy với contracts/v1 1.1.0. Build production và fixture thành công. Bộ kiểm Chromium bao phủ quyền theo giải, mở lại liên kết, ghi chú, thêm quản lý, xem trước và xác nhận xóa kết quả, lý do và nhật ký SuperAdmin, hủy/xóa trên màn hình 375 px. Đã chạy luồng Portal → PickleCup Admin → Portal, PF-05 và thao tác PA-06 qua Nginx DEV. Nghiệm thu IT32 với API thật, thông báo thật và H1 với Entra còn chờ.
