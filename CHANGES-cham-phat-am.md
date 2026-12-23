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
