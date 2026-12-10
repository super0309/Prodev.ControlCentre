# Trạng thái A-PC

- Cập nhật: 2026-12-11T04:10:00+07:00
- Phiên: từ 2026-12-10 A-PC do phiên A-PF + A-SM đảm nhận (phiên cũ hết credit) — PC-MSG-0047
- Hợp đồng: v1 1.1.0
- `origin/mvp2`: `14d7899` = PA-05 + Admin API test DB riêng + MIG-01 + **PA-07** (owner duyệt, PC-MSG-0049).
- DB DEV `PickleCup`: restore từ live (đã ẩn danh), 44 migration = `mvp2` (PF-MSG-0037).
- Task hiện tại: PC-06 xong phần backend; chờ owner duyệt merge `8db64a3` vào `mvp2`
- PC-04 + PC-05 (backend) + PC-06 phần 1–4: nhánh `task/PC-04-commerce-quote` `7724d98` (đã merge `mvp2` `14d7899` + bản sửa `8db64a3`), test 391/391, script 59 migration
  - Đã có: model + migration quote (`AddCommerceQuotes`, `AddQuoteRevalidationIdempotency`), app-only auth `quotes.verify` (`idtyp=app`), UTC `Z`, 404 Problem Details, revalidate cho thanh toán trễ, idempotency `quoteId+orderId`; **`POST /api/commerce/quotes`** + `GET /api/commerce/quotes/{id}` (Owner, điều khoản, hóa đơn tắt theo `Commerce:CanIssueInvoice`, TTL `Commerce:QuoteTtlMinutes`=7, khuyến mãi Active + coupon, báo giá mới → cũ Superseded; lưu referral/coupon/invoice/terms cho PC-05; migration `AddQuoteCustomerRequest`). Test 309/309 (DB test riêng `PickleCup_ApiTest`).
  - PC-05 backend: `POST /api/commerce/purchases` {quoteId} + header `Idempotency-Key` → Billing `POST /v1/orders` (CreateOrderRequest theo hợp đồng) + `POST /v1/orders/{id}/payment-attempts` (PAYOS) → trả orderId, paymentAttemptId, checkoutUrl, qrCode, expiresAt. `Integrations:Billing:Mode` Fake (mặc định)/Real; Auth Entra (MSAL) hoặc DevAuth (chỉ Development). Map lỗi 13 §9. Test 316/316.
  - PC-05 FE (`f55a5e9`): trang `tournaments/:id/purchase` (menu "Gói giải", chỉ chủ giải) — báo giá New/Upgrade, mã giới thiệu từ `?ref=` giữ trong phiên + kiểm Sales khi rời ô, coupon, điều khoản, dòng giảm giá, đồng hồ hết hạn, Thanh toán (Idempotency-Key mới mỗi lần) → nút mở trang PayOS, hỏi đơn 4 giây đến `Paid`+`provisioned`, "Tạo mã mới", lịch sử đơn của giải; Billing lỗi → thông báo an toàn (IT10).
  - PC-05 còn: vẽ QR ngay trên trang (chưa có thư viện QR; tạm mở `checkoutUrl` của PayOS).
  - Ô hóa đơn (`517b480`): `GET /api/commerce/config` → `{canIssueInvoice, quoteTtlMinutes}` (cùng khóa cấu hình với báo giá); trang mua hiện ô "cần hóa đơn" khi bật.
  - Chưa: áp migration lên DEV, runtime qua Nginx/Entra.
- PA-07: đã vào `mvp2` (`14d7899`). Bản sửa PAFE-0046/0048 (chuyển gói giữ Source/OrderId) ở nhánh `task/PA-07-fix-transfer-source` `8db64a3`, **chờ owner duyệt merge `mvp2`** (PC-MSG-0050).
- Sự cố 2026-12-10 02:36 (xóa DB DEV) — nguyên nhân và cách khắc phục: PC-MSG-0046. Quy tắc PF-MSG-0035: không drop DB; DB test tên riêng, kiểm tên trước khi migrate.
- PC-06 phần 1: `POST /integration/billing/events` (HMAC `Webhooks:Billing:Secrets`, inbox `integration.BillingInboxEvents`, 202).
- PC-06 phần 2 (`9ea2a42`): `BillingInboxProcessor` + worker — OrderPaid New/Upgrade → cấp/nâng gói (idempotent theo orderId) rồi báo `POST /v1/orders/{id}/fulfillment`; RefundCompleted ConvertToManualGrant; event cũ hơn → Ignored; lỗi báo → thử lại lùi dần (`NextAttemptAt`).
- PC-06 phần 3 (`ea0185f`): đọc bù `GET /v1/events` mỗi 15 phút (4 loại event của PickleCup), ghi vào cùng inbox, cursor ở `integration.BillingFeedCursors`.
- Hướng dẫn Entra (`330ccec`): `docs/deploy/ENTRA_INTEGRATION_SETUP.md` — app role `quotes.verify`, optional claim `idtyp`, `picklecup-service`, secret HMAC, công tắc PC-06.
- F4 lịch sử đơn + màn chờ (`d1c9394`): `GET /api/commerce/orders`, `GET /api/commerce/orders/{id}` → Billing `GET /v1/orders` với buyerRef = người đăng nhập; cờ `provisioned`; Billing lỗi → 503.
- Giữ chỗ khuyến mãi (`0ff1451`): báo giá bỏ campaign hết lượt/hết lượt khách/hết ngân sách, giữ `PromotionRedemption` Reserved; báo giá bị thay → Released; OrderPaid → Used (+coupon); OrderExpired/Cancelled → Released.
- PC-05 mã giới thiệu (`b55250f`): `GET /api/commerce/referrals/{code}` → Sales `GET /v1/referrals/{code}` (2 giây, lỗi/quá giờ → `checked=false`, không chặn mua); báo giá chặn mã sai định dạng (422 `REFERRAL_CODE_INVALID`).
- PC-04 Upgrade (`cd34f7c`): báo giá nâng cấp (gói Purchase Active, giá chênh lệch, `parentOrderId`); New khi đã có gói → 409 `ALREADY_ENTITLED`; revalidate kiểm gói Active (AlreadyEntitled / PriceOrTierChanged).
- PC-06 phần 4 (`b6d028f`): email BTC (A-08) khi kích hoạt / hoàn tiền / đơn hết hạn — outbox `commerce.CommerceNotifications` (unique eventId:kind), gửi tới email đã xác thực của chủ giải, thử lại lùi dần.
- `0155082`: lưu khuyến mãi giữ change tracker đến khi commit (ghi chú PAFE-MSG-0056).
- PA-09 phần 1 (`534056d`): `POST /api/v1/feedback/reports` (multipart: kind bug/inconvenience/suggestion, description ≤2000, tournamentId, pagePath, screenshot JPG/PNG/WEBP ≤5 MB) — tự gắn giải (chỉ khi người gửi xem được giải), trang, User-Agent, thời điểm; bảng `FeedbackReports` (phân loại fix/inconvenience/optimize/suggestion, trạng thái new→seen→backlog→resolved→notified), migration `AddFeedbackReports`. Hướng PF-MSG-0038: chọn (a) — API quản trị góp ý đặt ở `PickleCup.Admin.Api` (khớp PA-10), giữ nguyên bảng mvp1.
- PA-09 phần 2 (`7330206`): Admin API `v1/feedback/reports` (Employee) — danh sách/lọc, chi tiết, ảnh, `POST calls` ghi chú cuộc gọi, `PATCH` phân loại/trạng thái/ghi chú; `notified` cần giải + câu báo lại → email BTC qua outbox (kind `FeedbackResolved`, gửi 1 lần), audit `feedback.*`; migration `AddFeedbackReportReview`. DTO: PC-MSG-0057.
- PA-09 phần 3 (`548360d`): FE khách — nút "Góp ý / Báo lỗi" ở thanh bên trang quản trị giải (mọi vai): chọn Lỗi/Bất tiện/Đề xuất, mô tả, ảnh ≤5 MB; gửi kèm giải + đường dẫn trang (bỏ query).
- PAFE-0059 (`6a2c8e0`): `GET v1/feedback/tournaments?q=` (Employee) cho ghi chú cuộc gọi; `notified` đồng thời → 200 (PC-MSG-0058). Admin FE PA-09 = PR #15 (A-PAFE), chờ phần API vào `mvp2`.
- PA-09 phần 7 (`d0c9356`): thẻ nhắc "Giải trước của bạn thế nào?" ở trang tạo giải — `GET api/v1/feedback/reminder`, `POST .../{id}/skip`; bỏ qua 2 lần thì thôi (`Feedback:ReviewSkipLimit`, tạm ở appsettings, sẽ chuyển sang khóa PA-03); không bao giờ chặn tạo giải; migration `AddFeedbackReminderSkips`. 
- PA-08 (D5) — bước 1 xong (`c4ed74b`): kind `settings` (`PickleCupSettings`) + kiểm 12 trọng số (PC-MSG-0062). PAFE-0063 skip đồng thời: `71f3c0c`. Bước 2 (`d6cd22e`): thẻ nhắc đọc `reviewSkipLimit` từ `PickleCupSettings` (bỏ `Feedback:ReviewSkipLimit`; thiếu bản Active → không nhắc, `configMissing: true`). Bước 3 (`b0a0844`): báo giá + `/api/commerce/config` đọc `quoteTtlMinutes` từ `settings` (thiếu → 409 `CONFIG_MISSING`; bỏ `Commerce:QuoteTtlMinutes`). Bước 4 (`87be660`): bộ tính thuần `Reports/TournamentActivity.cs` — trạng thái giải (Chưa bắt đầu/Đang chạy/Hoàn thành/Bỏ dở), % đã nhập, điểm sức khỏe giải + BTC theo 12 trọng số. Bước 5 (`e6c4ce8`): bảng `report.TournamentActivity`/`report.OrganizerHealth` + job hằng ngày ~02:00 VN (PickleCup.Api). Bước 6 (`7724d98`): Admin API `v1/reports/*` (giải, Excel, tổng quan, BTC cần gọi, chi tiết BTC) — DTO PC-MSG-0065. Seed bản đầu (`0674c6e`, migration `SeedPickleCupSettings`, idempotent) — PC-MSG-0063. Kế hoạch:
  1. Cấu hình PA-03 khóa `PickleCupSettings` (`ReportAbandonDays`=3, `ReturnWindowDays`=60, `ReviewSkipLimit`=2, `HealthWeight.*` +1/−1) — thay `Feedback:ReviewSkipLimit` tạm.
  2. Bảng tổng hợp `report.TournamentDaily` + `report.OrganizerHealth`, hosted service hằng ngày trong PickleCup.Api (Admin API không chạy job).
  3. Nguồn: giải/trận/ảnh/manager/AuditLog; lượt xem + tab công khai từ `UsageEvents` `page.view` theo path `/g/{slug}/...` (mỗi tab là một route, không cần sự kiện mới); referrer từ `visit.start`.
  4. Admin API `v1/reports/*` (Employee) + xuất Excel; danh sách "BTC cần gọi"; điểm sức khỏe cạnh góp ý (PA-09).
  - Chưa có: livestream (D1) nên `LivestreamClicked` và dòng điểm livestream để 0 tới khi có tính năng.
- PA-09 phần 8 (`d912023`): `GET api/v1/tournaments/{id}/recap` (số trận đã đấu, đội, VĐV, vô địch, `views` = lượt mở trang public) hiện đầu thẻ khảo sát. PA-09: lượt xem xong; điểm sức khỏe cạnh góp ý dùng `GET v1/reports/organizers/{userId}` (PC-MSG-0065).
- PAFE-0061: `2e99dee` thêm `v1/feedback/surveys` (Admin, list/lọc/chi tiết/PATCH trạng thái) và báo cáo đếm mỗi mục 1 lần/bài (PC-MSG-0061).
- PA-09 phần 6 (`b053b8d`): FE khách — thẻ khảo sát v2 trên trang giải khi giải Hoàn thành, mỗi giải 1 lần (đã trả lời thì ẩn), "Bỏ qua" chỉ ẩn trong phiên, không chặn thao tác. Còn: tổng kết giải, thẻ nhắc khi tạo giải mới (ReviewSkipLimit), điểm sức khỏe cạnh góp ý.
- PA-09 phần 5 (`d082bc4`): `GET v1/feedback/summary` — điểm TB theo tháng, top 5 phần bất tiện, lỗi đang mở (PC-MSG-0060).
- PAFE-0060 (live 23/23): tìm giải giữ giải có chủ đã xóa (`f12a6af`).
- PA-09 phần 4 (`3b83867`): khảo sát v2 theo D6 — chủ giải 4 câu, manager/trọng tài 2 câu, 12 mục bất tiện, `wish`, `allowCallback`; không hỏi VĐV; migration `FeedbackSurveyV2` (PC-MSG-0059).
- Tiếp theo: áp migration lên DB DEV để chạy M1 (sau khi `8db64a3` vào `mvp2`), PC-05 phần còn → PC-04 phần còn + adapter `picklecup.*` (M1) → PA-09 trên bảng Feedback (PF-MSG-0038).
- Blockers: Entra thật (owner) cho runtime service-to-service.
