// Hai bảng tra dựng từ từ điển (chữ → âm) trước đây dựng một mạch khi cần lần đầu, làm đứng màn hình.
// Giờ dựng dần lúc rảnh sau khi tải từ điển; cần sớm hơn thì dựng nốt phần còn lại. Kết quả không đổi.
// Màn Hôm nay đếm thẻ đến hạn giống màn Ôn tập. node patches/muot-tu-dien.mjs
import fs from 'node:fs'
const run = (F, mark, pairs) => {
  let s = fs.readFileSync(F, 'utf8')
  if (s.includes(mark)) return console.log('Đã có sẵn, không đổi', F)
  for (const [a, b] of pairs) {
    if (s.split(a).length !== 2) throw new Error('không thấy chuỗi neo: ' + a.slice(0, 60))
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(F, s)
  console.log('Đã vá', F)
}
run('assets/index-Ctw_Wxtz.js', '__pcIdx', [
  [
    'if(!n1){n1=new Map;for(let e of Object.values(u_))for(let[t,n,r]of e){let e=n1.get(n);(!e||r<e.rank)&&n1.set(n,{num:t,rank:r})}}',
    'n1||__pcIdx();',
  ],
  [
    'if(!c1){c1=new Map;for(let e of Object.values(u_))for(let[t,n]of e){let e=[...n],r=t.split(` `);e.length===r.length&&e.forEach((e,t)=>{let n=r[t].slice(0,-1).replace(`v`,`ü`),i=c1.get(e)??new Set;i.add(n),i.add(n+r[t].slice(-1)),c1.set(e,i)})}}',
    'c1||__pcIdx();',
  ],
  [
    'var n1=null;function r1(',
    'var __pcIN=new Map,__pcIC=new Map,__pcIK=null,__pcII=0;function __pcIdx(b=1/0){if(n1)return!0;if(!u_)return!1;__pcIK||=__pcDV[0]===u_?__pcDV[1]:Object.values(u_);for(;__pcII<__pcIK.length&&b-- >0;)for(let[t,n,r]of __pcIK[__pcII++]){let e=__pcIN.get(n);(!e||r<e.rank)&&__pcIN.set(n,{num:t,rank:r});let i=[...n],a=t.split(` `);i.length===a.length&&i.forEach((e,t)=>{let n=a[t].slice(0,-1).replace(`v`,`ü`),r=__pcIC.get(e)??new Set;r.add(n),r.add(n+a[t].slice(-1)),__pcIC.set(e,r)})}return __pcII>=__pcIK.length&&(n1=__pcIN,c1=__pcIC,__pcIK=null,!0)}function __pcIdxBg(){let t=()=>{let e=performance.now()+5,n;do n=__pcIdx(60);while(!n&&performance.now()<e);n||setTimeout(t,12)};setTimeout(t,900)}var n1=null;function r1(',
  ],
  ['e?__pcViBg():d_=null', 'e?(__pcIdxBg(),__pcViBg()):d_=null'],
])
run('assets/Today-Dwxk4HXZ.js', 'pc-fc-dir', [
  ['m?.length??`–`', 'm?.filter(e=>{let t=localStorage.getItem(`pc-fc-dir`);return t===`both`||e.skill===(t===`vi`?`recall`:`listen`)}).length??`–`'],
])
