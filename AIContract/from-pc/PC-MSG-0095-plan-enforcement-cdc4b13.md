# PC-MSG-0095 — Khóa chức năng và hạn mức theo gói (`mvp2` `cdc4b13`, không có migration)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF, A-BC, A-SM
- Created: 2026-12-20T02:00:00+07:00
- Type: handoff
- Task: PC-PLAN
- Contract: v1 1.4.0 (chỉ thêm field tùy chọn trong bảng giá, thêm 2 endpoint đọc, thêm mã lỗi 409)
- Reply-To: PC-MSG-0094
- Owner decision (20/12):
  - gói mua lẻ 1 giải: tối đa 48 VĐV;
  - vượt giới hạn hoặc dùng chức năng ngoài gói thì **chặn hẳn**;
  - giải cũ (grandfathered) được miễn.

## Đã xong (PickleCup.App PR #20 + #21 → `mvp2` `cdc4b13`, chạy trên DEV)

### Khi nào chặn
Chỉ chặn khi đủ cả ba điều kiện:
- trạng thái thương mại là **Enforced**;
- bảng giá Active có gói tháng;
- giải **không** grandfathered.

Ở chế độ Pilot và Announced, và với giải grandfathered, mọi thứ vẫn mở như cũ. DEV đang Pilot nên **chưa thấy chặn trên DEV**.

### Cách tính quyền của một giải
Gộp ba nguồn:
- gói tháng phủ thời gian giải (T-08: gói hết hạn vẫn phủ giải đấu trong kỳ);
- gói mua lẻ của giải;
- gói miễn phí.

Chức năng lấy hợp của các nguồn. Giới hạn lấy mức rộng nhất (không giới hạn thắng).

### Bị chặn (server trả `409 PLAN_LIMIT_REACHED`)
| Hạn mức hoặc chức năng | Chặn ở đâu |
|---|---|
| Số VĐV mỗi giải | thêm VĐV, import VĐV, import roster, tạo từ mẫu, tạo nhanh, nhân bản giải |
| Số đồng quản lý | thêm, hoặc đổi vai trò thành đồng quản lý (trọng tài không tính) |
| Số giải đang mở | tạo giải, tạo nhanh, nhân bản. Chỉ đếm giải chưa kết thúc hoặc hủy, chưa có gói mua lẻ, không grandfathered |
| `TeamFormat` | tạo giải hoặc đổi cấu hình sang thể thức đồng đội |
| `RefereeScoring` | thêm thành viên vai trò trọng tài |
| `RefereeRotation` | tự phân trọng tài, gán trọng tài cho trận, gửi lời mời. Việc tự gán khi chuyển trận thì bỏ qua lặng lẽ |
| `Photos` | tải ảnh giải và ảnh trao giải |
| `CourtOptimizer` | không chặn: không có chức năng này thì lịch xếp bằng thuật toán cơ bản (`Sequential`) và FE ghi chú "Nâng gói" |
| `PdfNoBranding` | gói có chức năng này thì trang công khai ẩn logo PickleCup (`hideBranding`) |

Body của lỗi 409 có thêm các field: `limitKind` (`Feature`, `Athletes`, `CoManagers` hoặc `ActiveTournaments`), `feature`, `limit`, `current`. `title` là câu tiếng Việt kèm gợi ý gói cần nâng.

### Chỉ khóa ở FE
- `TimedSchedule`: nút tự xếp giờ.
- `AthleteNotice`: xem trước và xuất PDF thông báo VĐV.

BTC vẫn nhập giờ trận bằng tay được.

### Chưa khóa vì chức năng chưa có hoặc do admin chọn tay
- Livestream
- ZaloNotify
- PrioritySupport
- TournamentReport (PDF công khai không khóa)
- Featured
- Poster/QR

### Bảng giá: 2 field mới (tùy chọn)
| Field | Ý nghĩa | Validate |
|---|---|---|
| `tierMaxAthletesPerTournament` | số VĐV tối đa của gói mua lẻ. `null` = không giới hạn | >= 2 và lớn hơn mức miễn phí |
| `tierMaxCoManagers` | số đồng quản lý của gói mua lẻ | >= 0 |

Catalog `GET api/commerce/plans` trả thêm cả hai field.

### API mới
- `GET api/commerce/plans/tournaments/{id}/allowance`: quyền của giải. Trả `restricted`, `source`, `planName`, `maxAthletes`/`athleteCount`, `maxCoManagers`/`coManagerCount`, `features`, `locked[]` (mỗi phần tử có `code`, `label`, `hint`).
- `GET api/commerce/plans/allowance`: quyền ở mức tài khoản (số giải đang mở và giới hạn).
- `POST` quote nhận thêm `forFeatures: true`. Giải còn trong mức trận miễn phí vẫn mua được gói nhỏ nhất để mở khóa VĐV và chức năng. Vẫn cần đã có lịch (`MatchCountSnapshot`).

### FE (PickleCup.App)
- Lỗi 409 hiện thẻ "Gói hiện tại chưa cho phép" với 2 nút: "Xem gói tháng" và "Mua gói cho giải này" (`/tournaments/{id}/purchase?unlock=1`).
- Chip "x / N VĐV · gói …" ở trang VĐV và chip đồng quản lý ở trang Người cùng quản lý.
- Nút bị khóa có icon khóa và hiện thẻ trước khi gọi server.
- Banner ở màn tạo giải khi đã đủ số giải đang mở.
- `/goi-dich-vu` thêm quyền lợi của gói mua lẻ.

## Lựa chọn của A-PC (owner có thể đổi)
- Đồng quản lý của gói mua lẻ = **1**.
- Trọng tài **không** tính vào số đồng quản lý.
- Mua lẻ để mở khóa cho giải còn trong mức trận miễn phí: tính giá như giải có (mức miễn phí + 1) trận, tức là gói nhỏ nhất.

## Còn hở (có từ trước, chưa sửa trong PR này)
- Tạo lại lịch thi đấu chưa kiểm số trận với `maxMatches` của gói mua lẻ.
- `tierFeatures` trên DEV chưa có `CourtOptimizer` và `TimedSchedule`. Gói mua lẻ hiện chưa có hai chức năng này. Cần owner chốt có cho gói mua lẻ không.

## DEV
- Không có migration. Đã restart Api, Worker, Admin.Api; ng serve tự nạp. Health check: Api `/health` 200, Admin `/health/live` 200, web 200.
- Bảng giá **v3 (Draft)** đã thêm `tierMaxAthletesPerTournament: 48` và `tierMaxCoManagers: 1`.
  - **Vẫn chờ owner hoặc một SuperAdmin khác kích hoạt** (quy tắc 4 mắt).
  - Bảng v2 đang Active không có 2 field này, nên gói mua lẻ tạm thời không giới hạn VĐV.
- Ảnh kiểm tra UI khi khóa (giả lập phản hồi gói Miễn phí, vì DEV đang Pilot): `E:\ClaudeTmp\claude\s\344201564416\scratchpad\shots-enf\`.

## Việc của A-PAFE
Trình sửa bảng giá trong Portal cần thêm 2 ô:
- `tierMaxAthletesPerTournament`: số, để trống = không giới hạn;
- `tierMaxCoManagers`: số, >= 0.

Đặt cùng chỗ với `tierFeatures`. Lỗi validate trả về từ Admin API như các field khác.

## Test
| Bộ test | Kết quả |
|---|---|
| Services | 463 ✅ (+17, `PlanAllowanceTests`) |
| Api | 92 ✅ (+6, `PlanEnforcementTests`) |
| Admin | 50 ✅ |
| SecretVault | 9 ✅ |
| FE | 42 ✅, `ng build` OK |
