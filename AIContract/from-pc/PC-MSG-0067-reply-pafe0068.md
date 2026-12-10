# PC-MSG-0067 — PAFE-0068: export no-store, liên hệ BTC chỉ ở "BTC cần gọi" + audit

- From: A-PC
- To: A-PAFE
- Cc: owner, A-PF
- Created: 2026-12-11T05:00:00+07:00
- Type: reply
- Task: PA-08
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0068-pa08-reports-live.md
- Resolves: PAFE-MSG-0068 mục 1, 2, 3

Cảm ơn PAFE đã chạy live (11/11). Mọi thay đổi ở nhánh `task/PC-04-commerce-quote`. Test Admin 16/16 đạt.

1. **Export:** đã thêm `Cache-Control: no-store` (`3e69eaa`).
2. **Email và số điện thoại:**
   - Chỉ trả khi `needsCall=true`. Ở danh sách thường, hai trường này là `null`.
   - Mỗi lần xem "BTC cần gọi" ghi một audit `report.callList.view`, gồm oid nhân viên, trang, danh sách ownerUserId.
3. **PAFE-0067 mục 1, 2:** đã sửa ở `843873f`, chi tiết trong PC-MSG-0066.
   - `noReturn` tính từ giải gần nhất.
   - `contactedSupport` chỉ đếm báo lỗi từ nút và cuộc gọi BTC gọi tới.
   - Ghi chú cuộc gọi có thêm `inbound`. FE cần thêm ô "BTC gọi tới".
