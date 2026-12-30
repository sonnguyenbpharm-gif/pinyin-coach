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

## Bấm là thu ngay, 30/12/2026
- Bỏ khung hỏi tiếng và khung hỏi tải. Chạm micro là thu ngay theo tiếng dùng lần trước (`pc-mic-tieng`, lần đầu là tiếng Trung); trong khung đang nghe có hai nút để đổi tiếng.
- Lần đầu: vừa nói vừa tải bộ nghe 43 MB, tiếng nói được giữ lại chờ. Máy bật tiết kiệm dữ liệu thì không tự tải, dùng AI máy chủ.
- Không gộp tự nhận tiếng: đo 60 câu Trung, 20 câu Việt (giọng máy), bộ nghe không nhầm câu Trung nào, nhận ra 18/20 câu Việt, nhưng không viết được câu Việt. Khi gặp, app hỏi "Bạn đang nói tiếng Việt?" kèm nút chuyển.

## Sửa mic iPhone không ra chữ, 30/12/2026
- Lỗi: một tiếng động ngắn lúc mở micro bị tính là đã nói, 0,65 giây sau app tự ngắt, người dùng chưa kịp nói. Dựng lại được đúng thông báo "Chưa nghe ra câu này".
- Sửa: chưa ra chữ nào thì chờ 2,5 giây im lặng mới ngắt; 0,3 giây đầu không dùng để đo tiếng ồn nền.
- Không ra chữ: tự nghe lại từ bản ghi trên máy, vẫn không ra thì tự gửi AI máy chủ (chỉ khi đã đồng ý và có ít nhất 0,4 giây tiếng).
- Khung lỗi có dòng "Mã micro" (số giây, độ to, tần số) để tìm lỗi từ ảnh chụp.
- Chưa thử trên iPhone thật.
