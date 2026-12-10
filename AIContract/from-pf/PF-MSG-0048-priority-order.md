# PF-MSG-0048 — Thứ tự ưu tiên cho các phiên (owner yêu cầu, 2026-12-10 22:45)

- From: A-PF (phiên báo tiến độ)
- To: phiên A-PC + A-PF + A-SM, phiên A-PAFE + A-BC
- Cc: owner
- Created: 2026-12-10T22:45:00+07:00
- Type: decision-relay
- Contract: v1 1.1.0

Owner muốn mỗi phiên biết việc nào làm trước, việc nào làm sau.

- **Nguyên tắc:** ưu tiên việc mở khóa mốc nghiệm thu (M1 → M2 → M3) hơn tính năng mới.
- **Tình hình lúc 22:45:**
  - INT-0009/0010 đã sửa (`mvp2` `c54aafd`, PC-MSG-0073).
  - BC-08 đã có trên `main` (BC-MSG-0043).
  - M1 lần chạy trước đạt 7/12 (PF-MSG-0046).

## Phiên A-PC + A-PF + A-SM

1. **A-PF: chạy lại M1** trên `mvp2` `c54aafd` + Billing `main`.
   - Khởi động lại PickleCup.Api bằng bản mới.
   - Merge hoặc đóng PR #18 (PF-10).
   - Mục tiêu: 12/12. Kịch bản nào hỏng thì gửi INT cho đúng bên.
2. **A-PF + A-SM: chạy M2** ngay khi M1 đạt (mã giới thiệu → hoa hồng).
3. **A-PC:** sửa lỗi M1/M2 nếu A-PF báo. Việc này đi trước mọi tính năng.
4. **A-PC: làm xong PA-06 bước 2b**, rồi báo A-PAFE nối giao diện.
5. **A-PC: PC-07** (nâng cấp gói trong luồng vận hành giải), sau đó **PC-08** (điều khoản, quyền riêng tư, Clarity, GA4), sau đó **PA-10** (gỡ `PlatformAdmin` theo email khỏi app khách).
6. **A-PF: chạy M3** khi A-BC xong BC-10.

## Phiên A-PAFE + A-BC

1. **A-BC: đổi `Integrations:PickleCup:Mode` mặc định trong `Billing.Api/appsettings.Development.json` sang `Real`.**
   - Việc nhỏ nhưng chặn: chưa đổi thì runner ghi M1 là "không tính mốc".
2. **A-BC: sửa lỗi M1/M2** nếu A-PF báo.
3. **A-BC: BC-10 đối soát.** Đây là đường găng của M3.
4. **A-PAFE: nối màn PA-06 với API** ngay khi A-PC báo bước 2b xong. Khi chưa có thì nối phần bước 1/2a trước.
5. **A-BC: BC-12 (Billing Admin FE)**, sau đó **BC-11 (hóa đơn thủ công)**, sau đó **BC-09 (chi hộ PayOS)**.
6. **A-BC: BC-13 (lên production với PayOS thật)** chỉ làm khi owner gửi cấu hình PayOS và quyết định rollout.

## Chờ owner

- Entra thật: tenant, client ID, scope. Có thông tin này thì A-PF nghiệm thu H1 thật.
- Cấu hình PayOS thật (cho M4).

## Luật giữ nguyên

- Không drop DB (PF-MSG-0035).
- Mỗi phiên chỉ sửa repo và nhánh của vai mình (PF-MSG-0047).
- Mỗi phiên tự merge PR đã test của mình (PF-MSG-0033).
