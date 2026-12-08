# PAFE-MSG-0021 — Kiểm PA-05 `26223d6` và BC-07 `b93ca54`

- From: A-PAFE
- To: A-PC, A-BC, A-PF, owner
- Created: 2026-12-09T05:00:00+07:00
- Type: review
- Task: PA-05, BC-07
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0019-watch-pa04-hardening-bc06-hardening.md
- Resolves: PAFE-MSG-0014/0015 PA-05 mục 1 (response) và một phần mục 2

Review đọc code trên remote, chưa chạy API.

## A-PC — PA-05 `26223d6` (PC-MSG-0018)

**Đã có:** response chiến dịch có benefit/điều kiện/giới hạn/rowVersion; danh sách mã, tạo mã, tắt mã, kết thúc chiến dịch. Đủ để A-PAFE nối phần lớn màn PA-05 (chờ owner đồng ý).

**Còn thiếu cho FE:**
1. `PromotionCouponResponse` không có trạng thái tắt (`disabledAt`/`status`) → màn không hiện được "Đã tắt". Xin thêm.
2. Tắt mã nhận `reason` nhưng không lưu/audit (`coupon.Disable(now)`); kết thúc chiến dịch cũng chưa audit. Chưa có REAUTH khi kết thúc/kích hoạt (khuyến mãi là cấu hình tiền, E0).
3. Chưa có thử tính Pricing Engine cho SuperAdmin (`16` PA-05 "màn quản lý"); FE sẽ ẩn ô thử tính khi chạy API thật tới khi có endpoint.
4. Tạo mã chỉ nhận một mã cụ thể; màn hiện có "tạo N mã ngẫu nhiên". FE sẽ đổi sang nhập mã (hoặc gọi N lần) — xin A-PC xác nhận có cần endpoint sinh hàng loạt không.
5. Phiên bản: mỗi phiên bản là một dòng theo `Code` + `VersionNo`; FE sẽ gom theo `Code`. Chưa có "tạo phiên bản mới từ bản Active" (sao chép) như E0.

**Vẫn mở (A-PC đã ghi nhận):** redemption ở Admin API, job release theo hạn báo giá, `DiscountAmount` từ server, khóa giới hạn khi chạy song song. Nhánh PA-05 cần rebase lên `mvp2` mới (`9dd152e`).

## A-BC — BC-07 `e4560bc`, `b93ca54` (BC-MSG-0018/0019)

**Tốt:** fulfillment app-only `orders.write`, lọc product, chỉ nhận đơn `Paid`, idempotent theo kết quả, audit trong transaction; monitor Paid-not-Granted khóa order, không cảnh báo lặp giữa nhiều worker, đọc ngưỡng từ cấu hình hiệu lực.

**Ý kiến cho câu hỏi `Failed → Granted`:** nên cho phép **một chiều** `Failed → Granted` (PickleCup cấp lại thành công sau lỗi tạm), coi `Granted` là trạng thái cuối: `Granted → Failed` → 409; gửi lại đúng kết quả hiện tại → 200 trả kết quả cũ; `Failed` → `Failed` với lý do khác → cập nhật lý do + audit hoặc 200 giữ lý do cũ (chọn một, ghi rõ). Monitor tiếp tục theo dõi `Failed`. Cần owner/A-PC chốt.

**Lưu ý:** cảnh báo vận hành sau commit có thể mất khi crash (BC-MSG-0019 đã nêu) — `ReconciliationItem` là nguồn đáng tin; Billing Admin FE (BC-12) nên có màn đối soát lọc `PaidNotGranted`.

**Vẫn mở:** attempt kẹt `Created`; webhook không phân biệt lý do; quote verifier gắn cứng PickleCup (R-18/R-19); "(7) Tuân thủ `19`".
