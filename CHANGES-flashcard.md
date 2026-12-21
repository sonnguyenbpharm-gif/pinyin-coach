# Thẻ ghi nhớ (Flashcard) cho màn Ôn tập

Ngày 21/12/2026. Màn **Ôn tập** (`#/review`) có thêm chế độ **Thẻ ghi nhớ**, làm theo kiểu Anki/Quizlet. Chế độ này là mặc định; vẫn chuyển về "Luyện nói" (màn cũ) được bằng công tắc ở đầu trang. App nhớ lựa chọn trong `localStorage` `pc-review-mode`.

## Người học thấy gì
- **Chỉ học pinyin, không có chữ Hán.** Thẻ chỉ hiện pinyin và nghĩa tiếng Việt.
- **Chọn chiều thẻ:** Pinyin → Việt · Việt → Pinyin · Cả hai. App nhớ lựa chọn trong `pc-fc-dir`.
- **Mặt trước:** pinyin hoặc nghĩa, kèm nút **Nghe gợi ý** để nghe câu trước khi lật (bấm nút này không lật thẻ).
- **Lật thẻ qua lại thoải mái:** chạm vào thẻ hoặc nhấn Space để lật đi lật lại bao nhiêu lần cũng được; mỗi lần lật sang mặt sau, app tự đọc câu. Thẻ **chỉ chuyển sang thẻ mới khi bạn chấm điểm** (4 nút xuất hiện sau lần lật đầu tiên).
- **Mặt sau:** pinyin, nghĩa, nút **Nghe**, và nút **Luyện câu này**. Nút này mở thẳng màn Luyện câu (`#/learn?q=<pinyin>`) để xem cách đọc chi tiết.
- **Tự chấm 4 mức:** Quên / Khó / Nhớ / Dễ, mỗi nút ghi luôn hạn ôn tiếp theo theo FSRS (vd. 1 phút, 10 phút, 8 ngày).
- **Bộ đếm:** số thẻ mới (xanh dương), đang học (đỏ), đến hạn ôn (xanh lá), kèm thanh tiến độ.
- **Phím tắt:** Space hoặc Enter để lật qua lại; sau lần lật đầu: 1 Quên · 2 Khó · 3 Nhớ · 4 Dễ; R nghe lại; L mở Luyện câu.
- **Điện thoại:** sau khi lật, vuốt trái là Quên, vuốt phải là Nhớ (thẻ nghiêng theo tay và hiện dấu QUÊN/NHỚ). Vuốt dọc vẫn cuộn trang bình thường.
- Thẻ bị chấm Quên được xếp lại sau 3 thẻ để ôn lại ngay trong phiên.
- Vẫn dùng được `?item=<id>` để ôn một câu và `?all=1` để ôn tất cả.

## Dữ liệu và thuật toán: không thay đổi
- Thẻ lấy từ các câu đã bấm **Lưu câu** (store `library`). Mỗi câu vốn đã có 2 thẻ FSRS: `listen` dùng cho chiều Pinyin → Việt, `recall` dùng cho chiều Việt → Pinyin.
- Chấm điểm bằng hàm FSRS sẵn có của app (`Ed`, export `wt`); hạn trên nút lấy từ `ef` (`xt`). Không viết thuật toán mới, không đổi cấu trúc IndexedDB, nên `sync.js` vẫn đồng bộ như cũ.
- Số thẻ mới mỗi ngày theo cài đặt `newPerDay` (nhân 2 khi chọn "Cả hai").
- Đọc câu bằng hook phát âm của app (`W`). Hook này gọi `__pcIp`/`__pcSpeak` ngay trong cú chạm, nên đọc được trên iPhone. Câu vẫn được đọc từ chữ gốc của câu, chỉ là không hiển thị chữ Hán.

## File
- `assets/flashcard.js` (mới, mã đọc được): thành phần thẻ, kèm CSS riêng (`pcfc-*`, có chế độ tối). Lật 3D có tiền tố `-webkit-` cho Safari, và mặt đang úp bị khóa chạm.
- `assets/Review-qM8GNScz.js`: nạp `flashcard.js`, thêm công tắc chế độ. Vá bằng `patches/flashcard.mjs` (4 chuỗi neo).
- `sw.js`: `pc-shell-v5` → `pc-shell-v6`.

Chạy lại bản vá trên bản build gốc: `node patches/flashcard.mjs` (cần có sẵn `assets/flashcard.js`).

## Đã thử
Đã thử trên trình duyệt với máy chủ tĩnh, ở khổ desktop và điện thoại 375×812, với 5 câu mẫu:
- Đã chạy được: lật thẻ bằng Space và bằng chạm; chấm bằng phím 3 và bằng vuốt trái/phải; bản ghi `cards` trong IndexedDB cập nhật đúng (`reps`, `state`, `due`, `lastRating`).
- Bộ đếm mới/đang học đúng sau khi chấm Quên.
- "Nghe gợi ý" không lật thẻ; "Luyện câu này" mở đúng màn Luyện câu.
- Chuyển qua lại giữa Thẻ ghi nhớ và Luyện nói được; không có lỗi JS.
- **Chưa thử trên iPhone thật:** chưa nghe giọng đọc thật và chưa vuốt thật trên Safari.
