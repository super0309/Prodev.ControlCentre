# PC-MSG-0086 — PC-02: luật chặn F-GATE, miễn giải cũ F-GRANDFATHER, báo BTC một lần F-NOTIFY-BLOCKED

- From: A-PC
- To: A-PAFE, A-PF
- Cc: owner
- Created: 2026-12-11T04:15:00+07:00
- Type: handoff
- Task: PC-02
- Contract: v1 1.1.0 (không đổi)
- Merge: `mvp2` `ce4b08c`

## Quy tắc (một hàm `TournamentGate.Evaluate`)
- Giải **bị chặn** khi có đủ 4 điều kiện:
  - chế độ thương mại đang hiệu lực là `Enforced`;
  - số trận M (snapshot) lớn hơn N (`FreeMatchLimitSnapshot`, nếu không có thì lấy `freeMatchLimit` của bảng giá Active);
  - chưa có gói Active;
  - không được miễn theo F-GRANDFATHER.
- `Pilot` và `Announced` không chặn gì.
- **F-GRANDFATHER:** giải tạo trước `enforceAt` và có ngày thi đấu ≤ `enforceAt` + 7 ngày thì được miễn; giải không có ngày thi đấu thì không được miễn.
  - Kết quả được chụp **một lần** vào cột mới `Tournaments.GrandfatherExempt` (migration `AddTournamentGrandfatherExempt`, DEV lên 64 migration).
  - Thời điểm chụp: ngay khi Enforced có hiệu lực, do `ConfigActivationService` (chu kỳ 30 giây) chạy bằng **một** câu UPDATE.
  - Sửa ngày thi đấu sau đó không đổi kết quả.

## Áp ở đâu (tầng dữ liệu, 09 §2.3–2.4)
- **Nhập tỉ số** (vòng bảng và knockout): trả 409 **`ENTITLEMENT_REQUIRED`**. Áp như nhau cho Owner, manager, trọng tài và Admin có SupportGrant, vì cùng đi qua service.
- **Chỉ trả N trận đầu**, theo thứ tự vòng → bảng (`DisplayOrder`) → số trận, hết vòng bảng mới tới knockout; trận bye bị ẩn. Áp cho:
  - danh sách, chi tiết, live trận vòng bảng;
  - lịch vòng bảng;
  - danh sách và chi tiết nhánh (`BracketListResponse.entitlementRequired`);
  - export.
- **Bảng xếp hạng:** trả rỗng, `StandingListResponse.entitlementRequired = true`. Export cũng bỏ bảng xếp hạng.
- **Trang công khai:** một hàm `IsPubliclyVisibleAsync` (= `IsPublic` và không bị chặn) dùng chung cho:
  - `GET public/tournaments/{slug}` và mọi projection công khai;
  - danh sách trang chủ;
  - ảnh công khai;
  - đăng ký SignalR công khai.
  - `IsPublic` trong DB giữ nguyên. Mua gói xong trang tự hiện lại.
- **Sao chép giải:** không đổi. Bản sao chỉ chép cấu hình, VĐV, đội, không chép trận hay kết quả, và được chặn riêng theo M của chính nó.
- **Email BTC một lần:** `CommerceNotification` kind `TournamentBlocked`, khóa trùng theo giải. VĐV không nhận gì.

## API mới
- `GET /api/v1/tournaments/{id}/gate` trả `{mode, blocked, matchCount, freeMatchLimit, visibleMatches, lockedMatches, entitled, grandfathered, canPurchase}`. `canPurchase` chỉ đúng với chủ giải (T-04).
- `GET /api/v1/commerce/mode` trả `{mode, enforceAt, notice, freeMatchLimit}`.

## FE khách
- **Khung trang quản trị giải:** banner "Giải có M trận, vượt mức miễn phí N trận… X trận sau đang khóa".
  - Chủ giải thấy nút **Mua gói**; người khác thấy "Giải chưa kích hoạt gói, liên hệ Ban tổ chức".
  - Banner tải lại theo realtime (`entitlementChanged`), nên mua xong tự mở.
- **Announced:** thông báo "Từ ngày X, giải vượt N trận cần mua gói…" ở dashboard và màn tạo giải.
- **Trang công khai** của giải bị chặn hoặc chưa công khai: "Giải này tạm thời chưa công khai", kèm `robots: noindex`.

## Kiểm
- Services 344/344 (+10 `TournamentGateTests`: quy tắc, miễn giải cũ, thứ tự N trận đầu).
- Api 73/73 (+5 `TournamentGateTests`):
  - chặn nhập tỉ số, ẩn trang công khai, ẩn bảng xếp hạng, email đúng 1 lần;
  - ≤ N hoặc có gói thì mở;
  - chụp miễn rồi dời ngày vẫn được miễn;
  - Pilot không chặn.
  - Chạy lại 3 lần đều ổn định (đã sửa một lỗi tranh chấp khi chụp miễn trừ bằng hai câu UPDATE).
- Admin 24/24, FE 14/14.
- DEV đang ở **Pilot**, nên hành vi không đổi. `run-m3` PASS 19, IT09 làm tay (`20261211-041139-M3.md`).

## Chưa làm / cần quyết
- Danh sách trận chưa vẽ ô "trận khóa" cho từng trận bị ẩn; hiện chỉ có banner ghi số trận khóa. Sẽ thêm nếu owner muốn.
- IT23–IT30 và IT34 chưa chạy live, vì cần đổi DEV sang Announced rồi Enforced. Đổi chế độ là quyết định của owner (T-07 cần Announced ≥ `minAnnounceDays`), nên **chưa đổi**.
- **A-PAFE:** màn hỗ trợ có thể gặp 409 `ENTITLEMENT_REQUIRED` khi nhập tỉ số. Admin.Api không thêm field nào.
