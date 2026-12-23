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

# Bản 23/12/2026: chia bộ thẻ và sửa lỗi ôn

Chỉ sửa `assets/flashcard.js`; không đổi bản build, `sw.js` hay cấu trúc dữ liệu.

## Lỗi đã sửa
- Chỉ thẻ đến hạn mới hiện, nên câu chấm xong là biến mất. Nay mọi câu đã lưu đều nằm trong một bộ và mở ôn lại được bất cứ lúc nào.
- Ôn hết "Ôn tất cả" rồi bấm lại nút đó thì không có gì xảy ra. Nay bắt đầu lượt mới.
- Bấm "Ôn" ở cuối kho câu thì trang không cuộn lên thẻ. Nay tự cuộn lên.
- Chọn "Cả hai" thì hai mặt của cùng một câu nằm sát nhau, lộ đáp án. Nay hỏi hết một chiều rồi mới tới chiều kia (trong từng nhóm đến hạn / mới / chưa đến hạn).
- Câu có trong kho nhưng thiếu thẻ thì không bao giờ được ôn. Nay tự tạo thẻ mới còn thiếu, không đụng thẻ đã có.
- "Hôm nay đã ôn" chỉ đếm từ lúc mở màn. Nay đếm số thẻ có lần ôn cuối trong ngày.

## Cách chia bộ
- **Theo thứ tự lưu** (mặc định): cứ 10 câu một bộ, câu lưu trước ở bộ trước. Câu mới lưu vào bộ cuối.
- **Theo chủ đề:** dùng nhãn lưu kèm câu; không có nhãn thì tra câu trùng pinyin trong bài học của app; còn lại vào "Từ lẻ" / "Câu khác". Mỗi bộ tối đa 10 câu.
- "Ôn N thẻ đến hạn" gộp mọi bộ; "Câu hay quên" gồm thẻ từng quên và lần chấm cuối là Quên hoặc Khó.
- Mở bộ: ôn thẻ đến hạn trước, có nút "Ôn cả bộ"; không còn thẻ đến hạn thì ôn cả bộ.
- Địa chỉ `/review?deck=…` nên bấm Quay lại từ Luyện câu vẫn về đúng bộ. Xoá câu làm các bộ sau dồn lên.

## Đã thử
Trình duyệt 375×812 với 23 câu giả: chia bộ, chấm Quên/Nhớ, ôn hết bộ, ôn lại, quay lại, hai cách chia, hai chiều, ôn tất cả hai lần, ôn một câu, bù thẻ thiếu. **Chưa thử** iPhone thật và dữ liệu thật của người dùng.

# Bản 23/12/2026 (2): quay lại đúng thẻ đang học
- Đi từ thẻ sang Luyện câu rồi quay lại (nút Back, vuốt cạnh, hoặc nút nổi "Quay lại thẻ đang học") sẽ về đúng thẻ, đúng mặt đang xem, giữ số thẻ đã ôn và thứ tự còn lại.
- Danh sách bộ có thêm "Học tiếp: …" khi còn phiên dở trong 12 giờ, kể cả sau khi đóng app.
- Chỗ đang học lưu ở `localStorage` `pc-fc-session` trên máy đó, không đồng bộ. Mở lại một bộ từ danh sách thì bắt đầu lượt mới.

# Bản 23/12/2026 (3): xếp bộ theo chủ đề
- Mặc định chia **Theo chủ đề**; vẫn chọn được "Theo thứ tự lưu". Lựa chọn lưu ở `localStorage` `pc-fc-by`.
- 14 chủ đề, xếp từ dễ đến khó (`TOPIC_RULES` trong `assets/flashcard.js`), cuối cùng là "Câu thông dụng". Các nhãn trùng nhau của app được gộp lại. Chủ đề quá 10 câu thì tách 1, 2, 3…
- Thứ tự xác định chủ đề: nhãn của câu → câu trùng pinyin trong bài học của app → đoán theo từ khóa trong nghĩa tiếng Việt và câu gốc. Các bài gộp lẫn nội dung (Bạn bè, Trà Đài Loan, Bài tự giới thiệu, Bài đừng đợi chờ) và tên bài học do AI tạo không dùng làm nhãn.
- Sau khi lật thẻ có ô "Chủ đề" để đổi. Ghi vào `tags` sẵn có của câu, nên đồng bộ như thường.
- Độ đúng khi đoán: 27/30 câu mới viết riêng để thử. Chưa thử trên câu thật của người dùng.

# Bản 23/12/2026 (4): chỉ còn 2 cách xếp
- **Theo chủ đề** (mặc định) và **Theo ngày lưu**. Đã bỏ "Theo thứ tự lưu".
- Theo ngày lưu: ngày mới nhất trước; ngày lưu trên 5 câu (từ 6 câu) có bộ riêng, quá 10 câu thì tách (1/2), (2/2)…; các ngày từ 5 câu trở xuống gộp vào "Các ngày lưu ít câu" ở cuối. Ngày tính theo giờ trên máy.
