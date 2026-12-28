# Chấm phát âm trong app, 23/12/2026

```
node patches/cham-phat-am.mjs     # sau patches/mic-tu-nhan.mjs
```

## Cách dùng
- **Luyện câu:** thu âm như cũ, khung "Nghe thử bạn đọc" hiện ngay dưới. **Thẻ ghi nhớ:** lật thẻ, khung "Đọc thử thẻ này" nằm dưới bốn nút đánh giá.
- Lần đầu phải tải bộ chấm khoảng 75 MB (bấm nút mới tải). Sau đó chấm trên máy, không gửi giọng đi đâu.
- Ba mức, không có điểm số: **Rất ổn!** · **Đạt rồi!** (có 1–2 tiếng nên chỉnh) · **Gần được rồi!** (đọc lại). Mỗi lần nhắc tối đa hai tiếng, mỗi tiếng một hai câu ngắn.
- "Nhờ AI nghe thử cả câu" (tắt sẵn, hỏi đồng ý trước): gửi bản thu tới `/stt?lang=zh` (Whisper trên Cloudflare, một lượt mỗi câu).
- Nhận xét cũ (chỉ đo hướng cao độ) chuyển vào "Xem chi tiết đường giọng".

## Các phần (đổi máy chấm không phải làm lại giao diện)
- `assets/vendor/pronunciada/`: máy chấm Pronunciada 1.4.0 (Apache-2.0). Mô hình ZIPA (CC BY 4.0) tải từ Hugging Face của tác giả.
- `assets/pron-target.js`: Pinyin → âm và thanh cần đọc, có biến điệu. `assets/pron-judge.js`: luật ba mức và lời khuyên. `assets/pron-check.js`: giao diện.

## Luật chấm
- Báo sai chắc khi thanh lệch rõ **và** có thêm một dấu hiệu: điểm âm thấp, đổi nghĩa (mua/bán), hoặc AI cũng nghe ra đúng thanh sai đó. Chỉ lệch thanh thì nhắc nhẹ, vẫn đạt.
- AI nghe ra đúng câu: bỏ qua một nghi ngờ lẻ, hạ một lỗi lẻ xuống mức nhắc. Hai lỗi chắc trở lên thì vẫn phải đọc lại.
- Không chấm thanh nhẹ và tiếng sau của từ hay đọc nhẹ (dōngxi, péngyou…).

## Đã đo (toàn giọng máy, chưa có giọng người học)
- Bản mẫu âm so với bản Python gốc: 308/314 câu giống; 6 câu lệch đều do "yí ge", app giữ thanh 2 như Pinyin đã ghi.
- 38 câu giọng chuẩn (4 giọng Trung, Đài): 32 "Rất ổn", 6 "Đạt", 0 phải đọc lại. Ngưỡng được chọn trên chính bộ này nên số thật có thể kém hơn.
- 76 lỗi thanh giả lập (đổi thanh mong đợi): nhắc đúng tiếng 66 (87%), trong đó 37 bắt đọc lại; bỏ sót 10.
- Trên Chrome khổ iPhone, micro giả: 3 câu cố ý sai thanh bị bắt đúng tiếng, 3 câu đúng được cho qua. Đã thử AI nghe đúng, nghe khác, máy chủ lỗi (máy chủ giả).

## Chưa thử
- iPhone thật: micro, bộ nhớ khi chạy mô hình, thời gian chấm. Giọng người Việt. Whisper thật với tiếng Trung.

## Sửa lỗi 23/12/2026: "speech not configured"
Máy nào đang bật công tắc "gửi bản thu lên Azure" trong Cài đặt thì Luyện câu vẫn hiện khung Azure cũ, mà máy chủ không cài Azure nên lần nào cũng lỗi. Nay luôn dùng khung mới; công tắc đó không còn tác dụng với phần chấm.

## Chấm dễ hiểu hơn, bỏ biểu đồ, thu âm chắc hơn, 27/12/2026
```
node patches/cham-ro.mjs     # sau patches/mic-hai-tieng.mjs
```
- Mục tiêu: người Trung nghe hiểu là đạt. Chỉ bắt đọc lại khi dễ hiểu nhầm: thiếu tiếng, lệch rõ từ hai tiếng, câu một hai tiếng, hoặc đổi nghĩa (mua/bán). zh/z, sh/s, ch/c, n/l, an/ang, in/ing chỉ là gợi ý. AI nghe ra đúng câu thì đạt.
- So với âm dễ lẫn: chấm lại câu với âm người Việt hay nhầm (`rivalTargets` trong pron-target.js), xem bản thu giống bên nào hơn. Tối đa bốn lượt, quá 5 giây thì dừng.
- Mỗi tiếng sai có ba phần: đang nghe giống gì, đọc lại thế nào (lưỡi, môi, hơi), tự kiểm tra. Mọi tiếng sai đều được tô màu (bản cũ chỉ tô hai).
- Bỏ biểu đồ cao độ và "Xem chi tiết đường giọng" ở Luyện câu. Tiến độ và Thư viện lỗi lấy kết quả của bộ chấm này, không lấy bộ đo cũ.
- Thu âm: iPhone ngắt micro giữa chừng vẫn giữ phần đã thu; giữ thêm 0,25 giây cuối câu; micro bị khóa tiếng thì mở lại một lần; 2,5 giây chưa có tiếng thì nhắc; bản thu không có tiếng nói thì báo, không chấm.
- Đo trên giọng máy Tingting (dùng để chọn ngưỡng) và Meijia (để kiểm lại), mỗi giọng 102 câu đúng: câu đúng bị bắt đọc lại 19/204 → 0/204; tiếng đúng bị nhắc oan 60/798 → 14/798; lỗi âm được chỉ ra 46/136 → 95/136; lỗi thanh 18/28 → 16/28; thiếu tiếng và đọc câu khác vẫn bắt lại 32/32. Chưa đo trên giọng người học và iPhone thật.

## Đọc lại từng từ, tách Pinyin đúng, giọng trên máy, 27/12/2026
```
node patches/cham-ro.mjs && node patches/giong-may.mjs     # đúng thứ tự này
```
- Chỉ một micro (yêu cầu của người dùng, đừng thêm micro trong thẻ từ). Bản thu ngắn hơn 55% lần đọc cả câu gần nhất được hiểu là đọc lại một từ: `findWord` thử từ đang chọn và các từ vừa bị nhắc trước, rồi các từ còn lại. Không rõ từ nào thì giữ nguyên kết quả cũ và nói rõ. Chạm một tiếng để chọn từ muốn luyện.
- Từ rời chấm theo ngưỡng riêng (`word` trong `judge`): soát thanh 3/4 kỹ hơn, và soát chặt đúng lỗi vừa bị nhắc (`W_SAME`). Giọng máy, 23 cặp: đọc lại đúng được nhận 21/23, đọc lại vẫn sai bị nhắc 23/23. Phải thêm nền rất nhỏ quanh từ ngắn, im lặng tuyệt đối làm máy nghe sót (yú, rè).
- Ngưỡng riêng cho từng cặp âm (`R_PAIR`): ba câu khó, lỗi n/l và r/l bắt được 4/6 (trước 0/6), báo oan không tăng. Thanh ở tiếng cuối câu dài vẫn hay lọt: hạ ngưỡng sẽ báo oan.
- Tách từ viết liền theo quy tắc Pinyin (`splitLetters`): trước đây jīròu thành "jīr òu", shēngrì thành "shēngr ì", rènao thành "rèn ao".
- mǎi/mài và các cặp trong MIX: không nới ngưỡng thanh 3 → 4 như các tiếng khác.
- Thử 10 câu dễ đến khó (hai giọng máy): 20/20 câu đọc đúng đạt; n/l, r/l và thanh cuối câu trong câu dài còn lọt nhiều.
- Giọng đọc: thiếu giọng của chuẩn đang chọn thì dùng giọng Trung còn lại; không phát được thì luôn hiện chữ báo; Cài đặt có tên giọng và nút Nghe thử.

## Dẫn cài giọng đọc cho máy không có tiếng, 27/12/2026

- Máy đọc được tiếng Trung không thấy gì thêm. Máy không có giọng Trung, hoặc bấm Nghe mà không ra tiếng, thì app hiện "Máy này chưa đọc được tiếng Trung" với nút "Cài giọng đọc".
- Khung hướng dẫn (`assets/cai-giong.js`) có ba bước: thử loa bằng tiếng bíp, tải giọng có sẵn của máy, nghe thử và chọn giọng. Tải xong quay lại thì app tự sang bước nghe thử; đóng app giữa chừng thì mở lại làm tiếp.
- Cài đặt có thêm nút "Không nghe thấy?" cho trường hợp máy báo đã đọc mà thật ra im, app không tự nhận ra được.
- Trang web không được phép tự tải giọng của Apple hay tự mở Cài đặt của iPhone.
- Vá bằng `patches/cai-giong.mjs`, chạy sau `giong-may.mjs`.

## Hỏi "có nghe thấy không" và nhận ra app mở trong Messenger, 27/12/2026

- iPhone có khi báo đã đọc xong mà loa im, app không tự biết được. Trên iPhone, sau lần Nghe đầu tiên app hỏi "Bạn có nghe thấy tiếng Trung vừa đọc không?". Trả lời "Có nghe" thì không hỏi nữa; "Không nghe" thì mở hướng dẫn.
- App mở bên trong Messenger, Facebook, Zalo, Instagram, Line: khung hướng dẫn chỉ cách mở bằng Safari hoặc Chrome trước.
- Sửa trong `assets/cai-giong.js` và `patches/cai-giong.mjs`.

## iPhone im tiếng vì nút Im lặng, 28/12/2026

- Trên iPhone, Safari cho giọng đọc chạy ở kênh âm thanh riêng (WebKit: `setUsesApplicationAudioSession:NO`), nên `audioSession = playback` không giúp giọng đọc vượt nút Im lặng. Tiếng bíp thì vượt được, vì vậy hướng dẫn cũ kết luận "loa tốt" và bảo đi tải giọng: sai hướng.
- `assets/cai-giong.js`: trên iPhone có giọng Trung, bước đầu là tắt Im lặng rồi nghe thử bằng chính giọng đọc; vẫn im mới thử loa và tải giọng.
- Đã thử bằng iPhone giả lập trên trình duyệt. Chưa thử trên iPhone thật.
