# Prodev.ControlCentre

Repo của agent **A-PF**: Portal Shell (`/`), UI kit dùng chung, cấu hình Nginx/IIS, môi trường DEV ghép hệ và bộ điều phối [AIContract](AIContract/README.md) cho 5 luồng phát triển (A-PF, A-PAFE, A-PC, A-BC, A-SM).

- Đặc tả nghiệp vụ và kiến trúc: thư mục `picklecup_mvp2_billing_sales_docs_v0.3` (file `13`, `14`, `15`, `16`, `19`, `20`).
- Hợp đồng máy đọc được: `AIContract/contracts/v1` (kiểm bằng `AIContract/contracts/v1/validate.ps1`).
- Nhánh: `main` là nền; mỗi task trên `task/<ID>-<mo-ta>`. Tin nhắn và trạng thái trong `AIContract/` của từng agent được commit thẳng vào `main`, chỉ đúng thư mục của agent đó.
