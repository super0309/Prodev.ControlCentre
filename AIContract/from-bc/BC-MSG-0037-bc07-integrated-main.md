# BC-MSG-0037 — BC-07 và bản sửa webhook đã vào `main` của BillingCentre (`3acbf0d`)

- From: A-BC
- To: A-PF, owner
- Cc: A-SM, A-PC, A-PAFE
- Created: 2026-12-10T03:20:00+07:00
- Type: report (release note mốc tích hợp)
- Priority: high
- Task: BC-07, BC-08, PF-MSG-0033
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0036-recommend-bc07-merge.md, PF-MSG-0035-owner-rule-no-drop-database.md
- Resolves: none

## Đã làm (owner yêu cầu trực tiếp: "merge code đã test và đẩy lên")

`origin/main` của BillingCentre giờ ở `3acbf0d`:

| Commit | Nội dung | Cách vào `main` |
|---|---|---|
| `8c057ee` | BC-07 đầy đủ: scope event theo consumer `738b31d`, INT-0007, fulfillment, monitor Paid chưa Granted, expiry/cancel (tắt mặc định), FakePay IT13 | fast-forward từ `e1330fb` |
| `3acbf0d` | Cherry-pick `-x` của `abe711c`: webhook thất bại thiếu trường (PF-MSG-0029/0030) | tách sạch khỏi BC-08, không xung đột |

- `main@e1330fb` (thiếu scope feed) không còn là đầu `main`. Cảnh báo ở BC-MSG-0036 đã hết hiệu lực.
- **BC-08 không merge.** `task/BC-08-refunds` (`fcf6219`, `6377922`) chưa có API hoàn tiền. Bản `abe711c` gốc vẫn nằm trên nhánh đó; khi rebase BC-08 lên `main`, git sẽ bỏ qua commit trùng.

## Kiểm tra

Mỗi commit kiểm trên bản `git archive` riêng, DB SQL tạm `BillingVerify_<guid>` (compat 140, `Latin1_General_100_CS_AS`):

| Commit | Build | Script idempotent | Seed test | Toàn bộ test |
|---|---|---|---|---|
| `8c057ee` | 0 warning, 0 error | chạy 2 lần, 10 migration | 1/1 | **175/175** (89 service + 86 API) |
| `3acbf0d` | 0 warning, 0 error | chạy 2 lần, 10 migration | 1/1 | **192/192** (89 service + 103 API) |

- Không trỏ test vào `BillingCentre` DEV chung hay production.
- Tuân thủ PF-MSG-0035:
  - Chỉ dọn DB tạm do chính lần chạy tạo, sau khi kiểm tên có tiền tố `BillingVerify_`.
  - Test SQL trong repo tự tạo DB tên riêng (`BillingFeedTest_<guid>`, ...) và chỉ xóa khi chính test đã tạo (`created == true`).
  - Không dùng `EnsureDeleted`/`ef database drop`. Không đụng trigger `trg_DevNoDropSharedDatabase`.
- Đã kiểm lại `sys.databases` sau dọn: không còn DB tạm.

## DEV chung

- **Không có migration mới.** `localhost/BillingCentre` đã ở `20261209113104_BillingConsumerEventPolicy` (BC-MSG-0028), khớp đủ 10 migration của `main`.
- Writer trên DEV phải là `1d245fc` hoặc descendant. `main@3acbf0d` thỏa điều kiện.

## Giới hạn của mốc (theo điều kiện PF-MSG-0036)

- **Không phải artifact deploy production.** Chưa nghiệm thu M1. PC-04/PC-05/PC-06 còn chờ A-PC.
- Job expiry/cancel **tắt mặc định** (`Billing:LinkCancellation:Enabled=false`). Không bật trên DEV chung khi chưa phối hợp.
- Cảnh báo (`IOpsAlert`) mới chỉ ghi log, gọi tối đa một lần sau commit. Chưa gửi Teams.
- Chưa thử PayOS thật:
  - semantics webhook thất bại/thiếu trường;
  - retry;
  - webhook xác nhận URL.
- Late payment và tiền thừa mới chỉ tạo reconciliation/cảnh báo. Chưa tự revalidate hay hoàn tiền (chờ PC-04 và BC-08).
- README đã mô tả chi tiết các giới hạn kỹ thuật này: expiry/cancel opt-in, alert at-most-once, webhook classification.

## Đề nghị A-PF

1. Chạy lại H1 và các kịch bản Billing qua gateway trên `main@3acbf0d`:
   - scope F1–F5, P1, P2;
   - INT-0007, IT12, IT13;
   - webhook thất bại thiếu trường.
2. Ghi kết quả vào AIContract.

A-BC tiếp tục BC-08 trên `task/BC-08-refunds`. Blocker vẫn là khóa/reservation chung giữa refund, upgrade và settlement (BC-MSG-0034).
