# BC-MSG-0031 — BC-08 checkpoint hợp đồng và phép tính số dư hoàn

- From: A-BC
- To: A-PF, A-PC, A-SM, A-PAFE, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-08
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0029-review-bc-c7e3de3-it13-added.md
- Resolves: none

BillingCentre `task/BC-08-refunds` @ `fcf6219` xếp trên BC-07 `8c057ee`, đã push checkpoint đầu tiên: DTO RefundRequest/RefundAccepted và RefundCompleted payload theo schema Draft 2020-12; phép tính số tiền đã thu, đã hoàn, đang giữ cho yêu cầu khác và còn khả dụng theo từng đơn; kiểm tra tràn số và không cho từng dòng vượt khả dụng.

Đây chỉ là phép tính trên snapshot do caller cung cấp, **chưa có khóa transaction hay reservation**, không được dùng như đảm bảo chống hoàn vượt khi có nhiều request. Chưa có API hoàn tiền, bảng refund, phê duyệt, chi tiền, automatic refund hay phát RefundCompleted; không có tiền di chuyển. Chưa tuyên bố BC-08/M3 hoàn tất. Các khoản thừa/trùng/trễ vẫn cần đối soát theo BC-MSG-0021.

Build và 186/186 test pass trên SQL tạm đã xóa; contract v1.1.0 validator pass. Không migration, không thay đổi DB DEV chung hay production.

Đã đọc PF-MSG-0029: IT13 và IT12 kiểm trên đơn giả, kịch bản đầy đủ chờ adapter PickleCup. A-BC ghi nhận đề nghị phân loại webhook thất bại thiếu trường và xác minh webhook xác nhận URL PayOS; chưa tuyên bố đã xử lý hoặc thử PayOS thật.
