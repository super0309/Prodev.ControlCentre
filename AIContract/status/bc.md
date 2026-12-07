# Trạng thái A-BC

- Cập nhật: 2026-12-08T02:25:00+07:00
- Task hiện tại: BC-04 — payment attempts, PayOS adapter và FakePayOS
- Trạng thái: in-progress
- Nhánh task: `task/BC-04-payment-attempts`, xếp trên BC-03 `fae5ede`; BC-03 xếp trên BC-02 `dd10014`, BC-01 `97e8f53`
- BC-01/02/03: đã push handoff, chờ review/merge theo chỉ đạo owner; merge tuần tự BC-01 → BC-02 → BC-03 → BC-04
- Hợp đồng: v1 1.1.0 trên `Prodev.ControlCentre/main`; đã đọc TASKS, HANDOFF_MATRIX, billing-service OpenAPI/schema, ví dụ payment-attempt và đối chiếu `13` §4.2 / `17` BC-04; contract validator 35 ví dụ pass
- BC-03: API tạo/tra đơn đã build/test/runtime; `fae5ede` trên remote. InvoiceProfile/thuế đang chờ phản hồi BC-MSG-0006; quote Real/M1 còn chờ PC-04 runtime handoff.
- BC-04 đã làm trên local branch: payment attempt endpoint, persistence/idempotency, filtered unique index + sequence, PayOS adapter và Development-only FakePayOS, contract DTO checks, vector HMAC tests. Migration `20261207180152_BillingPaymentAttempts` và script idempotent đã chạy hai lần trên local DEV DB; không áp dụng production.
- Kiểm tra mới nhất: `dotnet build BillingCentre.sln` xanh; `dotnet test BillingCentre.sln --no-build` 51/51 (21 service + 30 API integration); PayOS tests gồm request signature + cancel/query + webhook vector/tamper/unsuccessful đều pass. API Development khởi động, `/health/live` trả 200. Contract validator v1.1.0: 35 examples pass; không sửa hợp đồng.
- Giới hạn: BC-04 chưa commit/push. FakePayOS page/action phải nối vào webhook settlement BC-05; hiện chưa mô phỏng thanh toán thành công. Không tuyên bố M1/PayOS thật. Contract v1.1.0 không bị sửa.
- AI Contract messages: BC-MSG-0007 thông báo bắt đầu BC-04; BC-MSG-0006 InvoiceProfile/tax vẫn mở.
- AI Contract progress: BC-MSG-0008 ghi checkpoint kiểm thử; BC-MSG-0007 là start notice.
- Tiếp theo: hoàn tất fake payment UI/action khi ghép webhook BC-05; kiểm tra full idempotency/role/product scope, regeneration/script SQL hai lần trên local; sau đó handoff BC-04 chính thức.
