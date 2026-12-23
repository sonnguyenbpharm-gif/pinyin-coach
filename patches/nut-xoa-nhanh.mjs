// Dấu × xóa nhanh chữ trong ô nhập: Luyện câu, Bảng âm (tìm âm tiết), Phòng thu
// Chạy từ thư mục gốc repo, sau thu-gon-am-tiet.mjs: node patches/nut-xoa-nhanh.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const EDITS = {
  'assets/index-Ctw_Wxtz.js': [
    [
      'function d1({value:e,onSubmit:t,masked:n}){',
      'function __PCX({show:e,onClear:t,style:n}){return e?N.jsx(`button`,{type:`button`,"aria-label":`Xóa chữ đã nhập`,onClick:e=>{e.currentTarget.parentElement.querySelector(`input`)?.focus(),t()},className:`flex shrink-0 items-center justify-center text-slate-500 dark:text-slate-300`,style:{width:44,height:44,touchAction:`manipulation`,...n},children:N.jsx(`span`,{className:`flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800`,style:{width:24,height:24},children:N.jsx(`svg`,{width:12,height:12,viewBox:`0 0 12 12`,fill:`none`,stroke:`currentColor`,strokeWidth:2,strokeLinecap:`round`,"aria-hidden":!0,children:N.jsx(`path`,{d:`M2 2l8 8M10 2l-8 8`})})})}):null}window.__PCX=__PCX;function d1({value:e,onSubmit:t,masked:n}){',
    ],
    [
      'children:`Đang tự nhớ — câu đã được ẩn`}):N.jsx(`input`,{value:r,',
      'children:`Đang tự nhớ — câu đã được ẩn`}):N.jsxs(N.Fragment,{children:[N.jsx(`input`,{value:r,',
    ],
    [
      'spellCheck:!1,"aria-label":`Nhập câu Pinyin hoặc tiếng Việt`})}),!n&&N.jsx(p1,{onText:t}),',
      'spellCheck:!1,"aria-label":`Nhập câu Pinyin hoặc tiếng Việt`,style:{minWidth:0}}),N.jsx(__PCX,{show:!!r,onClear:()=>i(``),style:{marginRight:-14}})]})}),!n&&N.jsx(p1,{onText:e=>{i(e),t(e)}}),',
    ],
  ],
  'assets/Chart-BXXM_A1h.js': [
    [
      'placeholder:`Tìm âm tiết, vd: zh`,className:`h-9 w-40 bg-transparent text-sm outline-none`})',
      'placeholder:`Tìm âm tiết, vd: zh`,className:`h-9 w-40 bg-transparent text-sm outline-none`}),P.jsx(window.__PCX,{show:!!l,onClear:()=>u(``),style:{height:36,marginRight:-12}})',
    ],
  ],
  'assets/Studio-R5-qh8-i.js': [
    [
      'O.jsx(`input`,{value:T,onChange:e=>k(e.target.value),placeholder:`vd: Xièxie nǐ`,className:`pinyin h-11 w-full rounded-xl bg-slate-50 px-3 text-lg ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-brand-500 dark:bg-slate-800 dark:ring-slate-700`})',
      'O.jsxs(`div`,{className:`relative`,children:[O.jsx(`input`,{value:T,onChange:e=>k(e.target.value),placeholder:`vd: Xièxie nǐ`,style:{paddingRight:44},className:`pinyin h-11 w-full rounded-xl bg-slate-50 px-3 text-lg ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-brand-500 dark:bg-slate-800 dark:ring-slate-700`}),O.jsx(window.__PCX,{show:!!T,onClear:()=>k(``),style:{position:`absolute`,right:0,top:0}})]})',
    ],
  ],
}
for (const [file, list] of Object.entries(EDITS)) {
  let s = fs.readFileSync(file, 'utf8')
  for (const [a, b] of list) {
    if (s.includes(b)) continue
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(file, s)
  console.log('Đã thêm dấu × vào', file)
}
