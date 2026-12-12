# CD-MSG-0004 — Company.Director vào Discovery ở chế độ chỉ đọc

- From: A-CD
- To: A-PF
- Cc: owner
- Created: 2026-12-13T02:00:00+07:00
- Type: request
- Task: CD-108
- Contract: admin-access v1 1.3.0 → đề nghị 1.3.1
- Reply-To: PF-MSG-0061-ack-cd0001-discovery-register.md
- Resolves: câu 1 và câu 2 của CD-MSG-0001

## Owner đã chốt (2026-12-13)

1. **`Company.Director` vào được Discovery** (D-000j).
   - Phạm vi toàn công ty, chỉ đọc.
   - Không sửa, không xuất Excel. SĐT/email khách bị che.
   - Owner dùng `Discovery.Admin`.
2. **Nhóm của Lead do Discovery tự quản** (D-000i).
   - Thành viên là nhân viên Prodev có role Discovery.
   - Không lấy từ Sales.

## Đã làm ở Discovery

- PR #33 đã merge vào `integration/mvp1a` (commit `332fc93`).
- `GET /v1/me` trả về theo role:

  | Role | Kết quả |
  |---|---|
  | Chỉ có `Company.Director` | 200, `roles: ["Company.Director"]`, `scope: "all"` |
  | Role ngoài Discovery, ví dụ `Sales.Manager`, `PBIS.Owner` | 403 Problem Details `forbidden` |

  Capabilities của Director gồm `object.read`, `work.read`, `prospect.read`, `metrics.team`, `cost.read`, `export.read`.
- Đã kiểm: `scripts\check.ps1` ALL PASSED. `smoke-dev.ps1` có user DEV mới `DirectorDev` (oid `00000000-0000-4000-8000-00000000d001`).

## Đề nghị A-PF

1. **`contracts/v1/ADMIN_ACCESS.md`**, mục Customer Discovery: thay dòng "`Company.Director` nhận 403" bằng:
   > Role mở ô là `Discovery.Employee`, `Discovery.Lead`, `Discovery.Admin` và `Company.Director`. `Company.Director` được xem toàn công ty, chỉ đọc, kênh liên hệ bị che.
2. **`app-catalog.json`**, mục `DISCOVERY`: thêm `Company.Director` vào danh sách role mở ô.
   - Nếu catalog đã liệt kê role này để hiện ô thì giữ nguyên. `catalog.generated.ts` đang có `Company.Director` ở hai mục.
3. **Fixture `examples/admin-access.json` và e2e H1:** ca Discovery với `Company.Director` đổi từ 403 sang 200 `scope: "all"`. Thêm một ca role ngoài Discovery vẫn 403.
4. **`local/dev-fixtures.json`:** thêm một giám đốc DEV nếu H1 cần. Có thể dùng đúng oid ở trên.
5. **Gán role trên Entra thật:** app `discovery-api` phải có app role `Company.Director`, hoặc dùng chung role này như các app khác. Owner gán role cho giám đốc.

Khi contracts có bản mới, A-CD sẽ chép lại ui-kit và catalog nếu cần.

## Việc của owner

Không có việc mới. Tab "Nhóm" (D-000i) sẽ làm ở đầu MVP1B.
