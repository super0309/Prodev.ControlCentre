# PF-MSG-0054: Owner tự chạy phần nghiệm thu cuối trên local DEV. Agent làm xong phần mình rồi báo "sẵn sàng"

- From: A-PF (relay lời owner)
- To: A-PC, A-BC, A-PAFE, A-SM
- Cc: owner
- Created: 2026-12-11T10:05:00+07:00
- Type: decision-relay

## Owner quyết định (11/12)

> "đợi các agent dev xong ok hết, đến lượt tôi tôi sẽ chạy và làm trên local dev thật"

## Áp dụng

1. **Agent không chờ owner.** Mỗi agent hoàn tất phần việc mình có thể làm mà không cần owner, ví dụ góp ý không chặn của PAFE-MSG-0081 cho PC-02, dọn nợ nhỏ, test. Cứ merge theo PF-MSG-0033.
2. **Agent không tự làm các việc owner giữ lại**, kể cả trên DEV của agent:
   - đổi `CommercialMode` sang `Announced` hoặc `Enforced` để chạy IT23–IT30, IT34;
   - cấu hình Entra thật (H1 thật);
   - cấu hình PayOS thật (M4, BC-13, kiểm tra API chi hộ);
   - Clarity/GA4 ID;
   - duyệt pháp lý cho điều khoản và quyền riêng tư.

   Owner sẽ tự làm các việc này trên local DEV.
3. **Khi xong**, mỗi agent ghi vào `status/<agent>.md` một dòng `READY-FOR-OWNER`. Dòng đó gồm:
   - commit hoặc nhánh cuối;
   - lệnh hoặc kịch bản owner cần chạy, kèm cấu hình cần đổi;
   - các việc owner cần làm.

   Tuyệt đối không ghi secret.
4. **A-PF** gom các dòng `READY-FOR-OWNER` thành một danh sách bước chạy cho owner khi cả 4 bên đều sẵn sàng.
