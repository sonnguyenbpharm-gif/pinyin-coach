// Vá dịch câu cho Pinyin Coach (bản build). Chạy: node patch-speed.mjs <đường dẫn index-*.js>
// Thứ tự dịch mới: MyMemory trước -> kiểm tra nhanh -> chỉ gọi AI khi MyMemory lỗi hoặc không đạt.
// Azure không còn dùng cho dịch câu. Kết quả lưu đệm trên máy; từ điển tải song song.
import { readFileSync, writeFileSync } from 'node:fs'

const file = process.argv[2]
let src = readFileSync(file, 'utf8')
if (src.includes('PCw(')) throw new Error('File đã được vá rồi')

const helpers =
  // bộ nhớ đệm kết quả dịch (RAM + localStorage, tối đa 300 câu) và gộp các lượt gọi trùng đang chạy
  'var PCq=new Map(),PCp=new Map(),PCk=`pc-mt-cache-v1`;' +
  'function PCg(k){if(PCq.has(k))return PCq.get(k);try{let o=JSON.parse(localStorage.getItem(PCk)||`{}`);if(o[k]!==void 0)return PCq.set(k,o[k]),o[k]}catch{}}' +
  'function PCs(k,v){PCq.set(k,v);try{let o=JSON.parse(localStorage.getItem(PCk)||`{}`);delete o[k];o[k]=v;let ks=Object.keys(o);for(let i=0;i<ks.length-300;i++)delete o[ks[i]];localStorage.setItem(PCk,JSON.stringify(o))}catch{}return v}' +
  'function PCw(n,f){return function(...a){let k=n+`|`+JSON.stringify(a),h=PCg(k);if(h!==void 0)return Promise.resolve(h);if(PCp.has(k))return PCp.get(k);' +
  'let p=f(...a).then(r=>(r!=null&&!(r&&r.unsure)&&PCs(k,r),r)).finally(()=>PCp.delete(k));return PCp.set(k,p),p}}' +
  // kiểm tra nhanh bản dịch Việt->Trung của MyMemory (không tốn lượt gọi): có chữ Hán, không sót chữ Latin, độ dài hợp lý
  'function PCok(v,z){let h=(z.match(/[\\u3400-\\u9fff]/g)||[]).length,s=v.trim().split(/\\s+/).filter(Boolean).length;' +
  // tên riêng / mã chữ Latin có sẵn trong câu gốc (ABC, Paracetamol…) thì được giữ nguyên
  'let w=new Set(v.toLowerCase().match(/[a-z0-9]+/g)||[]),l=(z.match(/[A-Za-zÀ-ỹ]{2,}/g)||[]).filter(x=>!w.has(x.toLowerCase()));' +
  'return h>0&&!l.length&&h>=s*.35&&h<=s*2.5+2}'

const newAS =
  helpers +
  'async function aS0(e,t){S9();p_();let n=null,r=``,i,m=null,err=null;' +
  // 1) MyMemory
  'try{m=await iS(e,`vi`,hc(t));PCok(e,m.text)&&(n=m)}catch(x){err=x}' +
  // 2) AI chỉ khi MyMemory lỗi / không đạt (thử lại 1 lần)
  'if(!n&&fc())try{let a=await _c(e,t).catch(()=>_c(e,t));a.kind!==`pinyin`&&/[\\u3400-\\u9fff]/.test(a.hanzi)&&(n={text:a.hanzi,via:`AI`},r=a.pinyin||``,i=a.vi||void 0)}catch{}' +
  // 3) AI cũng không được: dùng tạm bản MyMemory, đánh dấu chưa chắc
  'let u=!1;if(!n){if(m&&/[\\u3400-\\u9fff]/.test(m.text))n=m,u=!0;else throw err||Error(`Không dịch được câu này.`)}' +
  'let o=n.text.replace(/\\s+/g,``);if(!/[\\u3400-\\u9fff]/.test(o))throw Error(`Bản dịch không có chữ Trung.`);' +
  'await Promise.all([S9(),p_()]);let s=C9(o);' +
  'return{hz:o,simplified:s,pinyin:r&&u1(s,r)||n.pinyin||r1(s),via:n.via,...u?{unsure:{back:``}}:{},...i?{viFixed:i}:{}}}'

const newOS =
  'async function oS0(e,t=`tw`){let m=null,err=null;' +
  'try{m=await iS(e,`zh-Hans`,`vi`);if(m.text&&!/[\\u3400-\\u9fff]/.test(m.text))return{text:m.text,via:m.via}}catch(x){err=x}' +
  'if(fc())try{let n=await _c(e,t,`zh2vi`).catch(()=>_c(e,t,`zh2vi`));if(n.vi)return{text:n.vi,via:`AI`}}catch{}' +
  'if(m&&m.text)return{text:m.text,via:m.via};throw err||Error(`Không dịch được nghĩa.`)}'

// iS: chỉ dùng MyMemory (bỏ Azure và dịch trình duyệt khỏi luồng dịch câu)
const newIS = 'async function iS(e,t,n){if(!_9())throw Error(`consent`);return{text:await nS(e,t,n),via:`MyMemory`}}'

function between(start, end) {
  const a = src.indexOf(start)
  const b = src.indexOf(end, a + 1)
  if (a < 0 || b < 0 || src.indexOf(start, a + 1) >= 0) throw new Error('Không tìm được đúng 1 đoạn: ' + start)
  return src.slice(a, b)
}

const edits = [
  [between('async function iS(e,t,n){', 'async function aS('), newIS],
  [between('async function aS(e,t){', 'async function oS('), newAS],
  [between('async function oS(e,t=`tw`){', 'async function sS('), newOS],
  ['async function sS(e){', 'async function sS0(e){'],
  ['async function dS(e,t){', 'async function dS0(e,t){'],
  ['var cS=!1,', 'var aS=PCw(`aS`,aS0),oS=PCw(`oS`,oS0),sS=PCw(`sS`,sS0),cS=!1,'],
  ['var fS=', 'var dS=PCw(`dS`,dS0),fS='],
  // Pinyin không dấu: MyMemory đoán chữ Hán đạt (đủ số chữ = số âm tiết) thì không gọi AI nữa
  ['if(fc()||s1(e,a,o)){let t=await dS(e,i);', 'if(!s&&(fc()||s1(e,a,o))){let t=await dS(e,i);'],
  // Pinyin không dấu: MyMemory sai lẻ tẻ 1–2 chữ (vd 怎幺样) thì không bỏ cả câu, mà ghép theo từ điển:
  // chọn từ khớp với bản MyMemory; nếu ≥80% số chữ khớp thì coi là đạt
  ['t&&t!==a&&i1(e,t)&&(a=t,s=!0)}catch{}', 't&&t!==a&&i1(e,t)&&(a=t,s=!0);if(!s&&t){let w=o1(C_(e),t),x=a1(w);if(x&&i1(e,x)){let k=0,m=0;for(let q of w.words){let c=q.candidates[q.chosen];m+=q.end-q.start;c&&t.includes(c.hz)&&(k+=q.end-q.start)}k>=m*.8&&(a=x,s=!0)}}}catch{}'],
  // AI đọc Pinyin không dấu: thử lại 1 lần khi lỗi
  ['try{let r=await _c(e,t);if(r.hanzi)', 'try{let r=await _c(e,t).catch(()=>_c(e,t));if(r.hanzi)'],
  // giới hạn chờ: chỉ cắt khi máy chủ treo hẳn
  ['body:JSON.stringify({text:e,std:t,task:n})', 'body:JSON.stringify({text:e,std:t,task:n}),signal:AbortSignal.timeout(25e3)'],
  ['a=await fetch(i);', 'a=await fetch(i,{signal:AbortSignal.timeout(1e4)}).catch(x=>{throw Error(x&&x.name===`TimeoutError`?`Dịch online không phản hồi (quá 10 giây). Thử lại sau.`:`Không kết nối được dịch online. Kiểm tra mạng rồi thử lại.`)});'],
]

for (const [from, to] of edits) {
  const n = src.split(from).length - 1
  if (n !== 1) throw new Error(`Chuỗi xuất hiện ${n} lần, cần đúng 1: ${from.slice(0, 80)}`)
  src = src.replace(from, () => to)
}
writeFileSync(file, src)
console.log(`Đã vá ${edits.length} chỗ trong ${file}`)
