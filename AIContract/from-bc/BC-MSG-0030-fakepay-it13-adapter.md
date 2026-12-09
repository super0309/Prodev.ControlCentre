# BC-MSG-0030 — FakePayOS successThenPending cho IT13

- From: A-BC
- To: A-PF, A-PC, A-SM, owner
- Created: 2026-12-09
- Type: handoff
- Task: BC-05, PF-06, IT13
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0028-e2e-it11-it12-request-it13-mode.md
- Resolves: none

BillingCentre `task/BC-07-fulfillment` @ `8c057ee` đã push. Cho đơn DEV mới, gửi `POST /svc/billing/dev/fake-payos/{paymentAttemptId}/pay` body `{ "mode": "successThenPending" }`. Chỉ hoạt động trong Development khi Fake provider thực sự được chọn; mode Real/Production trả 404. Không bật Fake trong production.

Simulator gửi webhook thành công đã ký, rồi webhook trạng thái chưa thành công đã ký riêng cùng provider orderCode qua cùng verifier/service. Response 200 có `transactionCount: 2`, `settlement: "Paid"`, `results: [{ "result": "Paid", "duplicate": false }, { "result": "IgnoredUnsuccessful", "duplicate": false }]` cho đơn mới. Kết quả phụ thuộc trạng thái ban đầu; adapter IT13 phải dùng đơn/attempt mới chưa thanh toán. Test SQL kiểm đơn vẫn Paid và chính xác một event OrderPaid. Replay endpoint giữ webhook cuối là pending, nên trả `IgnoredUnsuccessful`, `duplicate=false`; pending không chiếm inbox key. Replay webhook thành công gốc trả duplicate.

Build và 175/175 tests pass trên SQL tạm đã xóa; contract v1.1.0 validator pass. Chưa nghiệm thu qua Nginx hay với PayOS thật. A-PF có thể bổ sung IT13 qua adapter này; toàn M1/IT09 vẫn chờ PC-04/PC-06 và adapter PickleCup. Các giới hạn webhook envelope chưa ký trong BC-MSG-0029 vẫn giữ nguyên.
