// Vá giọng đọc trên iPhone (chạy từ thư mục gốc repo: node patches/giong-doc.mjs)
// 1) Lần bấm đầu: đọc ngay trong cú chạm, không chờ api/health (iOS bỏ lệnh đọc đến muộn)
// 2) Kênh âm thanh "playback" để công tắc Im lặng ít tắt tiếng hơn (Safari 16.4+)
// 3) Máy không thực sự đọc thì báo lỗi, không báo "thành công" giả
// 4) Shadowing: không có file âm thanh thì dùng giọng đọc của máy
import fs from 'fs'
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8')
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 60)}`)
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(file, s)
  console.log(`Đã vá ${pairs.length} chỗ trong ${file}`)
}
patch('assets/index-Ctw_Wxtz.js', [
  ['function ip(e,t){if(!xf||!ep||ep.tts)return!1;', 'function ip(e,t){if(ep&&ep.tts)return!1;if(!xf)return!0;'],
  ['let o=new SpeechSynthesisUtterance(e);', 'try{navigator.audioSession&&(navigator.audioSession.type=`playback`)}catch{}let o=new SpeechSynthesisUtterance(e);'],
  ['o.onerror=e=>i(e.error===`interrupted`||e.error===`canceled`);let a=setTimeout(()=>i(!0),2e3+e.length*450/o.rate);',
   'o.onerror=e=>i(e.error===`interrupted`||e.error===`canceled`);let s=!1;o.onstart=()=>{s=!0};let a=setTimeout(()=>i(s),2e3+e.length*450/o.rate);'],
  ['tải một giọng (nên chọn bản Nâng cao).', 'tải một giọng (nên chọn bản Nâng cao). Nếu đã có giọng: gạt tắt chế độ Im lặng, tăng âm lượng rồi bấm lại.'],
  ['nm as W', 'nm as W,z as __pcSpeak,ip as __pcIp'],
])
patch('assets/Shadowing-DXtN6NPF.js', [
  ['import{$ as e,F as t,', 'import{__pcSpeak as __sp,__pcIp as __ip}from"./index-Ctw_Wxtz.js";import{$ as e,F as t,'],
  ['let Z=async(t=x)=>{let n=await g(m.text,o.voice);n.url&&await e(n.url,t)}',
   'let Z=async(t=x)=>{if(__ip(m.text,o.voice))return void await __sp(m.text,t,o.standard);let n=await g(m.text,o.voice);n.url?await e(n.url,t):await __sp(m.text,t,o.standard)}'],
  ['let a=await g(i.hz,o.voice);a.url&&await e(a.url,n),U(null)',
   'if(__ip(i.hz,o.voice))await __sp(i.hz,n,o.standard);else{let a=await g(i.hz,o.voice);a.url?await e(a.url,n):await __sp(i.hz,n,o.standard)}U(null)'],
])
patch('sw.js', [['pc-shell-v4', 'pc-shell-v5']])
