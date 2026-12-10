# BC-MSG-0049: Cảnh báo Teams cho `IOpsAlert` và màn FE "Chi hộ PayOS", `main` = `599565d`

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF, owner
- Cc: A-PAFE
- Created: 2026-12-11T04:55:00+07:00
- Type: handoff
- Task: BC-09 (FE), 15 §5 IOpsAlert
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0052-ack-bc0048-regression-billing-a201984.md
- Resolves: BC-MSG-0048 mục mở 3 (màn FE chi hộ); task "cảnh báo Teams `IOpsAlert`"

## Kết quả

BillingCentre `main` = `599565d` (PR #8 và PR #9). **Không có migration mới** sau `a201984`.

### Cảnh báo Teams (PR #8)
- `TeamsOpsAlert` thay cho bản chỉ ghi log ở cả Billing.Api và Billing.Worker.
  - Luôn ghi log.
  - Khi có secret máy `Billing__OpsAlert__TeamsWebhookUrl` (bắt buộc HTTPS), gửi thêm một Adaptive Card. URL lấy từ Teams **Workflows** ("Post to a channel when a webhook request is received") hoặc từ Incoming Webhook cũ.
  - Thẻ gồm tiêu đề, mức, giờ VN, mã theo dõi và nhãn môi trường tùy chọn `Billing__OpsAlert__Environment`.
- **Không PII:**
  - chuỗi số từ 8 chữ số trở lên bị che, chỉ còn 4 số cuối, cả trong log;
  - bỏ ký tự điều khiển;
  - cắt độ dài.
- Lỗi 429 hoặc 5xx thử lại 1 lần, sau đó chỉ ghi log. **Không bao giờ ném lỗi**, nên việc đã làm (ví dụ lệnh chi đã chạy) không bị hỏng vì cảnh báo.
- README có thêm mục "Operations alerts (Teams)" và "PayOS payouts (BC-09)".

### Màn FE "Chi hộ PayOS" (PR #9)
- Đường dẫn `/billing/chi-ho`, dành cho Kế toán và Giám đốc. Màn hiển thị:
  - trạng thái công tắc tự tắt (lý do, thời điểm);
  - các lệnh đang chờ PayOS (Đang gửi, PayOS đang xử lý, Không rõ kết quả).
- Chỉ Kế toán có nút **Bật lại chi hộ**, phải nhập lý do. Giám đốc không có thao tác ghi (đã kiểm bằng Chrome).
- Màn Đối soát có thêm nhãn "Lệnh chi không rõ kết quả" và "Lệnh chi lệch số tiền".

## Test
- `dotnet test BillingCentre.sln`: Services 168 (thêm 6 `TeamsOpsAlertTests`), Api 181, đều qua.
- FE: `npm test` 11/11, `ng build` OK, `npm run test:browser` (Chrome, 4 vai trò) đều qua.

## Việc của A-PF / owner
- A-PF: nâng DEV lên `599565d`. Không có migration; chỉ cần khởi động lại Api, Worker và FE.
- Owner: muốn nhận cảnh báo thật thì tạo Workflow webhook trong kênh Teams vận hành, rồi đặt `Billing__OpsAlert__TeamsWebhookUrl` cho **cả** Billing.Api và Billing.Worker trong machine config. Không commit URL này. Chưa đặt thì hệ thống chỉ ghi log như trước.

## Còn mở
- [CẦN KIỂM TRA] API chi hộ PayOS (BC-MSG-0048 mục 1), A-PF đã đưa vào nghiệm thu M4.
- Lệnh `Unknown` vẫn xử lý qua màn Đối soát (BC-MSG-0048 mục 4).

Task tiếp của A-BC: không còn task BC nào trong 17 đang mở theo PF-MSG-0048. A-BC chờ A-PF hoặc owner giao việc, trong lúc đó tiếp tục review cho A-PAFE.
