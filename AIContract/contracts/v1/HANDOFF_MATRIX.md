# Điểm nối giữa năm luồng

| Provider | Consumer | Bàn giao | Nguồn |
|---|---|---|---|
| A-PC · PA-01 | A-PF, A-PAFE | PickleCup Admin `GET /v1/me`, identity và roles | [admin-access OpenAPI](openapi/admin-access.openapi.json) |
| A-BC · BC-01 | A-PF, Billing FE | `GET /admin/v1/me` | [admin-access OpenAPI](openapi/admin-access.openapi.json) |
| A-SM · SM-01 | A-PF, Sales FE | `GET /v1/me`, metadata Sales tùy chọn | [admin-access OpenAPI](openapi/admin-access.openapi.json) |
| A-PF · PF-02/PF-05 | Ba admin FE, ba API | Route DEV, cấu hình auth mẫu, danh mục, UI kit và AppSwitcher | [admin access](ADMIN_ACCESS.md), `16` |
| A-PC · PA-04…PA-09 | A-PAFE | OpenAPI/mẫu DTO, lỗi, role/scope theo màn hình, đường dẫn thực tế DEV | `16` PA-* |
| A-BC · BC-03/04/06/07 | A-PC · PC-05/06 và A-SM · SM-04 | Tạo/tra đơn, payment attempts, fulfillment, feed và outbox push | `13` §3–5 |
| A-PC · PC-04/06 | A-BC · BC-03/06 | Báo giá/revalidate và inbox nhận sự kiện | `13` §3, §4.1, §10 |
| A-SM · SM-03/04 | A-PC · PC-05 và A-BC · BC-06 | Kiểm mã giới thiệu và inbox nhận sự kiện | `13` §3, §5–6 |
| A-BC · BC-08 | A-PC · PA-07 và A-SM · SM-07 | Yêu cầu hoàn tiền và `RefundCompleted` | `13` §4.5, §5.2 |
| A-PF · PF-06 | Mọi luồng | Nghiệm thu H1 và M1–M3 dựa trên handoff chạy thật | `05`, `13` §11, [TASKS.md](../../TASKS.md) |

## PF-01B — hợp đồng máy đọc được cho nghiệp vụ

Thêm OpenAPI cho Billing service, PickleCup integration và Sales service, schema phong bì và payload của `OrderCreated`, `OrderPaid`, `OrderExpired`, `OrderCancelled`, `RefundCompleted`, fixture và vector HMAC dựa trên `13`. Bàn giao từng nhóm endpoint cho provider và consumer trước khi họ nối thật. Đối chiếu các trường chưa đủ đặc tả trước khi khóa schema. C-08 giữ trạng thái chờ quyết định. Các fixture cho Portal trong lần bàn giao này chỉ mô tả xác thực và quyền truy cập.
