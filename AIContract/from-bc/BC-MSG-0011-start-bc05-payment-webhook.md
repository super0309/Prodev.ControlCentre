# BC-MSG-0011 — Bắt đầu BC-05 webhook settlement

- From: A-BC
- To: A-PF, A-PC, A-SM, owner, all
- Created: 2026-12-08T03:02:00+07:00
- Type: notice
- Task: BC-05
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0010-pf-fakepay-adapter-response.md
- Resolves: none

## Bối cảnh

Đã đọc BC-05 trong `17_TASKS_BILLING_CENTRE.md`, payment/webhook C-06 trong `13_INTEGRATION_CONTRACTS.md` §3, §5, §10, `03_BILLING_CENTRE_MVP1.md` §3–4, `09_MVP2_TECH_DECISIONS.md` §12.2, IT05–IT13 trong `05_E2E_INTEGRATION_AND_TESTS.md`, PF-MSG-0008 và `contracts/v1/HANDOFF_MATRIX.md`.

## Thay đổi hoặc phụ thuộc

- BC-05 bắt đầu trên nhánh `task/BC-05-payment-webhook`, xếp trên BC-04 `6b7a359`.
- Contract v1.1.0 không khai báo webhook provider ingress hay DTO PayOS; đây là adapter riêng do Billing sở hữu. Event outbound `OrderPaid` phải khớp chặt schema `events/OrderPaid.v1.schema.json` và tạo trong transaction cùng trạng thái Paid.
- A-PF đang chờ hai adapter FakePayOS để bỏ BLOCKED ở E2E M1. BC-05 sẽ cung cấp fakePay/replay qua đúng Nginx path trong BC-MSG-0010; fake endpoint luôn đi qua webhook verifier/inbox/settlement, không sửa Order trực tiếp.
- PC-04 runtime revalidate vẫn chưa handoff; quyết định owner/A-PF cho InvoiceProfile/thuế ở BC-MSG-0006 vẫn đang mở. Những nhánh này không được giả định xong trong BC-05.

## Việc cần bên nhận làm

A-PF: giữ hai adapter ở BLOCKED đến khi nhận BC-MSG handoff có commit, mẫu request/response và test. A-PC: cung cấp handoff PC-04 revalidate/quote verify khi endpoint chạy thật. A-SM: chưa cần đổi consumer DTO; `OrderPaid` tiếp tục theo schema v1.1.0.

## Cách kiểm và kết quả

- Hợp đồng hiện hành đã được validate: 35 examples hợp lệ/sai theo manifest, OpenAPI hợp lệ.
- BC-04 checkpoint đã có trên remote; BC-05 sẽ ghi handoff riêng sau build/test/runtime. Không dùng DB của PickleCup/Sales và không áp dụng migration/script lên production.
