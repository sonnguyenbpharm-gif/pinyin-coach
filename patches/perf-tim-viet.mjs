// Tăng tốc tìm từ theo nghĩa tiếng Việt (chạy từ thư mục gốc repo: node patches/perf-tim-viet.mjs)
// Trước: mỗi lần gõ một chữ, t1 (searchVietnamese) bỏ dấu + tách nghĩa cho ~113 nghìn nghĩa trong dict.json (~0,5 s trên Mac,
// vài giây trên iPhone -> đứng màn hình). Sau: bản nghĩa không dấu được dựng một lần, từng lát 3000 khóa (nhường luồng giữa
// các lát) ngay sau khi tải từ điển; lúc tìm chỉ giữ các nghĩa chứa đúng nguyên từ cần tìm (không dấu) rồi mới chấm điểm.
// Kết quả giữ nguyên thứ tự và nội dung như trước (lọc trước chỉ bỏ các dòng chắc chắn không khớp).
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
  // bảng nghĩa không dấu: 2 mảng song song, chỉ tham chiếu dòng của từ điển; dựng theo lát
  ['function t1(e,t=30){',
   'var __pcViR=[],__pcViP=[],__pcViF=null,__pcViK=[],__pcViI=0;function __pcViStep(b=1/0){if(__pcViF!==u_){__pcViF=u_,__pcViR=[],__pcViP=[],__pcViK=u_?Object.values(u_):[],__pcViI=0}for(;__pcViI<__pcViK.length&&b-- >0;)for(let r of __pcViK[__pcViI++])r[3]&&(__pcViR.push(r),__pcViP.push(` `+e1(r[3],!0)+` `));return __pcViI>=__pcViK.length}function __pcViBg(){let t=()=>{__pcViStep(3e3)||setTimeout(t,0)};setTimeout(t,300)}function t1(e,t=30){'],
  // dựng bảng ngay sau khi tải xong từ điển (không chặn màn hình)
  ['.then(e=>u_=e)', '.then(e=>(u_=e,e&&__pcViBg(),e))'],
  // vòng tìm: lọc trước bằng nguyên từ không dấu, rồi mới chấm điểm như cũ
  ['if(u_)for(let e of Object.values(u_))for(let[t,n,r,i]of e){if(!i||c.has(n))continue;let e=s(i);',
   'if(u_)for(let __j=0,__q=` `+r+` `,__ok=__pcViStep();__ok&&__j<__pcViR.length;__j++){let[t,n,r,i]=__pcViR[__j];if(!__pcViP[__j].includes(__q)||c.has(n))continue;let e=s(i);'],
])
