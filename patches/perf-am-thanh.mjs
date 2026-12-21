// Âm thanh: không treo nút Nghe trên Safari, micro nhẹ hơn (chạy từ thư mục gốc repo: node patches/perf-am-thanh.mjs)
// 1. lp (phát file audio): Safari có lúc dừng clip mà không báo ended/error -> nút Nghe quay mãi. Thêm giới hạn an toàn:
//    20 s khi chưa biết độ dài, sau đó = độ dài clip / tốc độ + 3 s.
// 2. Recorder.level(): dùng lại một Float32Array cho cả lượt thu (trước tạo mảng mới mỗi khung hình -> máy dọn rác liên tục);
//    cleanup() ngắt cả analyser.
// 3. Nút thu âm (am): đồng hồ đo mức âm cập nhật ~15 lần/giây thay vì mỗi khung hình (60–120 lần/giây);
//    rời màn hình khi micro đang mở thì vẫn tắt micro.
// Chạy lại nhiều lần không sao: chỗ đã vá sẽ được bỏ qua.
import fs from 'fs'
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8')
  let done = 0
  for (const [a, b] of pairs) {
    if (s.split(b).length - 1 === 1) continue // đã vá
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
    done++
  }
  fs.writeFileSync(file, s)
  console.log(`${file}: vá ${done} chỗ, ${pairs.length - done} chỗ đã vá từ trước`)
}
patch('assets/index-Ctw_Wxtz.js', [
  // 1. giới hạn an toàn cho lời hứa phát audio (c = done, đã chống gọi 2 lần; t = tốc độ, r = đoạn [đầu, cuối])
  ['sp=c,o.onended=c,o.onerror=',
   'sp=c,o.onended=c;let __pcG=setTimeout(c,2e4);o.onloadedmetadata=o.ondurationchange=()=>{if(!isFinite(o.duration))return;clearTimeout(__pcG);let e=r?r[1]-r[0]:o.duration;__pcG=setTimeout(c,e/Math.max(.3,t)*1e3+3e3)},o.onerror='],
  // 2. một bộ đệm cho cả lượt thu
  ['let e=new Float32Array(this.analyser.fftSize);', 'let e=this.__pcBuf??=new Float32Array(this.analyser.fftSize);'],
  ['cleanup(){this.source?.disconnect(),', 'cleanup(){this.source?.disconnect(),this.analyser?.disconnect(),this.analyser=null,this.__pcBuf=null,'],
  // 3. đo mức âm ~15 lần/giây
  ['let e=0,t=()=>{c(i.current?.level()??0);let r=', 'let e=0,__pcT=0,t=()=>{let __n=performance.now();__n-__pcT>=66&&(__pcT=__n,c(i.current?.level()??0));let r='],
  // rời màn hình: đánh dấu, để micro vừa mở xong cũng được tắt
  ['v.useEffect(()=>()=>{i.current?.cleanup()},[]);', 'v.useEffect(()=>(i.__pcGone=!1,()=>{i.__pcGone=!0,i.current?.cleanup()}),[]);'],
  ['await e.start(),i.current=e,o(`rec`)', 'await e.start();if(i.__pcGone){e.cleanup();return}i.current=e,o(`rec`)'],
])
