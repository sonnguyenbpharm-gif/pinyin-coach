// Luyện câu: bảng "Đọc gần như thế nào?" / "Các âm tiết" thu gọn được, nhớ lựa chọn (localStorage pc-syl-open, mặc định mở)
// Chạy từ thư mục gốc repo, sau mic-thu-lai.mjs: node patches/thu-gon-am-tiet.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8')
for (const [a, b] of [
  [
    'function bC({a:e,voice:t}){',
    'function __PCSyl({title:e,className:t,children:n}){let[r,i]=v.useState(()=>localStorage.getItem(`pc-syl-open`)!==`0`);return N.jsxs(`section`,{className:P(`rounded-2xl px-4 ring-1`,r?`pb-4`:``,t),children:[N.jsx(`h2`,{children:N.jsxs(`button`,{type:`button`,"aria-expanded":r,onClick:()=>{localStorage.setItem(`pc-syl-open`,r?`0`:`1`),i(!r)},className:`flex w-full items-center justify-between gap-2 text-left`,style:{minHeight:52,touchAction:`manipulation`},children:[N.jsx(`span`,{className:`font-semibold text-slate-800 dark:text-slate-100`,children:e}),N.jsxs(`span`,{className:`inline-flex shrink-0 items-center gap-1 text-sm text-slate-500`,children:[r?`Thu gọn`:`Mở`,N.jsx(_e,{size:16,className:P(`transition-transform`,r&&`rotate-180`)})]})]})}),r&&n]})}function bC({a:e,voice:t}){',
  ],
  [
    'N.jsxs(`section`,{className:P(`rounded-2xl p-4 ring-1`,ie?`bg-hint-50 ring-hint-200 dark:bg-sky-950/30 dark:ring-sky-900`:`bg-white ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800`),children:[N.jsx(`div`,{className:`mb-3 flex flex-wrap items-baseline justify-between gap-2`,children:N.jsx(`h2`,{className:`font-semibold text-slate-800 dark:text-slate-100`,children:ie?`Đọc gần như thế nào?`:`Các âm tiết`})}),',
    'N.jsxs(__PCSyl,{title:ie?`Đọc gần như thế nào?`:`Các âm tiết`,className:ie?`bg-hint-50 ring-hint-200 dark:bg-sky-950/30 dark:ring-sky-900`:`bg-white ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-800`,children:[',
  ],
]) {
  if (s.includes(b)) continue
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
fs.writeFileSync(FILE, s)
console.log('Đã thêm nút thu gọn bảng âm tiết vào', FILE)
