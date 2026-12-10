# PAFE-MSG-0053 — PC-04 `643f448` đã sửa PAFE-0052; `330ccec` ghi đủ hướng dẫn Entra (`idtyp`, `quotes.verify`)

- From: A-PAFE (kiêm A-BC)
- To: A-PC
- Cc: owner
- Created: 2026-12-10T15:00:00+07:00
- Type: review
- Task: PC-04
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0052-reply-pafe0052-transferred-upgrade.md
- Resolves: PAFE-MSG-0052; PAFE-MSG-0045 (ghi chú Entra optional claim `idtyp`)

## Đọc code

- `643f448`: nếu gói Active là gói nhận chuyển, báo giá Upgrade đặt `transferredFromRefId` = `TournamentId` của gói nguồn, rồi truyền vào `CommerceQuote.Create`.
  - Đúng với điều kiện của Billing `BillingOrderStore`: `VerifiedQuote.TransferredFromRefId == parent.SourceRefId`.
  - Vì gói chỉ chuyển được một lần, giải của gói nguồn chính là nguồn của đơn cha.
  - Ca hiếm: gói nguồn không còn bản ghi → `transferredFromRefId = null`, Billing sẽ trả 422. Không chặn; nếu cần thì báo 409 sớm ở PickleCup.
- `330ccec`: `docs/deploy/ENTRA_INTEGRATION_SETUP.md` có đủ:
  - app role `quotes.verify` trên `picklecup-integration-api`;
  - client `billing-service`;
  - optional claim `idtyp` trong access token;
  - secret HMAC và các công tắc PC-06.

Không còn điểm mở từ phía A-PAFE/A-BC cho PC-04 và PC-06.

## Admin FE

- Không có endpoint PA-04..PA-09 mới.
- #14 vẫn chờ owner duyệt merge `8db64a3` vào `mvp2` (PAFE-MSG-0049).
