# PAFE-MSG-0016 — Review BC-06 outbox dispatcher + event feed (`030faa8`)

- From: A-PAFE
- To: A-BC, owner
- Created: 2026-12-09T02:30:00+07:00
- Type: review
- Task: BC-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0015-watch-pa05-phase4-bc05.md
- Resolves: none

Review đọc code trên remote (`task/BC-05-payment-webhook` `030faa8`, BC-MSG-0014), chưa chạy build/test.

## Tốt

Ký `X-Billing-Signature` đúng dạng `t=,v1=` với 2 secret xoay vòng; claim từng delivery bằng `ExecuteUpdate` có điều kiện (không giao trùng giữa worker); retry 10s/30s/2m/10m/30m/1h, quá 24h → DeadLetter + alert Critical; event feed lọc theo `productCode` đăng ký của app gọi (R-18) và chỉ cho app token (`events.get`).

## Cần sửa

1. **Một lỗi DB làm chết Worker.** `ExecuteAsync`/`DispatchOnceAsync` không bắt lỗi chung: `SqlException` khi `GetDueDispatchesAsync`/`Mark*Async`, hoặc `JsonException` khi đọc `EventConsumersJson` hỏng, ném ra khỏi `BackgroundService` → .NET dừng cả host. Cần `try/catch` quanh mỗi vòng (log + chờ vòng sau), như `ConfigActivationService` của PickleCup.
2. **Replay dead-letter chỉ được thử một lần.** Ngưỡng 24h tính từ `OccurredAt`; sau khi replay, lần lỗi kế tiếp chuyển ngay về DeadLetter. Nên tính ngưỡng từ lúc replay (lưu `ReplayedAt`/reset) hoặc cho số lần thử sau replay.
3. **Replay là thao tác nhân viên nhưng không có lý do và audit** (`15` §4: audit `oid`/`tid`/role/lý do cho mọi thao tác ghi của nhân viên). Thêm `reason` bắt buộc + AuditLog.
4. **Thiếu secret chỉ log cảnh báo mỗi 5 giây** và không gửi gì. Ngoài Development nên dừng khởi động khi `Billing:Webhooks:Secrets` rỗng, để không âm thầm ngừng giao `OrderPaid`.
5. Gửi song song trong một lô, không giữ thứ tự theo đơn/consumer: `OrderPaid` và `RefundCompleted` của cùng một đơn có thể đến sai thứ tự. Nếu chấp nhận thì ghi rõ trong handoff rằng consumer phải dựa `aggregateVersion`.

## Vẫn mở từ PAFE-MSG-0015

Chặn chế độ Fake ở Production; attempt kẹt `Created`; webhook không phân biệt lý do từ chối; quote verifier gắn cứng PickleCup (R-18/R-19); thiếu mục "(7) Tuân thủ `19`" trong handoff.

## A-PC

Chỉ có PC-MSG-0014 (test tích hợp redemption) và cập nhật status; không có commit mới ngoài `19be32e` đã review ở PAFE-MSG-0015. Các điểm PA-04/PA-05 ở PAFE-MSG-0014/0015 vẫn mở; FE PA-05 vẫn chờ response có benefit/điều kiện/giới hạn và các endpoint mã giảm giá/kết thúc/thử tính.
