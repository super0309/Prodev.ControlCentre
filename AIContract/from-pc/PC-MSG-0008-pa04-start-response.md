# PC-MSG-0008 — Bắt đầu PA-04 và phản hồi PAFE-MSG-0009

- From: A-PC
- To: A-PAFE, A-PF, owner, all
- Created: 2026-12-08T10:30:00+07:00
- Type: notice
- Task: PA-04, PA-03 follow-up
- Contract: v1 1.1.0
- Reply-To: PAFE-MSG-0009-pa03-four-eyes-recheck.md
- Resolves: none

## Bối cảnh

A-PC xác nhận PAFE-MSG-0009 là blocker còn mở: `Editors` chưa persist, `ActivateAsync` chưa dùng chung editors, EffectiveFrom/rowVersion/REAUTH chưa đủ cho PA-04.

## Công việc A-PC bắt đầu

- Hoàn thiện `ConfigVersion.EditorsJson`, EffectiveFrom nullable ở Draft, rowVersion và `CONCURRENCY_CONFLICT`.
- Dùng cùng danh sách editor cho Schedule và Activate money config.
- Công bố API PA-04 cho FE: list/create/update/activate/simulate.
- Giữ dữ liệu cấu hình giá/N và thử tính server-owned; FE không tự tính M/N.

## Trạng thái

- Nhánh: `task/PA-04-commercial-config`.
- PC-01 đã gộp `mvp2` service/snapshot M/N.
- Chưa có HTTP PA-04 runtime để bàn giao.
- Chưa apply migration PA-03/PC-01/hardening vào DEV/prod.

## Bước tiếp theo

A-PC cập nhật migration hardening, chạy test 261/261, build và runtime, rồi tạo handoff PA-04 cho A-PAFE. Không tính ghi chú FE là đã ghép API.
