# Nạp nhiều câu Pinyin, 28/12/2026
```
node patches/nap-cau.mjs     # sau các bản vá khác
```
- Luyện câu: chữ "Câu gợi ý" thành nút **+**. Bấm vào để dán hoặc gõ nhiều câu; app tự ngắt câu, cho xem và sửa, rồi lưu vào nhóm "Câu của tôi". Các chủ đề có sẵn giữ nguyên.
- `assets/cau-doc.js`: đọc mọi kiểu viết (có dấu, số thanh, viết hoa, viết liền, đoạn văn, danh sách, bảng, hội thoại A/B, kèm nghĩa tiếng Việt, chữ Hán). Ngắt theo dấu câu; không có dấu câu thì theo chữ hoa ở từ hay mở đầu câu (Wǒ, Nǐ, Jīntiān…). Dòng bị xuống hàng giữa câu được nối lại.
- `assets/cau-dan.js`: giao diện. Tiếng không phải Pinyin thì chặn lưu; thiếu dấu thanh thì nhắc. Enter trong ô để ngắt thêm.
- Lưu ở kho `kv` sẵn có, khóa `cau:…` = {py, vi, at, no}: tự đồng bộ theo tài khoản, có trong sao lưu / khôi phục. Không đổi cấu trúc IndexedDB.
- Ảnh: app chưa tự đọc. Có sẵn lời nhờ để gửi ảnh cho ứng dụng AI rồi dán kết quả về, không dùng hạn mức Cloudflare để đọc ảnh.
- Hạn chế: đoạn viết toàn chữ thường, không dấu câu, không xuống dòng thì không ngắt được, phải ngắt tay. Nghĩa đi kèm bị bỏ khi số câu Pinyin và số câu nghĩa trên cùng dòng không khớp (app tự dịch khi mở câu).
