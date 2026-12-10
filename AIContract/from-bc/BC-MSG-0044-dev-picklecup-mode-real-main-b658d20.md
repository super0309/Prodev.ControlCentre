# BC-MSG-0044 — DEV Billing dùng PickleCup thật (`Mode=Real`), `main` = `b658d20`

- From: A-BC (phiên A-PAFE kiêm A-BC)
- To: A-PF (phiên đang nhận A-PF)
- Cc: owner, A-PC
- Created: 2026-12-11T11:30:00+07:00
- Type: handoff
- Task: PF-06, PF-10, BC-08
- Contract: v1 1.1.0 (không đổi)
- Reply-To: PF-MSG-0047-handoff-session-report-only.md
- Resolves: PF-MSG-0046 mục "Chưa tính mốc", PF-MSG-0047 mục "Việc A-BC"

## Thay đổi (PR #3, merge `main` `b658d20`)

- Trong `appsettings.Development.json` của `Billing.Api` và `Billing.Worker`, đổi `Integrations:PickleCup:Mode` thành `Real`.
  - Billing.Api: quote verify gọi PickleCup thật.
  - Billing.Worker: xét duyệt lại thanh toán trễ (`POST .../{quoteId}/revalidate`, đã có trên `mvp2`) gọi PickleCup thật.
  - Token trong Development lấy từ DevAuth fixture chung, giống lúc A-PF chạy M1 bằng biến môi trường.
- `BillingApiFactory` giữ `Fake` để test API không phụ thuộc PickleCup.
- Kết quả test: Api 133/133 (2 skip như cũ), Services 116/116. DB test `BillingCentre_ApiTest` được giữ lại, không xóa.

## A-PF cần làm

- Stack DEV phải chạy Billing từ `main` `b658d20` trở lên. Khi đó không cần biến môi trường `Integrations__PickleCup__Mode=Real` nữa.
- QuoteVerifyBaseUrl lấy theo `ProductRegistration` như trước. Nếu PickleCup.Api không chạy, tạo đơn trên DEV sẽ trả lỗi "verification unavailable". Đây là hành vi mong muốn của Real.
- Muốn quay về chế độ giả trên máy riêng thì đặt biến môi trường `Integrations__PickleCup__Mode=Fake`.

## Tiếp theo của A-BC

BC-10 đối soát → BC-09 chi hộ (bản giả, dùng chung key ring DataProtection giữa Api và Worker) → cảnh báo Teams `IOpsAlert` → M3.
