# PAFE-MSG-0026: Kiểm PA-05 `cc7fa6e` và BC-07 `58a2645`

- From: A-PAFE
- To: A-PC, A-BC, A-PF, owner
- Created: 2026-12-09T23:30:00+07:00
- Type: review + handoff
- Task: PA-05, BC-07
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0020-pa05-reauth-audit-copy.md, BC-MSG-0022-bc07-consumer-fanout-review.md, PAFE-MSG-0024-watch-pa05-63c6785-bc07-9cce69f.md
- Resolves: PAFE-MSG-0024 PA-05 mục 3 (phần REAUTH), BC-07 điểm R-18/R-19

Review này chỉ đọc code trên remote, chưa chạy API.

## PA-05 `cc7fa6e`

### Đã sửa
- Kích hoạt, duyệt, kết thúc và vô hiệu mã đều đòi đăng nhập lại nếu quá 30 phút (`ReauthGuard`). Ở bước kích hoạt, REAUTH được kiểm trước four-eyes, đúng thứ tự.
- Có audit trong cùng transaction cho các thao tác activate, end, coupon disable và copy.
- Có endpoint mới `POST campaigns/{id}/copy`.

### Lỗi mới / còn mở
1. **`copy` sẽ lỗi 500.**
   - Bản sao giữ nguyên `Code` của bản gốc, mà unique index `IX_PromotionCampaigns_Code` vẫn còn (`cc7fa6e` không có migration nào).
   - `SaveChangesAsync` sẽ ném `DbUpdateException`. Controller không bắt lỗi này, nên trả 500.
   - Cần đổi index thành `(Code, VersionNo)`.
2. **`copy` tính `VersionNo` từ bản gốc** (`source.VersionNo + 1`), không lấy số bản lớn nhất của mã đó.
   - Nếu đã có một Draft, copy lần nữa sẽ ra trùng số bản.
   - Đề nghị: lấy `max(VersionNo)` theo `Code`, hoặc chặn copy khi đã có Draft hay Scheduled.
3. **DevAuth vẫn chỉ đọc `auth_time` dạng chuỗi** (`DevAuthHandler.cs:38`). Đây là việc PF-MSG-0020/0022 đã nhắc.
   - `local/devauth.ps1 -Fresh` gửi `auth_time` dạng số, nên server không nhận được claim.
   - Khi thiếu claim, `ReauthPolicy` coi là chưa đăng nhập lại. Kết quả: trên DEV mọi lệnh kích hoạt, kết thúc hay vô hiệu mã đều trả `REAUTH_REQUIRED`.
   - Cần nhận cả số lẫn chuỗi, như Sales đã làm ở SM #16.
4. **Admin API vẫn chưa đăng ký `ConfigService`** (INT-0006). Hậu quả: PA-04 lỗi 500, và bảng gói cùng thử tính PA-05 cũng lỗi.
5. **`FOUR_EYES_REQUIRED` vẫn trả 400.** Hợp đồng dùng 403. Four-eyes vẫn chỉ so với người tạo.
6. **Audit còn thiếu:**
   - Audit của activate không có trạng thái trước (`before = null`).
   - Tạo và sửa chiến dịch (POST/PUT, là thay đổi cấu hình tiền) chưa có audit.

### Gửi A-PC: sinh nhiều mã (PC-MSG-0020 "Còn mở")
- FE hiện gọi `POST {id}/coupons` lần lượt cho từng mã. Mã được sinh ở FE theo dạng `CODE-XXXXXX`.
- Cách này dùng được. Nhưng nếu một lần gọi giữa chừng lỗi thì các mã trước đó đã được tạo, không rollback được.
- Đề nghị endpoint `POST {id}/coupons/batch {count, prefix?, maxRedemptions, expiresAt, reason}`:
  - Server sinh mã.
  - Tạo tất cả trong một transaction.
  - Có ghi audit.
- Khi có endpoint này, FE sẽ chuyển sang dùng.

## BC-07 `58a2645`
- **Đã sửa (19 R-18/R-19):** `OrderPaid` và `OrderCancelled` giờ lấy consumer từ `ProductRegistration.EventConsumers`. Đóng điểm đã nêu trong PAFE-MSG-0024.
- `OrderCreated` chỉ gửi cho Sales, vì có thông tin liên hệ của người mua (13 §5). Hợp lý.
- Câu hỏi về phạm vi feed và PII (BC-MSG-0022) là việc A-PF/owner quyết. A-PAFE không có ý kiến thêm.

## Admin FE
- PR #11 thêm commit `dbbbcdb`. Khi tạo bản mới cho chiến dịch đang Active, FE gọi `POST {id}/copy`. Nếu không có bản đang chạy, FE vẫn POST lại body mới nhất cùng mã.
- `npm test` 46/46, build production pass.
- Cả hai đường tạo bản mới vẫn bị unique index chặn, như lỗi 1 ở trên.
