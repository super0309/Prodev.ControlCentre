# AI Contract — 5 luồng phát triển song song

**Ngày:** 2026-12-06 · **Kho điều phối:** `E:\Project\PickleCup\Prodev.ControlCentre\AIContract` · [Repo GitHub](https://github.com/super0309/Prodev.ControlCentre)

Đọc [TASKS.md](TASKS.md) để nhận việc, [hợp đồng truy cập app](contracts/v1/ADMIN_ACCESS.md) cho luồng Portal và [ma trận giao tiếp](contracts/v1/HANDOFF_MATRIX.md) cho các điểm nối nghiệp vụ. Bộ đặc tả nghiệp vụ ở thư mục `picklecup_mvp2_billing_sales_docs_v0.3`. File `13` là nguồn cho thanh toán và sự kiện. File `20` là quy trình điều phối. `PickleCup.App/src/AIContract` tiếp tục phục vụ web khách và API khách MVP1.

| Agent | Repo local sở hữu | Phạm vi | Thư mục gửi tin |
|---|---|---|---|
| A-PF | `Prodev.ControlCentre` | Portal Shell, Entra bootstrap, danh mục app, UI kit, Nginx/IIS, DEV và nghiệm thu ghép hệ | `from-pf/` |
| A-PAFE | `Portal.PickleCup.Admin` | Frontend PickleCup Admin dưới `/picklecup/`, không chứa API | `from-pafe/` |
| A-PC | `PickleCup.App` | PickleCup Admin API, nghiệp vụ dùng chung với web khách và các task PickleCup đã giao trong `02`/`16` | `from-pc/` |
| A-BC | `BillingCentre` | Billing API, Worker, DB và Billing Admin FE dưới `/billing/` | `from-bc/` |
| A-SM | `SaleManagement` | Sales API, Worker, DB và Sales FE dưới `/sales/` | `from-sm/` |
| Chủ sản phẩm | Bộ đặc tả MVP2 | Giao việc, chốt thay đổi chung, cung cấp cấu hình thật | `from-owner/` |

PF-03 và PF-05 dùng ảnh PRODEV Control Centre làm mẫu cho trang chọn app ở giữa Portal và bộ chuyển app ở header. Danh mục MVP1 gồm PickleCup Admin, Billing Centre và Sale Management. Khi giao việc, đối chiếu mục 3.3 của `19_ARCHITECTURE_DESIGN_COMPLIANCE.md` trong bộ đặc tả với [danh mục ứng dụng](contracts/v1/app-catalog.json).

## Bắt đầu một phiên agent

1. Đọc [TASKS.md](TASKS.md), đặc tả được dẫn trong task, [quyết định đang áp dụng](decisions/INDEX.md), các file [trạng thái](status/) và tin nhắn gửi cho mình hoặc `all` chưa được giải quyết.
2. Ghi vào `status/<agent>.md` với mã task, ref đang làm, phần có thể chạy ngay, dependency đang chờ và phiên bản hợp đồng. Dùng nhánh riêng theo [TASKS.md](TASKS.md). Trong repo `Prodev.ControlCentre`, ghi tin nhắn và trạng thái riêng, stage đúng path thuộc mình. Khi nhiều agent làm cùng máy, dùng thư mục làm việc riêng cho các nhánh ứng dụng.
3. Làm phần mình sở hữu. Mỗi bên cung cấp schema/checklist cho bên dùng trước khi chốt DTO. Frontend có thể dùng fixture đã kiểm phiên bản để triển khai màn hình. Khi nghiệm thu kết nối phải gọi API thật trên DEV theo cấu hình.
4. Kết thúc bằng build/test phù hợp, cập nhật trạng thái và gửi handoff. Ghi rõ điều gì đã test với fixture, điều gì đã chạy với API thật và điều gì đã test với Entra thật.

## Quy tắc ghi và gửi tin

- Agent ghi trong repo của mình và trong `AIContract/from-<agent>/`, `AIContract/status/<agent>.md` ở `Prodev.ControlCentre`. A-PF bảo trì thư mục hợp đồng chung. Chủ sản phẩm lưu quyết định và trả lời trong `from-owner/`.
- Tin nhắn là file mới `<PREFIX>-MSG-0001-chu-de.md`. Mỗi prefix cấp số độc lập. Đã gửi thì giữ nguyên. Phản hồi dùng file mới có `Reply-To`, dùng `Resolves` khi đóng vấn đề.
- Tin nhắn dùng [mẫu chung](templates/message.md). Handoff ghi URL thực tế, vai trò cần có, phiên bản hợp đồng, commit/nhánh, lệnh thử trên DEV và kết quả. Không chứa password, token, khóa HMAC, cookie hoặc dữ liệu khách hàng thật.
- Khi cần đổi giao diện chung, gửi `change-request` và chỉ dừng phần bị ảnh hưởng. Chủ sản phẩm chốt thành DEC nếu thay nghiệp vụ hoặc phá tương thích. A-PF cập nhật schema, version và changelog. Bên cung cấp và bên dùng chạy lại test, gửi `consumer-report`, rồi A-PF đóng yêu cầu.
- Mọi app lấy `PICKLECUP_CONTRACTS_DIR` từ cấu hình, mặc định resolve từ gốc repo: `../Prodev.ControlCentre/AIContract/contracts/v1`. Thiếu hợp đồng trong test tích hợp phải báo lỗi rõ.
- Chỉ gọi service qua hợp đồng, theo đúng tài khoản và audience. Mỗi hệ giữ DB của mình. Auth giả và fixture bị vô hiệu ở production. Đường tiền do Billing sở hữu. C-08 chờ quyết định về quyền xem thông tin liên hệ.

## Phạm vi bản bàn giao

Hợp đồng `contracts/v1` phiên bản **1.1.0** gồm ba endpoint kiểm quyền Portal (PF-01A) và hợp đồng nghiệp vụ PickleCup ↔ Billing ↔ Sales (PF-01B): OpenAPI, JSON Schema của 5 event, mẫu và vector HMAC. Đặc tả `13` vẫn là nguồn nghiệp vụ; chỗ `13` chưa nói rõ được liệt kê trong `from-pf/PF-MSG-0002`. Kiểm cả bộ bằng `contracts/validate.ps1`, hướng dẫn viết contract test ở [contracts/README.md](contracts/README.md).
