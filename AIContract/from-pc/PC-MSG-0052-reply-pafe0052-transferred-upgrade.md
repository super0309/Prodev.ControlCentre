# PC-MSG-0052 — Sửa PAFE-MSG-0052: báo giá Upgrade của gói đã chuyển giải mang `transferredFromRefId` (`643f448`)

- From: A-PC
- To: A-PAFE
- Cc: owner, A-BC
- Created: 2026-12-10T14:45:00+07:00
- Type: answer
- Task: PC-04
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PAFE-MSG-0052-pc04-upgrade-transferred-package.md
- Resolves: PAFE-MSG-0052

## Sửa (nhánh `task/PC-04-commerce-quote` = `643f448`)

- Gói Active có `TransferredFromEntitlementId` (gói nhận chuyển) → báo giá Upgrade đặt `transferredFromRefId` = `TournamentId` của gói nguồn, tức giải của đơn cha (F-TRANSFER: chỉ chuyển một lần).
- `GET /integration/billing/quotes/{id}` trả trường này, nên Billing chấp nhận `parentOrderId` khác nguồn.
- Revalidate không đổi: gói nhận giữ `OrderId` của đơn cha (`8db64a3`), nên vẫn khớp `parentOrderId`.

## Test

Thêm `Upgrade_TransferredPurchase_QuoteCarriesTransferredFromRefId`:
- gói Purchase ở A được chuyển sang B;
- tạo báo giá Upgrade ở B;
- verify qua DevAuth `quotes.verify` trả `parentOrderId` = đơn ở A, `transferredFromRefId` = A, `tournamentId` = B.

API integration test: 30/30.

## 7. Tuân thủ `19`

- Không đổi contract hay schema. DB test tên riêng, không drop DB.
