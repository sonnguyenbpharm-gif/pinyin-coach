// Mic nhập câu ở Luyện câu: chữ hiện dần khi đang nói (chạy từ thư mục gốc repo, sau các bản vá khác: node patches/mic-nhanh.mjs)
// Cách chính: bộ nhận giọng của Safari/Chrome, tiếng Việt hoặc tiếng Trung theo lựa chọn lần trước (pc-mic-lang).
// Ưu tiên nghe rõ: chờ kết quả cuối cùng chứ không lấy chữ tạm; máy tự báo chưa chắc, không có, lỗi hoặc im quá lâu
// thì chuyển sang thu âm + AI như cũ. Bấm "Chưa đúng" với tiếng Trung thì tiếng Trung dùng AI luôn cho tới lúc mở lại app.
// Không đụng micro chấm phát âm. Chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n')
const swap = (a, b) => {
  if (s.includes(b)) return
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
// chữ nghe dần đi thẳng vào ô nhập, chưa mở câu
swap('N.jsx(p1,{onText:e=>{i(e),t(e)}})', 'N.jsx(p1,{onDraft:i,onText:e=>{i(e),t(e)}})')
swap('function p1({onText}){', 'function p1({onText,onDraft}){')
swap(
  'finish=v.useRef(null),\n    [st,setSt]=v.useState(`idle`), // idle | rec | busy',
  'finish=v.useRef(null), miss=v.useRef(0),\n    [say,setSay]=v.useState(()=>{try{return localStorage.getItem(`pc-mic-lang`)===`zh`?`zh`:`vi`}catch{return`vi`}}), // tiếng sẽ nói\n    [st,setSt]=v.useState(`idle`), // idle | open | rec | busy',
)
// cách nhận giọng chính đã đổi nên hỏi đồng ý lại một lần
swap('localStorage.getItem(`pc-mic-ok`)', 'localStorage.getItem(`pc-mic-ok2`)')
swap('localStorage.setItem(`pc-mic-ok`,`1`)', 'localStorage.setItem(`pc-mic-ok2`,`1`)')
swap(
  'Để nhận dạng, app gửi đoạn bạn nói tới máy chủ Pinyin Coach (Cloudflare AI), hoặc dịch vụ của Apple/Google nếu bạn tự chọn tiếng. Máy chủ của app không lưu âm thanh. Đồng ý?',
  'Để đổi lời nói thành chữ, app dùng bộ nhận giọng của trình duyệt; giọng của bạn có thể được gửi tới Apple hoặc Google. Khi bộ đó không chạy, app gửi đoạn nói tới máy chủ Pinyin Coach (Cloudflare AI), không lưu âm thanh. Đồng ý?',
)
swap('const auto=async()=>{\n    if(!consent())return;\n    setMsg(null);', 'const auto=async(why,only)=>{\n    if(!consent())return;\n    setMsg(why?{note:why}:null);')
swap('setLang(`auto`);wav.current=null;', 'setLang(only||`auto`);wav.current=null;')
swap('gone.current||send(`auto`)};\n    const timer', 'gone.current||send(only||`auto`)};\n    const timer')

const a = s.indexOf('  // dự phòng: bộ nhận giọng của máy, phải chọn trước tiếng\n')
const b = s.indexOf('  const box=`absolute top-14 right-0')
if (a > 0 && b > a)
  s =
    s.slice(0, a) +
    `  /*pc-mic-nhanh*/
  // nhận giọng ngay trên trình duyệt: chữ hiện dần. ai = được chuyển sang thu âm + AI khi không chạy
  const useAi=()=>{try{return!!sessionStorage.getItem(\`pc-mic-zh-ai\`)}catch{return!1}};
  const live=(l,ai=!0)=>{
    if(!consent())return;
    const R=f1(),slow=why=>{
      dev.current=null;if(gone.current)return;
      if(ai)return auto(why,l);
      setSt(\`idle\`);setMsg({err:\`Máy này chưa nhận được giọng nói. Bạn gõ câu giúp nhé.\`})};
    if(!R||ai&&(miss.current>1||l===\`zh\`&&useAi()))return slow();
    setMsg(null);setLang(l);wav.current=null;setSt(\`open\`);
    cp();try{speechSynthesis.cancel()}catch{}
    __pcAS(\`play-and-record\`);
    if(l===\`zh\`){S9();p_()}
    const r=new R;let text=\`\`,sure=1,over=!1,asked=!1,quiet=0,wait=0;
    const mine=()=>!over&&dev.current===r&&!gone.current,
      close=()=>{over=!0;clearTimeout(quiet);clearTimeout(wait);clearTimeout(cap);try{r.abort()}catch{}if(dev.current===r)dev.current=null;__pcAS(\`auto\`)},
      done=()=>{if(!mine())return;const t=text;close();if(ai&&t&&sure<.55)return slow(\`Nghe chưa rõ, để AI nghe giúp. Bạn nói lại câu đó nhé.\`);setSt(\`idle\`);if(t){miss.current=0;use(t,l,!0)}else setMsg({err:\`Không nghe thấy tiếng nói. Chạm micro rồi nói lại.\`})},
      // hết câu: xin kết quả cuối (chuẩn hơn chữ tạm), chờ tối đa 1 giây
      settle=()=>{if(!mine())return;asked=!0;clearTimeout(quiet);try{r.stop()}catch{}quiet=setTimeout(done,1e3)},
      fail=()=>{if(!mine())return;close();miss.current++;slow(\`Máy chưa nghe được, app chuyển sang nghe bằng AI. Bạn nói lại câu đó nhé.\`)},
      cap=setTimeout(()=>text?done():fail(),2e4);
    r.lang=l===\`vi\`?\`vi-VN\`:settings.standard===\`cn\`?\`zh-CN\`:\`zh-TW\`;r.interimResults=!0;r.maxAlternatives=1;
    r.onstart=()=>{if(!mine())return;setSt(\`rec\`);wait=setTimeout(fail,7e3)};
    r.onresult=e=>{
      if(!mine())return;
      const now=[...e.results].map(x=>x[0]?.transcript||\`\`).join(l===\`vi\`?\` \`:\`\`).replace(/\\s+/g,\` \`).trim();
      if(!now)return;
      clearTimeout(wait);
      const same=now===text;text=now;
      if(!same){
        if(l===\`vi\`)onDraft(now);
        else{const py=y9&&u_?r1(C9(now)):\`\`;py&&onDraft(py)}} // không hiện chữ Hán
      const p=[...e.results].map(x=>x.isFinal?x[0]?.confidence||0:0).filter(x=>x>0);sure=p.length?Math.min(...p):1; // Safari có thể không báo độ chắc
      const end=[...e.results].every(x=>x.isFinal);
      if(end&&(asked||p.length))return done();
      if(end){clearTimeout(quiet);quiet=setTimeout(done,1100);return} // Safari đôi khi báo "xong" cho cả chữ tạm: chờ thêm xem còn nói tiếp không
      if(!same){clearTimeout(quiet);quiet=setTimeout(settle,1400)}};
    r.onerror=e=>{if(!mine()||e.error===\`aborted\`)return;text||e.error===\`no-speech\`?done():fail()};
    r.onend=()=>{mine()&&(text||asked?done():fail())};
    dev.current=r;r.__pc={stop:settle,abort:close};
    try{r.start()}catch{fail()}};
  const pick=l=>{
    setSay(l);try{localStorage.setItem(\`pc-mic-lang\`,l)}catch{}
    if(dev.current)dev.current.__pc.abort();
    else if(rec.current){const c=rec.current;rec.current=null;finish.current=null;c.cleanup()}
    else return;
    setTimeout(()=>gone.current||live(l),250)};
  const tap=()=>{
    if(st===\`idle\`)return live(say);
    if(dev.current){
      if(st===\`rec\`)return dev.current.__pc.stop();
      dev.current.__pc.abort();return setSt(\`idle\`)}
    if(finish.current)return finish.current();
    if(rec.current){rec.current=null;setSt(\`idle\`)}}; // đang xin quyền micro: hủy
` +
    s.slice(b)
else if (!s.includes('/*pc-mic-nhanh*/')) throw new Error('không thấy phần dự phòng của mic')
// rời màn hoặc hủy: tắt hẳn bộ nhận giọng
swap('try{dev.current?.abort()}catch{}}),[]);', 'try{dev.current?.__pc.abort()}catch{}}),[]);')
// bộ nhận giọng của máy nghe sai: một nút để AI nghe lại
swap(
  '      msg.heard&&wav.current&&btn(',
  '      msg.quick&&btn(`Chưa đúng, để AI nghe lại`,()=>{if(msg.lang===`zh`)try{sessionStorage.setItem(`pc-mic-zh-ai`,`1`)}catch{}auto(`AI đang nghe. Bạn nói lại câu đó nhé.`,msg.lang)}),\n      msg.heard&&wav.current&&btn(',
)
swap('const use=async(text,l)=>{', 'const use=async(text,l,shown)=>{')
swap('__pcSaidVi(text);setMsg({heard:text,lang:l});return onText(text)}', '__pcSaidVi(text);setMsg({heard:text,lang:l,quick:shown});return onText(text)}')
swap('``);setMsg({heard:py,lang:l});onText(py)};', '``);setMsg({heard:py,lang:l,quick:shown});onText(py)};')
swap('msg.pick&&btn(`Nói tiếng Việt`,()=>device(`vi`))', 'msg.pick&&btn(`Nói tiếng Việt`,()=>live(`vi`,!1))')
swap('msg.pick&&btn(`Nói tiếng Trung`,()=>device(`zh`))', 'msg.pick&&btn(`Nói tiếng Trung`,()=>live(`zh`,!1))')
// không đổi được sang Pinyin: không hiện chữ Hán, cho AI nghe lại
swap('setMsg({err:`Không đổi được sang Pinyin: `+text,retry:!!wav.current})', 'setMsg({err:`Chưa nghe ra câu tiếng Trung này.`,lang:l,quick:shown,retry:!!wav.current})')
// nút micro ghi rõ tiếng sẽ nghe; đang nghe thì đổi tiếng được ngay
swap(
  '"aria-label":st===`rec`?`Dừng nói`:`Nói để nhập câu`,title:`Nói tiếng Việt hoặc tiếng Trung để nhập`,',
  '"aria-label":st===`rec`?`Dừng nói`:`Nói để nhập câu, đang chọn `+(say===`vi`?`tiếng Việt`:`tiếng Trung`),title:`Nói tiếng Việt hoặc tiếng Trung để nhập`,',
)
swap(
  'N.jsx(xt,{size:18,fill:`currentColor`}):N.jsx(dt,{size:20})}),\n    st===`rec`&&',
  'N.jsx(xt,{size:18,fill:`currentColor`}):N.jsxs(`span`,{className:`flex flex-col items-center`,style:{gap:1},children:[N.jsx(dt,{size:18}),N.jsx(`span`,{style:{fontSize:11,lineHeight:`12px`,fontWeight:600},children:say===`vi`?`Việt`:`Trung`})]})}),\n    st===`rec`&&',
)
swap(
  'children:lang===`auto`?`Nói tiếng Việt hoặc tiếng Trung. Ngừng nói là app tự nhận.`:`Chạm nút đỏ để dừng.`})]}),',
  'children:msg?.note||(lang===`auto`?`Nói tiếng Việt hoặc tiếng Trung. Ngừng nói là app tự nhận.`:`Ngừng nói là app tự mở câu.`)}),seg]}),',
)
swap(
  'st===`open`&&N.jsx(`div`,{className:box,children:`Đang mở micro, chờ một chút rồi nói…`}),',
  'st===`open`&&N.jsxs(`div`,{className:box,children:[N.jsx(`div`,{children:msg?.note||`Đang mở micro, chờ một chút rồi nói…`}),seg]}),',
)
swap(
  '    other=msg?.lang===`vi`?`zh`:`vi`;\n',
  '    seg=N.jsx(`div`,{role:`group`,"aria-label":`Tiếng bạn đang nói`,className:`flex gap-2`,children:[[`vi`,`Tiếng Việt`],[`zh`,`Tiếng Trung`]].map(([k,x])=>N.jsx(`button`,{type:`button`,"aria-pressed":say===k,onClick:()=>say===k||pick(k),className:`flex-1 rounded-lg text-sm font-medium `+(say===k?`bg-brand-600 text-white`:`bg-slate-100 dark:bg-slate-800`),style:{minHeight:44},children:x},k))}),\n    other=msg?.lang===`vi`?`zh`:`vi`;\n',
)
fs.writeFileSync(FILE, s)
console.log('Đã vá mic nhanh trong', FILE)
