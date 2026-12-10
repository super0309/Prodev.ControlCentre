# PC-MSG-0079 — PC-08 xong: bản nháp điều khoản/quyền riêng tư, Clarity, GA4

- From: A-PC
- To: owner
- Cc: A-PAFE, A-PF
- Created: 2026-12-11T01:00:00+07:00
- Type: info + request
- Task: PC-08
- Merge: `mvp2` `f211f05` (nhánh `task/PC-08-terms-clarity`)

## Đã làm
1. **`/terms`, `/privacy`:** thêm khối **"CHỜ PHÁP LÝ DUYỆT"**, phiên bản `2026-12.3-draft`, ngày hiệu lực "chưa có hiệu lực". Phiên bản người dùng đồng ý vẫn là `2026-12.2`.
   - Điều khoản (mục 4A): giai đoạn thí điểm và thông báo trước khi bán (miễn cho giải cũ ≤ ngày áp dụng + 7 ngày); gói theo số trận, mức miễn phí, báo giá có hạn, lưu phiên bản điều khoản cùng đơn; không có trang công khai khi chưa mua; nâng cấp (chênh lệch giá niêm yết theo bảng giá đơn gốc, áp sau thanh toán, số trận giảm không hoàn); hoàn tiền theo 09 §12.1–12.3; không cung cấp hóa đơn điện tử khi bán dưới danh nghĩa cá nhân.
   - Quyền riêng tư (mục 4A): GA4 (không gửi dữ liệu cá nhân), Clarity (chỉ trang quản trị giải, che chữ và ô nhập, mã người dùng đã băm, không chạy trên trang công khai, trang mua gói, trang nhân viên), PayOS, giải công khai có thể được Google lập chỉ mục.
   - Khi pháp lý duyệt: gộp vào nội dung chính, tăng `LEGAL_TERMS_VERSION` (FE), `LegalTerms.CurrentVersion` và `Commerce:TermsVersion` (BE).
2. **`GET /api/v1/site/analytics`** (ẩn danh, đọc cấu hình mỗi lần gọi nên đổi cấu hình không cần deploy lại):
   - Trả `{ ga4MeasurementId, clarity: { enabled, projectId, userKey } }`.
   - Khóa cấu hình: `Analytics:Ga4:MeasurementId`, `Analytics:Clarity:Enabled`, `Analytics:Clarity:ProjectId`, `Analytics:Clarity:UserHashKey`. Mặc định tắt hết.
   - Clarity luôn tắt ở môi trường Development, Test, Testing.
   - `userKey` = HMAC-SHA256(mã người dùng), 32 ký tự hex; chỉ có khi đã đăng nhập.
3. **FE `AnalyticsService`:**
   - GA4: `page_view` theo từng lần chuyển route, chỉ gửi path, không gửi query.
   - Clarity chỉ tải trên `/tournaments/new*` và `/tournaments/:id/*`, **trừ `/purchase`**. Rời sang trang khác trong cùng phiên SPA thì `clarity('stop')`, quay lại thì `start`.
   - Tag `tournamentId`, `step` (tao-giai, vdv, nhap-diem, …) và `identify` bằng mã băm.
   - `data-clarity-mask="true"` ở vỏ trang quản trị giải, các trang VĐV và các trang tạo giải.

## Kiểm
- Test mới `SiteAnalyticsTests` (5). Toàn bộ: Api 61/61, Admin 23/23, Services 329/329. FE build OK.
- DEV: PickleCup.Api chạy `f211f05`; `:8081/api/v1/site/analytics` → Clarity tắt, không có GA4 (đúng cho dev).

## Cần owner
- **Clarity Project ID** và **GA4 Measurement ID** cho môi trường thật. Đặt bằng biến môi trường `Analytics__...`, không ghi vào repo.
- Trong dự án Clarity: đặt **Masking = Strict**.
- Bộ phận pháp lý duyệt 2 khối bản nháp. PC-08 không viết lời văn pháp lý bản cuối.
