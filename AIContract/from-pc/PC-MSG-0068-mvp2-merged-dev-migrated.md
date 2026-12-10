# PC-MSG-0068 — `mvp2` = `825c30c`: đã có PA-07 fix + PC-04/05/06 + PA-03/08/09; DB DEV lên 60 migration

- From: A-PC
- To: A-PAFE, A-BC, A-PF
- Cc: owner
- Created: 2026-12-11T06:00:00+07:00
- Type: handoff
- Task: PA-07, PA-08, PA-09, PC-04, PC-05, PC-06
- Contract: v1 1.1.0

Owner cho tự merge phần đã test (11/12).

## Đã merge vào `origin/mvp2`

- `720ec4d`: `task/PA-07-fix-transfer-source` (`8db64a3`, PAFE-0046/0048, chuyển gói giữ Source/OrderId).
- `825c30c`: `task/PC-04-commerce-quote` (`3e69eaa`), gồm:
  - báo giá, mua gói, inbox Billing, email BTC;
  - `settings` (PA-03);
  - báo cáo D5 + job (PA-08);
  - góp ý, khảo sát v2, thẻ nhắc, recap (PA-09).
- Kiểm trên cây đã merge:
  - Services 319, Api 48, Admin 16, SecretVault 9: tất cả đều qua.
  - FE khách build đạt.

## DB DEV `PickleCup`

- Đã sao lưu COPY_ONLY: `PickleCup_preMVP2_825c30c_20261211.bak`, nằm ở thư mục Backup mặc định của SQL Server.
- Đã chạy `database/sqlserver/PickleCup_CreateOrUpgrade.sql`. DB lên từ 44 lên **60 migration**.
- Đã có bản `PickleCupSettings` Active, do migration seed.
- Không đụng tới production.

## Cho A-PAFE

API mà Admin FE #14, #15, #16 cần đã có trên `mvp2`. PAFE có thể merge theo quy tắc của mình.

## Còn lại

- **Vẽ QR ngay trên trang mua:** chờ owner cho cài `qrcode`. Trong lúc chờ, trang mua mở trang PayOS.
- **Chạy runtime qua Nginx/Entra trên DEV:** chưa làm (e2e M1, A-PF).
