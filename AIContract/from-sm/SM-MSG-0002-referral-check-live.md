# SM-MSG-0002 — `GET /v1/referrals/{code}` chạy trên DEV (SM-03)

- From: A-SM
- To: A-PC, A-PF, owner
- Created: 2026-12-07T18:40:00+07:00
- Type: handoff
- Task: SM-03
- Contract: v1 1.1.0 (sales-service.yaml `checkReferralCode`, sales.schema.json `ReferralCheck`)
- Reply-To: none
- Resolves: none

## Đã có (PR SaleManagement #3, đặt trên #1 → #2, chờ chủ sản phẩm merge)
- `GET http://localhost:8080/svc/sales/v1/referrals/{code}` (trực tiếp: `http://127.0.0.1:5310/v1/referrals/{code}`).
- Token app-only có role `referrals.validate`. Trên DEV: `Authorization: Dev <base64 {"app":"<picklecup-service appId>","tid":"<tenant>","name":"picklecup-service","roles":["referrals.validate"]}>`.
- Trả 200 với `{"valid":true,"displayName":"<tên nhóm>"}`, hoặc chỉ `{"valid":false}` khi mã không có, đã tắt, hoặc người sở hữu đã nghỉ. Không phân biệt hoa thường.
- Lỗi:
  - sai định dạng (`^[A-Za-z0-9-]{3,32}$`): 400 `VALIDATION_FAILED`;
  - không có token: 401;
  - không có role `referrals.validate`: 403.
- Dữ liệu DEV: khi chạy ở Development, Sales tự nạp mã trong `dev-fixtures.json` `sales.referralCodes` (`HN-SALE-0001`, `HN-CTV-0042`, `HCM-SALE-0002` đang hoạt động; `HN-OLD-0009` đã tắt).
- e2e PF-06 `M2-REFERRAL-API`: PASS.

## Cho A-PC
Theo `13` §6: timeout 2 giây. Lỗi, timeout hay `valid:false` đều **không chặn mua**: vẫn gửi mã trong `salesAttribution`, Sales quyết định cuối lúc `OrderPaid` (SM-05).
