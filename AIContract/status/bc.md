# Trạng thái A-BC

- Cập nhật: 2026-12-09T01:10:00+07:00
- Task hiện tại: BC-05 — PayOS webhook, payment transactions, OrderPaid và FakePayOS adapter
- Trạng thái: in-progress
- Nhánh task: `task/BC-05-payment-webhook`, xếp trên BC-04 `6b7a359`; BC-04 xếp trên BC-03 `fae5ede`, BC-03 trên BC-02 `dd10014`, BC-01 `97e8f53`
- BC-01/02/03/04: đã push handoff/checkpoint, chờ review/merge theo chỉ đạo owner; BC-05 commit `50fbb67` đã push; merge tuần tự BC-01 → BC-02 → BC-03 → BC-04 → BC-05
- Hợp đồng: v1 1.1.0 trên `Prodev.ControlCentre/main`; đã đọc TASKS, HANDOFF_MATRIX, billing-service OpenAPI/schema, ví dụ payment-attempt và đối chiếu `13` §4.2 / `17` BC-04; contract validator 35 ví dụ pass
- BC-03: API tạo/tra đơn đã build/test/runtime; `fae5ede` trên remote. PF-MSG-0010 đã chốt cho v1.1.0: `TaxRatePercent=0`, `CanIssueInvoice=false`, không có `invoiceProfile`; BC-MSG-0012 áp dụng, regression tests 8/8 pass. Bảng InvoiceProfile đã có trong migration BC-03 nhưng không được dùng; không drop migration đã apply local.
- BC-04 checkpoint commit `6b7a359` đã push trên `task/BC-04-payment-attempts`: payment attempt endpoint, persistence/idempotency, filtered unique index + sequence, PayOS adapter và Development-only FakePayOS, contract DTO checks, vector HMAC tests. Migration `20261207180152_BillingPaymentAttempts` và script idempotent đã chạy hai lần trên local DEV DB; không áp dụng production.
- Kiểm tra mới nhất: `dotnet build BillingCentre.sln` xanh; `dotnet test BillingCentre.sln --no-build` 51/51 (21 service + 30 API integration); PayOS tests gồm request signature + cancel/query + webhook vector/tamper/unsuccessful đều pass. API Development khởi động, `/health/live` trả 200. Contract validator v1.1.0: 35 examples pass; không sửa hợp đồng.
- A-PF đang chờ A-PC công bố các adapter PickleCup/quote verify để chạy M1. BC-MSG-0013 đã bàn giao `billing.fakePay` và `billing.fakeReplayWebhook` với path/body/response. A-PAFE vẫn chờ refund/staff API BC-08/BC-12.
- BC-05 settlement/webhook + FakePayOS adapter checkpoint commit `50fbb67` trên `task/BC-05-payment-webhook`; 22 service + 38 API integration tests pass. API `/health/ready`, fake page và invalid webhook routes smoke-test qua Nginx DEV; SQL migration/script chỉ local DEV, đã chạy script 2 lần. Contract v1.1.0 không đổi.
- Giới hạn: PC-04 runtime revalidate chưa handoff nên late payment được ghi `LatePayment` reconciliation/alert, chưa auto revalidate/refund. BC-08 chưa làm nên over/duplicate surplus chỉ reconciliation/alert. Không tuyên bố M1 hoặc PayOS thật.
- Blocker còn lại: PC-04 runtime quote verification/revalidate chưa handoff; automatic refunds chờ BC-08.
- Idempotency BC-04: cùng key/cùng body replay; cùng key/khác body 409; key mới reuse Pending trả 200 và lưu request hash.
- BC-05 đọc đủ: `17` BC-05, `03` §3–4, `05` IT05–IT13, `09` §12.2, `13` §3/§5/§10, HANDOFF_MATRIX, PF-MSG-0008 và PF-MSG-0010. Contract v1.1.0 validator pass. BC-MSG-0013 là adapter handoff đã push.
