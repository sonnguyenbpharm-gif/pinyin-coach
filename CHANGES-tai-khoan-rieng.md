# Tài khoản độc lập, không mất dữ liệu trong Cài đặt, 27/12/2026
```
node patches/cai-dat-an-toan.mjs     # sửa assets/Settings-C_nGa-SE.js và sync.js
```
- Cài đặt: bỏ ô tài khoản và mật khẩu quản trị (mỗi phím gõ từng làm app đổi tài khoản và cất câu vào tên gõ nhầm). Địa chỉ máy chủ AI chỉ lưu khi gõ xong.
- Đồng bộ: chỉ đổi chủ dữ liệu trên máy sau khi `/auth/me` xác nhận. Tên sai hoặc mất mạng thì giữ nguyên.
- Nút xóa tách hai: "Xóa trên máy này và đăng xuất" (tài khoản còn đủ) và "Xóa vĩnh viễn khỏi tài khoản" (mất trên mọi máy, phải gõ XOA).
- Đổi tài khoản trên máy dùng chung: xóa cả sự đồng ý gửi giọng và các câu vừa nói của người trước.
- Tính năng và nội dung chung không đổi. Không cần sửa máy chủ.
- Thử trên máy chủ giả: `ban-thu/thu-doi-tai-khoan.js` 22/22 (bản cũ hỏng 13), `thu-dang-xuat.js` 33/33, `thu-dong-bo.js` 15/15; bấm thử hai nút trên giao diện. Chưa thử iPhone thật.
