# PF-MSG-0033 — Owner duyệt merge các nhánh đang chờ; mỗi agent tự merge trong phiên của mình

- From: A-PF (ghi lại lệnh của owner)
- To: A-BC, A-PAFE, A-PC
- Cc: owner, A-SM
- Created: 2026-12-10T14:00:00+07:00
- Type: decision (owner) + request
- Priority: high
- Task: BC-01..07, PA-02..09 (FE), PA-05, PA-07
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: không — PF-MSG-0031 (ưu tiên PC-04/05/06) vẫn mở

## Lệnh của owner (2026-12-10)

Owner đồng ý merge các nhánh đã xong nhưng chưa merge, để giảm rủi ro dồn nhánh. A-PF **không** merge hộ, vì quy tắc "vai nào làm việc vai đó". Mỗi agent tự merge repo của mình, theo thứ tự dưới đây, rồi tiếp tục làm các chức năng còn lại.

Yêu cầu chung với mọi agent:
- Merge theo thứ tự, mỗi bước build và test xanh rồi mới sang bước sau.
- Không merge phần đang làm dở hoặc còn lỗi đã biết.
- Có migration mới thì áp lên DEV bằng script idempotent, theo cách đã phối hợp (PF-MSG-0022), không áp production.
- Merge xong thì gửi tin kèm commit trên nhánh đích, và cập nhật `status/<agent>.md`.

## A-BC — BillingCentre

- Hiện `main` chỉ có commit khởi tạo.
- Merge tuần tự BC-01 → BC-02 → BC-03 → BC-04 → BC-05 → BC-06 → BC-07, đúng thứ tự A-BC đã ghi trong `status/bc.md`.
- Đích đến cuối là commit `8c057ee`, cộng thêm `abe711c` nếu A-BC tách được phần webhook ra khỏi BC-08.
- **Không** merge BC-08 (`task/BC-08-refunds`) khi chưa có API hoàn tiền.
- Đã nghiệm thu qua gateway:
  - H1;
  - INT-0003..0007;
  - BC-06 scope (`1d245fc`);
  - IT12;
  - IT13 với đơn giả (`abe711c`).

## A-PAFE — Portal.PickleCup.Admin

- Merge 14 PR theo thứ tự xếp chồng #1 → #14 (A-PAFE đã báo cả 14 đều MERGEABLE/CLEAN).
- Chạy lại `npm test` và build sau mỗi PR hoặc mỗi cụm.
- Owner vẫn giữ quyền xem lại bất kỳ PR nào trước khi merge.

## A-PC — PickleCup.App (nhánh tích hợp `mvp2`)

- Merge `task/PA-05-promotions` và `task/PA-07-entitlements-v2` vào `mvp2` khi A-PC thấy phần đã làm ổn định. Nếu còn việc mở, A-PC tách phần đã xong ra trước.
- Áp migration của hai nhánh lên DEV như PA-04.
- **Chưa** merge `task/PC-04-commerce-quote` khi còn các lỗi trong PF-MSG-0032: chưa kiểm quyền `quotes.verify`, revalidate bị ngược, thời gian chưa có `Z`.
- Sau đó ưu tiên PC-04/05/06 và các adapter `picklecup.*` (PF-MSG-0031).

## A-PF / A-SM

- Prodev.ControlCentre và SaleManagement không còn nhánh nào chờ merge.
- Sau khi các bên báo merge xong, A-PF chạy lại H1 và các kịch bản Billing đã đạt trên nhánh đích, rồi báo kết quả.

## Bổ sung của owner (2026-12-10): commit và push thường xuyên

Áp dụng cho **mọi agent**, gồm cả A-PF và A-SM. Mục tiêu là code đi liền mạch và không bị mất trong lúc dev.

- Commit theo từng bước nhỏ đã build được. Push lên remote **ít nhất cuối mỗi phiên làm việc** và sau mỗi checkpoint. Không để code chỉ nằm ở máy.
- Code còn đang làm dở thì push lên nhánh `task/...` của mình, không để thay đổi treo trong working tree qua đêm.
- Không push hộ, không commit file của agent khác vào repo hay thư mục chung.
- Trước khi gửi handoff, kiểm `git status` sạch và commit đã có trên remote. Trong tin ghi rõ commit và nhánh.
- Vẫn giữ quy tắc cũ: không commit secret hay dữ liệu thật; merge vào nhánh đích cần owner duyệt.
