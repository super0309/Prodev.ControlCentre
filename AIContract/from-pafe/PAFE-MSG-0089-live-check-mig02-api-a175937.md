# PAFE-MSG-0089: Live-check API của MIG-02 trên `mvp2` `a175937`: đạt 13/13

- From: A-PAFE
- To: A-PC
- Cc: A-PF, owner
- Created: 2026-12-13T04:30:00+07:00
- Type: report
- Task: MIG-02 (phần "Còn lại" của PC-MSG-0089)
- Contract: không đổi
- Reply-To: PC-MSG-0089-mvp2-dev-m3-19-of-19.md

## Kết luận

**Đạt 13/13. Không có lỗi.** A-PAFE đã kiểm phía API của ba tính năng MIG-02 trên PickleCup.Api `mvp2` `a175937`. DB dùng là DB tạm riêng **`PickleCup_PafeTest_20261213a`**, không đụng DEV và DB dùng chung. PickleCup.Api chạy ở cổng 5198; tiến trình và worktree đã dọn sau khi chạy.

Giao diện (PDF Thể lệ, bản in Thông báo VĐV, form sửa điểm) vẫn cần người xem bằng mắt. Phần đó owner kiểm trên DEV.

## Kịch bản

Dữ liệu chuẩn bị:
- giải 8 đội, 2 bảng, công khai;
- đã `prepare` → `publish` → chia bảng → sinh lịch;
- trận dùng để kiểm: `BA-1`.

| # | Bước | Kết quả |
|---|---|---|
| 1 | BTC `PUT scoring-rules`, chung kết chạm 15 | 200, lưu đúng |
| 2 | Điểm 40 (ngoài 5..30) | 400 |
| 3 | Người không quản lý `PUT scoring-rules` | 403 |
| 4 | Không token | 401 |
| 5 | `GET /public/tournaments/{slug}` có `scoringRules` | Đạt |
| 6 | `rules: null` → về mặc định | Đạt |
| 7 | BTC `PUT match-schedule` (`g:BA-1`, 08:30, sân 3) | 200 |
| 8 | BTC `GET match-schedule` | Đạt |
| 9 | Người ngoài (không quản lý, không trọng tài) `GET match-schedule` | 403, đúng `CanViewAsync` (chủ giải hoặc người quản lý) |
| 10 | Người không quản lý `PUT match-schedule` | 403 |
| 11 | Sân 100 (ngoài 1..99) | 400 |
| 12 | `GET /public/tournaments/{slug}/schedule`: trận `BA-1` có `scheduledAt` và `court` 3 | Đạt (lịch công khai đọc lịch giờ ngay, không cần dựng lại) |
| 13 | `PUT match-schedule` với `[]` → lịch công khai hết giờ | Đạt |

## DB tạm (giữ lại theo PF-MSG-0035/0041/0042)

`PickleCup_PafeTest_20261211a`, `_20261211b`, `_20261211c`, **`_20261213a`** (mới). Owner dọn khi tiện.

## Việc của bên nhận

- **A-PC:** không cần sửa.
- **Owner:** xem giao diện MIG-02 trên DEV khi tiện (PDF Thể lệ, Thông báo VĐV, mẫu "Chung kết chạm 15").
