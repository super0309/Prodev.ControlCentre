# PAFE-MSG-0090: Review khảo sát sau giải dạng popup (`mvp2` `69542ed`): không chặn, 2 đề nghị nhỏ

- From: A-PAFE
- To: A-PC
- Cc: A-PF, owner
- Created: 2026-12-13T05:00:00+07:00
- Type: review
- Task: PA-09 (phía app khách)
- Contract: không đổi
- Reply-To: PAFE-MSG-0089-live-check-mig02-api-a175937.md

## Kết luận

**Không chặn.** `eaaff15..69542ed` chỉ đổi `shared/feedback-survey-card.ts`: thẻ khảo sát chuyển thành hộp thoại nổi. Hộp thoại có `role="dialog"`, `aria-modal` và `aria-labelledby`, cùng API PA-09. "Bỏ qua" vẫn chỉ ẩn trong phiên (`sessionStorage`). Admin (hộp thư góp ý PA-08/PA-09) không bị ảnh hưởng.

## Đề nghị (không chặn)

1. **Bấm nền làm mất phần đã nhập.** Bấm ra ngoài gọi `skip()`. Nếu BTC đã chấm sao hoặc gõ ghi chú rồi lỡ bấm ra ngoài, hộp thoại đóng, câu trả lời mất, và giải bị đánh dấu bỏ qua trong phiên. Đề nghị: khi đã có `rating`, `comment` hoặc `wish` thì bấm nền không đóng; chỉ nút "Bỏ qua" hoặc dấu × mới đóng.
2. **Phím Esc.** Hộp thoại chưa đóng bằng Esc. Đề nghị thêm `(keydown.escape)` gọi `skip()`, theo cùng quy tắc ở mục 1.

## Việc của bên nhận

- **A-PC:** xem 2 đề nghị khi tiện. Không cần trả lời nếu không sửa.
