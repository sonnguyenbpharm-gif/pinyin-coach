// Chế độ Thẻ ghi nhớ (Flashcard) cho màn Ôn tập (chạy từ thư mục gốc repo: node patches/flashcard.mjs)
// - Thành phần mới nằm ở assets/flashcard.js (mã đọc được, không minify)
// - Review: thêm công tắc "Thẻ ghi nhớ | Luyện nói"; mặc định Thẻ ghi nhớ, nhớ lựa chọn trong localStorage `pc-review-mode`
// - Giữ nguyên dữ liệu: dùng 2 thẻ FSRS sẵn có của mỗi câu (listen / recall) và hàm chấm của app
import fs from 'fs'
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8')
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 60)}`)
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(file, s)
  console.log(`Đã vá ${pairs.length} chỗ trong ${file}`)
}
if (!fs.existsSync('assets/flashcard.js')) throw new Error('Thiếu assets/flashcard.js')
patch('assets/Review-qM8GNScz.js', [
  // nạp thành phần Flashcard
  ['import{Ct as e,', 'import __FC,{ModeSwitch as __MS}from"./flashcard.js";import{Ct as e,'],
  // trạng thái chế độ (hook đặt cùng chỗ các hook khác để thứ tự hook luôn cố định)
  ['[m,b]=O.useState(0);', '[m,b]=O.useState(0),[__m,__sm]=O.useState(()=>{try{return localStorage.getItem(`pc-review-mode`)||`flash`}catch{return`flash`}}),__om=e=>{try{localStorage.setItem(`pc-review-mode`,e)}catch{}__sm(e)};'],
  // chế độ Thẻ ghi nhớ: hiển thị thành phần mới (sau khi mọi hook đã chạy)
  [',!u)return k.jsx(`div`,{className:`p-8 text-slate-400`,children:`Đang tải…`});',
   ',__m===`flash`)return k.jsx(__FC,{item:r,all:o,settings:l,onMode:__om});if(!u)return k.jsx(`div`,{className:`p-8 text-slate-400`,children:`Đang tải…`});'],
  // chế độ cũ (Luyện nói): thêm công tắc để quay lại Thẻ ghi nhớ
  ['u.length>0&&k.jsxs(s,{tone:`blue`,children:[`còn `,u.length]})]})',
   'k.jsxs(`div`,{className:`flex flex-col items-end gap-2`,children:[k.jsx(__MS,{mode:`classic`,onMode:__om}),u.length>0&&k.jsxs(s,{tone:`blue`,children:[`còn `,u.length]})]})]})'],
])
patch('sw.js', [['pc-shell-v5', 'pc-shell-v6']])
