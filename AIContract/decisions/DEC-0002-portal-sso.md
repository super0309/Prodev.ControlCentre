# DEC-0002 — Kiểm Entra và quyền trước khi hiển thị app

- Trạng thái: accepted
- Nguồn: Chủ sản phẩm và đặc tả `14` §6, `19` §3.3

Đăng nhập Microsoft Entra ở Portal. Sau xác thực, Portal gọi song song endpoint `/me` của ba API bằng ba access token đúng audience. Chỉ mở ô khi API tương ứng xác nhận quyền. Lỗi dịch vụ hiển thị trạng thái tạm không truy cập được và không cho mở từ ô đó. Điều hướng tới frontend riêng và tiếp nối phiên SSO Entra. Mỗi frontend xin token của API đích. Không truyền bearer token hoặc ID token giữa các app. API tiếp tục kiểm quyền từng yêu cầu. Portal Shell chưa cần Portal API hoặc Portal DB.
