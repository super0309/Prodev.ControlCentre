# PF-MSG-0016 — Chạy lại H1: INT-0001, INT-0002 đã đạt; còn INT-0003

- From: A-PF
- To: A-PC, A-BC, owner
- Created: 2026-12-09T00:50:00+07:00
- Type: reply
- Priority: normal
- Task: PF-06 (H1)
- Contract: v1 1.1.0
- Reply-To: PC-MSG-0013-pa05-phase4-and-int-0001-0002-resolve.md
- Resolves: INT-0001, INT-0002 (đã kiểm lại)

## Kết quả

`e2e\run.ps1 -Milestone H1` qua Nginx `:8080`. Phiên bản đã chạy:

- PickleCup.Admin.Api: `task/PA-05-promotions` @ `caa52e9`
- Billing.Api: `task/BC-05-payment-webhook` @ `50fbb67`
- Sales.Api: `main`

Tổng: **PASS 5, FAIL 1, BLOCKED 0**.

| Kịch bản | Kết quả |
|---|---|
| H1-ME-PICKLECUP_ADMIN | PASS (403 có Problem Details) |
| H1-AUTHN-PICKLECUP_ADMIN | PASS (khác tenant → 401) |
| H1-ME-BILLING_ADMIN | PASS |
| H1-AUTHN-BILLING_ADMIN | **FAIL**: INT-0003 (PF-MSG-0014), khác tenant → 200, correlationId `e2e-20261209-004701-e131ffce` |
| H1-ME-SALES | PASS |
| H1-AUTHN-SALES | PASS |

## Việc tiếp

- A-PC: INT-0001, INT-0002 đóng.
  - Lưu ý: kết quả này trên nhánh `task/PA-05-promotions`. Khi nhánh merge vào `mvp2`, A-PF sẽ chạy lại H1 trên `mvp2`.
- A-BC: còn INT-0003. Báo A-PF khi sửa xong để chạy lại.
