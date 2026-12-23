# Trang ôn thi Tin học 1 — 268 câu

## Cách chạy
1. Giải nén thư mục `quiz_tin_hoc_268`.
2. Mở thư mục bằng WebStorm.
3. Nhấp chuột phải vào `index.html` → Open in Browser (hoặc mở trực tiếp bằng Chrome).
4. Nhấn **Bắt đầu lượt thi**.

## Đưa lên GitHub Pages miễn phí
1. Tạo một repository GitHub mới, ví dụ `tin-hoc-1`.
2. Upload toàn bộ 4 file: `index.html`, `style.css`, `script.js`, `questions.js`.
3. Vào Settings → Pages.
4. Ở Build and deployment, chọn Deploy from a branch.
5. Chọn branch `main`, folder `/ (root)`, nhấn Save.
6. Đợi GitHub Pages xuất bản rồi mở URL được hiển thị trong mục Pages.

## Tính năng
- 268 câu hỏi; mỗi lượt chọn ngẫu nhiên 30 câu không lặp trong cùng lượt.
- Đồng hồ 60 phút, tự nộp khi hết giờ.
- Chấm điểm thang 10; mỗi câu đúng tương đương 1/3 điểm.
- Xem đáp án đúng, đáp án đã chọn; lọc câu sai/bỏ trống.
- Thi lại không giới hạn.
- Lưu 20 kết quả gần nhất bằng localStorage trên trình duyệt hiện tại.

## Lưu ý về dữ liệu
- 168 câu đầu được lấy từ tài liệu tổng hợp 168 câu đã loại trùng; đáp án dựa trên dấu đáp án trong tài liệu gốc và các ghi chú chỉnh đáp án ở phần rà soát.
- 100 câu tiếp theo lấy từ tài liệu `Câu-hỏi-TN-Tin-1.docx`; đáp án được đọc từ chữ cái màu đỏ ở đầu lựa chọn.
- Kết quả và lịch sử lưu cục bộ trong trình duyệt, không đồng bộ giữa các thiết bị.
