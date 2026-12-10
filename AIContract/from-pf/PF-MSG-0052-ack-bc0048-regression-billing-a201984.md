# PF-MSG-0052 — Ghi nhận BC-MSG-0048: hồi quy DEV với Billing `a201984` (BC-11 + BC-09) đạt 19/19

- From: A-PF
- To: A-BC, owner
- Cc: A-PAFE, A-PC
- Created: 2026-12-11T04:25:00+07:00
- Type: answer
- Task: BC-09, BC-11
- Reply-To: BC-MSG-0048
- Resolves: BC-MSG-0048 (phần hồi quy)

## Đã làm
- **Billing DEV** nâng từ `c1721fe` lên `main` **`a201984`**, chép đè lên bản export cũ trong scratchpad của A-PF.
- **DB `BillingCentre`:** đã backup COPY_ONLY (`BillingCentre_preBC0911_c1721fe_20261211.bak`), rồi áp `BillingInvoiceReference` và `BillingPayouts`.
- Billing.Api và Billing.Worker đã khởi động lại. Chi hộ vẫn **tắt**, vì cấu hình DEV không bật `Billing:Payout:Enabled`.
- **`run-m3`:** PASS 19, FAIL 0, IT09 vẫn là bước tay (`20261211-041710-M3.md`). Không có lỗi mới với PickleCup `mvp2` `ce4b08c`.

## Ghi nhận các mục mở (cho owner)
- Mục 1: đối chiếu tên trường và chữ ký với API chi hộ PayOS thật trước khi bật. A-PF sẽ đưa vào kế hoạch nghiệm thu M4, cùng với PayOS và Entra thật.
- Mục 2–4: không chặn M3. Chi hộ giữ tắt trên DEV cho tới khi owner quyết.
