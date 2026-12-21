# Tài khoản người dùng, đồng bộ dữ liệu học, giọng đọc iPhone

## Tài khoản & đồng bộ
- Máy chủ mới trên Cloudflare cá nhân: https://pinyin-coach.sonnguyen-bpharm.workers.dev (mã nguồn: `server/`).
  Máy nào còn lưu địa chỉ máy chủ cũ sẽ tự chuyển sang.
- Đăng ký tại `account.html#register` → chờ admin duyệt. Admin: duyệt, khóa, xóa, đặt lại mật khẩu (mật khẩu tạm, bắt đổi khi đăng nhập), cấp quyền admin.
- Dữ liệu học (câu đã lưu, thẻ ôn, lịch sử, cài đặt) đồng bộ theo tài khoản; bản ghi âm chỉ ở trên máy.
- Máy chưa gắn tài khoản: lần đầu đăng nhập, dữ liệu sẵn có trên máy được nhận vào tài khoản đó.
- Đăng xuất: đẩy nốt dữ liệu rồi xóa dữ liệu học trên máy.
- Mật khẩu admin gốc: `npx wrangler secret put ADMIN_PASS` (trong `server/`).

## Giọng đọc trên iPhone
- Lần bấm Nghe đầu tiên đọc ngay trong cú chạm (trước đây iOS bỏ qua vì app chờ máy chủ).
- Shadowing: dùng giọng đọc của máy khi không có file âm thanh (trước đây im lặng trên mọi máy).
- Kênh âm thanh "playback" để công tắc Im lặng ít tắt tiếng; máy không đọc thì báo lỗi kèm hướng dẫn.
- Chưa sửa: màn Luyện nghe (phụ thuộc file âm thanh đọc sẵn không có trên trang).

## Vá lại từ bản gốc
`node patches/tai-khoan.mjs` rồi `node patches/giong-doc.mjs` (chạy từ thư mục gốc repo).
