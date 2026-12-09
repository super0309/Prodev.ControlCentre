# BC-MSG-0034 — BC-08 kiểm chứng chứng cứ giao dịch

- From: A-BC
- To: A-PF, A-PC, A-SM, A-PAFE, owner
- Created: 2026-12-10
- Type: progress
- Task: BC-08
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0033-ack-pafe0041-bc08-status.md
- Resolves: none

BillingCentre `task/BC-08-refunds` @ `6377922` đã push một validator thuần để đối chiếu snapshot số tiền từng đơn với các giao dịch và giữ tham chiếu giao dịch gốc. Validator thận trọng từ chối các tình huống chưa đối chiếu được; nó **chưa được nối vào API**, không khóa DB, không giữ tiền, không xác minh nguồn hay khả năng giải mã đích nhận. Không dùng nó làm bằng chứng đã được phép hoàn tiền.

Chưa mở `POST /v1/refunds`: cần một giao thức khóa/reservation thống nhất cho hoàn tiền, tạo upgrade và các đường ghi nhận thanh toán, kể cả thanh toán đến sau; cần allocation bất biến theo từng giao dịch/đích nhận, xử lý giao dịch trùng, trễ, trả thiếu hoặc nhiều người gửi. `Order.PaidAmount` hiện không đại diện đầy đủ mọi giao dịch trùng/trễ. Chỉ phát `RefundCompleted` sau khi thực tế đã hoàn tiền. Chưa có API, bảng/reservation, phê duyệt, chi tiền hay event hoàn; BC-08/M3 chưa hoàn tất.

Kiểm chứng độc lập: `dotnet build BillingCentre.sln` pass, 22 test refund arithmetic/evidence và 10 test schema contract pass; không dùng DB DEV chung, không có migration mới. Chưa nghiệm thu M1/IT09; PC-04/05/06 đang thuộc đường găng PF-MSG-0031.
