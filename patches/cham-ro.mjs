// Khung "Thu âm và đối chiếu": bỏ biểu đồ cao độ và nhận xét cũ đo bằng hướng giọng; Tiến độ và Thư viện lỗi lấy kết quả của bộ chấm mới.
// Micro: không mất bản thu khi iPhone ngắt giữa chừng, giữ thêm 0,25 giây cuối câu, báo ngay khi chưa nghe thấy tiếng.
// Chạy sau patches/mic-hai-tieng.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8')
// ---- Thư viện lỗi giờ có cả lỗi âm, không chỉ thanh điệu
{
  const F = 'assets/Errors-HlC_AXaC.js'
  let e = fs.readFileSync(F, 'utf8')
  for (const [a, b] of [["Phát âm thanh điệu", "Phát âm"], ["Âm tiết hay bị đánh dấu khác hướng thanh mục tiêu khi thu âm", "Tiếng hay bị nhắc về thanh hoặc âm khi thu âm"], ["Trang này chỉ ghi lỗi thanh điệu. Phụ âm và vận mẫu: nghe và so sánh trong Bảng Pinyin.", "Ghi các tiếng bị nhắc khi bạn thu âm ở Luyện câu. Máy có thể nghe nhầm, nên hãy nghe mẫu để tự so lại."]]) e = e.replace(a, () => b)
  fs.writeFileSync(F, e)
}
if (s.includes('/*pc-cham-ro*/')) { console.log('Đã vá sẵn'); process.exit() }
const swap = (a, b) => {
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
const cut = (from, to, b) => {
  const i = s.indexOf(from), j = s.indexOf(to, i)
  if (i < 0 || j < 0 || s.indexOf(from, i + 1) >= 0) throw new Error('không thấy đoạn: ' + from.slice(0, 80))
  s = s.slice(0, i) + b + s.slice(j)
}
// ---- giao diện
cut('D.length>0&&N.jsxs(gs,{children:[N.jsxs(`div`,{className:`mb-2 flex flex-wrap items-center justify-between gap-2`', 'N.jsxs(`div`,{className:`flex flex-col items-center gap-3 py-2`,children:[N.jsx(am,{onDone:w', '/*pc-cham-ro*/')
cut('T&&N.jsxs(`details`,{open:localStorage.getItem(`pc-pron-ready`)!==`1`', 'T&&S.state!==`off`&&', '')
swap('T&&N.jsx(sg,{blob:T.blob,hz:e,py:r,syllables:t,labels:u,std:s.standard,toneChecks:T.result?.checks})',
  'T&&(T.error?N.jsx(Ts,{tone:`orange`,children:T.error}):N.jsx(__PCW,{key:T.id,blob:T.blob,hz:e,py:r,onResult:e=>__pcSave(e,T,{itemId:n,py:r},t)}))')
// ---- lưu kết quả của bộ chấm mới thay cho nhận xét cũ
cut('let i=await vp(e),c=Eh(i.samples,i.sampleRate,l,d?.result);s={id:Date.now(),blob:e,result:c', '}catch{s={id:Date.now(),blob:e,result:null,error:',
  's={id:Date.now(),blob:e,result:null,at:Date.now(),recordingId:o}')
swap('function Cg({hz:e,syllables:t,itemId:n', `function __pcSave(e,t,n,r){if(t.saved||e.unheard||e.syl.length!==r.length)return;t.saved=!0;
  // expected 0: sai âm chứ không sai thanh, không tính vào thống kê thanh điệu
  tf({...n,at:Date.now(),kind:\`pronunciation\`,overall:\`ok\`,qualityIssues:[],recordingId:t.recordingId,checks:e.syl.map((e,t)=>({syl:r[t].spokenDisplay,expected:e.status===\`ok\`||e.toneOff?r[t].spoken:0,severity:e.status===\`bad\`?2:e.status===\`warn\`?1:0,confidence:\`ok\`,issue:e.status===\`ok\`?void 0:e.toneOff?\`thanh\`:\`âm\`}))}).catch(()=>{})}
function Cg({hz:e,syllables:t,itemId:n`)
// ---- thu âm
swap('stop(){return new Promise(e=>{if(!this.rec)return e({blob:new Blob,mime:``,seconds:0});let t=(performance.now()-this.startedAt)/1e3;this.rec.onstop=()=>{',
  'async stop(){if(this.rec?.state===`recording`)await B(250);return new Promise(e=>{if(!this.rec)return e({blob:new Blob,mime:``,seconds:0});let t=(performance.now()-this.startedAt)/1e3,__d=!1,__f=()=>{if(__d)return;__d=!0;')
swap('__pcLoud(r).then(r=>e({blob:r,mime:r.type,seconds:t}))};try{this.rec.requestData()}catch{}this.rec.stop()})}',
  '__pcLoud(r).then(r=>e({blob:r,mime:r.type,seconds:t}))};this.rec.onstop=__f;if(this.rec.state===`inactive`)return __f();try{this.rec.requestData()}catch{}try{this.rec.stop()}catch{return __f()}setTimeout(__f,2500)})}')
// iPhone đôi khi trả micro đang bị khóa tiếng: chờ một chút, vẫn khóa thì mở lại một lần
swap('for(let e=0;;e++){__pcAS(`play-and-record`);try{return await navigator.mediaDevices.getUserMedia(', 'for(let e=0;;e++){__pcAS(`play-and-record`);try{let __s=await navigator.mediaDevices.getUserMedia(')
swap('autoGainControl:!0,channelCount:1}})}catch(t){if(e||t?.name===', 'autoGainControl:!0,channelCount:1}}),__t=__s.getAudioTracks()[0];for(let e=0;__t?.muted&&e<10;e++)await B(80);if(!__t?.muted||e)return __s;__s.getTracks().forEach(e=>e.stop());await B(250)}catch(t){if(e||t?.name===')
// nút thu: micro bị ngắt thì chấm phần đã thu; 2,5 giây chưa có tiếng thì nhắc
swap('__n-__pcT>=66&&(__pcT=__n,c(i.current?.level()??0));',
  '__n-__pcT>=66&&(__pcT=__n,(()=>{let e=i.current?.level()??0;__pcTop=Math.max(__pcTop,e);c(e);__pcQ(gp().state===`running`&&__n-(i.current?.startedAt??__n)>2500&&__pcTop<.03)})());if(i.current?.rec?.state===`inactive`)return m();')
swap('let e=0,__pcT=0,t=()=>{let __n=performance.now();', 'let e=0,__pcT=0,__pcTop=0,t=()=>{let __n=performance.now();')
swap('[d,f]=v.useState(0);v.useEffect(()=>{if(a!==`rec`)return;', '[d,f]=v.useState(0),[__q,__pcQ]=v.useState(!1);v.useEffect(()=>{if(a!==`rec`){__pcQ(!1);return}')
swap('t&&(i.current=null,o(`idle`),e(await t.stop()))}', 'if(t){i.current=null,o(`starting`);try{e(await t.stop())}catch{t.cleanup();u(`Bản thu bị lỗi. Bạn thu lại nhé.`)}i.__pcGone||o(`idle`)}}')
swap('l&&N.jsx(`div`,{className:`max-w-xs text-center text-sm text-bad`,children:l})', '__q&&a===`rec`&&N.jsx(`div`,{role:`status`,className:`max-w-xs text-center text-sm text-orange-700 dark:text-orange-300`,children:`Chưa nghe thấy tiếng bạn. Nói to hơn hoặc đưa máy lại gần.`}),l&&N.jsx(`div`,{className:`max-w-xs text-center text-sm text-bad`,children:l})')
// micro đã mở mà bộ đo mức tiếng còn ngủ: đánh thức, chờ tối đa nửa giây
swap('if(!__t?.muted||e)return __s;', 'if(!__t?.muted||e){try{gp().state!==`running`&&await Promise.race([gp().resume(),B(500)])}catch{}return __s}')
// có cuộc gọi, Siri chen ngang quá 1,5 giây: dừng và giữ phần đã thu
swap('if(i.current?.rec?.state===`inactive`)return m();', 'if(i.current?.rec?.state===`inactive`)return m();if(i.current?.stream?.getAudioTracks()[0]?.muted){if(__n-(i.__mu||=__n)>1500)return i.__mu=0,m()}else i.__mu=0;')
fs.writeFileSync(FILE, s)
console.log('Đã vá chấm rõ trong', FILE)
