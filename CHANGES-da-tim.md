# Gợi ý câu đã tìm ở ô nhập Luyện câu, 30/12/2026
```
node patches/da-tim.mjs     # sau các bản vá khác, trước linh-vat.mjs; chạy lại nhiều lần không sao
```
- Chạm ô nhập: hiện tối đa 5 câu tìm gần đây. Gõ chữ: hiện tối đa 6 câu đã tìm khớp, theo tiếng Việt (có hoặc không dấu) hay Pinyin (có hoặc không dấu, viết liền cũng được). Chạm là mở luyện ngay.
- Chỉ nhớ khi lần tìm (gõ hoặc nói) ra được câu, từ để luyện. Không nhớ câu mở từ chủ đề, thẻ ôn, nút quay lại.
- Bỏ từng câu bằng ×, hoặc "Xóa hết" (bấm hai lần). Không đụng tới câu đã lưu.
- Mỗi câu là một bản ghi kv `tim:…` = {q, py, hz, vi, at}: tách theo tài khoản, đồng bộ, có trong sao lưu. Giữ 300 câu mới nhất. Chữ Hán chỉ để mở lại đúng từ, không hiện.
- `hop-nhat.js`: hai máy cùng tìm một câu thì giữ lần sau. `sync.js`: câu đã tìm về từ máy khác không làm hiện thanh "Có dữ liệu mới".
- Không đổi máy chủ, không đổi database.
- Đã thử trên bản thử (máy chủ giả), khổ 390 và 1280, sáng và tối, đổi tài khoản, mất mạng. Chưa thử trên iPhone thật và bộ gõ Telex thật.
