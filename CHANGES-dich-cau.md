# Thay đổi: tăng tốc và đổi thứ tự dịch câu (21/12/2026)

Vá thẳng vào bản build `assets/index-Ctw_Wxtz.js` bằng script `patches/dich-cau.mjs` (thay chuỗi neo, mỗi chuỗi đúng 1 lần).
Khi build lại từ mã nguồn gốc trên Mac, cần chép các thay đổi dưới đây vào source, nếu không sẽ bị ghi đè.

## Thứ tự dịch mới

| Việc | Trước | Sau |
|---|---|---|
| Câu tiếng Việt → Trung (`aS`) | AI → Azure → dịch trình duyệt → MyMemory, rồi dịch ngược kiểm tra | **MyMemory** → kiểm tra nhanh → chỉ khi lỗi/không đạt mới gọi **AI** (thử lại 1 lần) |
| Câu Trung → nghĩa Việt (`oS`) | AI → Azure → trình duyệt → MyMemory | **MyMemory** → AI nếu lỗi |
| Pinyin không dấu → chữ Hán (`uC`) | MyMemory đoán, rồi **luôn** gọi AI khi đã đăng nhập | MyMemory đoán đủ chữ (số chữ = số âm tiết) thì **dừng**, không gọi AI |
| Hàm dịch chung (`iS`) | Azure → dịch trình duyệt → MyMemory | Chỉ MyMemory. Azure để dành cho tính năng khác |

Pinyin không dấu: nếu MyMemory sai lẻ tẻ 1–2 chữ (ví dụ trả 怎幺样 thay cho 怎么样), không bỏ cả câu mà ghép theo từ điển — chọn các từ khớp với bản MyMemory (`o1` + `a1`); ≥80% số chữ khớp thì coi là đạt, không gọi AI. Thử: "ru guo ni you shi jian … chi wan fan zen me yang" → đúng wǎnfàn, zěnme yàng (trước đó ra wàn fàn, yáng).

Kiểm tra nhanh bản MyMemory (`PCok`, không tốn lượt gọi): có chữ Hán; không sót chữ Latin (trừ tên riêng có sẵn trong câu gốc như ABC, Paracetamol); số chữ Hán hợp lý so với số âm tiết tiếng Việt (0,35–2,5 lần).
Nếu AI cũng lỗi thì dùng tạm bản MyMemory và đánh dấu "chưa chắc" (không lưu đệm).

## Tốc độ

- Tải từ điển `dict.json` và `t2s.json` **song song** với bước dịch (trước đây chờ dịch xong mới tải).
- **Lưu đệm** kết quả `aS`, `oS`, `sS`, `dS` trong RAM và `localStorage` (khóa `pc-mt-cache-v1`, tối đa 300 câu). Gộp các lượt gọi trùng đang chạy.
- **Giới hạn chờ**: AI `/interpret` 25 giây, MyMemory 10 giây. Báo lỗi tách "quá thời gian" và "mất mạng".

Đo thật (máy này): câu dài phức tạp ~1,2 s, câu ngắn 0,3–0,7 s, câu đã dịch rồi 0 s. Thử 5 câu Việt dài + 4 câu Pinyin không dấu dài: MyMemory dịch đúng hết, không cần AI.

## Chỗ cần sửa trong source gốc

Các hàm tương ứng trong bản build: `iS` (dịch chung), `aS` (Việt → Trung + Pinyin), `oS` (Trung → nghĩa), `sS`, `dS` (Pinyin không dấu qua AI), `uC` (hook đoán chữ Hán cho Pinyin không dấu), `_c` (gọi `/interpret`), `nS` (MyMemory).
