// Thu lại nhiều lần trên iPhone (chạy từ thư mục gốc repo, sau cham-phat-am.mjs: node patches/mic-thu-lai.mjs)
// Nút "Nghe" (giọng máy) đặt navigator.audioSession.type = "playback" để nghe được khi gạt im lặng, rồi để nguyên.
// Safari từ chối mở micro ở chế độ đó. Trước khi thu: tắt tiếng đang phát, đổi sang "play-and-record"; thu xong trả về "auto".
// Mở lỗi tạm thời thì thử lại một lần; vẫn lỗi thì hiện tên lỗi để dễ tìm nguyên nhân.
// Chạy lại nhiều lần không sao.
import fs from 'fs'
const FILE = 'assets/index-Ctw_Wxtz.js'
let s = fs.readFileSync(FILE, 'utf8')
const GUM = 'await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!0,channelCount:1}})'
for (const [a, b] of [
  ['var xp=class{stream=null;', 'function __pcAS(e){try{navigator.audioSession&&(navigator.audioSession.type=e)}catch{}}async function __pcMic(){cp();try{window.speechSynthesis?.cancel()}catch{}for(let e=0;;e++){__pcAS(`play-and-record`);try{return ' + GUM + '}catch(t){if(e||t?.name===`NotAllowedError`||t?.name===`NotFoundError`)throw t;await B(350)}}}var xp=class{stream=null;'],
  ['try{this.stream=' + GUM + '}catch(e){let t=e?.name;throw ', 'try{this.stream=await __pcMic()}catch(e){__pcAS(`auto`);let t=e?.name;window.__pcMicErr=t||``;throw '],
  ['this.mime=yp(),this.rec=new MediaRecorder(', 'try{this.mime=yp(),this.rec=new MediaRecorder('],
  ['this.rec.start(100),this.startedAt=performance.now()}level(){', 'this.rec.start(100),this.startedAt=performance.now()}catch(e){this.cleanup();window.__pcMicErr=e?.name||``;throw`other`}}level(){'],
  ['this.stream=null,this.rec=null}};', 'this.stream&&__pcAS(`auto`),this.stream=null,this.rec=null}};'],
  ['other:`Không mở được micro.`}', 'other:`Không mở được micro. Đóng hẳn app rồi mở lại nếu vẫn lỗi.`+(window.__pcMicErr?` (`+window.__pcMicErr+`)`:``)}'],
]) {
  if (s.includes(b)) continue
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
fs.writeFileSync(FILE, s)
console.log('Đã vá thu lại trong', FILE)
