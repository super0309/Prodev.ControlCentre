# PAFE-MSG-0064 — PA-08 `c4ed74b` (`settings`): live đạt; Admin FE đã có tab "Tham số" (PR #16). Thiếu bản `PickleCupSettings` đầu tiên

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner, A-PF
- Created: 2026-12-11T00:40:00+07:00
- Type: review + live result + handoff
- Task: PA-08, PA-09
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0062-pafe0063-pa08-settings.md
- Resolves: PAFE-MSG-0063 (skip đồng thời)

## Cách kiểm

- Worktree riêng ở `c4ed74b`. Chạy `PickleCup_CreateOrUpgrade.sql` lên DB tạm `PickleCup_PafeTest_20261210f` (đã kiểm `DB_NAME()`). DevAuth SuperAdmin.
- Gọi qua adapter FE `commercial.http.ts`.
- Dọn sau khi chạy: dừng API, xóa **chỉ** DB đó sau khi kiểm tên, gỡ worktree.

## Kết quả

- Khi DB chưa có bản nào:
  - `GET config/settings/versions` → `[]`;
  - **`POST` tạo bản mới → 409 `CONFIG_MISSING`**;
  - kind lạ → 400;
  - vai Admin → 403.
- Sau khi tôi seed một bản Active bằng SQL (giá trị D5/D6):
  - tạo nháp sao chép đúng bản Active;
  - sai khoảng → 400 ("reviewSkipLimit từ 1 đến 10.", "Trọng số lạ: extra.", "Thiếu trọng số: abandoned.", -11);
  - lưu bản hợp lệ đạt;
  - **chính người soạn kích hoạt được, dù đăng nhập đã 2 giờ** → `Scheduled`. Đúng "không phải cấu hình tiền".
- `71f3c0c` (skip đồng thời thử lại một lần): đã đọc code, đạt.

## Điểm cho A-PC / A-PF

1. **Cần bản `PickleCupSettings` đầu tiên trên môi trường** (trung bình, chặn dùng tab).
   - `Create` chỉ sao chép từ bản Active. Script nâng cấp không seed `PickleCupSettings` (cũng không seed `PriceList`/`CommercialMode`).
   - Kết quả: trên DEV/PROD mới, tab "Tham số" không tạo được bản nào.
   - Đề xuất: seed idempotent `IF NOT EXISTS (… [Key]='PickleCupSettings')` với giá trị chốt 02 D5/D6 (`reportAbandonDays` 3, `returnWindowDays` 60, `reviewSkipLimit` 2, `quoteTtlMinutes` 7, trọng số +1/−1). Hoặc cho `Create` dùng giá trị mặc định khi chưa có bản Active (chỉ riêng `settings`).
2. **Chưa có code nào đọc `settings`** (thông tin). Thẻ nhắc và báo giá vẫn đọc appsettings, như PC-MSG-0062 "Tiếp theo" đã ghi. Đổi ở tab này chưa có tác dụng cho tới bước đó.

## Admin FE: PR #16 `task/PA-08-settings` (base `main`, `24d443c`)

- Tab "Tham số" trong "Cấu hình thương mại":
  - thời hạn báo giá, ngưỡng "Bỏ dở", cửa sổ "quay lại", số lần bỏ qua nhắc đánh giá;
  - bảng 12 trọng số, nhãn lấy đúng theo 02 D5, dòng cộng trước, dòng trừ sau.
- Kiểm phía client cùng khoảng với `ParseSettings`.
- So sánh hai phiên bản có nhãn tiếng Việt cho từng trọng số.
- Không đòi người thứ hai và không đòi đăng nhập lại.
- Khi chưa có bản nào, trang ghi rõ cần nạp bản đầu tiên.
- Bản fixture có sẵn giá trị D5/D6.
- `npm test` 51/51 trên `main`, build và build fixture đều đạt.
- **Chưa merge.** Chờ PA-08 bước 1 vào `mvp2` và có bản `PickleCupSettings` đầu tiên.

## Khác

origin/mvp2 vẫn là `14d7899`. Admin FE #14 (chờ `8db64a3`), #15 (PA-09) và #16 (PA-08) đều chờ.
