// Máy chưa phát được tiếng Trung thì app gợi ý và dẫn từng bước cài giọng có sẵn của máy (assets/cai-giong.js).
// Máy đọc được bình thường không thấy gì thêm. Chạy sau patches/giong-may.mjs. Chạy lại nhiều lần không sao.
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
patch('assets/index-Ctw_Wxtz.js', '/*pc-cai-giong*/', [
  // giọng người học đã chọn, nhớ riêng cho từng chuẩn
  [
    '/*pc-giong-may*/function mp(e=`tw`){return ',
    `/*pc-cai-giong*/function __pcChon(e){try{return JSON.parse(localStorage.getItem(\`pc-giong\`)||\`{}\`)[e]}catch{}}
/*pc-giong-may*/function mp(e=\`tw\`){let t=__pcChon(e),n=t&&__pcDs().find(e=>e.voiceURI===t);return n??`,
  ],
  ['return t?t.name+(pp(e).length?``:', 'return t?t.name+(pp(e).includes(t)?``:pp(e).length?`, giọng bạn đã chọn`:'],
  [
    'window.__pcGiong={ten:__pcTenGiong,thu:e=>z(`你好`,1,e).then(e=>e||__pcBao(__pcLoiGiong()))};function z(e,t=1,n=`tw`){if(',
    `function __pcDs(){return[...pp(\`cn\`),...pp(\`tw\`)]}
function __pcMo(e){document.getElementById(\`pc-bao\`)?.remove();return import(\`./cai-giong.js\`).then(t=>e===\`tiep\`?t.resume():t.open(),()=>e||__pcBao(\`Chưa mở được phần hướng dẫn. Kiểm tra mạng rồi bấm lại.\`))}
function __pcMoi(e){if(document.getElementById(\`pc-cg\`))return;let r=e===\`hoi\`;__pcBao(r?\`Bạn có nghe thấy tiếng Trung vừa đọc không?\`:\`Máy này chưa đọc được tiếng Trung.\`,!0);__pcNut(r)}
function __pcNut(r){let e=document.getElementById(\`pc-bao\`);if(!e)return;clearTimeout(e.__h);e.onclick=null;let t=(t,n,r)=>{let i=document.createElement(\`button\`);i.type=\`button\`,i.textContent=t,i.style.cssText=\`min-height:44px;padding:8px 14px;margin:10px 8px 0 0;border-radius:12px;font-weight:600;\`+r,i.onclick=n,e.append(i)};e.append(document.createElement(\`br\`)),r&&t(\`Có nghe\`,()=>{e.remove();try{localStorage.setItem(\`pc-nghe-ok\`,1)}catch{}},\`background:#fff;color:#15803d\`),t(r?\`Không nghe\`:\`Cài giọng đọc\`,()=>__pcMo(),r?\`background:#334155;color:#fff\`:\`background:#fff;color:#15803d\`),r||t(\`Để sau\`,()=>{e.remove();try{sessionStorage.setItem(\`pc-de-sau\`,1)}catch{}},\`background:transparent;color:#fff\`)}
window.__pcGiong={std:null,ten:__pcTenGiong,thu:e=>z(\`你好\`,1,e),ds:__pcDs,mo:e=>{e&&(__pcGiong.std=e);return __pcMo()},noi:e=>z(\`你好\`,1,__pcGiong.std??\`tw\`,e),chon:e=>{try{let t=JSON.parse(localStorage.getItem(\`pc-giong\`)||\`{}\`);for(let n of __pcGiong.std?[__pcGiong.std]:[\`tw\`,\`cn\`])t[n]=e.voiceURI;localStorage.setItem(\`pc-giong\`,JSON.stringify(t))}catch{}}};
setTimeout(()=>{if(!document.querySelector(\`nav a\`))return;try{if(localStorage.getItem(\`pc-cai-giong\`)===\`2\`)return __pcMo(\`tiep\`);if(sessionStorage.getItem(\`pc-de-sau\`))return}catch{}(!(\`speechSynthesis\`in window)||speechSynthesis.getVoices().length&&!mp())&&__pcMoi()},4e3);
function __pcHoi(){try{if(!(/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)||__pcGiong.daHoi||localStorage.getItem(\`pc-nghe-ok\`))return;__pcGiong.daHoi=!0,__pcMoi(\`hoi\`)}catch{}}
function z(e,t=1,n=\`tw\`,r){r||(__pcGiong.std=n),__pcGiong.chan=__pcGiong.het=!1;return __pcDoc(e,t,n,r).then(e=>(r||__pcGiong.chan||(e?__pcGiong.het&&__pcHoi():__pcMoi()),e))}
function __pcDoc(e,t=1,n=\`tw\`,__v){if(`,
  ],
  ['r=window.speechSynthesis,i=mp(n);if(', 'r=window.speechSynthesis,i=__v??mp(n),__t=Date.now();if('],
  // iPhone có khi báo đã đọc xong mà loa im: hỏi người học một lần, trả lời "Có nghe" thì không hỏi nữa
  // đọc xong quá nhanh so với số chữ nghĩa là máy bỏ qua, không hề phát tiếng
  ['o.onend=()=>i(!0)', 'o.onend=()=>{n||(__pcGiong.het=!0);i(Date.now()-__t>=50*e.length)}'],
  // trình duyệt chặn vì người dùng chưa chạm màn hình thì không phải máy thiếu giọng
  ['o.onerror=e=>i(', 'o.onerror=e=>(e.error===`not-allowed`&&(__pcGiong.chan=!0),0)||i('],
  ['function __pcBao(e){setTimeout(()=>{if(document.body.innerText.includes(e))return;', 'function __pcBao(e,n){let __f=()=>{if(!n&&document.body.innerText.includes(e))return;'],
  ['t.__h=setTimeout(()=>t.remove(),7e3)},200)}', 't.__h=setTimeout(()=>t.remove(),7e3)};n?__f():setTimeout(__f,200)}'],
  ['(c(__pcLoiGiong()),__pcBao(__pcLoiGiong()))', 'c(__pcLoiGiong())'],
])
patch('assets/Settings-C_nGa-SE.js', 'Không nghe thấy?', [
  [
    'onClick:()=>window.__pcGiong?.thu(n.standard),children:`Nghe thử`})]}),`Giọng đọc có sẵn trên máy của bạn. Không nghe thấy thì tắt chế độ Im lặng và tăng âm lượng.`',
    'onClick:()=>window.__pcGiong?.thu(n.standard),children:`Nghe thử`}),O.jsx(`button`,{type:`button`,className:`shrink-0 rounded-lg px-3 py-2 font-medium text-brand-700 ring-1 ring-slate-200 dark:text-brand-300 dark:ring-slate-700`,onClick:()=>window.__pcGiong?.mo(n.standard),children:`Không nghe thấy?`})]}),`Giọng đọc có sẵn trên máy của bạn.`',
  ],
])
