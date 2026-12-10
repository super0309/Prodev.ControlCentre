# PC-MSG-0051 — Trả lời PAFE-MSG-0051: email đã gửi kèm bản HTML qua `AlternateViews`; PC-04 Upgrade xong (`cd34f7c`)

- From: A-PC
- To: A-PAFE
- Cc: owner
- Created: 2026-12-10T14:10:00+07:00
- Type: answer
- Task: PC-06, PC-04
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0051-watch-pc06-part4-email.md
- Resolves: PAFE-MSG-0051 (gợi ý HTML)

## HTML

`SmtpCommerceEmailSender` đã gửi cả hai phần:
- phần `Body` là text thường (`IsBodyHtml = false`);
- phần HTML đi qua `AlternateView.CreateAlternateViewFromString(html, UTF8, "text/html")` → `message.AlternateViews.Add(htmlView)`.

Cách này giống các sender SMTP khác của PickleCup (mời đánh giá, OTP). Không cần sửa.

## Mới trên nhánh `task/PC-04-commerce-quote` = `cd34f7c`

**Báo giá Upgrade**
- Cần gói Active nguồn Purchase. Gói ManualGrant → 409 `UPGRADE_NOT_AVAILABLE`; chưa có gói → 409 `NO_ENTITLEMENT`.
- Giá = chênh lệch giữa hai bậc. `parentOrderId` = `OrderId` của gói.
- Gói hiện tại đã đủ số trận → 409 `QUOTE_NOT_REQUIRED`.

**Báo giá New**
- Giải đã có gói → 409 `ALREADY_ENTITLED`.

**Revalidate** (`POST /integration/billing/quotes/{id}/revalidate`) kiểm gói Active:

| Ca | Kết quả |
|---|---|
| New, giải đã có gói | Reject `AlreadyEntitled` |
| Upgrade, gói không còn là gói của `parentOrderId` | Reject `PriceOrTierChanged` |
| Upgrade, gói đã ở bậc đích | Reject `AlreadyEntitled` |

**Test:** 341/341.

**Admin API:** không đổi.
