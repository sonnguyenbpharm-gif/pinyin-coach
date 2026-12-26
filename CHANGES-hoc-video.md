# Luyện nghe qua video YouTube (bản thử, chưa đưa lên production)

- **Luyện nghe** nay là học từng câu theo video. Các bài nghe cũ (phân biệt thanh, cặp âm) đã bỏ; lịch sử cũ vẫn giữ trong kho dữ liệu.
- Tệp: `assets/video-hoc.js` (màn học), `assets/video-doc.js` (đọc phụ đề, tách câu, tách từ, Pinyin). Gắn vào app bằng `patches/hoc-video.mjs`; bài thử: `node patches/thu-video.mjs`.
- Video phát bằng trình phát của YouTube, không tải về. Người học tự dán phụ đề (bản chép lời hoặc .srt/.vtt). App chỉ chứa link gợi ý, không chứa phụ đề của kênh nào.
- YouTube gộp 2–3 câu vào một mốc giờ: app tách câu và **ước** mốc theo độ dài câu; chỉnh được từng câu (Sớm hơn / Muộn hơn). Tệp .srt/.vtt cho mốc chính xác.
- Bài lưu ở kv `video:<mã>`, đồng bộ theo tài khoản, có trong tệp sao lưu. Câu và từ đã lưu vào bộ thẻ "Video: tên bài".
- Không gọi dịch vụ mới; dịch vẫn MyMemory trước, AI sau.

# Chống mất dữ liệu khi iPhone xóa kho (patches/chong-mat-du-lieu.mjs)

Khi máy mất kho dữ liệu nhưng còn dấu đồng bộ, `sync.js` từng hiểu nhầm là người học đã xóa hết và xóa luôn trên máy chủ. Nay kho vừa tạo mới thì bỏ dấu đồng bộ cũ và tải lại từ máy chủ.

# Luyện câu gọn hơn (patches/gon-luyen-cau.mjs)

- Bỏ khung "Đường cao độ mẫu" luôn trống và hai nút luôn mờ (So sánh A/B, Nghe mẫu). Đường cao độ của người học vẫn hiện sau khi thu âm.
- Ghi chú biến điệu rút còn một dòng ngắn.
- Bỏ thẻ "App chấm được gì?" ở cuối màn Luyện câu.

# Sửa sau QC độc lập (2026-12-26)

- `patches/chu-gian-the.mjs`: bảng phồn → giản đổi nhầm 么 thành 幺 ("shén yāo"), 宁, 榜, 著名…; tải từ điển hỏng một lần thì lần sau tải lại. Bài đã lưu tự sửa khi mở.
- `assets/video-doc.js`: chữ từ điển thiếu mục riêng không còn biến mất; sửa âm 教, 还, 得, 地, 长, 着, 弹, 大夫, 一月, 一百, 看一看, âm cuốn lưỡi "r"; số có 万, 第; tệp .srt thiếu dòng trống, phụ đề cuộn.
- `assets/video-hoc.js`: giao diện mới, bảng Cài đặt, bảng Sửa câu, nút Luyện câu và quay về đúng chỗ; không mất chữ đang gõ; máy chậm không nhảy câu; kéo thanh thời gian lúc dừng; báo lỗi khi video không tải được.
- Chưa làm: hai máy học cùng một bài thì tiến độ của máy ghi sau thắng.
- Thứ tự chạy script từ bản gốc: chong-mat-du-lieu, hoc-video, gon-luyen-cau, chu-gian-the.

# Hai máy cùng học không đè nhau (2026-12-26)

- `assets/hop-nhat.js` + `sync.js`: khi cả hai máy cùng sửa một bản ghi thì gộp. Bài video: gộp tiến độ, ngày học, nghĩa sửa sau thắng. Lịch ôn thẻ: giữ lần ôn gần nhất. Câu đã lưu, cài đặt: không đè phần vừa sửa chưa gửi.
- Giới hạn: số phút học cùng một ngày trên hai máy lấy số lớn hơn, không cộng.
- Bài thử hai máy: `../ban-thu/thu-dong-bo.js`. Máy chủ không cần đổi.

## Nghĩa từng từ khớp bản dịch câu (26/12/2026)
- `assets/nghia-tu.js`: chọn nghĩa của từng từ theo bản dịch cả câu. Thứ tự: bảng từ hay gặp, rồi nghĩa trong từ điển có mặt trong bản dịch, rồi nghĩa thông dụng. Không gọi mạng, không dùng AI.
- Dùng ở Luyện câu (vá bằng `patches/nghia-tu.mjs`) và Luyện nghe (sheet nghĩa, tab Từ vựng, từ được lưu).
- Dọn thẻ rác và ngoặc kép thừa trong bản dịch của MyMemory.
- Giới hạn: bản dịch câu sai thì nghĩa từng từ có thể sai theo; từ không tìm thấy trong bản dịch hiện nghĩa thông dụng.

## Kho bài chung (26/12/2026)
- Máy chủ: `/lessons/list`, `/lessons/get` (mọi tài khoản đã duyệt), `/lessons/share`, `/lessons/unshare` (chỉ admin). Lưu trong bảng `records` với `user_id = 0`, không đổi cấu trúc database. Phụ đề không nằm trong repo công khai.
- App: mục "Bài có sẵn" trong Luyện nghe; admin chia sẻ ở menu ⋯ của bài. Máy chủ chưa có tính năng này thì app chỉ không hiện mục đó.
- Người đã mở bài giữ bản sao riêng: admin sửa hoặc ngừng chia sẻ không đổi bài họ đang có.
- Đưa lên: máy chủ trước, web sau. Bài thử: `node ../ban-thu/thu-kho-chung.mjs`.
