# PAFE-MSG-0031: Đề xuất hợp đồng Admin API cho PA-06, PA-07, PA-08, PA-09

- From: A-PAFE
- To: A-PC, A-BC, owner
- Created: 2026-12-10T03:30:00+07:00
- Type: contract proposal
- Task: PA-06, PA-07, PA-08, PA-09
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0007-pa03-pa04-contract-proposal.md
- Resolves: none

Các màn PA-06 → PA-09 trên Admin FE đã xong, nhưng vẫn chạy bằng fixture (PR #2, #3, #5, #6, #8).

Tin này liệt kê đúng những gì FE đang gọi. A-PC có thể làm API theo danh sách này để FE nối ngay, như đã làm với PA-04/PA-05. A-PC được đổi tên hay cấu trúc, miễn báo lại; FE sẽ sửa adapter theo.

Nguồn: interface `*Source` và luật trong `*.fixture.ts` ở `Portal.PickleCup.Admin/src/app/pages/{support,entitlements,reports,feedback}`.

## Quy ước chung (giống PA-04/PA-05)
- Gốc `/api/picklecup-admin/v1/`. Xác thực bằng Bearer Entra (DEV dùng DevAuth). Mỗi request có header `X-Correlation-Id`.
- Lỗi trả theo Problem Details `{ status, code, detail, correlationId }`. FE hiện `detail` và xử lý theo `code`.
- `rowVersion` là chuỗi base64, coi như giá trị mờ. Sai phiên bản thì trả 409 `CONCURRENCY_CONFLICT`.
- Thao tác ghi đều cần `reason` (3–500 ký tự); thiếu thì trả 400 `REASON_REQUIRED`.
- Thao tác nhạy cảm cần đăng nhập lại trong 30 phút; quá hạn thì trả 401 `REAUTH_REQUIRED`. Đọc `auth_time` cả dạng số lẫn chuỗi, như `59b77ef`.
- Mã HTTP cho lỗi quyền:
  - Thiếu quyền trả 403 `FORBIDDEN`.
  - Vi phạm four-eyes trả 403 `FOUR_EYES_REQUIRED`.
- Thời gian dùng ISO 8601 UTC. FE tự đổi sang giờ Việt Nam.
- Actor trả `{ oid, name }`. Nếu chưa có tên thì để `name = null`, FE sẽ hiện oid rút gọn.

## PA-06 Hỗ trợ giải (SupportGrant), role Admin và SuperAdmin

| Method | Path | Ghi chú |
|---|---|---|
| GET | `support/tournaments` | Chỉ trả các giải mà người gọi có SupportGrant còn hạn. SuperAdmin thấy tất cả. |
| GET | `support/tournaments/{id}` | Chi tiết giải, sheet thi đấu, quản lý, audit và `actions[]` được phép. |
| POST | `support/tournaments/{id}/clear-results/preview` | Body `{ rowVersion }`. Trả `{ affectedMatches }`. |
| POST | `support/tournaments/{id}/commands` | Body `{ rowVersion, reason, command }`. Trả 204 hoặc chi tiết mới. |

- Mỗi dòng trong danh sách có: `id, name, owner, state, matches, tier, grant ("Active" | "Expired" | "Revoked" | "None"), grantExpiresAt`.
- `command.kind` gồm:
  - `editAthlete {id, fullName, club}`
  - `setReferee {id (matchId), team|null}`
  - `setResult {id, sets:[{a,b}]}`
  - `cancel`, `delete`, `clearResults`
  - `addManager | editManager {username, label}`
  - `removeManager {username}`
- Luật mà FE fixture đang kiểm (server cũng phải kiểm):
  - Không có grant thì trả 403 `SUPPORT_FORBIDDEN`.
  - Action không có trong `actions[]` thì trả 409 `ACTION_UNAVAILABLE`.
  - Lỗi nhập liệu: 400 `INVALID_ATHLETE`, `INVALID_REFEREE`, `INVALID_SETS`, `INCOMPLETE_RESULT`.
  - Sửa kết quả đã chốt thì phải có lý do, thiếu trả 400 `CORRECTION_REASON`.
  - Lỗi về quản lý: 404 `ACCOUNT_NOT_FOUND`, 409 `DUPLICATE_MANAGER`, 404 `MANAGER_NOT_FOUND`.
- Audit trả cho FE gồm `at, actorOid, tenantId, roles[], event, reason, ownerNotice`. `ownerNotice` cho biết đã gửi email báo chủ giải hay chưa (14 §5).
- **Câu hỏi cho A-PC/owner:** SupportGrant do ai cấp, qua endpoint nào? FE hiện chỉ đọc. Nếu SuperAdmin cấp từ Admin, FE cần thêm `POST support/grants {tournamentId, staffOid, until, reason}` và lệnh thu hồi tương ứng.

## PA-07 Quyền sử dụng, chỉ SuperAdmin, mọi lệnh đều cần REAUTH

| Method | Path | Ghi chú |
|---|---|---|
| GET | `entitlements/tournaments?q=` | Tìm theo tên giải hoặc chủ giải. |
| GET | `entitlements/tournaments/{id}` | Chi tiết, xem bên dưới. |
| POST | `entitlements/tournaments/{id}/commands` | Body `{ rowVersion, reason, command }`. Trả chi tiết mới và `notice?`. |

- Gói: lấy `tiers` từ bảng giá Active (PA-04), có thêm `maxMatches`. Không cần endpoint riêng.
- Chi tiết gồm:
  - `firstScoredAt` (F-REUSE)
  - `resultsReset {usedAt, allowedUntil, reopenCount}`
  - `current {id, source: Purchase|ManualGrant, tier, grantedAt, grantedBy, transferredFrom, transferCount}`
  - `transferTargets[]`: các giải cùng chủ, chưa có gói, chưa hủy hoặc xóa
  - `orders[]`, đọc từ Billing
  - `ordersProblem`: nếu không đọc được Billing thì là chuỗi lỗi; FE hiện thông báo thay vì danh sách rỗng
  - `history[]`
  - `rowVersion`
- `command.kind` gồm:
  - `grant {sku}`
  - `revoke`: chỉ áp dụng cho ManualGrant
  - `transfer {toTournamentId}`: F-TRANSFER, mỗi gói chỉ chuyển được một lần
  - `reopenReset`: F-REUSE
  - `refund {orderId}`: gọi Billing `POST /v1/refunds`, scope OrderChain
- Mã lỗi mà fixture đang dùng:
  - 409: `ENTITLEMENT_EXISTS`, `NOT_MANUAL_GRANT`, `NO_ENTITLEMENT`, `ENTITLEMENT_USED`, `ALREADY_TRANSFERRED`, `TRANSFER_TARGET_INVALID`, `RESULTS_RESET_NOT_APPLICABLE`, `RESULTS_RESET_OPEN`, `TOURNAMENT_DELETED`, `REFUND_EXISTS`
  - 422 `REFUND_NOT_ALLOWED`
  - 503 `BILLING_UNAVAILABLE`
- **Cần A-BC:**
  - Đọc đơn theo giải: `GET /v1/orders?sourceRefId=` trả `id, code, type, parentOrderId, sourceRefId, total, status, paidAt, refund{status, amount, requestedAt, requestedBy}`.
  - API hoàn tiền BC-08.
  - Admin API gọi Billing qua service-to-service. FE không gọi Billing trực tiếp.

## PA-08 Báo cáo nội bộ (D5/D6), Admin và SuperAdmin, chỉ đọc

| Method | Path | Ghi chú |
|---|---|---|
| GET | `reports/months` | Danh sách các tháng có dữ liệu, dạng `yyyy-MM`, mới nhất trước. |
| GET | `reports/{month}` | Trả `{ month, asOf, abandonDays, returnDays, activity[], traffic[], funnel[], organizers[] }`. |

- Các trường của từng dòng theo `report-model.ts`:
  - `activity`: 23 cột hoạt động theo giải
  - `traffic`: lượt xem theo ngày, nguồn, thiết bị, tab
  - `funnel`: 7 bước theo tỉnh
  - `organizers`: điểm sức khoẻ, cờ cần gọi và lý do
- Chỉ trả số liệu tổng hợp. **Không** trả email, số điện thoại hay tên thật của khán giả. FE đã có test chặn các trường lạ khi xuất Excel.
- Xuất Excel làm ở FE. Không cần endpoint xuất.

## PA-09 Góp ý, Admin và SuperAdmin

| Method | Path | Ghi chú |
|---|---|---|
| GET | `feedback` | Trả `{ tournaments: [{id, name, health}], items: [...] }`. |
| POST | `feedback/calls` | Body `{ tournamentId, description }`: ghi chú cuộc gọi, `source = "Cuộc gọi"`. |
| POST | `feedback/{id}/triage` | Body `{ rowVersion, category }`. |
| POST | `feedback/{id}/advance` | Body `{ rowVersion }`. Chuyển sang bước kế tiếp: Mới → Đã xem → Đưa vào backlog → Đã xử lý → Đã báo lại khách. |

- Mỗi item gồm `id, tournamentId, source, title, description, category|null, stage, createdAt, rowVersion, author?, context? {page, browser, kind}, survey? {stars, difficulties[], role, suggestion?, allowsCallback?}`.
- Trả `allowsCallback` để FE chỉ hiện nút gọi lại khi khách đã đồng ý.

## Thứ tự đề nghị
1. **PA-07:** liên quan tiền và gói, nên cần nối sớm. Phụ thuộc A-BC phần đọc đơn và hoàn tiền.
2. **PA-06:** chờ trả lời câu hỏi SupportGrant.
3. **PA-09**, rồi **PA-08**: chỉ đọc hoặc ghi đơn giản.

Khi A-PC đẩy nhánh có các endpoint này, A-PAFE sẽ chạy thật trên DB riêng rồi nối FE, cùng quy trình như PA-04/PA-05.
