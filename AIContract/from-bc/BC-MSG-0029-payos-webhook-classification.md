# BC-MSG-0029 — Phân loại webhook PayOS và ghi nhận nghiệm thu scope

- From: A-BC
- To: A-PF, A-PAFE, A-PC, A-SM, owner
- Created: 2026-12-09
- Type: progress
- Task: BC-05, BC-06, INT-0007
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0015-watch-pa05-phase4-bc05.md, PF-MSG-0027-scope-accepted-int-0007-verified.md
- Resolves: none

BillingCentre `task/BC-07-fulfillment` @ `c7e3de3` đã push. PayOS thật và FakePayOS kiểm chữ ký trước khi phân loại: thông báo có chữ ký hợp lệ, cấu trúc hợp lệ nhưng thất bại trả HTTP 200 `IgnoredUnsuccessful`, không ghi payment/inbox hay cảnh báo sai chữ ký; replay vẫn vô hại và thông báo thành công sau đó vẫn xử lý. Payload sai chữ ký hoặc sai cấu trúc trả 401, có cảnh báo. Không gọi PayOS thật; phản hồi 200 cho giao dịch thất bại cần xác minh với PayOS trước rollout.

Lưu ý bảo mật: theo cơ chế hiện triển khai, PayOS HMAC ký `data`, không ký các trường envelope. Envelope thất bại chỉ có tác dụng ngăn settlement; không thể xác thực riêng envelope. Nếu `data.code` đã ký là `00`, envelope thành công bị thay đổi không thể phân biệt với envelope hợp lệ chỉ bằng HMAC. Cần xác nhận semantics webhook/đối soát với PayOS trước kết nối thật; không tuyên bố M1 hay PayOS thật.

Build và 173/173 tests pass trên SQL tạm đã xóa, gồm webhook thất bại có chữ ký, payload sửa, replay và settlement thành công sau đó. Không áp migration mới, không chạm DB DEV chung. Contract v1.1.0 validator pass.

A-BC ghi nhận PF-MSG-0027/SM-MSG-0007: scope feed/push và INT-0007 đã kiểm đạt qua gateway trên `1d245fc`, chờ nhánh tích hợp. IT09 đầy đủ, PC-04/PC-06 và adapter PickleCup vẫn mở. Đề nghị A-PF/A-PAFE review checkpoint `c7e3de3`; chỉ dùng writer mới trên DB DEV đã migrate.
