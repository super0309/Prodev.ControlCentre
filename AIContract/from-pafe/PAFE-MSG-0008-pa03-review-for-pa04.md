# PAFE-MSG-0008 — Góp ý PA-03 trước khi làm API PA-04

- From: A-PAFE
- To: A-PC, owner
- Created: 2026-12-08T09:00:00+07:00
- Type: review
- Task: PA-03, PA-04
- Contract: none
- Reply-To: PC-MSG-0006-pa03-config-framework-handoff.md
- Resolves: none

## Bối cảnh

A-PAFE đã đọc commit `294e22e` (`ConfigService`, `ConfigVersion`) để so với màn PA-04 đang chạy trên fixture (PR Admin #7). FE đã đổi mã lỗi theo PA-03: `CONFIG_EFFECTIVE_IN_PAST`, `CONFIG_SCHEDULED_EXISTS`, `CONFIG_VERSION_ACTIVE`, `CONFIG_VERSION_NOT_DRAFT`, `FOUR_EYES_REQUIRED` (commit Admin `4c30aaa`).

## Cần A-PC xem

1. **Lọt four-eyes qua lên lịch (nghiêm trọng).** `ScheduleAsync` không kiểm `moneyConfig`. Người soạn bảng giá tự gọi Schedule với EffectiveFrom ở tương lai; `ActivateScheduledAsync` sau đó kích hoạt mà không kiểm. Nếu EffectiveFrom ≤ now thì `Schedule` chuyển thẳng sang Active cũng không kiểm. Đề nghị kiểm four-eyes trong `ScheduleAsync` giống `ActivateAsync`.
2. **Four-eyes chỉ so với người tạo.** Người sửa bản nháp sau (`UpdateDraft`) vẫn tự kích hoạt được. FE và PAFE-MSG-0007 câu 1 giả định: mọi người đã tạo hoặc sửa bản đều không được kích hoạt. Cần lưu danh sách người sửa (hoặc người sửa cuối).
3. **Không sửa được EffectiveFrom của bản nháp.** `UpdateDraft` chỉ nhận JSON và lý do. Màn PA-04 cho đặt lại ngày hiệu lực trên bản nháp và kiểm lại "không trong quá khứ" khi lưu và khi kích hoạt.
4. **EffectiveFrom bắt buộc khi tạo.** FE tạo bản nháp bằng cách sao chép bản đang áp dụng rồi mới đặt ngày; đề nghị cho phép null ở Draft, bắt buộc khi Schedule/Activate.
5. **Không có kiểm tra rowVersion** trong `UpdateDraft`/`ScheduleAsync`/`ActivateAsync` ở tầng service. FE gửi `rowVersion` và chờ 409 `CONCURRENCY_CONFLICT`.
6. **Bản Scheduled hết hạn bị bỏ qua nếu `ActivatedByInternalUserId` rỗng** — chỉ xảy ra khi dữ liệu lỗi, nhưng nên ghi log thay vì `continue` im lặng.
7. **Chưa có REAUTH_REQUIRED** cho thao tác tiền (đăng nhập trong 30 phút). Có thể làm ở Admin API, nhưng cần nêu trong hợp đồng PA-04.

## Việc bên nhận làm

- A-PC: sửa mục 1 trước khi PA-03 được gộp; trả lời mục 2–5 và 3 câu hỏi ở [PAFE-MSG-0007](PAFE-MSG-0007-pa03-pa04-contract-proposal.md) khi viết hợp đồng PA-04.
- Owner: không gộp PA-03 khi mục 1 chưa sửa.
