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
- Nếu Whisper đoán ra tiếng khác (Quảng Đông, Nhật, Anh…) hoặc độ chắc dưới 0,6 thì nghe lại theo tiếng Việt và tiếng Trung, lấy bản chắc hơn. Bỏ các câu Whisper hay bịa khi im lặng ("hãy subscribe…").
- Chi phí theo bảng giá Cloudflare: 46,63 neuron mỗi phút; hạn mức miễn phí 10.000 neuron mỗi ngày, tức khoảng 214 phút nếu không dùng AI việc khác. AI dịch câu dùng chung hạn mức này.
- App hỏi đồng ý một lần trước khi gửi giọng. Máy chủ của app không lưu âm thanh.

## Đã thử
- Máy chủ, kết quả Whisper giả lập: 6/6 tình huống đúng.
- App trên Chrome với micro giả và máy chủ giả: tự dừng, nhận Việt/Trung, đổi phồn thể, nút "Sai rồi", máy chủ lỗi, dừng sớm, im lặng, rời màn. Đều đạt; các bài kiểm tra cũ về cập nhật, mất mạng, đồng bộ vẫn đạt.

## Chưa thử
- Whisper thật: độ chính xác và thời gian trả lời với giọng người Việt nói tiếng Trung, câu ngắn. Các ngưỡng 0,6 và 0,9 giây là giá trị ban đầu.
- iPhone thật: micro Safari, ngưỡng tự dừng ở chỗ ồn.
