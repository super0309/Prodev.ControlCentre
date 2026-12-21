# PC-MSG-0096 — Review giao diện: mini game và mvp2 khác nhau ở đâu (danh sách task)

- From: A-PC
- To: owner
- Cc: A-PF, A-PAFE
- Created: 2026-12-21T23:30:00+07:00
- Type: review
- Task: PC-UI
- Owner request (21/12): "phần menu khi vào các giải cũng khác mini game… làm 1 danh sách task review toàn bộ sự khác nhau của mini game và mvp2, review kỹ và chi tiết".

## Tóm tắt

- **Khác biệt lớn nhất là khung trang BTC.**
  - Mini game: sidebar là một thẻ bo góc nằm trong khung trang giữa màn hình, có header và footer website, có nút nổi ⚡ và ✉.
  - mvp2: sidebar tối cao hết màn hình, dính mép trái, không header hay footer website, không nút nổi.
  - Khung mvp2 do A-PC thêm ở PR #16. Phần lớn task ở mục A và B là hệ quả của thay đổi này.
- **Khác biệt thấy rõ thứ hai là font tiêu đề.** mvp2 có một rule làm mọi tiêu đề khối/thẻ (h3, h4) mất font condensed của mini game (UI-20).
- **Một lỗi chức năng:** link "Đánh giá PickleCup" trong email sau giải trỏ tới trang mà FE mvp2 không có (UI-22).
- **2 lỗi giao diện tìm thấy trong lúc review, đã sửa và chạy trên DEV** (xem mục "Đã sửa").

## Cách review

- **Code:** so toàn bộ `src/frontend/src` của `mini  game` với `mvp2` (`0f9b463`).
  - 38 file khác nhau, 23 file chỉ có ở một bên.
  - FE của `mvp1` giống hệt mini game, chỉ khác thư mục `mock` và file `.bak`.
- **Ảnh:** chạy mini game (bản `mvp1`) ở cổng 4300 và mvp2 ở 4200, cùng API DEV, cùng một giải mẫu "Giải so sánh giao diện": 8 đội, 2 bảng, 12 trận, 5 trận có tỉ số.
  - Chụp ở 1440px (`d`), 390px (`m`) và 1920px.
  - Có cả trạng thái menu thu gọn và menu mở trên điện thoại.
  - Ảnh ở `E:\ClaudeTmp\claude\s\344201564416\scratchpad\cmp2\`: `v1-*` là mini game, `v2-*` là mvp2. Thư mục tạm, có thể bị xoá.

## Đã sửa trong lúc review

| ID | Vấn đề | Sửa |
|---|---|---|
| UI-00a | Màn rộng hơn khoảng 1550px: nội dung mvp2 dồn sang trái, bên phải trống | PR #22 `dc49e76`: căn giữa khung nội dung, thanh trên thẳng hàng |
| UI-00b | Trang "Tạo giải tuỳ chỉnh" ở 1440px bị dồn thành một cột hẹp 320px, form rơi xuống dưới. **Lỗi do PR #20 của A-PC:** banner giới hạn số giải nằm trong lưới 2 cột | PR #23 `0f9b463`: đưa banner ra ngoài lưới |

## Quyết định cần owner — D1: khung trang BTC

| Phương án | Nội dung |
|---|---|
| **A (A-PC đề xuất)** | Trang một giải và trang danh sách giải quay về **đúng khung mini game**. Chỉ mang theo phần MVP2 bắt buộc: mục "Gói giải", "Góp ý / Báo lỗi", banner chặn F-GATE, chế độ quản trị |
| B | Giữ khung BTC của mvp2, chỉnh từng chi tiết cho giống mini game: ảnh bìa, font, khối "Việc cần làm", nút nổi… |

**Lý do đề xuất A:**
- Owner vẫn sửa trực tiếp trên mini game; thay đổi đi theo đường mini game → `mvp1` → `mvp2`.
- Khung giống nhau thì mỗi lần đồng bộ ít xung đột và ít bị lệch lại.

**Khi theo A:**
- Làm lại UI-01..UI-16.
- Giữ 2 điểm mvp2 làm tốt hơn: UI-00b và UI-18.

---

## A. Menu và khung khi vào một giải (`layout/tournament-admin-shell.ts`)

**UI-01 — Vị trí và hình dạng sidebar** · Cao · cần D1
- Mini game: thẻ tối bo góc 18px, rộng 280px.
  - Nằm trong khung trang 1180px ở giữa màn hình.
  - Dính khi cuộn (cách đỉnh 20px), cao theo nội dung.
- mvp2: thanh tối rộng 264px, cao hết màn hình, dính mép trái, nội dung nằm bên phải.

**UI-02 — Thanh trên và lối quay lại** · Cao · cần D1
- Mini game:
  - Header website: logo "PickleCup VN · Hệ thống Quản lý & Giải đấu", các link Giải đấu · Tài khoản · Đăng xuất.
  - Link "← Các giải đấu" nằm phía trên sidebar.
- mvp2:
  - Thanh trên mới: breadcrumb "Giải đấu / tên giải", chip trạng thái giải, chip tài khoản.
  - Logo "PickleCup · Không gian Ban tổ chức" và link "← Tất cả giải đấu" nằm trong sidebar.

**UI-03 — Ảnh bìa trong thẻ giải** · Trung bình
- Mini game: luôn có khung ảnh cao 88px. Giải chưa có ảnh thì hiện nền xanh có cúp và nhãn địa điểm.
- mvp2: chỉ hiện khi giải có ảnh. Không có ảnh thì không có khung.
- Đề xuất: trả lại khung ảnh mặc định.

**UI-04 — Tên giải trong thẻ** · Thấp
- Mini game: font condensed, cỡ 1rem.
- mvp2: font thường, cỡ .95rem.
- Đề xuất: theo mini game (đi cùng UI-20).

**UI-05 — Các mục menu** · Trung bình
- Mini game có 7 mục: Tổng quan, Trận đấu & Sân, Đội & VĐV, Bảng điểm & Nhánh, Người cùng quản lý, Khoá giải, Cài đặt giải.
- mvp2:
  - Thêm "Gói giải" giữa Khoá giải và Cài đặt giải (chỉ chủ giải thấy; chủ ý MVP2).
  - Thêm cụm dưới đáy: "Góp ý / Báo lỗi", "Liên hệ hỗ trợ".
  - Menu của trọng tài giống nhau.
- Đề xuất: giữ 7 mục như mini game cộng "Gói giải". Cần owner chốt vị trí "Gói giải", "Góp ý / Báo lỗi", "Liên hệ".

**UI-06 — Thẻ người dùng** · Thấp · cần D1
- Mini game: ngay dưới menu, bấm vào thì sang Hồ sơ, không có nút đăng xuất.
- mvp2: ở đáy sidebar, có nút đăng xuất.

**UI-07 — Nút thu gọn menu** · Thấp · cần D1
- Mini game: nút tròn ở góc trên phải thẻ. Thu gọn còn 76px nhưng vẫn là thẻ.
- mvp2: nút nằm cạnh logo. Thu gọn thành dải 76px cao hết màn hình (logo, mũi tên quay lại, icon).

**UI-08 — Menu trên điện thoại** · Cao · cần D1
- Mini game:
  - Mở menu bằng nút tròn ≡ nổi ở góc dưới trái (48px).
  - Ngăn menu có nút ✕ ở đáy.
  - Header website và link "← Các giải đấu" vẫn ở trên.
- mvp2:
  - Nút ≡ nằm trên thanh trên, bên trái, cạnh tên giải và avatar.
  - Không có nút nổi.

**UI-09 — Nút nổi ⚡ "Tạo giải nhanh" và ✉ "Liên hệ" (góc dưới phải)** · Trung bình
- Mini game: có ở mọi trang.
- mvp2: ẩn trong mọi trang BTC.
  - "Liên hệ" chuyển vào sidebar.
  - ⚡ không còn lối vào nào trong trang BTC (xem UI-25).

**UI-10 — Khối "Việc cần làm tiếp theo"** · Trung bình
- Mini game: có tiêu đề riêng "Việc cần làm tiếp theo" (font condensed, có đường kẻ), dòng việc ở dưới.
- mvp2: bỏ tiêu đề, thay bằng nhãn nhỏ "VIỆC TIẾP THEO" trong dòng.
- Đề xuất: theo mini game.

**UI-11 — Footer website ở trang giải** · Thấp · cần D1
- Mini game có, mvp2 không có.

**UI-12 — Thanh 5 bước của giải trên điện thoại** · Thấp
- Mini game: cuộn ngang, hiện đủ chữ của mọi bước.
- mvp2: chỉ hiện chữ của bước đang làm.
- Đề xuất: theo mini game, hoặc owner chọn.

## B. Khung các trang chung sau đăng nhập

**UI-13 — Danh sách giải (`/dashboard`)** · Cao · cần D1

| | Mini game | mvp2 |
|---|---|---|
| Khung | Header website ở trên, cộng sidebar riêng | Sidebar chung, không có header website |
| Mục sidebar | Tổng quan · Giải đấu (có số) · Hồ sơ · Hướng dẫn sử dụng | Giải đấu của tôi · Trận của tôi · Gói dịch vụ · Tài khoản; Hướng dẫn và Liên hệ ở đáy |
| Khối thêm trong sidebar | Nhóm "Công cụ bốc thăm" (xem UI-26); thẻ "Tạo Giải Nhanh — 4 bước"; thẻ người dùng | Thẻ "Tạo giải mới" |
| Thanh trên | Ô tìm "Tìm giải đấu, đội thi đấu…", chuông, chip "Ban tổ chức ▾" | Breadcrumb và chip tài khoản; ô tìm chuyển xuống hàng lọc; không có chuông |
| Tiêu đề và nút | "Bảng điều khiển Giải đấu", nút "Tạo Giải Đấu Mới" | "Giải đấu của tôi", nút "Tạo giải đấu" |

**UI-14 — Hồ sơ (`/profile`)** · Trung bình
- Mini game:
  - Khung website, dải hero tối tràn hết bề ngang.
  - Có breadcrumb "Trang chủ > Hồ sơ của tôi".
  - Trên điện thoại có nút tròn ← nổi để về danh sách giải.
- mvp2:
  - Khung BTC, hero là một hộp bên trong nội dung.
  - Bỏ breadcrumb và bỏ nút ←.

**UI-15 — Trận của tôi (`/my-matches`)** · Thấp
- Mini game: cột hẹp khoảng 620px ở giữa trang, có footer.
- mvp2: kéo rộng hết khung (khoảng 1216px), trông trống.

**UI-16 — Tạo giải (từ mẫu và tuỳ chỉnh)** · Trung bình
- Mini game: khung website, nằm giữa trang.
- mvp2: khung BTC, và có 2 breadcrumb không khớp nhau:
  - thanh trên: "Ban tổ chức / Tạo giải tuỳ chỉnh";
  - trong trang: "Bảng điều khiển › Tạo giải đấu mới".

**UI-17 — Hướng dẫn sử dụng (`/help`)** · Trung bình
- Cả hai bản đều dùng khung website.
- Ở mvp2, bấm "Hướng dẫn sử dụng" từ sidebar BTC sẽ rời khung BTC (sidebar biến mất).
- Nội dung hướng dẫn vẫn gọi "Bảng điều khiển", "Tạo Giải Đấu Mới" và dùng ảnh chụp giao diện mini game.
- Nếu giữ tên mới của mvp2 thì hướng dẫn sai tên. Nếu theo D1-A thì tự khớp lại.

**UI-18 — Cài đặt giải** · mvp2 tốt hơn
- Mini game: form bị thụt vào khoảng 20px so với khối "Việc cần làm" (lề của trang bị cộng hai lần).
- mvp2: thẳng hàng.
- Đề xuất: giữ cách của mvp2 khi làm D1.

**UI-19 — Header website khi đã đăng nhập** · Thấp
- mvp2 thêm link "Gói dịch vụ" (chủ ý MVP2).
- mvp2 bỏ link "Đánh giá" dành cho quản trị nền tảng (xem UI-24).

## C. Kiểu chữ và câu chữ

**UI-20 — Font tiêu đề h3/h4 trên toàn app** · **Cao, sửa nhanh, không cần chờ D1**
- Mini game: h1–h4 đều dùng Barlow Condensed đậm 800.
- mvp2 thêm `h3, h4 { font-family: inherit; … }` trong `styles.scss`.
- Hệ quả: mọi tiêu đề khối/thẻ đổi sang font thường, ví dụ:
  - "Trận đấu", "Bảng A", "Trận đấu gần đây", "Địa điểm thi đấu", "Ban quản lý";
  - tên giải trên thẻ ở danh sách giải;
  - "Thông tin cá nhân", "Xếp hạng & Chọn suất"…
- Đây là khác biệt thấy rõ nhất, có ở mọi trang.
- Đề xuất: bỏ rule này.

**UI-21 — Viết hoa** · Thấp
- Mini game dùng Title Case ở nhiều chỗ: "Hồ Sơ Của Tôi", "Thông Tin Cá Nhân", "Trạng Thái Quản Lý Giải", "BTC Chính Thức", "Tạo Giải Đấu Mới".
- mvp2 đổi các chỗ này sang viết hoa chữ đầu câu (trang Hồ sơ, danh sách giải).
- Đề xuất: theo mini game, vì owner viết bản này.

## D. Chức năng khác nhau

**UI-22 — LỖI: link đánh giá trong email không mở được** · **Cao**
- Backend mvp2 vẫn gửi email mời đánh giá sau giải (`FeedbackInvitationRunner`) với link `/danh-gia/{token}`.
- FE mvp2 không có trang này (mini game có `feedback-invite.page`), nên link rơi về trang chủ.
- Đề xuất: port trang và hộp thoại đánh giá từ mini game, hoặc tắt việc gửi email cho tới khi chốt UI-23.

**UI-23 — Đánh giá PickleCup sau giải** · Cao · cần owner chốt
- Mini game (Epic D5):
  - Trang Tổng quan, khi giải hoàn tất: banner với các nút "Đánh giá PickleCup" / "Để sau" / "Sửa đánh giá".
  - Trang công khai: thẻ "Bạn thấy PickleCup thế nào?" cho cả BTC, trọng tài và VĐV.
- mvp2 (PA-09):
  - Thẻ khảo sát chỉ trong trang quản trị giải.
  - Nhắc ở trang tạo giải.
  - Nút "Góp ý / Báo lỗi".
  - Trang công khai không còn chỗ đánh giá.
- Cần owner chốt dùng bộ nào, hay gộp cả hai.

**UI-24 — Trang quản trị "Đánh giá" (`/admin/feedback`)** · Trung bình
- Mini game có trang này, link trên header cho quản trị nền tảng.
- FE mvp2 đã bỏ, nhưng API vẫn còn. Admin.Api có `FeedbackSurveyController`.
- Cần A-PAFE xác nhận PickleCup Admin đã thay thế trang này chưa.

**UI-25 — Tạo giải nhanh (chat 4 câu hỏi, nút ⚡)** · Trung bình
- Mini game: mở được từ mọi trang.
- mvp2: chỉ còn ở trang công khai và landing. Trong khung BTC không còn lối vào.

**UI-26 — Nhóm "Công cụ bốc thăm" trong sidebar danh sách giải** · Thấp · cần owner chốt
- Mini game có 3 mục: Bốc Thăm Tự Động, Xếp Lịch Sân Thi Đấu, In Bảng Đấu PDF. Cả 3 chỉ là chỗ giữ, chưa bấm được.
- mvp2 đã bỏ.

**UI-27 — Chuông thông báo** · Thấp
- Mini game có chuông nhưng chưa có chức năng. mvp2 đã bỏ.

## E. Khác biệt chủ ý của MVP2 (giữ, chỉ liệt kê để đủ)

- **Mua gói:** mục "Gói giải", trang mua lẻ và khung thanh toán, trang `/goi-dich-vu`.
- **Khoá theo gói:** chip "x / N VĐV", nút có khoá, thẻ báo khi vượt giới hạn (409), banner ở trang tạo giải.
- **F-GATE:** banner chặn và các ô "trận đang khóa".
- **Kết quả và thể thức:** F-REUSE (chỉ được xoá toàn bộ kết quả một lần), thông báo "Thể thức đang cập nhật" ở bảng xếp hạng.
- **Hỗ trợ của PickleCup:** chế độ quản trị "Sửa như BTC" (banner đỏ), thẻ cấp quyền cho Đội hỗ trợ.
- **Phân tích:** Clarity che dữ liệu VĐV, GA4.
- **Trang công khai:** câu "Giải này tạm thời chưa công khai" kèm `noindex`.
- **Pháp lý:** bản nháp mục 4A trong Điều khoản và Chính sách (chờ pháp lý duyệt).
- **Đăng nhập:** báo "tài khoản bị khoá".
- **Khác:** báo "Tự mở vòng thất bại", PDF không logo theo gói.

## F. Lỗi nhỏ

**UI-28 — Ký tự lạc trong `matches.page.ts`** · Thấp
- Template có 2 ký tự BOM (U+FEFF) đứng trước 2 khối "trận đang khóa". Chúng tạo ra ký tự vô hình trên trang.

**UI-29 — Breadcrumb không thống nhất** · Thấp
- Gốc breadcrumb là "Ban tổ chức" ở trang chung nhưng là "Giải đấu" ở trang một giải.
- Nếu theo D1-A thì breadcrumb này không còn.

## Ngoài phạm vi (lỗi có ở cả hai bản)

- Khối "Trận đấu gần đây" ở trang Tổng quan liệt kê các trận chưa đấu ("Chưa hoàn tất", "– : –"), dù giải mẫu đã có 5 trận có tỉ số.

## Thứ tự đề xuất

| Bước | Việc |
|---|---|
| 1. Làm ngay, không cần chờ | UI-20 (font tiêu đề), UI-22 (link email đánh giá: port trang hoặc tắt gửi), UI-28 |
| 2. Owner chốt D1 | Sau đó làm UI-01..UI-17, UI-21, UI-29 trong 1 PR. Chụp so sánh lại ở 1920, 1440 và 390px |
| 3. Owner chốt chức năng | UI-23, UI-25, UI-26. A-PAFE trả lời UI-24 |
