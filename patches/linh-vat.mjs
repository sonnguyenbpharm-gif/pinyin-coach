// Gắn linh vật Pīn (assets/linh-vat.js, assets/linh-vat/*.svg) vào các màn. Chạy từ gốc repo: node patches/linh-vat.mjs
// Chạy sau mọi bản vá khác. Chạy lại không sao. Thiếu một chuỗi neo thì dừng trước khi ghi bất cứ tệp nào.
import fs from 'node:fs'
const IMP = 'import __Pin from"./linh-vat.js";'
const VA = {
  'assets/index-Ctw_Wxtz.js': [
    // nạp sau, hỏng thì app vẫn chạy như thường
    ['function __PCW(p){', 'function __PCPin(p){let[C,S]=v.useState(()=>window.__pcPin||null);v.useEffect(()=>{C||import(`./linh-vat.js`).then(m=>S(()=>m.default)).catch(()=>{})},[]);return C?N.jsx(C,p):null}function __PCW(p){'],
    // bộ phát câu mẫu báo lúc bắt đầu và lúc dừng
    ['e.standard):null;n(!0);try{let n=a?{url:null}', 'e.standard):null;n(!0),window.__pcPinNghe?.(1);try{let n=a?{url:null}'],
    ['catch(e){c(e.message)}finally{n(!1)}},busy:t,lastSource:r', 'catch(e){c(e.message)}finally{n(!1),window.__pcPinNghe?.(-1)}},busy:t,lastSource:r'],
    // cạnh nút micro
    ['a===`rec`?N.jsx(xt,{size:r?20:26,fill:`currentColor`}):N.jsx(dt,{size:r?22:30})})]})', 'a===`rec`?N.jsx(xt,{size:r?20:26,fill:`currentColor`}):N.jsx(dt,{size:r?22:30})}),N.jsx(__PCPin,{loai:`mic`,rec:a===`rec`,nho:r})]})'],
    // Luyện câu: khoảng trống bên phải, trên nút Nghe
    ['className:`flex flex-wrap gap-1.5 pt-1`,children:[N.jsx(vs,{tone:`blue`,children:iC[o]}),', 'className:`relative flex flex-wrap gap-1.5 pt-1`,children:[N.jsx(__PCPin,{loai:`nghe`}),N.jsx(vs,{tone:`blue`,children:iC[o]}),'],
  ],
  'assets/Today-Dwxk4HXZ.js': [
    ['import{Ft as e,', IMP + 'import{Ft as e,'],
    ['p.jsx(t,{to:`/review`,children:p.jsxs(e,{className:`h-full`,', 'p.jsx(t,{to:`/review`,children:p.jsxs(e,{className:`relative h-full`,'],
    // cùng cách đếm với số "thẻ đến hạn" ngay bên trên
    ['children:`thẻ đến hạn`})]', 'children:`thẻ đến hạn`}),p.jsx(__Pin,{noi:`goc`,co:72,style:{right:6,bottom:8},hinh:m?.some(e=>{let t=localStorage.getItem(`pc-fc-dir`);return t===`both`||e.skill===(t===`vi`?`recall`:`listen`)})?`nhac-hoc`:null})]'],
  ],
  'assets/Lesson-BadREt9c.js': [
    ['import{Ft as e,', IMP + 'import{Ft as e,'],
    ['},r.key)})}),S.jsx(i,{children:`Tỷ lệ', '},r.key)})}),S.jsx(__Pin,{loai:`xong`,xong:D.every(e=>T.includes(e.key)),text:`Xong bài học hôm nay!`}),S.jsx(i,{children:`Tỷ lệ'],
  ],
  'assets/flashcard.js': [
    ["import PronCheck from './pron-check.js'\n", "import PronCheck from './pron-check.js'\nimport Pin from './linh-vat.js'\n"],
    ["        h(IconDone, { size: 32, className: 'text-brand-600' }),", "        done ? h(Pin, { hinh: 'hoan-thanh', co: 112 }) : h(IconDone, { size: 32, className: 'text-brand-600' }),"],
  ],
  'assets/video-hoc.js': [
    ["import PronCheck from './pron-check.js'\n", "import PronCheck from './pron-check.js'\nimport Pin from './linh-vat.js'\n"],
    // xong cả bốn phần Nghe, Viết, Nói, Nhớ
    ["    finished && nextMode && h('div', { className: 'pcv-card'", "    h(Pin, { loai: 'xong', moi: true, xong: n > 0 && MODES.every(([m]) => m === 'tu' || count(m) === n), text: 'Bạn đã học xong cả bài!' }),\n    finished && nextMode && h('div', { className: 'pcv-card'"],
  ],
  // giữ sẵn sáu hình trên máy cùng bản app, mất mạng vẫn hiện
  'sw.js': [['(\\.\\/[\\w./-]+\\.(?:js|css))(?:\\?', '(\\.\\/(?:[\\w./-]+\\.(?:js|css)|linh-vat\\/[\\w-]+\\.svg))(?:\\?']],
}
for (const f of ['assets/linh-vat.js', ...['nghe-mau', 'luyen-noi', 'dung', 'chua-dung', 'hoan-thanh', 'nhac-hoc'].map((n) => `assets/linh-vat/${n}.svg`)]) if (!fs.existsSync(f)) throw new Error('thiếu tệp ' + f)
const ghi = []
for (const [f, cap] of Object.entries(VA)) {
  const cu = fs.readFileSync(f, 'utf8')
  let s = cu
  for (const [a, b] of cap) {
    if (s.includes(b)) continue
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${f}: chuỗi neo xuất hiện ${n} lần, chưa ghi gì: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
  }
  ghi.push([f, s, s !== cu])
}
for (const [f, s, doi] of ghi) {
  if (doi) fs.writeFileSync(f, s)
  console.log(doi ? 'Đã vá' : 'Đã có sẵn, không đổi', f)
}
