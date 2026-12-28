# Linh vật Pīn trong app (27/12/2026, đưa lên 28/12/2026)

```
node patches/linh-vat.mjs     # chạy sau mọi bản vá khác, từ gốc repo
```
Chạy lại không sao. Thiếu một chuỗi neo thì dừng, không ghi tệp nào.

## Pīn hiện ở đâu
| Hình | Màn | Lúc hiện |
|---|---|---|
| `nghe-mau` | Luyện câu (khoảng trống trên nút Nghe); cạnh micro ở mọi màn có nút thu | Bộ phát câu mẫu của app đang phát |
| `luyen-noi` | Cạnh nút micro: Luyện câu, Thẻ ghi nhớ, phần Nói của Luyện nghe, các màn khác dùng chung nút thu | Micro đang thu |
| `dung` | Cạnh nút micro | Khung "Nghe thử bạn đọc" đang báo đạt: "Rất ổn!", "Đạt rồi!", "Cả câu ổn rồi!", "Đã sửa xong!", hoặc từ vừa đọc lại "Đúng rồi!" |
| `chua-dung` | Cạnh nút micro | Khung đó báo "Gần được rồi!", hoặc từ vừa đọc lại "Chưa được" |
| `hoan-thanh` | Bài học hôm nay; Thẻ ghi nhớ; Luyện nghe | Đánh dấu đủ mọi phần; "Xong bộ này" sau khi đã chấm ít nhất một thẻ; vừa xong đủ bốn phần Nghe, Viết, Nói, Nhớ của bài video |
| `nhac-hoc` | Hôm nay, thẻ "Cần ôn" | Có thẻ đến hạn |

## Quy tắc
- Mỗi lúc một Pīn. Ưu tiên: đang thu, đang nghe mẫu, kết quả, hoàn thành, nhắc học.
- Pīn không tự chấm. `linh-vat.js` chỉ đọc khung kết quả đang hiện (lớp `pcpr-*` của `pron-check.js`). Lỗi micro, chưa nghe ra, AI còn đang nghe hoặc nghe ra câu khác: không hiện hình đúng hay chưa đúng.
- Đổi tên lớp hoặc câu chữ trong khung chấm ("Chưa được", "AI đang nghe", "AI nghe thành") thì sửa hàm `ketQua`.
- Pīn đứng trong khoảng trống có sẵn, không đẩy chữ và nút; sẽ đè lên chữ hoặc nút thì tự ẩn.
- Hình trang trí nên máy đọc màn hình bỏ qua. Máy đặt "giảm chuyển động" thì Pīn không chuyển động.
- Không lưu gì, không gọi mạng ngoài, không thông báo đẩy.

## Kỹ thuật
- Tệp mới: `assets/linh-vat.js`, `assets/linh-vat/*.svg`. Tệp được vá: `index-Ctw_Wxtz.js`, `Today`, `Lesson`, `flashcard.js`, `video-hoc.js`, `sw.js`. Không sửa bộ chấm.
- `sw.js`: giữ sẵn sáu hình (khoảng 120 KB) cùng bản app để dùng lúc mất mạng.
- Muốn đổi hình: thay tệp SVG cùng tên.

## Chưa làm
- Shadowing chưa có Pīn: màn này tự thu âm, không dùng chung nút micro. Nghe câu trong video YouTube cũng không hiện Pīn.
- Chưa thử trên iPhone thật và Safari.

## Biểu tượng app là Pīn (28/12/2026)
- `icon.svg`, `icon-192.png`, `icon-512.png` đổi sang mặt gấu đen; giữ nguyên tên tệp nên không phải sửa màn nào. Làm lại bằng `patches/bieu-tuong.mjs`, xuất PNG bằng `sips`.
- iPhone giữ biểu tượng cũ của app đã thêm ra màn hình chính: phải xóa biểu tượng rồi thêm lại.
