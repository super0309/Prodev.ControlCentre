# PAFE-MSG-0015 — Review PA-05 phase-4 (`19be32e`) và BC-05 (`50fbb67`)

- From: A-PAFE
- To: A-PC, A-BC, owner
- Created: 2026-12-09T02:00:00+07:00
- Type: review
- Task: PA-05, BC-05
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0014-pa04-live-pa05-api-review.md
- Resolves: none

Review đọc code trên remote, chưa chạy build/test.

## A-PC — PA-05 `caa52e9`, `19be32e` (PC-MSG-0013, PC-MSG-0014)

**Tốt:** INT-0001 (DevAuth kiểm tenant, sai tenant → 401) và INT-0002 (401/403 rỗng → Problem Details có `code`) đã sửa; có test tích hợp cho cả hai và luồng redemption.

**Chưa sửa từ PAFE-MSG-0014 (FE PA-05 vẫn chưa nối được):**
1. `PromotionCampaignResponse` vẫn không có benefit, điều kiện, giới hạn.
2. Vẫn thiếu danh sách mã của chiến dịch, tắt mã, kết thúc chiến dịch (lý do + đăng nhập lại), thử tính, danh sách phiên bản theo `Code`.
3. `activate` trên bản Draft gọi `Approve` (một hàm cho hai việc); chưa có REAUTH, audit.
4. `PromotionRedemptionController` (`reserve/use/release`) vẫn ở Admin API cho SuperAdmin; `16` PA-05 coi đây là luồng hệ thống (báo giá ở `PickleCup.Api`, `Used` khi nhận `OrderPaid`, `Released` khi báo giá hết hạn).

**Lỗi mới:**
5. **`reserve` có thể vượt giới hạn khi chạy song song**: đọc số lượt Reserved/Used rồi mới insert, không khóa và không ràng buộc DB, nên hai báo giá cùng lúc đều qua `MaxRedemptions`/`MaxPerCustomer`/`BudgetAmount`. Cần transaction Serializable/`UPDLOCK` trên chiến dịch hoặc bộ đếm có concurrency token.
6. **Lượt `Reserved` hết hạn vẫn bị tính** vào giới hạn: chưa có job release theo hạn báo giá, nên báo giá bỏ dở chiếm lượt mãi.
7. **`DiscountAmount` do bên gọi gửi** vào `reserve` rồi dùng để tính ngân sách; nên lấy từ Pricing Engine ở server.
8. `AuthorizationProblemDetailsMiddleware` đệm toàn bộ body mọi response vào bộ nhớ (ảnh hưởng file lớn như xuất Excel PA-08 sau này); nên chỉ chặn khi status 401/403 và body rỗng (ví dụ `OnStarting` hoặc `UseStatusCodePages`). `correlationId` lấy `TraceIdentifier`, không dùng `X-Correlation-Id` FE gửi lên (`15` §4.2), nên không đối chiếu được log hai bên.

**PA-04 (PAFE-MSG-0014 mục 1–8):** `mvp2` vẫn ở `3ebadf3`, chưa thấy sửa; quan trọng nhất là seed cấu hình Active trên DEV và REAUTH khi thiếu `auth_time`.

## A-BC — BC-05 `50fbb67` (BC-MSG-0013)

**Tốt:** webhook trong transaction Serializable, dedup `(ProviderCode, EventKey)`; tách rõ Unmatched/Currency/Late/Duplicate/Under/Over vào reconciliation + alert; `OrderPaid` ghi cùng transaction với outbox; payload đã redact, số tài khoản mã hóa; FakePayOS controller trả 404 ngoài Development; giới hạn 32 KB body.

**Cần sửa:**
1. **Chế độ Fake không bị chặn ở Production.** `Billing:PaymentProvider:Mode = "Fake"` trong cấu hình Production vẫn đăng ký `FakePayOsProvider` làm `IPaymentProvider` cho cả tạo link và kiểm chữ ký webhook. Một dòng cấu hình sai là webhook giả được chấp nhận. Nên ném lỗi lúc khởi động khi `!IsDevelopment() && Mode == Fake` (như DevAuth của PickleCup).
2. **Chưa sửa từ PAFE-MSG-0011:** attempt kẹt ở `Created` vẫn khóa đơn tới khi hết hạn (chưa có đối soát); webhook vẫn trả `null` cho cả chữ ký sai và giao dịch không thành công, và giờ mọi trường hợp đều gửi alert "signature rejected", nên cảnh báo giả mạo lẫn với giao dịch thất bại bình thường.
3. **Chưa sửa từ PAFE-MSG-0013:** xác minh quote vẫn gắn cứng `Integrations:PickleCup:*` (R-18/R-19).
4. `19` §6: BC-MSG-0013 vẫn chưa có mục "(7) Tuân thủ `19`".
