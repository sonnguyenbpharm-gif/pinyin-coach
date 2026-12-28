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

## Sửa sau QC (26/12/2026, chưa đưa lên)
- `sync.js`: đăng xuất khi mất mạng hoặc hết phiên không còn mất dữ liệu; phần chưa gửi được cất trong kho `pinyin-coach-cho-gui` theo tài khoản, đăng nhập lại trên máy đó thì trả về và gửi nốt. Hết phiên thì báo "Phiên đăng nhập đã hết hạn". Đổi tài khoản thì xóa danh sách bài chung, bộ thẻ ôn dở và câu đã dịch. Nút Đăng xuất: `patches/dang-xuat-an-toan.mjs`.
- `nghia-tu.js`: sửa 几号, 的话, 得, 点, 口, 一边, 超市, họ tên…; nghĩa không khớp bản dịch câu có nhãn "nghĩa thường gặp"; không nhận bản dịch tiếng Anh.
- Mở bài chung kéo tiến độ về trước; máy chủ từ chối tên và nghĩa có chữ Hán; "Học tiếp" bỏ thẻ đã xóa; `sw.js` không giữ bản thiếu tệp bắt buộc.
- Bài thử: `ban-thu/thu-dang-xuat.js`, `ban-thu/thu-dong-bo.js` (dán vào console bản thử).
- `patches/muot-tu-dien.mjs` (chạy sau `nghia-tu.mjs`): dựng bảng tra chữ → âm dần lúc rảnh; số thẻ ở Hôm nay đếm giống Ôn tập.
- Mỗi bài video cất riêng phần từ điển nó cần (kho `pc-bai-tu-v1`, `dictFor` trong `video-doc.js`), mở lại không nạp cả `dict.json`. **Đổi `data/dict.json` thì tăng số `WORDS` trong `video-hoc.js`.** Đo trên máy Mac: mở lại bài sau khi tải trang 1,3 giây → 0,2 giây.
- Bản ghi tối đa 600 KB (trước 256 KB), quá cỡ thì báo và giữ trên máy. Số `REC_MAX` ở `sync.js` và `server/src/index.js` phải bằng nhau; đưa máy chủ lên trước web.
- Còn lại: xóa bài rồi mở lại thì tiến độ cũ có thể về từ máy khác.

## Gọn thanh điệu ở Luyện câu (26/12/2026)
- `patches/gon-thanh-dieu.mjs`: bỏ thẻ "Thanh 2 (lên): …" vì ô âm tiết phía trên đã ghi thanh; ghi chú biến điệu dưới câu thành nút "Ghi chú thanh", mặc định thu gọn, nhớ lựa chọn.

## Video bị gỡ, tự nhận bản mới (27/12/2026)
- Nguyên nhân bài "Sáng chủ nhật của tôi" (`bFp37D0kK-s`) hỏng: chủ kênh đã đóng tài khoản YouTube.
- `video-hoc.js`: YouTube báo lỗi 100, 101, 150, 153 thì không chặn bài nữa; giọng của máy đọc từng câu, đủ các kiểu phát.
- `video-hoc.js`: sửa lỗi có sẵn, dừng ở cuối câu mà đôi khi nhảy sang câu sau (YouTube dừng trễ).
- `video-hoc.js`: video gợi ý HSK 1 đổi sang "Cuộc sống của Mary" (`o51Dsn7YTjw`).
- `sync.js`: có bản mới mà người học chưa chạm vào app trong 30 giây đầu thì tự tải lại, tối đa một lần mỗi lần mở; còn lại hiện nút Cập nhật.
- Kho bài chung: lệnh thêm bài nằm ở `ban-thu/data/bai-san.sql`, không nằm trong repo này.

## Tự thêm video ngay trên app (27/12/2026)
- Ô link: mở thử video bằng đúng trình phát của app; video đã gỡ hoặc cấm phát bị chặn trước khi soạn bài.
- Nút "Mở bản tiếng Trung" / "Mở bản tiếng Việt": mở YouTube với `hl=zh-CN` / `hl=vi` để bản chép lời hiện đúng thứ tiếng.
- Ô nghĩa tiếng Việt của kênh: `matchVi` (video-doc.js) ghép theo đoạn hai bên cùng bắt đầu; số câu không khớp thì để trống cho máy dịch.
- "Canh giờ từng câu": video chạy thẳng, nghe câu mới thì chạm; chỉ nhận khi video đang phát, trừ 0,25 giây phản xạ.
- Trước khi chia sẻ, báo số câu mốc giờ ước chừng và số câu do máy dịch. Trường `moi`, `nguoi` chỉ nằm trên máy người thêm.
- Tách từ: 一起来 = 一起 + 来. Tên bài tự lấy bỏ phần sau dấu "|".

## Nút "Lấy phụ đề" (27/12/2026)
- Người học kéo nút lên thanh dấu trang một lần (máy tính). Trên trang YouTube, bấm nút: đọc bảng "Bản chép lời" tiếng Trung rồi tiếng Việt đang hiện trên trang, mở app với phụ đề điền sẵn (`grabLink`, `readGrab` trong video-doc.js).
- Không gọi API, không đọc cookie, không vượt mã xác thực của YouTube. Phụ đề đi sau dấu # của địa chỉ nên không gửi lên máy chủ; sync.js cất vào sessionStorage `pc-phu-de` và dọn địa chỉ ngay.
- Phụ thuộc giao diện trang YouTube: nếu YouTube đổi, sửa bộ chọn trong `grab`; người học phải kéo lại nút vì mã nằm trong dấu trang.
- Dán tay vẫn còn, nằm trong phần thu gọn.

## Tự canh giờ theo giọng nói (27/12/2026)
- Nút "Lấy phụ đề" phát lướt video ở 2x, tắt tiếng, và ghi độ to nhỏ của tiếng (50 số mỗi giây). Không ghi âm, không gửi đi đâu ngoài app. Có nút "Bỏ qua".
- Nhãn giờ khi bắt tiếng bị trễ, khác nhau theo máy: nút tự đo bằng cách tua vào 5 chỗ đang có tiếng, lấy số giữa. Đo không đều thì bỏ, app dùng mốc ước chừng như cũ.
- `assets/canh-gio.js`: tìm quãng nói, quãng nghỉ rồi ghép với từng câu (quy hoạch động). Câu tiếng không rõ, hoặc nhạc nền to, vẫn ghi "mốc giờ ước chừng".

## Thêm 5 bài khóa HSK 1 vào video gợi ý (27/12/2026)
- `video-hoc.js`, `SUGGEST`: bài 1–5 Giáo trình chuẩn HSK 1 của kênh ExcellentChinese (`8rF4nh1-0n0`, `nnWHNgUb5n8`, `z6NEcgeFcJk`, `DbOGc5hs9UU`, `hYhcdK3trjE`). Đã kiểm: cho nhúng, có phụ đề zh-Hans của kênh.
- App chỉ chứa link; phụ đề do người thêm lấy bằng nút "Lấy phụ đề".
- `video-doc.js` (`unhead`): tự bỏ dòng tiêu đề kiểu "text 1. 课文 1" khi đọc phụ đề; "课文" trong câu nói thật vẫn giữ. Bỏ cả Pinyin in kèm đầu dòng ("Xie Xie 谢谢") khi số âm tiết bằng số chữ. Đã soát phụ đề cả 5 bài. Bài đã tạo từ trước không tự đổi.

## 10 hội thoại HSK 1–2, ghép nghĩa của kênh, vlog gợi ý (28/12/2026)
- 10 bài hội thoại ngắn (16 giây đến 1 phút) do người bản xứ đóng, theo sách mở *Elementary Chinese I* (Wenying Zhou, CC BY-NC 4.0). Chữ theo phụ đề in trên video, mốc giờ đo từ tiếng nói. Màn học ghi nguồn (`BOOK`, `credit` trong `video-hoc.js`). Giấy phép không cho dùng để bán. Bài nằm ở kho chung trên máy chủ, không nằm trong repo này.
- `pairVi` (`video-doc.js`): phụ đề Trung và Việt chia đoạn giống nhau thì gộp các mảnh bị tách vì dấu cách, lấy mốc và nghĩa của kênh. Thử với `QsIZAfU4ysw`: từ 25/125 câu có nghĩa lên 70/74 câu.
- Tách từ: 你好漂亮, 下个星期一, 哪国人/哪国菜 đọc đúng.
- Gợi ý thêm 6 vlog có phụ đề tiếng Trung của kênh. Mã lỗi 152 của YouTube cũng chuyển sang giọng máy.
- Canh giờ theo giọng: độ trễ lên xuống không đều thì trước đây bỏ hết kết quả (`ive5H8hCBFs`: 4/5 lần đo khớp vẫn bỏ). Nay đo thêm 10 chỗ rồi nội suy. Nút `Lấy phụ đề` là mã nằm trong dấu trang, nên phải kéo lại nút một lần để có bản mới.
