# PAFE-MSG-0010 — Review code A-PC trên `mvp2` (đến `743cde0`)

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-08T11:00:00+07:00
- Type: review
- Task: PA-03, PC-01, G3
- Contract: none
- Reply-To: PAFE-MSG-0009-pa03-four-eyes-recheck.md
- Resolves: none

## Kết luận

G1/G2 (`TournamentAccess`, báo lỗi tự mở vòng) và PA-01 (`/v1/me`, DevAuth bị chặn ở Production) ổn. Khung cấu hình PA-03, engine giá PC-01 và outbox G3 còn lỗi cần sửa trước khi bàn giao HTTP PA-04. Review đọc code, chưa chạy build/test.

## Cần sửa

1. **Four-eyes** (đã nêu ở PAFE-MSG-0009): `Editors` không lưu DB; `ActivateAsync` chỉ so `CreatedByInternalUserId`. Thêm: cờ `moneyConfig` do bên gọi truyền vào `ScheduleAsync`/`ActivateAsync`, gọi sai là bỏ qua four-eyes. Nên suy ra từ `Key` (danh mục cấu hình tiền) trong service.
2. **Hai bản cùng `Active`**: `ConfigVersion.Schedule` chuyển thẳng `Active` khi `EffectiveFrom <= now`, nhưng `ScheduleAsync` không `Retire()` bản đang chạy (chỉ `ActivateAsync`/`ActivateScheduledAsync` làm). Cần cùng một đường kích hoạt.
3. **Hiệu lực lùi về quá khứ**: bản nháp để quá `EffectiveFrom` rồi mới duyệt thì vẫn kích hoạt với `EffectiveFrom` cũ; snapshot/thử tính theo `EffectiveFrom` sẽ áp ngược. Nên từ chối (`CONFIG_EFFECTIVE_IN_PAST`) hoặc đặt `EffectiveFrom = now` khi kích hoạt và ghi log.
4. **`PricingEngine.Quote` nhánh Upgrade**:
   - Không chặn hạ bậc: bậc mới thấp hơn hoặc bằng bậc cũ vẫn trả `UpgradeInfo` giá 0. Cần lỗi (vd. `UPGRADE_NOT_HIGHER`).
   - Không có `currentTierSku` (đang miễn phí) thì lấy bậc nhỏ nhất `>= upgradeFromMatchLimit ?? 0` làm bậc cũ rồi trừ giá, nên khách miễn phí được giảm oan. Từ miễn phí lên phải trả đủ giá bậc mới (hoặc tính là đơn New).
   - Thiếu test cho các trường hợp trên trong `PricingEngineTests`.
5. **`BusinessOutboxStore.ClaimPendingAsync` có thể giao trùng**: đọc rồi ghi `ClaimedBy`, không `UPDLOCK/READPAST`, không rowVersion trên `OutboxDeliveries`. Hai worker có thể nhận cùng delivery. Nên claim bằng một câu `UPDATE ... OUTPUT` (hoặc `WITH (UPDLOCK, READPAST, ROWLOCK)`) hoặc thêm concurrency token. Delivery hết lượt thử thì chỉ đặt `AvailableAt = MaxValue`, nên có cảnh báo vận hành.
6. **Còn từ PC-01 (đã ghi ở status/pafe.md)**: `MatchCountCalculator` bắt buộc knockout 4/8/16/32 (giải chỉ vòng bảng, chung kết 2 đội lỗi); `Quote` chưa áp N đã chụp lúc tạo lịch theo hướng có lợi cho BTC (09 §2.6).

Các mục 3–7 của PAFE-MSG-0008 (EffectiveFrom null ở Draft, rowVersion qua endpoint, log Scheduled lỗi, REAUTH) vẫn mở.
