// Tính năng 21/12/2026 (chạy từ thư mục gốc repo: node patches/luu-mic-on-tap.mjs)
// A. Luyện câu: nút Lưu (biểu tượng dấu trang) ngay cạnh câu Pinyin lớn; bỏ nút "Lưu câu" ở cuối (giữ Ôn ngay, Shadowing).
// B. Nút micro khi đang nghe: nền đỏ rõ (style trực tiếp, vì nền trắng của Button đè lớp bg-red-500), nhấp nháy;
//    rời màn hình thì tắt micro/bộ nhận giọng; quên bấm dừng thì tự dừng sau 20 s.
// D. Ôn tập: mọi câu đã lưu đều vào ôn (bỏ giới hạn thẻ mới mỗi ngày newPerDay) ở cả Thẻ ghi nhớ và Luyện nói;
//    "Kho câu và từ đã lưu" luôn hiện ở trang Ôn tập, kể cả khi đang ôn.
// Chạy lại nhiều lần không sao: chỗ đã vá sẽ được bỏ qua.
import fs from 'fs'
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8')
  let done = 0
  for (const [a, b] of pairs) {
    if (b ? s.split(b).length - 1 === 1 : !s.includes(a)) continue // đã vá (b rỗng = xoá: neo đã không còn)
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
    done++
  }
  fs.writeFileSync(file, s)
  console.log(`${file}: vá ${done} chỗ, ${pairs.length - done} chỗ đã vá từ trước`)
}
const BM = 'M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z'
patch('assets/index-Ctw_Wxtz.js', [
  // A. biểu tượng BookmarkCheck (bản build chỉ có BookmarkPlus = de)
  ['var de=D(ue),', 'var de=D(ue),__pcBmC=D({name:`bookmark-check`,size:24,node:[[`path`,{d:`' + BM + '`,key:`oz39mx`}],[`path`,{d:`m9 10 2 2 4-4`,key:`pcbmc1`}]]}),'],
  // A. nút lưu cạnh câu (h = đã lưu, ce = lưu, ee = cách đọc còn mơ hồ)
  ['N.jsx(`div`,{className:`pinyin text-3xl leading-snug font-semibold tracking-tight md:text-4xl`,children:w})',
   'N.jsxs(`div`,{className:`flex items-start justify-between gap-2`,children:[N.jsx(`div`,{className:`pinyin text-3xl leading-snug font-semibold tracking-tight md:text-4xl`,children:w}),N.jsx(`button`,{type:`button`,onClick:ce,disabled:h||ee,"aria-label":h?`Đã lưu vào kho ôn tập`:`Lưu câu vào kho ôn tập`,title:h?`Đã lưu vào kho ôn tập`:`Lưu câu`,className:P(`mt-1 shrink-0 rounded-xl p-2 ring-1 transition disabled:cursor-default`,h?`bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-600/15 dark:text-brand-100 dark:ring-brand-700`:`text-slate-500 ring-slate-200 hover:bg-slate-50 hover:text-brand-700 disabled:opacity-60 dark:ring-slate-700 dark:hover:bg-slate-800`),children:h?N.jsx(__pcBmC,{size:22}):N.jsx(de,{size:22})})]})'],
  // A. bỏ nút "Lưu câu" ở cuối
  ['N.jsx(hs,{variant:h?`soft`:`primary`,onClick:ce,disabled:h||ee,icon:h?N.jsx(he,{size:16}):N.jsx(de,{size:16}),children:h?`Đã lưu vào kho ôn tập`:`Lưu câu`}),', ''],
  // B. nút micro đỏ rõ khi đang nghe
  ['${i===`rec`?`bg-red-500 text-white ring-0 hover:bg-red-600`:``}`,',
   '${i===`rec`?`bg-red-500 text-white ring-0 hover:bg-red-600 animate-pulse`:``}`,style:i===`rec`?{backgroundColor:`#ef4444`,color:`#fff`,boxShadow:`none`}:void 0,'],
  // B. tắt micro khi rời màn hình; tự dừng sau 20 s (p = dừng)
  ['[o,s]=v.useState(`vi`),[c,l]=v.useState(null),u=()=>{let e=uc();',
   '[o,s]=v.useState(`vi`),[c,l]=v.useState(null),__pcU1=v.useEffect(()=>(n.__pcGone=!1,()=>{n.__pcGone=!0,n.current?.cleanup();try{r.current?.stop()}catch{}}),[]),__pcU2=v.useEffect(()=>{if(i!==`rec`)return;let e=setTimeout(()=>{p()},2e4);return()=>clearTimeout(e)},[i]),u=()=>{let e=uc();'],
  ['let c=new xp;try{await c.start(),n.current=c,a(`rec`)}', 'let c=new xp;try{await c.start();if(n.__pcGone){c.cleanup();return}n.current=c,a(`rec`)}'],
])
patch('assets/Review-qM8GNScz.js', [
  // D. Luyện nói: không giới hạn thẻ mới
  ['r=e.filter(e=>e.card.state===c.New).slice(0,l.newPerDay*2);', 'r=e.filter(e=>e.card.state===c.New);'],
  // D. Thẻ ghi nhớ: kèm kho câu bên dưới
  ['__m===`flash`)return k.jsx(__FC,{item:r,all:o,settings:l,onMode:__om});',
   '__m===`flash`)return k.jsxs(`div`,{className:`space-y-4`,children:[k.jsx(__FC,{item:r,all:o,settings:l,onMode:__om}),k.jsx(P,{items:Object.values(f)})]});'],
  // D. Luyện nói: kho câu vẫn hiện khi đang ôn
  ['k.jsx(P,{items:Object.values(f)})]})]})}function M(', 'k.jsx(P,{items:Object.values(f)})]}),x&&k.jsx(P,{items:Object.values(f)})]})}function M('],
  ['[`Kho câu đã lưu (`,e.length,`)`]', '[`Kho câu và từ đã lưu (`,e.length,`)`]'],
])
patch('assets/flashcard.js', [
  ['  const fresh = due.filter(isNew).slice(0, (newPerDay || 8) * skills.length)\n', '  const fresh = due.filter(isNew) // mọi câu đã lưu đều vào ôn, không giới hạn thẻ mới mỗi ngày\n'],
])
