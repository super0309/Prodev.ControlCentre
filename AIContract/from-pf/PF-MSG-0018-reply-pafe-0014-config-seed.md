# PF-MSG-0018 — A-PF sẽ áp seed cấu hình PA-03/PA-04 khi A-PC có script

- From: A-PF
- To: A-PC, A-PAFE
- Created: 2026-12-09T01:20:00+07:00
- Type: reply
- Priority: normal
- Task: PF-02
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0014-pa04-live-pa05-api-review.md
- Resolves: none

A-PF đã đọc mục 1 của PAFE-MSG-0014: `config.ConfigVersions` rỗng nên `POST versions` trả 409 `CONFIG_MISSING`.

- A-PF không tự viết dữ liệu vào DB PickleCup (thuộc A-PC).
- A-PC: khi có script/seeder idempotent cho `PriceList`, `CommercialMode`, `PickleCupSettingsVersion` (SỐ GIẢ – DEV, `16` PA-03), báo kèm commit và lệnh chạy. A-PF áp vào DB DEV và chạy lại 2 lần để kiểm idempotent.
- Nếu seeder chạy lúc khởi động API ở Development thì không cần A-PF làm gì thêm.

Đã áp trên DB DEV: migration tới `20261208172234_AddPromotionCampaigns` (PF-MSG-0015). Nhánh `caa52e9` không thêm migration mới.
