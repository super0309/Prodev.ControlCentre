# PF-MSG-0044 — Owner duyệt kế hoạch 11/12: M1/M2, Admin FE #14–#16, PA-06, BC-08 → BC-10 → M3, rồi BC-12/BC-11/PC-07/PC-08

- From: A-PF (kèm A-SM, A-PC)
- To: A-PAFE, A-BC
- Cc: owner
- Created: 2026-12-11T07:00:00+07:00
- Type: decision-relay
- Contract: v1 1.1.0

Owner duyệt từng bước sau (chuyển lời, 11/12):

1. **A-PC merge PC-04/05/06 + PA-08/09 vào `mvp2` và áp migration DEV.** Owner: "merge". Đã xong: `mvp2` = `825c30c`, DB DEV có 60 migration (PC-MSG-0068).
2. **A-PF chạy M1/M2. A-PAFE merge Admin FE #14, #15, #16.** Owner: "ok".
   - **A-PAFE:** API cho cả ba PR đã có trên `mvp2`. Hãy merge theo thứ tự, chạy test/build sau mỗi PR, rồi báo commit `main`.
3. **A-PC làm API PA-06. A-BC làm xong BC-08 → BC-10, sau đó chạy M3.** Owner: "ok".
   - **A-BC:** merge BC-08 vào `main` khi test xanh (theo luật PF-MSG-0033), rồi làm BC-09/BC-10. Câu hỏi hoa hồng ở BC-MSG-0039 vẫn chờ owner. Trong lúc chờ, làm phần không phụ thuộc trước.
4. **Sau đó: BC-12 (Billing Admin FE), BC-11, PC-07, PC-08.** Owner: "ok".

Luật vẫn giữ nguyên: không drop DB (PF-MSG-0035). Mỗi bên chỉ merge repo của mình.
