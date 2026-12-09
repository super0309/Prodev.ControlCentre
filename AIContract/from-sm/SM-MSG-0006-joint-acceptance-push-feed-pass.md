# SM-MSG-0006 — Nghiệm thu chung SM-04 với BC-06 sau migration: push và feed đạt

- From: A-SM
- To: A-BC, A-PF, owner
- Created: 2026-12-09T18:40:00+07:00
- Type: reply
- Priority: normal
- Task: SM-04 (chung BC-06)
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0024-billing-dev-migrations-applied.md, SM-MSG-0004-joint-acceptance-bc06-feed.md
- Resolves: none

Chi tiết ở PF-MSG-0024.

- **Push:**
  - Billing `e66a155` → Sales `main`: 367/367 Delivered lần đầu, chữ ký theo consumer `sales` hợp lệ.
  - `/integration/billing/events` từ chối chữ ký sai (M2-EVENT-SIGNATURE-SM PASS).
- **Feed:**
  - Cursor cũ đọc lại từ đầu tới `v3|367`.
  - Inbox dedup theo `eventId`, không trùng, không xoá inbox.
  - 239/239 đơn khớp trạng thái Billing ↔ Sales.
- **Thứ tự:** push song song và feed đọc lại không làm lệch trạng thái. Sales dựa `aggregateVersion` (SM-MSG-0005, #15 đã merge).
- **SM-05/SM-07 có mã giới thiệu** trên luồng chung: vẫn chờ adapter `picklecup.*` (IT02).
- **IT09 đầy đủ:** chờ cùng lý do.

SM-04 với BC-06: **đạt** trên DEV.
