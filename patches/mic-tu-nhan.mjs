// Mic ở Luyện câu: chạm một lần rồi nói tiếng Việt hoặc tiếng Trung, app tự nhận tiếng (23/12/2026)
// Chạy từ thư mục gốc repo, sau iphone-lag.mjs: node patches/mic-tu-nhan.mjs
// Cần máy chủ có /stt?lang=auto (server/src/ai.js). Chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n')
const once = (a) => {
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  return s.indexOf(a)
}
const MIC = `/*pc-mic*/function __pcIsVi(e){try{return JSON.parse(sessionStorage.getItem(\`pc-vi-said\`)||\`[]\`).includes(e)}catch{return!1}}
function __pcSaidVi(e){try{let t=JSON.parse(sessionStorage.getItem(\`pc-vi-said\`)||\`[]\`);sessionStorage.setItem(\`pc-vi-said\`,JSON.stringify([...t.filter(t=>t!==e),e].slice(-50)))}catch{}}
function p1({onText}){
  const {settings}=Tp(),
    rec=v.useRef(null), dev=v.useRef(null), wav=v.useRef(null), gone=v.useRef(!1), dot=v.useRef(null), finish=v.useRef(null),
    [st,setSt]=v.useState(\`idle\`), // idle | rec | busy
    [lang,setLang]=v.useState(\`auto\`),
    [msg,setMsg]=v.useState(null); // {heard,lang} | {err}
  v.useEffect(()=>(gone.current=!1,()=>{gone.current=!0;rec.current?.cleanup();rec.current=null;try{dev.current?.abort()}catch{}}),[]);
  v.useEffect(()=>{if(!msg?.heard)return;const t=setTimeout(()=>setMsg(null),7e3);return()=>clearTimeout(t)},[msg]);
  const consent=()=>{
    try{if(localStorage.getItem(\`pc-mic-ok\`))return!0}catch{}
    const ok=confirm(\`Để nhận dạng, app gửi đoạn bạn nói tới máy chủ Pinyin Coach (Cloudflare AI), hoặc dịch vụ của Apple/Google nếu bạn tự chọn tiếng. Máy chủ của app không lưu âm thanh. Đồng ý?\`);
    if(ok)try{localStorage.setItem(\`pc-mic-ok\`,\`1\`)}catch{}
    return ok};
  // đưa câu nghe được vào ô luyện
  const use=async(text,l)=>{
    text=(text||\`\`).trim();
    if(!text)return setMsg({err:\`Không nghe rõ. Bạn nói lại gần micro hơn nhé.\`});
    if(l===\`vi\`){text=text.replace(/[.。]+$/,\`\`);__pcSaidVi(text);setMsg({heard:text,lang:l});return onText(text)}
    await Promise.all([S9(),p_()]);
    const hz=C9(text),py=r1(hz); // từ điển chỉ có chữ giản thể
    if(gone.current)return;
    if(!py)return setMsg({err:\`Không đổi được sang Pinyin: \`+text,retry:!!wav.current});
    Sc(py,hz.replace(/[。！？，、,.!?\\s]/g,\`\`),\`\`);setMsg({heard:py,lang:l});onText(py)};
  const send=async l=>{
    setSt(\`busy\`);setMsg(null);
    try{
      const r=await mc(\`/stt?lang=\`+l,{method:\`POST\`,headers:{"Content-Type":\`audio/wav\`},body:wav.current,signal:AbortSignal.timeout(15e3)});
      if(!gone.current)await use(r.text,r.lang)
    }catch(e){if(!gone.current)setMsg({err:\`Chưa tự nhận được tiếng (\`+String(e.message||e).replace(/[.。]$/,\`\`)+\`). Bạn chọn tiếng rồi nói lại:\`,pick:!0})}
    gone.current||setSt(\`idle\`)};
  // chạm một lần: thu âm, ngừng nói khoảng 0,9 giây thì tự gửi
  const auto=async()=>{
    if(!consent())return;
    setMsg(null);setLang(\`auto\`);wav.current=null;
    const c=new xp;rec.current=c;setSt(\`rec\`);
    try{await c.start()}catch(e){c.cleanup();rec.current=null;if(!gone.current){setMsg({err:bp(e)});setSt(\`idle\`)}return}
    if(gone.current||rec.current!==c)return c.cleanup();
    let noise=.01,voiced=0,t0=performance.now(),lastV=t0,prev=t0;
    const end=async why=>{
      if(rec.current!==c)return;
      clearInterval(timer);rec.current=null;finish.current=null;
      if(why===\`silent\`){c.cleanup();setSt(\`idle\`);return setMsg({err:\`Không nghe thấy tiếng nói. Chạm micro rồi nói lại.\`})}
      setSt(\`busy\`);
      try{const{blob}=await c.stop();wav.current=await Cc(blob)}catch{if(!gone.current){setSt(\`idle\`);setMsg({err:\`Đoạn thu bị lỗi, bạn nói lại nhé.\`})}return}
      gone.current||send(\`auto\`)};
    const timer=setInterval(()=>{
      if(rec.current!==c)return clearInterval(timer);
      const now=performance.now(),l=c.level()/6,dt=now-prev;prev=now;
      noise=l<noise?l:noise+(l-noise)*.003;
      if(l>Math.max(.012,noise*3))voiced+=dt,lastV=now;
      if(dot.current)dot.current.style.transform=\`scale(\`+(1+Math.min(1,l*8))+\`)\`;
      if(voiced>=200&&now-lastV>900||now-t0>15e3)end(voiced>=200?\`done\`:\`silent\`);
      else if(voiced<200&&now-t0>7e3)end(\`silent\`)
    },50);
    finish.current=()=>end(\`done\`)};
  // dự phòng: bộ nhận giọng của máy, phải chọn trước tiếng
  const device=l=>{
    if(!consent())return;
    const R=f1();setMsg(null);
    if(!R)return setMsg({err:\`Trình duyệt này không có nhận dạng giọng nói.\`});
    const r=new R;wav.current=null;setLang(l);
    r.lang=l===\`vi\`?\`vi-VN\`:settings.standard===\`cn\`?\`zh-CN\`:\`zh-TW\`;r.interimResults=!1;r.maxAlternatives=1;
    r.onresult=e=>use(e.results[0]?.[0]?.transcript,l);
    r.onerror=e=>e.error!==\`aborted\`&&setMsg({err:e.error===\`not-allowed\`?\`Trình duyệt chưa cho dùng micro / nhận dạng giọng nói.\`:e.error===\`no-speech\`?\`Không nghe thấy tiếng nói.\`:\`Nhận dạng lỗi: \`+e.error});
    r.onend=()=>{dev.current=null;gone.current||setSt(\`idle\`)};
    dev.current=r;setSt(\`rec\`);r.start();setTimeout(()=>dev.current===r&&r.stop(),2e4)};
  const tap=()=>{
    if(st===\`idle\`)return auto();
    if(dev.current)return dev.current.stop();
    if(finish.current)return finish.current();
    if(rec.current){rec.current=null;setSt(\`idle\`)}}; // đang xin quyền micro: hủy
  const box=\`absolute top-14 right-0 z-10 w-64 space-y-2 rounded-xl bg-white p-3 text-sm shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700\`,
    btn=(label,onClick)=>N.jsx(\`button\`,{type:\`button\`,onClick,className:\`w-full rounded-lg bg-slate-100 px-3 py-2 text-left text-sm font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700\`,children:label},label),
    other=msg?.lang===\`vi\`?\`zh\`:\`vi\`;
  return N.jsxs(\`div\`,{className:\`relative\`,children:[
    N.jsx(hs,{type:\`button\`,size:\`lg\`,onClick:tap,disabled:st===\`busy\`,className:\`h-12 rounded-2xl px-3.5\`+(st===\`rec\`?\` animate-pulse\`:\`\`),style:st===\`rec\`?{backgroundColor:\`#ef4444\`,color:\`#fff\`,boxShadow:\`none\`}:void 0,"aria-label":st===\`rec\`?\`Dừng nói\`:\`Nói để nhập câu\`,title:\`Nói tiếng Việt hoặc tiếng Trung để nhập\`,children:st===\`busy\`?N.jsx(at,{size:20,className:\`animate-spin\`}):st===\`rec\`?N.jsx(xt,{size:18,fill:\`currentColor\`}):N.jsx(dt,{size:20})}),
    st===\`rec\`&&N.jsxs(\`div\`,{className:box,children:[N.jsxs(\`div\`,{className:\`flex items-center gap-2 font-medium\`,children:[N.jsx(\`span\`,{ref:dot,className:\`h-3 w-3 shrink-0 rounded-full bg-red-500\`}),lang===\`auto\`?\`Đang nghe…\`:lang===\`vi\`?\`Đang nghe tiếng Việt…\`:\`Đang nghe tiếng Trung…\`]}),N.jsx(\`div\`,{className:\`text-xs text-slate-500\`,children:lang===\`auto\`?\`Nói tiếng Việt hoặc tiếng Trung. Ngừng nói là app tự nhận.\`:\`Chạm nút đỏ để dừng.\`})]}),
    st===\`busy\`&&N.jsx(\`div\`,{className:box,children:\`Đang nhận dạng…\`}),
    st===\`idle\`&&msg&&N.jsxs(\`div\`,{className:box,children:[
      N.jsxs(\`div\`,{className:\`flex items-start gap-2\`,children:[N.jsx(\`div\`,{className:\`min-w-0 flex-1\`,children:msg.heard?N.jsxs(N.Fragment,{children:[N.jsx(\`div\`,{className:\`text-xs text-slate-500\`,children:msg.lang===\`vi\`?\`Nghe được (tiếng Việt)\`:\`Nghe được (tiếng Trung)\`}),msg.heard]}):msg.err}),N.jsx(\`button\`,{type:\`button\`,"aria-label":\`Đóng\`,onClick:()=>setMsg(null),className:\`-m-2 p-2 text-slate-400\`,children:\`✕\`})]}),
      msg.heard&&wav.current&&btn(other===\`vi\`?\`Sai rồi, tôi nói tiếng Việt\`:\`Sai rồi, tôi nói tiếng Trung\`,()=>send(other)),
      msg.retry&&btn(\`Tôi nói tiếng Việt\`,()=>send(\`vi\`)),
      msg.pick&&btn(\`Nói tiếng Việt\`,()=>device(\`vi\`)),
      msg.pick&&btn(\`Nói tiếng Trung\`,()=>device(\`zh\`))]})]})}
/*pc-mic-end*/`
if (s.includes('/*pc-mic*/')) {
  const i = s.indexOf('/*pc-mic*/'), end = '/*pc-mic-end*/'
  s = s.slice(0, i) + MIC + s.slice(s.indexOf(end) + end.length)
} else {
  const i = once('function p1({onText:e}){'), j = once('var m1=[{id:`my-chao-hoi`')
  s = s.slice(0, i) + MIC + s.slice(j)
}
// câu vừa nói bằng tiếng Việt mà trùng dạng Pinyin ("xin chào") vẫn phải được dịch như tiếng Việt
for (const [a, b] of [
  ['function aC(e){let t=bm(e);return ', 'function aC(e){if(__pcIsVi(e))return!0;let t=bm(e);return '],
  ['aC(i)&&(wc(i)?i.trim().split(/\\s+/).length>=2', 'aC(i)&&(wc(i)||__pcIsVi(i)?i.trim().split(/\\s+/).length>=2'],
])
  if (!s.includes(b)) once(a), (s = s.replace(a, () => b))
fs.writeFileSync(FILE, s)
console.log('Đã vá mic trong', FILE)
