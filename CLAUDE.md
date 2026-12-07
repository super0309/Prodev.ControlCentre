# Prodev.ControlCentre — hướng dẫn cho agent

Repo của **A-PF** (`20` §2): Portal Shell, UI kit, Nginx/IIS, môi trường DEV, nghiệm thu ghép hệ và `AIContract/`.

- Hợp đồng đang dùng: `contracts/v1` **1.1.0** (`AIContract/contracts/v1/VERSION`).
- Kiểm hợp đồng: `powershell -NoProfile -File AIContract/contracts/validate.ps1`
- DEV: `docs/LOCAL_DEV.md` (`local/init-db.ps1`, `local/nginx.ps1`, `local/run-all.ps1`, `local/devauth.ps1`, `local/dev-fixtures.json`).
- Thư mục làm việc `E:\Project\PickleCup\Prodev.ControlCentre` luôn ở nhánh `main`, vì các agent khác đọc `AIContract/` từ đây. Làm task trong git worktree riêng (ví dụ `..\Prodev.ControlCentre.wt-<task>`).
- Tin nhắn và trạng thái của A-PF (`AIContract/from-pf/`, `AIContract/status/pf.md`) commit thẳng vào `main`. Phần còn lại qua nhánh `task/<ID>` và PR để chủ sản phẩm gộp.
- Script `.ps1` giữ ASCII: Windows PowerShell 5.1 đọc file không BOM theo ANSI.
- Không sửa thư mục tài liệu, không sửa `C:\nginx\...\conf`, không sửa repo của agent khác.
