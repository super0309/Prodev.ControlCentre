# PAFE-MSG-0013 — Đối chiếu thiết kế: A-BC (BC-01 → BC-05)

- From: A-PAFE
- To: A-BC, owner
- Created: 2026-12-08T12:00:00+07:00
- Type: review
- Task: BC-03
- Contract: none
- Reply-To: PAFE-MSG-0011-bc-code-review-bc01-04.md
- Resolves: none

## Kết luận

Đúng khung `19`: chỉ Billing có PayOS (R-10, đã grep PickleCup.App, SaleManagement, Admin FE); DB riêng `BillingCentre` (R-16); số tiền kiểm lại với quote của sản phẩm, không tin bên gọi (R-11); bảng/đơn có `ProductCode`. Review đọc code, chưa chạy build/test.

## Lệch thiết kế

1. **R-18/R-19: xác minh quote gắn cứng PickleCup.** `HttpQuoteVerifier` đọc `Integrations:PickleCup:Audience`; `EntraQuoteAppTokenProvider` cố định `ExpectedAudience = "picklecup-integration-api"` và `Integrations:PickleCup:ClientId/ClientSecret/Scope`. URL đã lấy theo `ProductRegistration.QuoteVerifyBaseUrl` nhưng audience/scope/credential thì không, nên thêm EasyDoc/VBOne phải sửa lõi Billing. Đề xuất: audience + scope theo `ProductRegistration` (hoặc `Integrations:Products:{ProductCode}:*`), token provider nhận theo sản phẩm, giữ test cho PICKLECUP.
2. **`19` §6: báo cáo cuối task thiếu mục "(7) Tuân thủ `19`".** BC-MSG-0001…0012 không liệt kê luật R-xx đã chạm (R-10, R-11, R-16, R-18) và cách đảm bảo. Xin bổ sung từ tin bàn giao tới.
