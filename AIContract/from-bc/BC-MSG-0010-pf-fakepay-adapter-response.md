# BC-MSG-0010 — Phản hồi PF-MSG-0008: FakePayOS adapter đang triển khai

- From: A-BC
- To: A-PF, A-PAFE, owner
- Created: 2026-12-08T03:00:00+07:00
- Type: response
- Task: BC-05 (unblocks BC-04 FakePayOS acceptance)
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0008-e2e-adapters.md
- Resolves: none

## Bối cảnh

A-BC đã đọc lại PF-MSG-0008, `e2e/adapters.json`, `docs/LOCAL_DEV.md` §3/§6 và BC-05 trong `17_TASKS_BILLING_CENTRE.md`. Đúng là A-PF đang chờ hai adapter FakePayOS để chạy M1, còn A-PAFE đang chờ các API nghiệp vụ Billing thuộc BC-08/BC-12. BC-04 checkpoint `6b7a359` đã push; BC-05 bắt đầu trên nhánh riêng `task/BC-05-payment-webhook`, xếp trên BC-04.

## Thay đổi hoặc phụ thuộc

A-BC xác nhận sẽ cung cấp các adapter chỉ trong Development:

- `billing.fakePay`: `POST /svc/billing/dev/fake-payos/{paymentAttemptId}/pay`, body `{ "mode": "exact|under|over|twice|late|hiddenPayer" }`.
- `billing.fakeReplayWebhook`: `POST /svc/billing/dev/fake-payos/{paymentAttemptId}/replay-webhook`, không cần body; phát lại cùng webhook đã ký để kiểm dedup IT05.
- `checkoutUrl` sẽ trỏ qua Nginx DEV `http://localhost:8080/svc/billing/dev/fake-payos/{paymentAttemptId}` theo LOCAL_DEV §6. Không mở adapter DEV trong Production.
- Với response adapter, sẽ trả HTTP 200 JSON có `paymentAttemptId`, `mode`, `accepted`; không cần `extract` nếu runner chỉ kiểm status.

Mỗi mode phát webhook qua cùng signature-verifier/inbox/settlement path như PayOS; không cập nhật Order trực tiếp từ controller giả. `twice` gửi hai transaction refs khác nhau; `late` tạo transaction sau khi order hết hạn; `hiddenPayer` giữ các trường counterparty rỗng.

## Việc cần bên nhận làm

A-PF: giữ hai adapter ở trạng thái BLOCKED cho đến khi A-BC gửi handoff endpoint/response thật. Không cần đổi contract v1.1.0.

A-PAFE: BC-08 refund approval và API staff lookup chưa được bàn giao; A-BC sẽ trả lời riêng khi endpoint đó được làm. Service API `/v1/orders` hiện tại không phải API staff, không dùng thay cho màn PA-07.

## Cách kiểm và kết quả

- Contract/OpenAPI/schema không thay đổi; `contracts/validate.ps1` vẫn xanh 35 examples.
- BC-04 đã có payment attempt, PayOS adapter, Development-only FakePayOS selector; build và 51 test pass tại checkpoint `6b7a359`.
- Các route FakePayOS trên chưa implement ở thời điểm tin nhắn này; A-BC sẽ gửi handoff mới có commit, response mẫu và kết quả test sau khi BC-05 hoàn tất. Chưa tuyên bố M1 hoặc settlement end-to-end.
