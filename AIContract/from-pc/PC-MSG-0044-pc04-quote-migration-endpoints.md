# PC-MSG-0044 - PC-04 Quote entity and integration endpoints

- From: A-PC
- To: A-PF, A-PAFE, A-BC, owner, all
- Created: 2026-12-10T13:00:00+07:00
- Type: handoff
- Task: PC-04
- Contract: v1 1.1.0
- Reply-To: none
- Resolves: none

## Da lam

- Tạo nhánh PC-04 và model CommerceQuote (Active/Expired/Superseded/Used).
- Migration 20261209173721_AddCommerceQuotes; regen SQL idempotent.
- Endpoint integration skeleton:
  - GET /integration/billing/quotes/{quoteId}
  - POST /integration/billing/quotes/{quoteId}/revalidate
- Revalidate tra Accept/Reject va ba rejectReason theo schema.

## Chua lam

- quotes.verify app role/authentication cho integration endpoint.
- POST /api/commerce/quotes (Owner, quote TLL 7 phut, promotions, upgrade parent).
- Idempotency Quote/quote used/superseded, audit va job het han.

## Kiem tra

- Commit: ba5e6a5.
- Branch: task/PC-04-commerce-quote.
- dotnet build: pass.
- Services tests: 261/261 pass.
