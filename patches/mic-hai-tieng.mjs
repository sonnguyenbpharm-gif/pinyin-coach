// Mic nhập câu: một biểu tượng, chạm vào chọn Tiếng Trung hoặc Tiếng Việt. Chạy sau patches/mic-nhanh.mjs.
// Chữ Trung nghe được đổi sang Pinyin đúng hơn: đọc cả chữ số (28 -> 二十八) và giữ thanh nhẹ (māma, xièxie).
// Mỗi chỗ có dấu nhận biết; chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8')
if (s.includes('/*pc-mic-hai-tieng*/')) { console.log('Đã vá sẵn'); process.exit() }
const swap = (a, b) => {
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
// ---- từ điển có hai cách đọc chỉ khác thanh nhẹ (妈妈 ma1 ma1 / ma1 ma5): lấy cách có thanh nhẹ, trừ từ mà thanh nhẹ là nghĩa khác, ít gặp
swap(
  'let e=__pcIN.get(n);(!e||r<e.rank)&&__pcIN.set(n,{num:t,rank:r});',
  'let e=__pcIN.get(n);if(!e)__pcIN.set(n,{num:t,rank:r});else{let o=n.length>1&&__pcSoft(n,e.num,t);o&&(e.soft=o);r<e.rank&&(e.num=t,e.rank=r)}',
)
swap(
  'var __pcIN=new Map,',
  `/*pc-mic-hai-tieng*/var __pcHard=new Set(\`老公 说道 土地 女人 精神 开通 说法 刚刚 过去 大意 地道 冷战 下水 把手 干事 造化 下场 对头 打手 字号 私房 合子 灌肠 弹子 拉手 口音 自在 公道 受用 世故 大爷 执事 门道 活路 丧气 节气 孝道 做作 提子 支子 干儿 拜拜 方丈 神父\`.split(\` \`));
function __pcSoft(w,a,b){if(a===b||__pcHard.has(w))return null;let x=a.split(\` \`),y=b.split(\` \`),p=0,q=0;if(x.length!==y.length)return null;for(let i=0;i<x.length;i++){if(x[i]===y[i])continue;if(x[i].slice(0,-1)!==y[i].slice(0,-1)||!i)return null;if(y[i].endsWith(\`5\`))q++;else if(x[i].endsWith(\`5\`))p++;else return null}return p&&q?null:q?b:a}
// Đài Loan đọc đủ thanh phần lớn các từ này (xuéshēng, xǐhuān), chỉ nhẹ ở từ lặp và đuôi 子/们; phổ thông thì nhẹ (xuésheng, xǐhuan)
var __pcStd=\`tw\`;function __pcLight(w){const c=[...w];return __pcStd===\`cn\`||c.at(-1)===c.at(-2)||/[子们]$/.test(w)}
// chữ số -> số đọc bằng chữ, để không mất số khi đổi sang Pinyin
function __pcNum(n){
  const D=\`零一二三四五六七八九\`;if(n===0)return D[0];
  const four=x=>{let o=\`\`,z=!1;[1e3,100,10,1].forEach((u,i)=>{const d=Math.floor(x/u)%10;if(!d){o&&(z=!0);return}if(z)o+=D[0],z=!1;o+=(d===2&&u>=100?\`两\`:D[d])+[\`千\`,\`百\`,\`十\`,\`\`][i]});return o};
  const hi=Math.floor(n/1e4),lo=n%1e4;let o=hi?(hi===2?\`两\`:four(hi))+\`万\`+(lo?(lo<1e3?D[0]:\`\`)+four(lo):\`\`):four(lo);
  return o.replace(/^一十/,\`十\`)}
function __pcSo(e){
  const D=\`零一二三四五六七八九\`,each=x=>[...x].map(d=>D[d]).join(\`\`);
  return String(e||\`\`).replace(/[０-９]/g,d=>String.fromCharCode(d.charCodeAt(0)-65248)).replace(/(\\d),(?=\\d{3}(?!\\d))/g,\`$1\`)
    .replace(/(\\d{4})(?=年)/g,each)
    .replace(/(\\d{1,2})[:：](\\d{2})/g,(_,h,m)=>(+h===2?\`两\`:__pcNum(+h))+\`点\`+(m===\`00\`?\`\`:m===\`30\`?\`半\`:(+m<10?D[0]:\`\`)+__pcNum(+m)+\`分\`))
    .replace(/(\\d+)(?:\\.(\\d+))?%/g,(_,a,b)=>\`百分之\`+__pcNum(+a)+(b?\`点\`+each(b):\`\`))
    .replace(/(\\d{1,8})\\.(\\d+)/g,(_,a,b)=>__pcNum(+a)+\`点\`+each(b))
    .replace(/\\d+/g,(x,i,t)=>x.length>8||x.length>1&&x[0]===\`0\`?each(x):x===\`2\`&&t[i-1]!==\`第\`&&/[个個位点點本件杯块塊张張条條只隻次天年岁歲家口瓶斤种種间間台辆輛双雙部]/.test(t[i+1]||\`\`)?\`两\`:__pcNum(+x))}
var __pcIN=new Map,`,
)
// câu gõ hoặc nghe được "māma" phải hiện đúng "māma": bản cũ giữ cách đọc gặp trước và bỏ cách kia
swap(
  'if(n.some(e=>e.hz===i))continue;let t=r.split(` `).map(e=>({base:e.slice(0,-1).replace(`v`,`ü`),tone:Number(e.slice(-1))}));__(e,t)||e.every((n,r)=>g_(n.tone,t[r].tone,i,r,e.length))&&n.push({source:o?`dict`:`auto`,syls:t,hz:i,rank:a,vi:o||void 0,toneMatch:e.every((e,n)=>y_(e,t[n].tone))})}',
  'let j=n.findIndex(e=>e.hz===i);if(j>=0&&n[j].toneMatch)continue;let t=r.split(` `).map(e=>({base:e.slice(0,-1).replace(`v`,`ü`),tone:Number(e.slice(-1))}));if(__(e,t)||!e.every((n,r)=>g_(n.tone,t[r].tone,i,r,e.length)))continue;let c={source:o?`dict`:`auto`,syls:t,hz:i,rank:a,vi:o||void 0,toneMatch:e.every((e,n)=>y_(e,t[n].tone))};if(j<0){n.push(c);continue}if(n[j].source===`curated`){c.toneMatch&&(n[j]={...n[j],syls:t,toneMatch:!0});continue}let k=e=>e.map(e=>e.base+e.tone).join(` `);(c.toneMatch||e.length>1&&__pcLight(i)&&__pcSoft(i,k(n[j].syls),k(t))===k(t))&&(c.rank=Math.min(a,n[j].rank??a),c.vi||(c.vi=n[j].vi,c.source=n[j].source),n[j]=c)}',
)
swap('let c=s.num.split(` `).map((n,r)=>t?.[i[e+r]]', 'let c=(s.soft&&__pcLight(r.slice(e,e+o).join(``))?s.soft:s.num).split(` `).map((n,r)=>t?.[i[e+r]]')
swap('let s=C9(o);return{hz:o,simplified:s,', '__pcStd=t===`cn`?`cn`:`tw`;let s=__pcSo(C9(o));return{hz:o,simplified:s,')
swap('function p1({onText,onDraft}){\n  const {settings}=Tp(),', 'function p1({onText,onDraft}){\n  const {settings}=Tp();__pcStd=settings.standard===`cn`?`cn`:`tw`;\n  const') // bản dịch Việt -> Trung cũng hay có chữ số
swap('var PCq=new Map(),', 'try{localStorage.getItem(`pc-py-2`)||(localStorage.removeItem(`pc-mt-cache-v1`),localStorage.setItem(`pc-py-2`,`1`))}catch{}var PCq=new Map(),') // bỏ Pinyin cũ còn lưu tạm
// ---- phần nhận câu
swap('const use=async(text,l,shown)=>{', 'const use=async(text,l,shown,alts)=>{')
swap('text=text.replace(/[.。]+$/,``);__pcSaidVi(text)', 'text=text.replace(/[.。]+$/,``);if(pre.current&&pre.current.toLowerCase()===text.toLowerCase())text=pre.current;__pcSaidVi(text)')
swap('const hz=C9(text),py=r1(hz); // từ điển chỉ có chữ giản thể', 'const conv=x=>{const h=__pcSo(C9(x));return[h.replace(/[。！？，、,.!?\\s]/g,``),r1(h)]},[hz,py]=conv(text); // từ điển chỉ có chữ giản thể')
swap('    Sc(py,hz.replace(/[。！？，、,.!?\\s]/g,``),``);setMsg({heard:py,lang:l,quick:shown});onText(py)};', '    const open=([h,p])=>{Sc(p,h,``);onText(p)},seen=new Set([py.toLowerCase()]);\n    const other=(alts||[]).map(conv).filter(x=>x[1]&&!seen.has(x[1].toLowerCase())&&seen.add(x[1].toLowerCase())).slice(0,2);\n    setMsg({heard:py,lang:l,quick:shown,other,open});open([hz,py])};')
swap('v.useEffect(()=>{if(!msg?.heard)return;const t=setTimeout(()=>setMsg(null),7e3)', 'v.useEffect(()=>{if(!msg?.heard)return;const t=setTimeout(()=>setMsg(null),msg.other?.length?12e3:7e3)')
swap('miss=v.useRef(0),\n    [say,setSay]=v.useState(()=>{try{return localStorage.getItem(`pc-mic-lang`)===`zh`?`zh`:`vi`}catch{return`vi`}}), // tiếng sẽ nói', 'miss=v.useRef(0), pre=v.useRef(``), root=v.useRef(null),\n    [menu,setMenu]=v.useState(!1),')
swap('setMsg({err:`Chưa tự nhận được tiếng (`+String(e.message||e).replace(/[.。]$/,``)+`). Bạn chọn tiếng rồi nói lại:`,pick:!0})', 'setMsg({err:`Chưa nghe được (`+String(e.message||e).replace(/[.。]$/,``)+`).`,lang:l})')
swap('if(!gone.current)await use(r.text,r.lang)', 'if(!gone.current)await use(r.text,l===`auto`?r.lang:l)')
swap('voiced>=200&&now-lastV>900', 'voiced>=200&&now-lastV>750')
const a = s.indexOf('  /*pc-mic-nhanh*/\n'), b = s.indexOf('/*pc-mic-end*/')
if (a < 0 || b < a) throw new Error('chưa chạy patches/mic-nhanh.mjs')
s = s.slice(0, a) + `  /*pc-mic-nhanh*/
  // nhận giọng ngay trên trình duyệt: chữ hiện dần. Máy không có, bị lỗi hoặc im quá lâu thì thu âm + AI
  const live=l=>{
    if(!consent())return;
    const R=f1(),slow=why=>{dev.current=null;gone.current||auto(why,l)};
    if(!R||miss.current>1)return slow();
    setMsg(null);setLang(l);wav.current=null;pre.current=\`\`;setSt(\`open\`);
    cp();try{speechSynthesis.cancel()}catch{}
    __pcAS(\`play-and-record\`);
    S9();p_();
    const r=new R;let text=\`\`,alts=[],over=!1,asked=!1,quiet=0,wait=0,early=0;
    const mine=()=>!over&&dev.current===r&&!gone.current,
      close=()=>{over=!0;for(const t of[quiet,wait,early,cap])clearTimeout(t);try{r.abort()}catch{}if(dev.current===r)dev.current=null;__pcAS(\`auto\`)},
      done=()=>{if(!mine())return;const t=text;close();setSt(\`idle\`);if(t){miss.current=0;use(t,l,!0,alts)}else setMsg({err:\`Không nghe thấy tiếng nói.\`,lang:l})},
      // hết câu: xin kết quả cuối (chuẩn hơn chữ tạm), chờ tối đa 0,6 giây
      settle=()=>{if(!mine())return;asked=!0;clearTimeout(quiet);try{r.stop()}catch{}quiet=setTimeout(done,600)},
      fail=()=>{if(!mine())return;close();miss.current++;slow(\`Máy chưa nghe được, app chuyển sang AI. Bạn nói lại câu đó nhé.\`)},
      cap=setTimeout(()=>text?done():fail(),2e4);
    r.lang=l===\`vi\`?\`vi-VN\`:settings.standard===\`cn\`?\`zh-CN\`:\`zh-TW\`;r.interimResults=!0;r.maxAlternatives=l===\`zh\`?4:1;
    r.onstart=()=>{if(!mine())return;setSt(\`rec\`);wait=setTimeout(fail,7e3)};
    r.onresult=e=>{
      if(!mine())return;
      const all=[...e.results],now=all.map(x=>x[0]?.transcript||\`\`).join(l===\`vi\`?\` \`:\`\`).replace(/\\s+/g,\` \`).trim();
      if(!now)return;
      clearTimeout(wait);
      const same=now===text,end=all.every(x=>x.isFinal);text=now;
      if(l===\`zh\`)alts=end&&all.length===1?[...all[0]].slice(1).map(x=>x.transcript):[];
      if(!same){
        clearTimeout(early);
        if(l===\`vi\`){onDraft(now);early=setTimeout(()=>{if(mine()){pre.current=now.replace(/[.。]+$/,\`\`);aS(pre.current,settings.standard).catch(()=>{})}},400)} // dịch trước trong lúc chờ hết câu
        else{const py=y9&&u_?r1(__pcSo(C9(now))):\`\`;py&&onDraft(py)}} // không hiện chữ Hán
      if(end&&(asked||all.some(x=>x[0]?.confidence>0)))return done();
      if(end){clearTimeout(quiet);quiet=setTimeout(done,700);return} // Safari đôi khi báo "xong" cho cả chữ tạm: chờ thêm xem còn nói tiếp không
      if(!same){clearTimeout(quiet);quiet=setTimeout(settle,l===\`vi\`?800:850)}};
    r.onerror=e=>{if(!mine()||e.error===\`aborted\`)return;text||e.error===\`no-speech\`?done():fail()};
    r.onend=()=>{mine()&&(text||asked?done():fail())};
    dev.current=r;r.__pc={stop:settle,abort:close};
    try{r.start()}catch{fail()}};
  const pick=l=>{setMenu(!1);live(l)};
  v.useEffect(()=>{
    if(!menu)return;
    const out=e=>{root.current?.contains(e.target)||setMenu(!1)},esc=e=>{e.key===\`Escape\`&&setMenu(!1)};
    document.addEventListener(\`pointerdown\`,out);document.addEventListener(\`keydown\`,esc);
    return()=>{document.removeEventListener(\`pointerdown\`,out);document.removeEventListener(\`keydown\`,esc)}},[menu]);
  const tap=()=>{
    if(st===\`idle\`){setMsg(null);S9();p_();return setMenu(!menu)}
    if(dev.current){
      if(st===\`rec\`)return dev.current.__pc.stop();
      dev.current.__pc.abort();return setSt(\`idle\`)}
    if(finish.current)return finish.current();
    if(rec.current){rec.current=null;setSt(\`idle\`)}}; // đang xin quyền micro: hủy
  const box=\`absolute top-14 right-0 z-10 w-64 space-y-2 rounded-xl bg-white p-3 text-sm shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700\`,
    btn=(label,onClick,key)=>N.jsx(\`button\`,{type:\`button\`,onClick,className:\`flex-1 rounded-lg bg-slate-100 px-3 text-sm font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700\`,style:{minHeight:44},children:label},key||label),
    x=N.jsx(\`button\`,{type:\`button\`,"aria-label":\`Đóng\`,onClick:()=>setMsg(null),className:\`text-slate-400\`,style:{minWidth:36,minHeight:44},children:\`✕\`}),
    name=lang===\`vi\`?\`tiếng Việt\`:\`tiếng Trung\`;
  return N.jsxs(\`div\`,{ref:root,className:\`relative\`,children:[
    N.jsx(hs,{type:\`button\`,size:\`lg\`,onClick:tap,disabled:st===\`busy\`,className:\`h-12 rounded-2xl px-3.5\`+(st===\`rec\`?\` animate-pulse\`:\`\`),style:st===\`rec\`?{backgroundColor:\`#ef4444\`,color:\`#fff\`,boxShadow:\`none\`}:void 0,"aria-label":st===\`rec\`?\`Dừng nói\`:\`Nói để nhập câu\`,"aria-expanded":menu,title:\`Nói để nhập câu\`,children:st===\`busy\`||st===\`open\`?N.jsx(at,{size:20,className:\`animate-spin\`}):st===\`rec\`?N.jsx(xt,{size:18,fill:\`currentColor\`}):N.jsx(dt,{size:20})}),
    st===\`idle\`&&menu&&N.jsx(\`div\`,{className:box,role:\`group\`,"aria-label":\`Bạn sẽ nói tiếng gì\`,children:N.jsx(\`div\`,{className:\`flex gap-2\`,children:[[\`zh\`,\`Tiếng Trung\`],[\`vi\`,\`Tiếng Việt\`]].map(([k,x])=>N.jsxs(\`button\`,{type:\`button\`,onClick:()=>pick(k),className:\`flex flex-1 flex-col items-center justify-center gap-1 rounded-lg bg-slate-100 text-sm font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700\`,style:{minHeight:64},children:[N.jsx(dt,{size:20,className:\`text-brand-600\`}),x]},k))})}),
    (st===\`open\`||st===\`rec\`||st===\`busy\`)&&N.jsxs(\`div\`,{className:box,children:[
      N.jsxs(\`div\`,{className:\`flex items-center gap-2 font-medium\`,children:[st===\`rec\`&&N.jsx(\`span\`,{ref:dot,className:\`h-3 w-3 shrink-0 rounded-full bg-red-500\`}),st===\`open\`?\`Đang mở micro…\`:st===\`rec\`?\`Đang nghe \`+name+\`…\`:\`Đang nhận dạng…\`]}),
      msg?.note&&N.jsx(\`div\`,{className:\`text-xs text-slate-500\`,children:msg.note})]}),
    st===\`idle\`&&!menu&&msg&&N.jsxs(\`div\`,{className:box,children:[
      msg.err&&N.jsx(\`div\`,{children:msg.err}),
      msg.other?.length>0&&N.jsxs(\`div\`,{className:\`space-y-2\`,children:[N.jsx(\`div\`,{className:\`text-xs text-slate-500\`,children:\`Hoặc bạn nói:\`}),...msg.other.map(x=>N.jsx(\`div\`,{className:\`flex\`,children:btn(x[1],()=>{setMsg(null);msg.open(x)})},x[1]))]}),
      !msg.lang&&N.jsx(\`div\`,{className:\`flex justify-end\`,children:x}),msg.lang&&N.jsxs(\`div\`,{className:\`flex gap-2\`,children:[btn(\`Nói lại\`,()=>live(msg.lang)),btn(\`Để AI nghe\`,()=>auto(\`AI đang nghe. Bạn nói lại câu đó nhé.\`,msg.lang)),x]})]})]})}
` + s.slice(b)
fs.writeFileSync(FILE, s)
console.log('Đã vá mic hai tiếng trong', FILE)
