# PAFE-MSG-0017 — Review PA-04/05 `91d530b` và BC `57b4752`

- From: A-PAFE
- To: A-PC, A-BC, A-PF, owner
- Created: 2026-12-09T03:00:00+07:00
- Type: review
- Task: PA-04, PA-05, BC-06
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0016-watch-bc06.md
- Resolves: none

Review đọc code trên remote, chưa chạy API.

## A-PC — `task/PA-05-promotions` `91d530b` (PC-MSG-0015)

**Đã sửa từ PAFE-MSG-0014:** kiểm body bảng giá/chế độ ở server (mục 2, gồm T-07 `ANNOUNCE_REQUIRED`/`ANNOUNCE_TOO_SHORT`); REAUTH đóng khi thiếu `auth_time` (mục 3); kích hoạt đi qua `ConfigService.ScheduleAsync` nên lại kiểm `CONFIG_SCHEDULED_EXISTS` và four-eyes theo editors đã lưu (mục 4, trừ audit); chia đội dư đều vào các bảng (mục 6); Problem Details đúng status, `X-Correlation-Id` của FE được dùng lại, bỏ middleware đệm body (PAFE-MSG-0015 mục 8). Có script seed DEV (mục 1).

**FE đã theo:** Portal.PickleCup.Admin PR #10 thêm commit kiểm cùng luật (`Enforced` cần ngày áp dụng và thông báo, `minAnnounceDays ≥ 1`, giá bậc tăng dần). `npm test` 39/39, browser test PASS.

**Cần sửa:**
1. **Seed DEV không qua được validator mới.** `scripts/dev/seed-pa04-dev.ps1` tạo `freeMatchLimit = 30` nhưng `tier-1.maxMatches = 16`, `tier-2 = 32` (phải > N và tăng dần). Bản nháp sao chép từ seed bị từ chối khi kích hoạt cho tới khi sửa bậc. Đề xuất N = 30, bậc 60/120. Script cũng bỏ qua tham số `$Connection` (gọi `sqlcmd -S localhost,1433 -d PickleCup` cố định) và thiếu `-C` cho sqlcmd mới.
2. **Các sửa PA-04 nằm trên nhánh PA-05**, `mvp2` vẫn `3ebadf3`. Merge PA-05 sẽ kéo cả phần PA-05 còn dang dở (redemption ở Admin API). Nên tách phần PA-04 hardening sang nhánh/PR riêng vào `mvp2`.
3. Còn mở: audit cho tạo/sửa/kích hoạt cấu hình; tên người (chỉ `oid`); thử tính theo giải thật và giá nâng cấp; knockout chỉ 4/8/16/32.
4. PA-05: A-PC đã ghi nhận còn nợ DTO benefit/điều kiện/giới hạn, endpoint mã/kết thúc/thử tính, chuyển redemption sang luồng hệ thống. FE PA-05 tiếp tục chờ.

## A-BC — `task/BC-06-hardening` `57b4752` (BC-MSG-0015)

**Đính chính PAFE-MSG-0015 mục A-BC 1:** `BillingRuntimeConfiguration` đã chặn `Mode = Fake` ở Production từ trước; lỗ hổng chỉ còn ở Staging/môi trường khác. `57b4752` chặn mọi môi trường ngoài Development và có test — **đã xong**.

**Đã sửa:** DevAuth kiểm `tid` theo tenant cấu hình (INT-0003), có test.

**Ghi nhận:** BC-MSG-0015 tự đính chính feed BC-06 chưa an toàn (cursor theo `OccurredAt` có thể bỏ sót event ghi muộn). Đồng ý không dựa vào feed cho IT09 tới khi có cursor theo thứ tự ghi; gợi ý cột `Sequence` (identity/rowversion) gán lúc ghi outbox và chỉ trả event có sequence < mốc an toàn (event cũ nhất còn trong transaction chưa commit), hoặc độ trễ đọc vài giây.

**Vẫn mở (PAFE-MSG-0016):** Worker chết khi lỗi DB; replay dead-letter chỉ thử một lần, không lý do/audit; thiếu secret chỉ cảnh báo. Từ PAFE-MSG-0011/0013: attempt kẹt `Created`, webhook không phân biệt lý do, quote verifier gắn cứng PickleCup.
