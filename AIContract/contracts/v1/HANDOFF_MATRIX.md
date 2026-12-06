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

## PF-01B — hợp đồng máy đọc được cho nghiệp vụ (1.1.0)

Đã bàn giao ở phiên bản 1.1.0 (xem `PF-MSG-0002`). Hướng dẫn dùng: [contracts/README.md](../README.md).

| Nhóm | Schema/OpenAPI | Mẫu |
|---|---|---|
| Billing service (BC-03/04/06/07/08) | [billing-service.yaml](openapi/billing-service.yaml), [billing.schema.json](schemas/billing.schema.json) | `examples/business/create-order.*`, `payment-attempt.*`, `order-*`, `fulfillment.*`, `refund.*`, `event-page.json`, `problem.*` |
| PickleCup integration (PC-04/06) | [picklecup-integration.yaml](openapi/picklecup-integration.yaml), [picklecup-integration.schema.json](schemas/picklecup-integration.schema.json) | `quote-view.active.json`, `revalidate.*` |
| Sales (SM-03/04) | [sales-service.yaml](openapi/sales-service.yaml), [sales.schema.json](schemas/sales.schema.json) | `referral.*` |
| Event (BC-06 → PC-06, SM-04) | [events/](events/), [hmac.md](hmac.md) | `event.*.json`, `hmac-vectors.json` |

C-08 giữ trạng thái chờ quyết định: `OrderCreated.buyer` mang tên/email/SĐT theo `13` §8; Sales tự giới hạn ai được xem.
