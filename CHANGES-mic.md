# Mic ở Luyện câu: tự nhận tiếng Việt / tiếng Trung, 23/12/2026

```
node patches/mic-tu-nhan.mjs     # sau patches/iphone-lag.mjs
```

**Phải deploy máy chủ (`server/`) trước, rồi mới đưa app lên.** App mới gọi `/stt?lang=auto`; máy chủ cũ chưa có thì lần nào cũng báo lỗi và bắt chọn tiếng.

## Cách dùng mới
- Chạm micro một lần rồi nói tiếng Việt hoặc tiếng Trung. Ngừng nói khoảng 0,9 giây là app tự gửi; chạm nút đỏ để dừng sớm. Trước đây phải mở menu chọn tiếng trước mỗi lần nói.
- App hiện "Nghe được (tiếng Việt / tiếng Trung)". Nhận sai tiếng thì bấm "Sai rồi, tôi nói tiếng …": app nghe lại đúng đoạn vừa thu, không phải nói lại.
- Máy chủ lỗi, mất mạng hoặc hết lượt: hiện hai nút chọn tiếng để dùng bộ nhận giọng của máy như cũ.
- Im lặng 7 giây thì dừng và không gửi gì. Tối đa 15 giây mỗi lần nói. Rời màn thì tắt micro.

## Lỗi cũ đã sửa
- Nói tiếng Trung ở chế độ Đài Loan ra chữ phồn thể, trong khi từ điển chỉ có giản thể, nên Pinyin bị thiếu âm. Bây giờ đổi sang giản thể trước.
- Nói tiếng Việt mà câu trùng dạng Pinyin ("xin chào") bị hiểu thành Pinyin. Bây giờ luôn được dịch như tiếng Việt.

## Máy chủ (`server/src/ai.js`)
- `/stt?lang=auto|vi|zh` dùng Whisper large v3 turbo trên Cloudflare Workers AI (binding `AI` đã có sẵn, không cần khóa Azure).
- Mỗi câu gửi song song ba lượt: tự nhận tiếng, ép tiếng Việt, ép tiếng Trung. Lượt nào chắc chắn về trước thì dùng ngay, vì thời gian trả lời của Cloudflare dao động nhiều. Câu tiếng Trung phải có chữ Hán, câu tiếng Việt thì không. Bỏ các câu Whisper hay bịa khi im lặng ("hãy subscribe…").
- Chi phí theo bảng giá Cloudflare: 46,63 neuron mỗi phút, nhân ba lượt; hạn mức miễn phí 10.000 neuron mỗi ngày, tức khoảng 70 phút nói nếu không dùng AI việc khác. AI dịch câu dùng chung hạn mức này.
- App hỏi đồng ý một lần trước khi gửi giọng. Máy chủ của app không lưu âm thanh.

## Đã thử
- Máy chủ, kết quả Whisper giả lập: 8/8 tình huống đúng.
- Whisper thật qua bản chạy tạm trên máy, giọng máy tiếng Anh đọc nhại (không có giọng Việt/Trung để thử): gọi được, đúng định dạng, gần im lặng thì trả rỗng. Một lượt mất 1,3–7,4 giây; cả câu 2,9–7,5 giây, trước khi chạy song song là 9–11,5 giây.
- App trên Chrome với micro giả và máy chủ giả: tự dừng, nhận Việt/Trung, đổi phồn thể, nút "Sai rồi", máy chủ lỗi, dừng sớm, im lặng, rời màn. Đều đạt; các bài kiểm tra cũ về cập nhật, mất mạng, đồng bộ vẫn đạt.

## Chưa thử
- Whisper thật: độ chính xác và thời gian trả lời với giọng người Việt nói tiếng Trung, câu ngắn. Các ngưỡng 0,6 và 0,9 giây là giá trị ban đầu.
- iPhone thật: micro Safari, ngưỡng tự dừng ở chỗ ồn.

## Sửa lỗi "speech not configured", 23/12/2026
- Mic bản cũ, khi hỏi đồng ý gửi giọng, đã lưu luôn `voice: true` trong `pc-cloud`. Máy nào từng dùng mic cũ đều hiện khung "Chấm bằng AI (Azure)", trong khi máy chủ không có khóa Azure. Nay Luyện câu luôn dùng khung chấm trên máy.
- App bản cũ còn lưu trên điện thoại gọi `/stt?lang=vi-VN|zh-TW|zh-CN` (Azure). Máy chủ chưa có khóa Azure thì nay nghe bằng Whisper; `/assess` báo rõ cần mở lại app để lấy bản mới.
- Đã tái hiện lỗi trên bản production cũ và thấy hết lỗi trên bản sửa (Chrome, micro giả, máy chủ giả).

## Sửa lỗi chấm xong không đọc lại được ("Không mở được micro"), 23/12/2026
```
node patches/mic-thu-lai.mjs     # sau patches/cham-phat-am.mjs
```
- Nút "Nghe" (giọng máy) đặt `navigator.audioSession.type = "playback"` rồi để nguyên; Safari từ chối mở micro ở chế độ đó. Nay trước khi thu, app tắt tiếng đang phát và đổi sang `play-and-record`, thu xong trả về `auto`.
- Lỗi mở micro tạm thời thì tự thử lại một lần. Vẫn lỗi thì hiện kèm tên lỗi.
- Áp dụng cho mọi chỗ thu âm: Luyện câu, mic nhập câu, Thẻ ghi nhớ.
- Đã thử trên Chrome có giả lập quy tắc trên của Safari: bản cũ lỗi, bản mới thu lại được. Chưa thử trên iPhone thật.

## Mic nhạy hơn, 23/12/2026
```
node patches/mic-nhay.mjs     # sau patches/mic-thu-lai.mjs
```
- Thu xong mà tiếng nhỏ thì tăng âm lượng (tối đa 20 lần, không để vỡ tiếng) trước khi nghe lại, chấm phát âm, nhận câu. Im lặng hoặc tiếng đã đủ to thì giữ nguyên bản thu.
- Mic nhập câu chỉ hiện "Đang nghe…" khi mic đã mở thật; trước đó hiện "Đang mở micro…". Bản cũ hiện sớm nên dễ mất chữ đầu câu.
- Ngưỡng nhận ra tiếng nói hạ từ 0,012 xuống 0,0025, vẫn so với tiếng ồn xung quanh (gấp 3).
- Bản thu được tăng âm lượng lưu dạng WAV 24 kHz, khoảng 48 KB mỗi giây.
- Đã thử trên Chromium, mic và máy chủ giả, 7 tình huống (rất nhỏ, nhỏ, vừa, to, phòng ồn, im lặng). Chưa thử trên iPhone thật.

## Mic nhập câu hiện chữ ngay khi nói, 27/12/2026
```
node patches/mic-nhanh.mjs     # sau tất cả bản vá khác của index-Ctw_Wxtz.js
```
- Chỉ đổi micro cạnh ô nhập ở Luyện câu. Micro thu âm và chấm phát âm giữ nguyên.
- Cách chính: bộ nhận giọng của trình duyệt (Safari: Apple, Chrome: Google), chữ hiện dần trong ô nhập. Tiếng Trung hiện Pinyin.
- Chọn Tiếng Việt / Tiếng Trung ngay lúc đang nghe, nhớ cho lần sau (`pc-mic-lang`, mặc định tiếng Việt).
- Chuyển sang thu âm + AI như cũ khi: trình duyệt không có bộ nhận giọng, báo lỗi, 7 giây không ra chữ, hoặc tự báo độ chắc dưới 0,55. Hỏng hai lần liền thì dùng AI luôn.
- Nút "Chưa đúng, để AI nghe lại". Bấm với tiếng Trung thì tiếng Trung dùng AI cho tới khi mở lại app.
- Hỏi đồng ý lại một lần (`pc-mic-ok2`) vì giọng có thể đi qua Apple/Google.
- Không còn hiện chữ Hán khi không đổi được sang Pinyin.
- Đã thử trên bản thử, khổ iPhone, bộ nhận giọng, micro và AI giả lập. Chưa thử giọng thật, Safari iPhone thật, độ chính xác so với Google Dịch. Các mốc 1,4 giây, 7 giây và 0,55 là giá trị ban đầu.

## Một biểu tượng micro, chọn Tiếng Trung hoặc Tiếng Việt; Pinyin đúng hơn, 27/12/2026 (đã đưa lên: 5903e32)
```
node patches/mic-hai-tieng.mjs     # sau patches/mic-nhanh.mjs; không chạy lại mic-nhanh.mjs sau tệp này
```
- Chạm micro hiện hai lựa chọn, chọn là nghe ngay. Bỏ nhớ tiếng lần trước (`pc-mic-lang`).
- Chờ hết câu 0,8 giây (Trung 0,85), trước là 1,4; chờ kết quả cuối tối đa 0,6 giây, trước là 1. Tiếng Việt được dịch trước trong lúc chờ.
- Bỏ quy tắc "độ chắc dưới 0,55 thì bắt nói lại cho AI", và "bấm Chưa đúng một lần là tiếng Trung dùng AI mãi". AI chỉ tự chạy khi máy không nhận được giọng.
- Tiếng Trung: có cách nghe khác thì hiện tối đa hai câu để chọn. Nút "Nói lại", "Để AI nghe".
- Đổi sang Pinyin: chữ số đọc thành chữ (bản cũ bỏ mất số). Thanh nhẹ theo giọng: phổ thông xuésheng, Đài Loan xuéshēng; câu người học gõ rõ thì hiện đúng như gõ. Xóa một lần bản dịch lưu tạm.
- Đo 230 câu mẫu, Pinyin hiện khác câu gốc: trước 68, sau 19 (chỉ còn 一, 不, 个 hiện thanh gốc và dấu nối).
- Đo Whisper large v3 turbo, 24 câu giọng máy: đúng 16-18, giữa 1,0-1,7 giây, lâu nhất 8,5 giây. Nova-3 không có tiếng Trung trên Workers AI. Vì vậy không dùng AI làm cách chính.
- Đã thử trên bản thử với bộ nhận giọng giả lập. Chưa thử giọng thật và iPhone thật.
