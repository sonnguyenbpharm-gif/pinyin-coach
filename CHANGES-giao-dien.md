# Gọn giao diện, 23/12/2026
```
node patches/thu-gon-am-tiet.mjs     # sau patches/mic-thu-lai.mjs
```
- Luyện câu: bấm dòng "Đọc gần như thế nào?" (hoặc "Các âm tiết") để thu gọn / mở bảng. App nhớ lựa chọn trên máy (`localStorage pc-syl-open`), áp dụng cho mọi câu; mặc định mở.

## Dấu × xóa nhanh
```
node patches/nut-xoa-nhanh.mjs       # sau patches/thu-gon-am-tiet.mjs
```
- Ô nhập câu (Luyện câu), ô tìm âm tiết (Bảng âm), ô câu (Phòng thu): có chữ thì hiện dấu ×; bấm là xóa hết và con trỏ vẫn ở trong ô để gõ tiếp. Câu đang học bên dưới giữ nguyên.
- Không thêm ở ô đăng nhập, mật khẩu, địa chỉ máy chủ và ô dán JSON.
