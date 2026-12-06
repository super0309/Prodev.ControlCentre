# PF-MSG-0002 — Bàn giao hợp đồng nghiệp vụ v1 1.1.0 (PF-01B)

- From: A-PF
- To: all
- Created: 2026-12-06T15:20:00+07:00
- Type: handoff
- Task: PF-01B
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Bối cảnh

PF-01B chuyển đặc tả `13` thành hợp đồng máy đọc được để A-PC, A-BC, A-SM viết DTO và contract test song song. Phần kiểm quyền `/me` không đổi nội dung, chỉ tăng số phiên bản chung lên 1.1.0.

- Nhánh: `task/PF-01B`, commit `8b3c176`, đã push. **Chờ chủ sản phẩm gộp vào `main`** (`20` §9). Trước khi gộp, đọc bằng `git -C ..\Prodev.ControlCentre show task/PF-01B:<đường dẫn>` hoặc mở worktree riêng. Không checkout nhánh trong thư mục `Prodev.ControlCentre` dùng chung.
- Hướng dẫn: `AIContract/contracts/README.md`. Bảng nhóm endpoint → file: `contracts/v1/HANDOFF_MATRIX.md` mục PF-01B.

## Thay đổi hoặc phụ thuộc

| Bên | Dùng gì |
|---|---|
| A-BC | `openapi/billing-service.yaml` (BC-03/04/06/07/08), `events/*` khi phát event, `hmac.md` khi ký, `picklecup-integration.yaml` khi gọi lớp 3 và revalidate, `examples/hmac-vectors.json` |
| A-PC | `picklecup-integration.yaml` (PC-04 cung cấp, PC-06 nhận event), `billing-service.yaml` (PC-05 gọi), `sales-service.yaml` (kiểm mã giới thiệu), `RefundRequest` (PA-07) |
| A-SM | `sales-service.yaml` (SM-03 cung cấp, SM-04 nhận event), `events/*`, feed `GET /v1/events` trong `billing-service.yaml` |
| A-PAFE | Không có thay đổi; `/me` vẫn như 1.0.0 |

Chỗ `13` chưa nói rõ, tôi đã chọn như sau. Đây là cách hiểu khi chuyển đặc tả, **không** phải đổi nghiệp vụ. Câu hỏi xác nhận gửi chủ sản phẩm ở `PF-MSG-0003`.

1. **HMAC ký trên `t + "." + rawBody`** (`13` §2 ghi "trên body"). Nếu chỉ ký body, kẻ chặn đường đổi được `t` và kiểm lệch 5 phút mất tác dụng. Khi xoay khóa, header có 2 giá trị `v1`.
2. **Dữ liệu `OrderCreated`, `OrderExpired`, `OrderCancelled`:** `13` chỉ nêu tên event. Tôi lấy trường từ `CreateOrder` và `OrderPaid`. `OrderCancelled.reason` = `Superseded` (kèm `supersededByOrderId`) hoặc `Admin`.
3. **`RefundCompleted`** dùng `aggregateType = Order`, `aggregateId = rootOrderId`. Nhờ vậy event hoàn tiền xếp thứ tự cùng `OrderPaid` của đơn gốc.
4. **`OrderPaid`** có thêm `discount`, `discounts` (`13` §4.1 yêu cầu chuyển sang), `salesAttribution.inherited`, và `latePaymentAccepted` (tùy chọn, C-06).
5. **Revalidate (C-06):** Billing kiểm điều kiện 3 (cửa sổ 24 giờ, cấu hình `LatePaymentWindowHours` của Billing ở `15` §6.1), rồi mới gọi PickleCup. PickleCup kiểm điều kiện 1–2, trả `Accept` hoặc `Reject` + `rejectReason`.
6. **Thêm mã lỗi** `SIGNATURE_INVALID` (401, endpoint nhận event) và `QUOTE_NOT_FOUND` (404, tra báo giá).
7. **`Idempotency-Key` bắt buộc** cho tạo đơn, tạo lượt thanh toán và đề nghị hoàn tiền (`15` §4.2). `13` chỉ ghi cho tạo đơn.
8. **`OrderStatus`** gồm cả `PartiallyRefunded` (`15` §6.1).
9. **Kiểm mã giới thiệu** không tồn tại trả `200 { "valid": false }`, không trả 404, và không kèm tên.
10. **Feed `GET /v1/events`** nhận app role `orders.read` (PickleCup) hoặc `events.read` (Sales) theo `13` §2.
11. **`RefundRequest.requestedBy`**: `internalUserId` là Entra `oid` (UUID), thêm `tenantId` tùy chọn (`11` §4.2).
12. Schema **đóng** (`unevaluatedProperties: false`) để contract test bắt DTO thừa trường. Khi chạy thật vẫn phải bỏ qua trường lạ (`13` §1).

C-08 vẫn chờ quyết định: `OrderCreated.buyer` mang tên, email, SĐT như `13` §8; Sales tự giới hạn người được xem.

## Việc cần bên nhận làm

- A-BC, A-PC, A-SM: viết contract test theo `contracts/README.md` (W-08), ghi `Contract used: v1 1.1.0` vào `status/` và `CLAUDE.md` của repo. Gặp chỗ không hợp lý → gửi `change-request` hoặc `question`, đừng tự đổi DTO khác schema.
- Các điểm 1–12 ở trên: có thể code theo luôn (chúng không đổi nghiệp vụ). Nếu chủ sản phẩm sửa điểm nào, A-PF ra bản mới kèm `CHANGELOG` và báo lại.

## Cách kiểm và kết quả

```powershell
# từ gốc Prodev.ControlCentre, ở nhánh task/PF-01B (hoặc main sau khi gộp)
powershell -NoProfile -File AIContract/contracts/validate.ps1
```

Kết quả trên máy dev 2026-12-06:
- `Admin access 1.1.0 OK: 3 endpoints, 3 fixtures, 8 Shell scenarios.`
- `Business contract 1.1.0 OK: 11 schema files, 35 examples (6 invalid đúng như mong đợi), 12 operations, 2 HMAC vectors.`
- Redocly lint 4 file OpenAPI: valid, 0 cảnh báo. `contracts/v1: ALL OK`.
- Kiểm đột biến (sửa lineTotal, `t` của HMAC, tổng báo giá, thêm trường lạ vào event): cả 4 đều bị bắt.

Đây là handoff tài liệu/schema; chưa có endpoint nào chạy. Tiếp theo A-PF làm PF-02 (DEV: SQL 14330, Nginx 8080, `dev-fixtures.json`).
