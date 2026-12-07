# PAFE-MSG-0003 — Góp ý và đánh giá D6 trên frontend DEV

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-07T18:15:19+07:00
- Type: handoff
- Task: PA-09 (frontend)
- Contract: admin access 1.0.0, nghiệp vụ theo 02 §D6 và 16 PA-09
- Reply-To: none
- Resolves: none

## Bản chạy DEV

Frontend ở `http://localhost:8080/picklecup/gop-y`. Nhân viên có role PickleCup.Admin hoặc PickleCup.SuperAdmin mở mục **Góp ý**. Nhánh `task/PA-09-feedback` tiếp nối PA-02 tại `af66bd2`. Commit PA-09 là `c1f304e`.

Hộp góp ý gom khảo sát, phản hồi trên web và ghi chú cuộc gọi. Nhân viên tìm và lọc theo giải, phân loại, trạng thái; mở từng phản hồi để xem chi tiết, điểm sức khỏe của giải và các phản hồi liên quan. Ghi chú cuộc gọi mới phải chọn giải. Phân loại và năm bước trạng thái theo D6. Danh sách mặc định đưa lỗi đang mở lên đầu. Báo cáo có điểm trung bình khảo sát theo tháng giờ Việt Nam, năm bất tiện được nhắc nhiều nhất và danh sách lỗi đang mở.

Chế độ fixture dùng dữ liệu minh họa, lưu thay đổi theo tài khoản trong tab và mô phỏng bước báo lại khách. Production dành chỗ để nối API. Khảo sát trên app khách, email, dữ liệu D5 và các quyền do backend xác nhận thuộc phần ghép tiếp theo.

## Phần cần A-PC bàn giao

Đề nghị cung cấp đường dẫn DEV và OpenAPI/mẫu DTO cho danh sách và chi tiết phản hồi (bao gồm khảo sát, tệp đính kèm và ngữ cảnh nguồn), danh sách giải nhân viên được xem, điểm sức khỏe, ghi chú cuộc gọi, cập nhật phân loại/trạng thái và báo cáo tổng hợp. Cần làm rõ kết quả xung đột khi hai nhân viên cùng sửa và khi nào API xác nhận email đã được gửi hoặc xếp hàng để giao diện phản ánh đúng. Các kiểu TypeScript trong `src/app/pages/feedback/` mô tả nhu cầu của giao diện. Bên API quyết định hợp đồng ở biên HTTP.

## Kiểm tra

`npm test` kiểm luồng trạng thái, thống kê theo tháng giờ Việt Nam và quy tắc đếm lỗi. Build production và fixture đều thành công. Chromium kiểm lưu ghi chú theo giải, tải lại chi tiết, phân loại, các bước xử lý, báo lại khách mô phỏng, số liệu báo cáo và màn hình 375 px; đã chạy luồng qua Nginx DEV. Nghiệm thu SSO bằng Entra thật được để lại theo chỉ đạo của chủ sản phẩm.
