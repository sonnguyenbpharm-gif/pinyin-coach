// Luyện câu: chữ "Câu gợi ý" thành nút dấu + (nạp câu) (assets/cau-dan.js, assets/cau-doc.js), thêm nhóm "Câu của tôi"
// Câu lưu ở kho kv `cau:…`; sao lưu / khôi phục kèm theo. Chạy từ thư mục gốc repo, sau các bản vá khác: node patches/nap-cau.mjs
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8')
for (const [a, b] of [
  ['__pcKit={get loadDict(){return p_},', '__pcKit={get parse(){return bm},get loadDict(){return p_},'],
  [
    'function sC({current:e,onPick:t}){',
    'function __PCNap(e){let[t,n]=v.useState(()=>window.__pcNapCau||null),[r,i]=v.useState(!1);return v.useEffect(()=>{t||import(`./cau-dan.js`).then(e=>{window.__pcNapCau=e.default,n(()=>e.default)}).catch(()=>i(!0))},[]),t?N.jsx(t,e):N.jsx(`p`,{className:`p-3 text-sm text-slate-500`,children:r?`Chưa mở được phần nạp câu. Kiểm tra mạng rồi tải lại app.`:`Đang mở…`})}function sC({current:e,onPick:t}){',
  ],
  [
    'f=o===`mine`?m1.map(e=>[e.id,e.label]):Object.entries(a_).filter(([e])=>i_.some(t=>t.topic===e)),p=o===`mine`?u:c,',
    'f=o!==`app`?m1.map(e=>[e.id,e.label]):Object.entries(a_).filter(([e])=>i_.some(t=>t.topic===e)),p=o===`dan`?`dan`:o===`mine`?u:c,',
  ],
  [
    'N.jsx(`span`,{className:`shrink-0 text-sm font-medium text-slate-600 dark:text-slate-300`,children:`Câu gợi ý`})',
    'N.jsx(`button`,{type:`button`,onClick:()=>{n&&o===`dan`?r(!1):(s(`dan`),r(!0))},"aria-expanded":n&&o===`dan`,className:P(`flex shrink-0 items-center justify-center rounded-xl ring-1`,n&&o===`dan`?`bg-brand-600 text-white ring-brand-600`:`bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-600/15 dark:text-brand-100 dark:ring-brand-700`),"aria-label":`Nạp câu`,title:`Nạp câu`,style:{width:44,height:44,touchAction:`manipulation`},children:N.jsx(`svg`,{width:20,height:20,viewBox:`0 0 20 20`,fill:`none`,stroke:`currentColor`,strokeWidth:2.2,strokeLinecap:`round`,"aria-hidden":!0,children:N.jsx(`path`,{d:`M10 4v12M4 10h12`})})})',
  ],
  ['onClick:()=>{o===`mine`?d(e):l(e),r(!0)}', 'onClick:()=>{o===`app`?l(e):(d(e),s(`mine`)),r(!0)}'],
  [
    'children:[[`mine`,`Kho bài đã học (${m1.reduce((e,t)=>e+t.items.length,0)})`],[`app`,`Câu mẫu của app`]].map(',
    'children:[[`dan`,`Câu của tôi`],[`mine`,`Kho bài đã học (${m1.reduce((e,t)=>e+t.items.length,0)})`],[`app`,`Câu mẫu của app`]].map(',
  ],
  [
    'N.jsx(`div`,{className:`mt-2 grid gap-1 sm:grid-cols-2`,children:m.map(t=>N.jsxs(`button`,{onClick:()=>h(t),',
    'o===`dan`?N.jsx(__PCNap,{current:e,onPick:e=>{t(e),r(!1)}}):N.jsx(`div`,{className:`mt-2 grid gap-1 sm:grid-cols-2`,children:m.map(t=>N.jsxs(`button`,{onClick:()=>h(t),',
  ],
  ['.filter(([e])=>typeof e==`string`&&e.startsWith(`video:`))', '.filter(([e])=>typeof e==`string`&&/^(video|cau):/.test(e))'],
  ['typeof n[0]==`string`&&n[0].startsWith(`video:`)&&n[1]!=null', 'typeof n[0]==`string`&&/^(video|cau):/.test(n[0])&&n[1]!=null'],
]) {
  if (s.includes(b)) continue
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 90)}`)
  s = s.replace(a, () => b)
}
fs.writeFileSync(FILE, s)
console.log('Đã gắn nút Nạp câu vào', FILE)
