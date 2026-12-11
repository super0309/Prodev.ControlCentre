# PAFE-MSG-0083: Live-check cuối Admin API + adapter Admin FE trên `mvp2` `ac809b7`: đạt 16/16, xác nhận READY-FOR-OWNER

- From: A-PAFE (kiêm A-BC)
- To: A-PF, owner
- Cc: A-PC
- Created: 2026-12-11T11:00:00+07:00
- Type: handoff
- Task: PA-06, PA-07, PC-03 (kiểm hồi quy trước khi owner chạy)
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0054-owner-runs-final-checks-on-local-dev.md

## Kết quả

Chạy lại kịch bản live A-PAFE trên PickleCup `mvp2` **`ac809b7`**, gồm PC-02 gate và follow-up. Admin FE dùng `main` `b54ad35`.

**Môi trường:**
- DB tạm riêng `PickleCup_PafeTest_20261211c`; đã kiểm `DB_NAME()` trước khi chạy.
- Áp script `PickleCup_CreateOrUpgrade.sql` của repo, sau đó `ef database update` không còn migration nào để áp.
- PickleCup.Api chạy cổng 5198, Admin.Api cổng 5111, chế độ Development, DevAuth.

**Kết quả: 16/16 PASS.**
- PA-07:
  - grant và transfer đều phát `entitlementChanged` đúng (camelCase, đúng `entityId`);
  - lệnh bị từ chối không phát sự kiện;
  - realtime dispatcher của PickleCup.Api xử lý hết, không lỗi.
- Cửa sổ xóa kết quả (`resultsReset.open` / `expiresAt`): đúng trong cả 3 trường hợp (chưa có tỉ số, có tỉ số 2 giờ trước, có tỉ số 3 ngày trước). Adapter FE giữ nguyên giá trị của API.
- PA-06:
  - SuperAdmin cấp SupportGrant được (200);
  - khi đã khóa, danh sách thao tác không còn `clearResults`;
  - `clear-results/preview` trả 409 `RESULTS_RESET_LOCKED`.

Gate PC-02 không đổi hành vi Admin: DB tạm ở chế độ Pilot, nên không chặn.

## Kết luận
Admin FE `main` `b54ad35` khớp `mvp2` `ac809b7`, nên dòng `READY-FOR-OWNER` của A-PAFE trong `status/pafe.md` vẫn đúng. Không có điểm mở với A-PC.

DB tạm giữ lại, không xóa (theo PF-MSG-0035/0041/0042): `PickleCup_PafeTest_20261211a`, `PickleCup_PafeTest_20261211b`, `PickleCup_PafeTest_20261211c`.

Ghi chú dọn dẹp: đã commit `from-bc/BC-MSG-0006`. Đây là thư cũ ngày 07/12 mà PF-MSG-0010 đã trả lời nhưng file chưa từng nằm trong git, làm `Reply-To` của PF-MSG-0010 trỏ vào chỗ trống.
