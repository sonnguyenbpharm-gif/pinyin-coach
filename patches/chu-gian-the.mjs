// Bảng phồn → giản đổi nhầm chữ vốn đã là giản thể (么 → 幺: "shénme" thành "shényāo"), và lỗi tải từ điển
// một lần thì hỏng tới khi mở lại app. Chạy từ gốc repo: node patches/chu-gian-the.mjs. Chạy lại không sao.
import fs from 'node:fs'
const T = 'data/t2s.json'
const t = JSON.parse(fs.readFileSync(T, 'utf8'))
const before = JSON.stringify(t)
for (const c of '么宁榜') delete t.c[c]
for (const w of ['著名', '著作', '著称', '名著', '原著', '显著', '专著', '土著', '编著', '乾隆', '乾坤', '乾清']) t.w[w] = w
Object.assign(t.w, { 著稱: '著称', 顯著: '显著', 專著: '专著', 編著: '编著' })
if (JSON.stringify(t) !== before) fs.writeFileSync(T, JSON.stringify(t))
console.log(JSON.stringify(t) !== before ? 'Đã sửa' : 'Đã có sẵn, không đổi', T)

const F = 'assets/index-Ctw_Wxtz.js'
const old = fs.readFileSync(F, 'utf8')
let s = old
for (const [a, b] of [
  // tải hỏng thì lần sau tải lại, không giữ bảng rỗng
  ['fetch(x9+`t2s.json`).then(e=>e.ok?e.json():null).then(e=>{y9=e??{c:{},w:{}}}).catch(()=>{y9={c:{},w:{}}})', 'fetch(x9+`t2s.json`).then(e=>e.ok?e.json():null).then(e=>{e?y9=e:b9=null}).catch(()=>{b9=null})'],
  ['.then(e=>(u_=e,e&&__pcViBg(),e)).catch(()=>null)}', '.then(e=>(u_=e,e?__pcViBg():d_=null,e)).catch(()=>(d_=null))}'],
]) {
  if (s.includes(b) || (b.includes('__pcViBg') && s.includes(':d_=null,e)).catch(()=>(d_=null))}'))) continue
  if (s.split(a).length !== 2) throw new Error('không thấy chuỗi neo: ' + a.slice(0, 60))
  s = s.replace(a, () => b)
}
if (s !== old) fs.writeFileSync(F, s)
console.log(s !== old ? 'Đã vá' : 'Đã có sẵn, không đổi', F)
