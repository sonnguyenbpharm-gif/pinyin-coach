# Giảm lag khi chuyển màn trên iPhone, 23/12/2026

Vá thẳng vào bản build. Chạy từ thư mục gốc repo, **sau** các bản vá trong `CHANGES-perf.md`:

```
node patches/iphone-lag.mjs
```

Script sửa `sw.js`, `sync.js` và `assets/index-Ctw_Wxtz.js`. Mỗi neo phải có đúng 1 lần, không thì dừng và không ghi gì; chạy lại nhiều lần không sao. Khi build lại từ mã nguồn trên Mac phải đưa các thay đổi này vào, nếu không chúng sẽ bị ghi đè.

## Nguyên nhân

1. **Mỗi màn chờ mạng ở lần chạm đầu tiên sau khi mở app (nguyên nhân chính).** Mỗi màn là một file JS riêng, chỉ tải khi chạm. Service worker luôn hỏi mạng trước, kể cả khi máy đã có bản lưu. Trong lúc chờ, React giữ nguyên màn cũ nên người dùng thấy app "đơ". Ôn tập chờ hai lượt mạng nối tiếp (`Review` rồi `flashcard.js`).
2. **Từ điển 12 MB làm bận luồng chính vài giây sau khi mở app.** App phân tích cả file một lần, rồi dựng bảng tìm tiếng Việt bằng các lát nối liền nhau. Chạm menu đúng lúc này thì chậm thêm.
3. **App chờ đồng bộ rồi mới mở**, tối đa 2,5 giây mỗi lần.
4. **Đồng bộ mỗi 60 giây và mỗi khi rời hoặc quay lại app đều đọc và băm toàn bộ dữ liệu học**, kể cả khi không có gì đổi.

Không phải nguyên nhân: AudioContext và giọng đọc (chỉ tạo khi phát hoặc thu); IndexedDB lúc chuyển màn (lần chạm thứ hai chỉ mất vài chục ms với 600 thẻ và 1500 lần nói).

## Đã sửa

- **`sw.js`**: trang, JS, CSS lấy ngay từ một bản lưu nguyên bộ, gồm đủ mọi màn. Ở nền, mỗi lần mở app hoặc quay lại app (tối đa 1 lần mỗi phút), service worker hỏi máy chủ về từng file và so nội dung.
  - Không dựa vào tên file, nên `flashcard.js` và các file vá tại chỗ vẫn cập nhật được. Không cần sửa số phiên bản khi deploy.
  - Có file đổi thì tải thành một bộ mới, dùng từ lần mở sau; không bao giờ trộn file cũ với file mới. App hiện thanh "Có bản mới của app · Cập nhật".
  - Deploy dở dang hoặc rớt mạng giữa chừng: giữ bộ cũ, lần sau thử lại.
- **App**: nạp sẵn 4 màn của thanh menu ngay khi app hiện, các màn còn lại sau đó 1,5 giây. Từ điển đọc từng khúc, nhường máy sau mỗi 8 ms. Bảng tìm tiếng Việt dựng từng lát khoảng 5 ms, nghỉ 30 ms. Quay lại Luyện câu không còn nháy "Đang nạp từ điển…".
- **`sync.js`**: máy đã từng đồng bộ thì chỉ chờ 0,3 giây rồi mở app, phần còn lại chạy nền. Chỉ đọc lại phần dữ liệu app vừa sửa. Không tự tải lại trang khi người dùng đã chạm vào app, chỉ hiện thanh báo. Đăng xuất hoặc rời app khi đang kéo dữ liệu: kéo xong vẫn đẩy dữ liệu lên, không bỏ qua.

**Thay đổi cần biết:** sau khi deploy, lần mở đầu tiên vẫn là bản cũ kèm thanh báo; bấm Cập nhật hoặc mở lại app thì ra bản mới. Trước đây bản mới hiện ngay nhưng phải chờ mạng mỗi lần mở.

## Số đo trước/sau

Chrome không giao diện, khung 375x812, CPU chậm 4 lần, dữ liệu giả (300 câu, 600 thẻ, 1500 lần nói, 2500 lần nghe), máy đã dùng app từ trước. Mỗi ô là một lần đo của lượt cuối; các lượt trước cho kết quả tương tự, riêng cột "ngay khi app vừa hiện" dao động nhiều. Đơn vị ms, tính từ lúc chạm menu tới lúc màn mới hiện đủ.

**Lần chạm đầu sau khi mở app, trước → sau**

| Màn | 4G (trễ 300 ms) | Mạng yếu (trễ 1,5 giây) | 4G, chạm ngay khi app vừa hiện |
|---|---|---|---|
| Hôm nay | 400 → 67 | 1600 → 75 | 2513 → 922 |
| Luyện nghe | 491 → 55 | 1602 → 55 | 2067 → 284 |
| Ôn tập | 926 → 233 | 3256 → 217 | 1272 → 994 |
| Thêm | 389 → 75 | 1579 → 59 | 383 → 282 |
| Luyện câu | 82 → 99 | 83 → 78 | 69 → 459 |

Ở cột cuối, bài thử chạm 5 màn nối tiếp nhau. Bản mới mở app và chuyển màn nhanh hơn nên tới "Luyện câu" khi từ điển còn đang đọc; bản cũ tới đó thì từ điển đã xong.

| Việc khác | Trước | Sau |
|---|---|---|
| Mở app tới lúc hiện menu, 4G | 1584–1612 | 858–902 |
| Mở app tới lúc hiện menu, mạng yếu | 5793 | 861 |
| Đồng bộ khi không có gì đổi: thời gian luồng chính bị chặn (3 lần liên tiếp) | 525, 212, 361 | 347 (lần đầu sau khi mở app), 0, 0 |

**Thời gian chờ nằm ở đâu (bản cũ, lần chạm đầu)**

- Mạng: gần như toàn bộ. 4G khoảng 300 ms mỗi lượt, mạng yếu khoảng 1500 ms mỗi lượt, Ôn tập 2 lượt. Sau khi sửa: không còn yêu cầu mạng nào khi chuyển màn.
- JS chặn luồng chính: 0–57 ms khi app đã ổn định; 870–1940 ms khi chạm vào 3 màn đầu ngay lúc vừa mở app (từ điển).
- IndexedDB và vẽ giao diện, không tách riêng được: xem lần chạm thứ hai, khi không còn mạng. Khoảng 20–155 ms, Ôn tập 170–270 ms, trước và sau như nhau.

Bản WebKit (nhân của Safari) trên Windows, 4G, lần chạm đầu: Hôm nay 717 → 76, Luyện nghe 408 → 47, Ôn tập 835 → 168. Trong bản này service worker không nhận trang, nên số đo chỉ phản ánh việc nạp sẵn màn.

## Đã kiểm tra

- Mất mạng: mở được app, vào đủ 5 màn, mở được `account.html`.
- Vá tại chỗ `flashcard.js` (tên giữ nguyên) và đổi tên một file màn: bản mới tới máy, có thanh báo; bản cũ đang mở vẫn vào được mọi màn.
- Deploy dở dang (trang trỏ tới file chưa có): giữ bộ cũ.
- Máy đang dùng bản hiện tại (`pc-shell-v7`) nâng lên bản này, sau đó mất mạng: vẫn mở và vào đủ màn.
- Từ điển đọc từng khúc giống hệt cách cũ (95.401 khóa). Đồng bộ: không đổi thì không đẩy; sửa 1 và xóa 1 thì đẩy đúng 2; dữ liệu từ máy khác vẫn về.
- `node --check` đạt cho 3 file; không có lỗi JS trong các bài thử trên Chrome.

## Chưa kiểm chứng, còn lại

- **Chưa thử trên iPhone thật**, chưa thử đăng nhập và đồng bộ với máy chủ thật. Số đo trên là giả lập, dùng để so trước/sau, không phải số ms trên iPhone.
- WebKit trên Windows có lúc sập trang ngay khi mở app: 2/6 lần ở cả bản cũ lẫn bản mới, nên không phải do bản vá. Chưa rõ nguyên nhân và chưa biết iPhone có bị không.
- Lúc mở app vẫn còn một đợt JS chặn khoảng 400–500 ms (CPU chậm 4 lần) để chạy file app 635 KB và đọc từ điển. Muốn giảm tiếp phải sửa mã nguồn.
- Ôn tập vẫn chậm nhất (khoảng 230 ms) vì tự đọc thẻ và câu mỗi lần vào. Phần này nằm trong `Review` và `flashcard.js`, đang do nhánh `claude/flashcard-bo-the` sửa nên không đụng tới.
- Hiệu ứng mờ nền của thanh menu (`backdrop-blur`) chưa đo được trên iPhone, nên giữ nguyên.
