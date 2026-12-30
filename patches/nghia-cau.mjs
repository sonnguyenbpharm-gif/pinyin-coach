// Nghĩa của cả câu chỉ lấy từ bản dịch (MyMemory trước, AI nếu MyMemory lỗi), không ghép nghĩa từng từ trong từ điển nữa.
// Từ điển chỉ còn dùng cho từ đơn và bảng "Nghĩa từng từ".
// Chạy từ thư mục gốc repo, sau nghe-trung.mjs, trước linh-vat.mjs: node patches/nghia-cau.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const EDITS = {
  'assets/index-Ctw_Wxtz.js': [
    // báo lỗi và cho dịch lại
    ['catch(t=>e&&r({busy:!1,needConsent:t.message===`consent`})),()=>{e=!1}},[a,o,t]),n}', 'catch(t=>e&&r({busy:!1,needConsent:t.message===`consent`,err:!0})),()=>{e=!1}},[a,o,t,__tick]),{...n,lai:()=>i(e=>e+1),cho:!!a&&!n.text&&!n.err}}'],
    ['function cC(e,t){let[n,r]=v.useState({busy:!1}),[,i]=v.useState(0);', 'function __PCVi({a:e,std:t}){let n=cC(e,t);return e.sentence?.vi||e.hintVi||n.text||(e.words.length>1?N.jsx(__PCDich,{l:n}):e.words[0]?.candidates[e.words[0].chosen]?.vi?.split(/[;,]/)[0]??`—`)}window.__PCVi=__PCVi;function __PCDich({l:e}){return e.cho?N.jsx(`span`,{className:`text-base text-slate-400`,role:`status`,children:`Đang dịch câu…`}):e.err&&!e.needConsent?N.jsxs(`span`,{className:`flex flex-wrap items-center gap-x-3 text-base text-slate-500`,role:`status`,children:[`Chưa dịch được câu này.`,N.jsx(`button`,{type:`button`,onClick:e.lai,className:`text-brand-700 underline dark:text-brand-100`,style:{minHeight:44},children:`Dịch lại`})]}):null}function cC(e,t){let[n,r]=v.useState({busy:!1}),[__tick,i]=v.useState(0);'],
    ['ae=s.sentence?.vi||s.hintVi||l.text||(ee&&!s.sentenceGuess?', 'ae=s.sentence?.vi||s.hintVi||l.text||(s.words.length>1?``:ee&&!s.sentenceGuess?'],
    ['s.sentenceGuess&&s.needsConfirmation&&N.jsx(`span`,{className:`text-sm text-orange-700 dark:text-orange-300`,children:`Có thể là: `})', 'ae&&s.sentenceGuess&&s.needsConfirmation&&N.jsx(`span`,{className:`text-sm text-orange-700 dark:text-orange-300`,children:`Có thể là: `})'],
    ['!s.sentence&&!s.hintVi&&!l.text&&s.words.length>1&&N.jsxs(`span`,{className:`text-sm text-slate-500`,children:[`Nghĩa từng từ`,l.busy?` (đang dịch câu…)`:``,`: `]}),ae,', '!D&&s.words.length>1&&(ee?N.jsx(`span`,{className:`text-sm text-orange-700 dark:text-orange-300`,children:`Chọn từ đúng ở dưới, app sẽ dịch cả câu.`}):N.jsx(__PCDich,{l})),ae,'],
    ['ee&&!s.sentenceGuess&&N.jsx(`span`,{className:`block text-xs', 'ee&&!s.sentenceGuess&&s.words.length<2&&N.jsx(`span`,{className:`block text-xs'],
    ['(s.sentence||s.hintVi||l.text)&&N.jsx(bC,', '(s.sentence||s.hintVi||l.text||!ee&&l.err)&&N.jsx(bC,'],
    // Tự nhớ: chưa có nghĩa thì hiện trạng thái dịch
    ['N.jsx(`div`,{className:`text-2xl font-semibold`,children:ae})', 'N.jsx(`div`,{className:`text-2xl font-semibold`,children:ae||N.jsx(__PCDich,{l})})'],
    // lưu khi bản dịch chưa về: lưu ngay, nghĩa được điền khi dịch xong
    ['ce=async()=>{await vd({', 'ce=async()=>{D||s.words.length<2||oS(C.text,o).then(async e=>{for(let t=0;t<20&&!await Cd(T);t++)await B(100);await xd(T,e.text)}).catch(()=>{});await vd({'],
    // thẻ đã lưu trước đây còn nghĩa ghép hoặc chưa có nghĩa: dịch lại, mỗi lần mở app tối đa 10 câu
    ['async function xd(e,t){', 'async function __pcBuNghia(){if(!_9()||!navigator.onLine)return 0;let e=0;for(let t of(await Sd()).filter(e=>String(e.id).startsWith(`u:`)&&e.kind===`sentence`&&e.hz&&(!e.vi||e.vi.includes(` / `))).slice(0,10))try{let n=(await oS(t.hz)).text;n&&!n.includes(` / `)&&(await xd(t.id,n),e++)}catch{break}return e}window.__pcBuNghia=__pcBuNghia;setTimeout(()=>__pcBuNghia().catch(()=>{}),6e3);async function xd(e,t){'],
  ],
  'assets/Shadowing-DXtN6NPF.js': [
    ['children:f.sentence?.vi??f.words.map(e=>e.candidates[e.chosen]?.vi?.split(/[;,]/)[0]??`?`).join(` / `)', 'children:I.jsx(window.__PCVi,{a:f,std:o.standard})'],
  ],
  'assets/Settings-C_nGa-SE.js': [['Tắt thì app chỉ dùng từ điển trên máy.', 'Tắt thì app không dịch cả câu, chỉ xem được nghĩa từng từ.']],
}
for (const [f, list] of Object.entries(EDITS)) {
  let s = fs.readFileSync(f, 'utf8')
  let n = 0
  for (const [a, b] of list) {
    if (s.includes(b)) continue
    const k = s.split(a).length - 1
    if (k !== 1) throw new Error(`${f}: chuỗi neo xuất hiện ${k} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
    n++
  }
  fs.writeFileSync(f, s)
  console.log(f, 'vá', n, 'chỗ')
}
