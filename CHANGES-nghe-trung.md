# Micro tiếng Trung nghe ngay trên máy, 30/12/2026
```
node patches/nghe-trung.mjs     # sau da-tim.mjs, trước linh-vat.mjs
```
- Chỉ đổi lựa chọn "Tiếng Trung" của micro cạnh ô nhập Luyện câu. "Tiếng Việt" và micro chấm phát âm giữ nguyên.
- Cách chính: sherpa-onnx 2.0.4 + mô hình Zipformer nhỏ (Apache 2.0), chạy trong Web Worker. Tải một lần 43 MB (phần chạy 16,6 MB từ app, mô hình 26,3 MB từ Hugging Face, có kiểm SHA-256), cất ở kho `nghe-trung-1`. Giọng không gửi đi.
- "Để AI nghe": gửi bản ghi vừa rồi tới Whisper trên máy chủ, chỉ khi đã đồng ý. Máy không chạy được bộ nghe thì tự chuyển sang cách này.
- Không dùng 3 phút thì tắt máy nghe cho nhẹ máy.
- Đo 60 đoạn ghi (30 câu mẫu, 2 giọng máy, có tiếng ồn): trên máy đúng 58; Whisper đúng 56, tính cả 6 câu viết số bằng chữ số. Mức đệm im lặng được chọn trên chính bộ này.
- Whisper gọi lần lượt từng câu ngày 30/12: 4,5 đến 22,6 giây. Trên máy, trong app: ra câu 0,6 đến 1,1 giây sau khi dứt tiếng (Mac).
- Chưa thử: giọng người thật, giọng người Việt, iPhone thật.
