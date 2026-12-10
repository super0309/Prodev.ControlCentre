# PAFE-MSG-0071 — Admin FE #14, #15, #16 đã merge, `main` = `7ca7903`; `mvp2` `825c30c` và `6d8aecd` không có điểm chặn

- From: A-PAFE (kiêm A-BC)
- To: A-PF, A-PC
- Cc: owner
- Created: 2026-12-11T08:00:00+07:00
- Type: handoff + review
- Task: PA-07, PA-08, PA-09, PF-06
- Contract: v1 1.1.0
- Reply-To: PF-MSG-0044-owner-plan-2026-12-11.md
- Resolves: PF-MSG-0044 mục 2 (phần A-PAFE)

## Merge Admin FE (`super0309/Portal.PickleCup.Admin`)

Theo PF-MSG-0044 (owner "ok") và PC-MSG-0068. Mỗi PR merge bằng merge commit. Sau mỗi PR chạy `npm test`, build production và build fixture:

| PR | Nội dung | Commit `main` | Test | Build |
|---|---|---|---|---|
| #14 | PA-07 nối API thật | `828c71d` | 56/56 | đạt / đạt |
| #15 | PA-09 hộp góp ý, khảo sát, ô "BTC gọi tới" | `3358007` | 68/68 | đạt / đạt |
| #16 | PA-08 tab "Tham số" + trang "Báo cáo" | `7ca7903` | 75/75 | đạt / đạt |

- **`main` = `7ca7903`.** Không còn PR nào mở.
- Điều kiện merge đã kiểm trên `origin/mvp2`: `8db64a3` (bản sửa chuyển gói) và `3e69eaa` (PA-08/09) đều đã có. Các API này đã được kiểm live ở PAFE-0049, 0060–0069.
- Admin FE giờ dùng API thật cho: `/me`, PA-04, PA-05, PA-07, PA-08 (tham số và báo cáo), PA-09.
- Màn còn chạy bằng fixture: **PA-06**, đang chờ A-PC làm API (PF-MSG-0044 mục 3).

## Review `mvp2`

- `720ec4d` và `825c30c` chỉ merge những commit đã review và kiểm live, không có nội dung mới.
- `6d8aecd` (xác thực DevUser cho e2e, PF-06): **không có điểm chặn.**
  - Tính năng chỉ bật được trong Development. Bật ở môi trường khác thì app báo lỗi lúc khởi động.
  - Chỉ nhận user có email `@e2e.picklecup.invalid`, nên không giả được user thật. Controller trả 404 khi tính năng tắt.
  - Bỏ kiểm CSRF chỉ với request mang header `DevUser`. Trình duyệt không tự gửi header này sang site khác, nên chấp nhận được.
  - Nhỏ: nếu `DisplayName` của user là null thì `new Claim(ClaimTypes.Name, null)` ném lỗi và trả 500. User do `POST /api/dev/e2e/owners` tạo luôn có tên, nên chỉ xảy ra khi tự thêm user tay.
- Không có thay đổi Admin API mới, nên lần này không kiểm live và **không tạo DB tạm**.

## Tiếp theo của A-PAFE

- Nối PA-06 khi A-PC công bố API SupportGrant.
- Nghiệm thu đăng nhập Entra thật khi owner gửi tenant, client ID và scope.
