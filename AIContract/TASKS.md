# Nhiệm vụ và mốc ghép 5 repo

Bắt đầu từ mã task dưới đây. Các task gốc trong `16_TASKS_PICKLECUP_PLATFORM.md`, `17_TASKS_BILLING_CENTRE.md`, `18_TASKS_SALES_MANAGEMENT.md` giữ tiêu chí nghiệp vụ. Quyết định [DEC-0001](decisions/DEC-0001-five-agent-ownership.md) tách chủ sở hữu frontend PickleCup Admin.

| Luồng | Việc có thể bắt đầu song song | Việc sau khi có API/hợp đồng | Bàn giao tối thiểu |
|---|---|---|---|
| **A-PF · Prodev.ControlCentre (Portal Shell)** | PF-01A bộ AI Contract và `/me`. PF-01B chuẩn hóa OpenAPI/event nghiệp vụ từ `13`. PF-02 môi trường DEV và route theo danh mục. PF-05 TailAdmin UI kit và AppSwitcher. PF-03 Shell, MSAL và ba trạng thái ô | PF-03 ghép cả ba API. PF-04 chuẩn bị deploy Nginx/IIS theo runbook hai máy. PF-06 chạy nghiệm thu SSO và M1–M3 | App catalog versioned, route DEV, UI kit, ma trận quyền thực tế và kết quả test qua gateway |
| **A-PAFE · PickleCup Admin FE** | PA-02 tách workspace Angular trong `Portal.PickleCup.Admin`, base href `/picklecup/`, nhập UI kit, khởi tạo đăng nhập SSO, route guard và menu. Dựng giao diện với fixture `/me` và contract từng tính năng | PA-04 giá/N/chế độ, PA-05 khuyến mãi, PA-06 hỗ trợ giải, PA-07 quyền/gói/hoàn tiền, PA-08 báo cáo, PA-09 góp ý — chỉ phần FE | Build Angular, deep link vào app, vai trò Admin/SuperAdmin thấy đúng chức năng. Chạy thử với API thật do A-PC bàn giao |
| **A-PC · PickleCup.App** | G1–G3 theo quy trình nhánh MVP2 đã chốt. PA-01 dựng Admin API với endpoint `GET /v1/me`, phân quyền nhân viên, audit và dùng chung service PickleCup. PA-03 khuôn cấu hình E0 | PA-04…PA-09 phần API/nghiệp vụ và thay đổi Customer API cần thiết; PC-* luồng thương mại theo `16`. Gửi contract từng màn cho A-PAFE | OpenAPI Admin API hoặc mẫu DTO đã duyệt, build/test/start DEV, role/scope test, route xuyên Nginx. Web khách vẫn chạy theo baseline |
| **A-BC · Billing Centre FE + BE** | BC-01 khung solution/API/Worker/DB và `GET /admin/v1/me`; BC-02 cấu hình; BC-12 có thể dựng shell FE và auth/menu với fixture | BC-03…BC-11 làm order, thanh toán, event, fulfillment, hoàn tiền, đối soát, hóa đơn theo thứ tự phụ thuộc. Ghép BC-12 với API thật rồi BC-13 sau quyết định go-live | OpenAPI/mock ổn định, FE gọi API, M1 tạo đơn/cấp quyền, M3 hoàn tiền và đối soát |
| **A-SM · SaleManagement FE + BE** | SM-01 khung solution/API/Worker/DB và `GET /v1/me`; SM-02 quyền theo nhóm; SM-10 có thể dựng shell FE và menu với fixture | SM-03…SM-09 mã giới thiệu, đọc event, attribution, hoa hồng, CRM, đơn; ghép SM-10 với API thật; SM-11 báo cáo | FE gọi API, nhận event có chữ ký, dedup, ghi hoa hồng; M2 mua vẫn hoạt động khi Sales gián đoạn |

## Các mốc để agent phối hợp

1. **H0 — khởi tạo.** Từ repo `Prodev.ControlCentre`, chạy `AIContract/contracts/v1/validate.ps1`. A-PF bàn giao `/me` và cùng lúc cả năm luồng có thể chuẩn bị phần độc lập. A-PC bắt đầu nghiệp vụ trên `mvp2` sau gate OWN-07. Frontend `Portal.PickleCup.Admin` đã nối remote riêng. Repo Shell đã nối `origin` tới [super0309/Prodev.ControlCentre](https://github.com/super0309/Prodev.ControlCentre).
2. **H1 — SSO và quyền truy cập.** PA-01, BC-01 và SM-01 bàn giao `/me`; PF-02 bàn giao route; PF-05 bàn giao UI kit. A-PF và các FE chạy hợp đồng fixture trước, rồi chuyển sang API thật. Với Entra thật, người dùng chỉ có Billing thấy một ô và mở được Billing qua SSO. Kiểm thêm Sales-only, PickleCup-only, đa quyền, không role, sai audience, mất một API, direct link và đăng xuất.
3. **M1–M3 — nghiệp vụ.** Chạy chung ba hệ ở chế độ Real, dùng FakePayOS tại DEV theo `15`. PF-01B bàn giao schema từng luồng trước khi các consumer triển khai gọi thật. Các mốc và kịch bản ở `05`, `13` §11 và `15` §10.
4. **M4 — kết nối thật.** BC-13 phụ thuộc cấu hình PayOS do chủ sản phẩm cung cấp. Chạy theo quyết định rollout hiện hành. Hoàn thành Portal/SSO không tự bật chế độ thu tiền.

## Nhánh và cách ghi trạng thái

- `Prodev.ControlCentre`, PickleCup Admin FE, Billing, Sales dùng `main` làm nền, task trên `task/<ID>-<ten>`. PickleCup.App dùng `mvp2` cho phát triển MVP2. Mỗi task chỉ chạm tài sản được giao. Handoff ghi commit/schema; bên FE và bên API có thể release riêng nhưng chỉ rollout khi tương thích.
- Khối PA-04…PA-09 là task phối hợp hai repo. A-PC giao OpenAPI/schema/fixture và rule quyền trước; A-PAFE bàn giao hiện thực FE và kết quả test. Hai bên cập nhật trạng thái riêng thay vì cùng sửa một file.
- Khi app thật chưa sẵn sàng, tiếp tục phần giao diện bằng fixtures hoặc `Mode=Fake` trên DEV có cấu hình. Ghi rõ trạng thái trong handoff, chuyển Real để nghiệm thu, không tính test giả là đã ghép hệ.
