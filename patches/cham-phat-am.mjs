// Chấm phát âm bằng Pronunciada (chạy từ thư mục gốc repo, sau mic-tu-nhan.mjs: node patches/cham-phat-am.mjs)
// - assets/pron-check.js (giao diện), pron-target.js (bản mẫu âm), pron-judge.js (nhận xét), vendor/pronunciada (máy chấm)
// - Luyện câu: khung này luôn thay khung "Chấm bằng AI (Azure)", kể cả khi công tắc Azure đang bật: máy chủ không cài
//   Azure nên khung cũ chỉ báo "speech not configured"
// - Thẻ ghi nhớ: sửa thẳng trong assets/flashcard.js
// - window.__pcHear: Whisper trên máy chủ của app (/stt?lang=zh) nghe cả câu, đổi sang chữ giản thể và Pinyin
// Chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8')
for (const f of ['pron-check.js', 'pron-target.js', 'pron-judge.js', 'vendor/pronunciada/pronunciada.js']) if (!fs.existsSync('assets/' + f)) throw new Error('Thiếu assets/' + f)
for (const [a, b] of [
  [
    'function sg({blob:e,hz:t,syllables:n,labels:r,std:i,toneChecks:a}){',
    'window.__pcSimp=async e=>(await S9(),C9(e));window.__pcHear=async e=>{let[t]=await Promise.all([yc(e,`zh`),S9(),p_()]),n=C9(String(t?.text||``)).trim();return{hz:n,py:r1(n)}};function __PCW(p){let[C,S]=v.useState(()=>window.__pcPronCheck||null);v.useEffect(()=>{C||import(`./pron-check.js`).then(m=>S(()=>m.default)).catch(()=>{})},[]);return C?N.jsx(C,p):null}function sg({blob:e,hz:t,py:__py,syllables:n,labels:r,std:i,toneChecks:a}){',
  ],
  ['!c)return null;let u=async()=>{s({busy:!0});try{let n=await bc(', '!0)return N.jsx(__PCW,{blob:e,hz:t,py:__py});let u=async()=>{s({busy:!0});try{let n=await bc('],
  // khung mới lên trước; nhận xét cũ (chỉ đo hướng cao độ) thu vào mục chi tiết, để không có hai lời chấm trái nhau
  [
    'T&&N.jsx(Tg,{take:T,prev:E,issues:ee,labels:u,syllables:t,onRefSeg:ne,onMySeg:re}),T&&N.jsx(sg,{blob:T.blob,hz:e,syllables:t,labels:u,std:s.standard,toneChecks:T.result?.checks}),',
    'T&&N.jsx(sg,{blob:T.blob,hz:e,py:r,syllables:t,labels:u,std:s.standard,toneChecks:T.result?.checks}),T&&N.jsxs(`details`,{open:localStorage.getItem(`pc-pron-ready`)!==`1`,className:`space-y-3`,children:[N.jsx(`summary`,{className:`cursor-pointer py-2 text-sm text-slate-500`,children:`Xem chi tiết đường giọng`}),N.jsx(Tg,{take:T,prev:E,issues:ee,labels:u,syllables:t,onRefSeg:ne,onMySeg:re})]}),',
  ],
]) {
  if (s.includes(b)) continue
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
fs.writeFileSync(FILE, s)
console.log('Đã gắn khung chấm phát âm vào', FILE)
