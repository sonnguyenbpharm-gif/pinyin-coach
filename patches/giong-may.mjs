// Giọng đọc có sẵn trên máy: máy không có giọng của chuẩn đang chọn (Đài Loan / phổ thông) thì dùng giọng Trung còn lại;
// không phát được thì luôn hiện chữ báo, ở mọi nút Nghe; Cài đặt hiện đúng giọng đang có và có nút nghe thử.
// Chạy sau patches/cham-ro.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const patch = (file, mark, list) => {
  let s = fs.readFileSync(file, 'utf8')
  if (s.includes(mark)) return console.log('Đã vá sẵn ' + file)
  for (const [a, b] of list) {
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(file, s)
  console.log('Đã vá ' + file)
}
patch('assets/index-Ctw_Wxtz.js', '/*pc-giong-may*/', [
  [
    'function mp(e=`tw`){return pp(e)[0]??null}',
    `/*pc-giong-may*/function mp(e=\`tw\`){return pp(e)[0]??pp(e===\`cn\`?\`tw\`:\`cn\`)[0]??null}
function __pcTenGiong(e){let t=mp(e);return t?t.name+(pp(e).length?\`\`:\`, dùng tạm vì máy chưa có giọng \${e===\`cn\`?\`phổ thông\`:\`Đài Loan\`}\`):\`\`}
function __pcLoiGiong(){return !(\`speechSynthesis\`in window)?\`Trình duyệt này không có giọng đọc. Trên iPhone, hãy mở app bằng Safari.\`:speechSynthesis.getVoices().length&&!mp()?\`Máy này chưa có giọng tiếng Trung. Trên iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung, tải một giọng rồi mở lại app.\`:\`Máy chưa phát được giọng đọc. Tắt chế độ Im lặng, tăng âm lượng rồi bấm lại.\`}
function __pcBao(e){setTimeout(()=>{if(document.body.innerText.includes(e))return;let t=document.getElementById(\`pc-bao\`);t||(t=document.createElement(\`div\`),t.id=\`pc-bao\`,t.setAttribute(\`role\`,\`alert\`),t.style.cssText=\`position:fixed;left:16px;right:16px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:80;max-width:480px;margin:auto;padding:12px 16px;border-radius:14px;background:#1e293b;color:#fff;font-size:15px;line-height:1.45;box-shadow:0 8px 24px rgba(0,0,0,.25)\`,t.onclick=()=>t.remove(),document.body.append(t));t.textContent=e;clearTimeout(t.__h);t.__h=setTimeout(()=>t.remove(),7e3)},200)}
window.__pcGiong={ten:__pcTenGiong,thu:e=>z(\`你好\`,1,e).then(e=>e||__pcBao(__pcLoiGiong()))};`,
  ],
  ['o.lang=n===`cn`?`zh-CN`:`zh-TW`', 'o.lang=i?i.lang.replace(`_`,`-`):n===`cn`?`zh-CN`:`zh-TW`'],
  ['let a=setTimeout(()=>i(s),2e3+e.length*450/o.rate)', 'let a=setTimeout(()=>{let e=s;i(e);e||r.cancel()},2e3+e.length*450/o.rate)'],
  ['`speech:${mp(e.standard)?.name??``}`', '`speech:${__pcTenGiong(e.standard)}`'],
  ['c(`Thiết bị chưa có giọng tiếng Trung ${e.standard===`cn`?`phổ thông`:`Đài Loan`}. Trên iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng → Tiếng Trung, tải một giọng (nên chọn bản Nâng cao). Nếu đã có giọng: gạt tắt chế độ Im lặng, tăng âm lượng rồi bấm lại.`)', '(c(__pcLoiGiong()),__pcBao(__pcLoiGiong()))'],
  [':``}, cùng chuẩn bạn đang học.`', ':``}.`'],
])
patch('assets/Settings-C_nGa-SE.js', '__pcGiong', [
  [
    'O.jsx(`span`,{className:`text-sm text-orange-700`,children:`Chưa có giọng cho chuẩn này`}),`Giọng tổng hợp Apple TTS có sẵn trên macOS, ghi nhãn theo chuẩn`',
    'O.jsxs(`span`,{className:`flex items-center gap-2 text-sm`,children:[O.jsx(`span`,{children:window.__pcGiong?.ten(n.standard)||`Chưa thấy giọng Trung trên máy`}),O.jsx(`button`,{type:`button`,className:`shrink-0 rounded-lg px-3 py-2 font-medium text-brand-700 ring-1 ring-slate-200 dark:text-brand-300 dark:ring-slate-700`,onClick:()=>window.__pcGiong?.thu(n.standard),children:`Nghe thử`})]}),`Giọng đọc có sẵn trên máy của bạn. Không nghe thấy thì tắt chế độ Im lặng và tăng âm lượng.`',
  ],
])
