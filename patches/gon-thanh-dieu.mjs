// Luyện câu: bỏ thẻ "Thanh 2 (lên): từ giữa đi lên" (lặp lại ô âm tiết ngay phía trên);
// ghi chú biến điệu dưới câu thu gọn được, mặc định thu gọn, nhớ lựa chọn (localStorage pc-rules).
// Chạy từ gốc repo, sau gon-luyen-cau.mjs: node patches/gon-thanh-dieu.mjs. Chạy lại không sao.
import fs from 'node:fs'
const F = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(F, 'utf8')
if (s.includes('__PCRules')) console.log('Đã có sẵn, không đổi', F)
else {
  const once = (a, b) => {
    if (s.split(a).length !== 2) throw new Error('không thấy chuỗi neo: ' + a.slice(0, 70))
    s = s.replace(a, () => b)
  }
  // thẻ thanh điệu: từ N.jsxs(`div`,{className:P(`flex items-center gap-3 …) tới hết ": t.tone.contour]})]}),"
  const end = 'children:[e.halfThird?`Thanh 3 — nửa thanh`:Em[e.spoken],`: `,t.tone.contour]})]}),'
  const start = 'N.jsxs(`div`,{className:P(`flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/50`,hg[e.spoken]),children:['
  const i = s.indexOf(start)
  const j = s.indexOf(end)
  if (i < 0 || j < i || j - i > 700) throw new Error('không thấy thẻ thanh điệu')
  s = s.slice(0, i) + s.slice(j + end.length)

  once('E.length>0&&!ee&&N.jsx(`ul`,{className:`space-y-1 pt-1 text-sm text-slate-600 dark:text-slate-300`,children:E.map(', 'E.length>0&&!ee&&N.jsx(__PCRules,{n:E.length,children:E.map(')
  once(
    'function __PCSyl({',
    'function __PCRules({n:e,children:t}){let[n,r]=v.useState(()=>localStorage.getItem(`pc-rules`)===`1`);return N.jsxs(`div`,{className:`pt-1`,children:[N.jsxs(`button`,{type:`button`,onClick:()=>{localStorage.setItem(`pc-rules`,n?`0`:`1`),r(!n)},"aria-expanded":n,className:`inline-flex items-center gap-1.5 rounded-full bg-slate-100 py-1 pr-3 pl-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`,children:[N.jsx(_e,{size:16,className:P(`transition-transform`,n&&`rotate-180`)}),n?`Ẩn ghi chú thanh`:`Ghi chú thanh`,N.jsx(`span`,{className:`rounded-full bg-white px-1.5 text-xs text-slate-500 dark:bg-slate-900`,children:e})]}),n&&N.jsx(`ul`,{className:`mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300`,children:t})]})}function __PCSyl({',
  )
  fs.writeFileSync(F, s)
  console.log('Đã vá', F)
}
