// Mic nhạy hơn (chạy từ thư mục gốc repo, sau mic-thu-lai.mjs: node patches/mic-nhay.mjs)
// 1) Thu xong: tiếng nhỏ thì tăng âm lượng trước khi nghe lại / chấm / nhận câu. Không làm vỡ tiếng; im lặng thì để nguyên.
// 2) Mic nhập câu: chỉ hiện "Đang nghe" khi mic đã mở thật (trước đây hiện sớm, mất chữ đầu câu).
// 3) Mic nhập câu: hạ ngưỡng nhận ra tiếng nói, so theo tiếng ồn xung quanh.
// Chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n')
const LOUD =
  'async function __pcLoud(e){try{let{samples:t,sampleRate:n}=await vp(e),r=Math.max(1,Math.round(n*.05)),i=0,a=0;' +
  'for(let e=0;e+r<=t.length;e+=r){let n=0;for(let a=0;a<r;a++){let r=t[e+a];n+=r*r,r<0&&(r=-r),r>i&&(i=r)}a=Math.max(a,Math.sqrt(n/r))}' +
  'if(i<.004)return e;let o=Math.min(.18/a,.9/i,20);if(!(o>1.3))return e;' +
  'let s=new(window.OfflineAudioContext??window.webkitOfflineAudioContext)(1,Math.ceil(t.length*24e3/n),24e3),c=s.createBuffer(1,t.length,n);c.getChannelData(0).set(t);' +
  'let l=s.createBufferSource(),u=s.createGain();l.buffer=c,u.gain.value=o,l.connect(u),u.connect(s.destination),l.start();' +
  'let d=(await s.startRendering()).getChannelData(0),f=new DataView(new ArrayBuffer(44+d.length*2)),p=(e,t)=>[...t].forEach((t,n)=>f.setUint8(e+n,t.charCodeAt(0)));' +
  'p(0,`RIFF`),f.setUint32(4,36+d.length*2,!0),p(8,`WAVEfmt `),f.setUint32(16,16,!0),f.setUint16(20,1,!0),f.setUint16(22,1,!0),f.setUint32(24,24e3,!0),f.setUint32(28,48e3,!0),f.setUint16(32,2,!0),f.setUint16(34,16,!0),p(36,`data`),f.setUint32(40,d.length*2,!0);' +
  'for(let e=0;e<d.length;e++)f.setInt16(44+e*2,Math.max(-1,Math.min(1,d[e]))*32767,!0);' +
  'return new Blob([f.buffer],{type:`audio/wav`})}catch{return e}}'
for (const [a, b] of [
  ['var xp=class{stream=null;', LOUD + 'var xp=class{stream=null;'],
  ['this.cleanup(),e({blob:r,mime:r.type,seconds:t})}', 'this.cleanup(),__pcLoud(r).then(r=>e({blob:r,mime:r.type,seconds:t}))}'],
  ['const c=new xp;rec.current=c;setSt(`rec`);', 'const c=new xp;rec.current=c;setSt(`open`);'],
  ['if(gone.current||rec.current!==c)return c.cleanup();\n', 'for(let i=0;i<12&&!c.level();i++)await B(50);\n    if(gone.current||rec.current!==c)return c.cleanup();\n    setSt(`rec`);\n'],
  ['noise=l<noise?l:noise+(l-noise)*.003;', 'if(l>0)noise=l<noise?l:noise+(l-noise)*.003;'],
  ['if(l>Math.max(.012,noise*3))', 'if(l>Math.max(.0025,noise*3))'],
  ['Math.min(1,l*8)', 'Math.min(1,l*20)'],
  ['children:st===`busy`?N.jsx(at,', 'children:st===`busy`||st===`open`?N.jsx(at,'],
  ['st===`busy`&&N.jsx(`div`,{className:box,children:`Đang nhận dạng…`}),', 'st===`busy`&&N.jsx(`div`,{className:box,children:`Đang nhận dạng…`}),\n    st===`open`&&N.jsx(`div`,{className:box,children:`Đang mở micro, chờ một chút rồi nói…`}),'],
]) {
  if (s.includes(b)) continue
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
fs.writeFileSync(FILE, s)
console.log('Đã vá mic nhạy trong', FILE)
