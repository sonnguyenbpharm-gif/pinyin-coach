# Tăng tốc, sửa lỗi đứng và tính năng 21/12/2026

Vá thẳng vào bản build (cùng cách với các bản vá trước). Mỗi script thay chuỗi neo, mỗi neo phải có đúng 1 lần (không thì báo lỗi và dừng); chạy lại nhiều lần không sao, chỗ đã vá sẽ được bỏ qua. Chạy từ thư mục gốc repo, theo thứ tự:

```
node patches/perf-sw.mjs
node patches/perf-tim-viet.mjs
node patches/perf-am-thanh.mjs
node patches/luu-mic-on-tap.mjs
```

Khi build lại từ mã nguồn gốc trên Mac, cần chép các thay đổi này vào source, nếu không chúng sẽ bị ghi đè.

## 1. Service worker (`sw.js`, `patches/perf-sw.mjs`)
- **Lỗi nặng đã sửa:** từ khi có `sync.js`, app chỉ được nạp sau sự kiện `load` (sync.js chờ đồng bộ 2,5–8 giây rồi mới import bundle). Vì vậy dòng đăng ký service worker (`window.addEventListener('load', …)`) không bao giờ chạy. Hệ quả trên production: không có bộ nhớ đệm, không chạy được khi offline, và `dict.json` (12 MB) tải qua mạng mỗi lần mở app. Bây giờ, nếu trang đã load xong thì app đăng ký service worker luôn, sau 1 giây.
- `data/` (dict.json, t2s.json, wordindex.json): trả ngay bản đã lưu. Ở nền, app gửi một yêu cầu HEAD để so ETag/Last-Modified, tối đa 1 lần mỗi 10 phút cho mỗi file, và chỉ tải lại khi file thật sự đổi. Máy chủ GitHub Pages ở các nơi lệch nhau vài giây về thời gian sửa file, nên app coi chênh lệch ≤ 120 giây là cùng bản.
- Trang/app shell: lấy từ mạng; nếu sau 4 giây vẫn chưa xong mà đã có bản lưu thì dùng bản lưu. Mạng yếu không còn bị màn hình trắng.
- `audio/`: trả lời yêu cầu Range bằng mã 206 (cắt từ bản lưu), vì Safari bị đứng khi nhận mã 200.
- Không đụng yêu cầu khác nguồn (máy chủ tài khoản/đồng bộ workers.dev, MyMemory, AI). Các yêu cầu này đi thẳng ra mạng như trước.
- `pc-shell-v6` → `pc-shell-v7`. Bộ nhớ `pc-media-v2` giữ nguyên.

## 2. Tìm theo nghĩa tiếng Việt (`patches/perf-tim-viet.mjs`)
Trước đây, mỗi lần gõ, hàm tìm (`t1`) bỏ dấu và tách nghĩa cho khoảng 113 nghìn nghĩa. Bây giờ app dựng bảng nghĩa không dấu **một lần** ngay sau khi tải từ điển, chia thành từng lát 3000 khóa và nhường máy giữa các lát. Lúc tìm, app chỉ chấm điểm những nghĩa có chứa nguyên từ cần tìm. Kết quả **giống hệt** trước (đã so 10 truy vấn).

Đo trên Mac (Node, dict.json thật):

| Truy vấn | Trước | Sau |
|---|---|---|
| ăn / an | 490 / 458 ms | 58 / 39 ms |
| bác sĩ / bac si | 458 / 448 ms | 15 / 14 ms |
| nước / thuốc | 483 / 599 ms | 27 / 24 ms |
| cảm ơn, đi học, nha thuoc, xin chào | 448–478 ms | 13–14 ms |

Dựng bảng: 289 ms, chia 32 lát (~9 ms mỗi lát, không khóa màn hình). iPhone chậm hơn Mac vài lần, nên trước đây mỗi chữ gõ vào có thể đứng 1–3 giây.

## 3. Âm thanh và micro (`patches/perf-am-thanh.mjs`)
- Phát audio: thêm giới hạn an toàn, 20 giây khi chưa biết độ dài clip, sau đó bằng độ dài / tốc độ + 3 giây. Trước đây Safari có lúc dừng clip mà không báo gì, nên nút Nghe quay mãi.
- Đo mức âm khi thu: dùng lại một bộ đệm cho cả lượt thu, và cập nhật khoảng 15 lần/giây thay vì mỗi khung hình. Rời màn hình khi micro vừa mở thì micro vẫn được tắt. `cleanup()` ngắt cả analyser.

## 4. Tính năng (`patches/luu-mic-on-tap.mjs`)
- **A. Lưu nhanh:** nút dấu trang ngay cạnh câu Pinyin lớn. Chưa lưu thì hiện BookmarkPlus, đã lưu thì hiện BookmarkCheck. Nút bị khóa khi cách đọc còn mơ hồ. Đã bỏ nút "Lưu câu" ở cuối, vẫn giữ "Ôn ngay" và "Shadowing".
- **B. Nút micro:** khi đang nghe, nút có nền đỏ rõ và nhấp nháy. Trước đây nền trắng của Button đè lên, trông như ô trắng và người học tưởng app bị đứng. Rời màn hình thì micro/bộ nhận giọng được tắt. Quên bấm dừng thì app tự dừng sau 20 giây.
- **D. Ôn tập:** mọi câu đã lưu đều vào ôn; đã bỏ giới hạn thẻ mới mỗi ngày ở cả Thẻ ghi nhớ và Luyện nói. "Kho câu và từ đã lưu" luôn hiện ở trang Ôn tập, kể cả khi đang ôn.
- **E. Nghĩa cũ dạng từng từ:** bản build đã có sẵn chức năng sửa nghĩa cũ (sửa kho câu ở Ôn tập/Thư viện, cập nhật nghĩa của câu đã lưu), nên không cần vá.
- **C. Micro qua AI (Whisper, `/stt?lang=auto`): chưa làm.** `/stt` của máy chủ hiện tại (`server/src/ai.js`) chỉ dùng Azure và cần mã ngôn ngữ cụ thể, không có Whisper/auto. Cần máy kia thêm route này vào máy chủ (tham khảo hàm `stt` + `whisper` trong `worker/worker.js` trên Mac) rồi deploy máy chủ trước.
- **Chưa làm:** đưa phân tích cao độ sang luồng phụ (Web Worker). Trong bản build đã minify, việc này phải tách cả bộ phân tích ra file riêng, quá rủi ro.

## Đã thử
- `node --check` (ES module) cho `index-Ctw_Wxtz.js`, `Review-qM8GNScz.js`, `flashcard.js`, `sw.js`: hợp lệ.
- Kiểm tra bằng máy chủ tĩnh trên máy và Chrome không giao diện, dùng hồ sơ riêng. Không đăng nhập tài khoản thật: cổng đăng nhập được mở bằng địa chỉ máy chủ giả trên máy (127.0.0.1), nên không gửi gì lên máy chủ thật.
  - Service worker đăng ký và kích hoạt. Sau khi tải lại, `dict.json` được service worker trả (`fromServiceWorker: true`) và máy chủ chỉ nhận một yêu cầu HEAD, không tải lại 12 MB.
  - Hàm so phiên bản và cắt Range: 8/8 bài kiểm tra đạt.
  - Luyện câu: câu Pinyin hiển thị đúng; tìm "thuốc" ra kết quả từ điển và bản dịch MyMemory. Nút lưu cạnh câu hoạt động (chuyển sang "Đã lưu"); nút "Lưu câu" ở cuối đã mất, "Ôn ngay" vẫn còn.
  - Ôn tập: Thẻ ghi nhớ hiện đúng, câu vừa lưu vào ôn ngay, có "Kho câu và từ đã lưu (1)". `account.html` mở được. Không có lỗi JS.
- **Chưa thử:** iPhone thật (Safari, giọng đọc, micro); bấm micro thật (không dùng micro khi thử); đăng nhập và đồng bộ với máy chủ thật.
