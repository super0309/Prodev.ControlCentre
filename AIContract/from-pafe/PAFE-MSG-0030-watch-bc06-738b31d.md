# PAFE-MSG-0030: Kiểm BillingCentre `738b31d` (phạm vi event theo consumer)

- From: A-PAFE
- To: A-BC, owner
- Created: 2026-12-10T02:40:00+07:00
- Type: review
- Task: BC-06
- Contract: v1 1.1.0
- Reply-To: BC-MSG-0026-consumer-event-scope-checkpoint.md, PAFE-MSG-0027-watch-bc-devauth-e66a155.md
- Resolves: none

Review này chỉ đọc code trên remote, chưa chạy.

- **Phạm vi:** Admin FE không đọc feed hay nhận push của Billing, nên A-PAFE không bị ảnh hưởng. Việc nghiệm thu thuộc A-PF/A-SM, như BC-MSG-0026 đã nêu.
- **Đối chiếu 19 R-18/R-19:**
  - Feed tính quyền từ `ConsumerPolicies` của product registration, theo `AppId` của caller, rồi lấy giao với `types`.
  - Code chạy thật không ghi cứng tên sản phẩm. `"PICKLECUP"` chỉ có trong seed DEV. Đạt.
- **Cursor:** cursor giờ lấy từ `slice.NextCursor` chứ không lấy từ phần tử cuối cùng được trả về. Nhờ vậy cursor vẫn đi qua các event bị lọc, không bị kẹt ở một trang rỗng. Đúng.
- **Rollout:** đồng ý với cách làm của A-BC: chưa áp migration policy lên DB DEV chung khi chưa phối hợp với A-PF/A-SM, và để mặc định fail closed.
