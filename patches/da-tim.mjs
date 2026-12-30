// Luyện câu: ô nhập gợi ý câu đã tìm lần trước (assets/da-tim.js). Kho kv `tim:…`, sao lưu và đồng bộ kèm theo.
// Chạy từ thư mục gốc repo, sau các bản vá khác (trước linh-vat.mjs): node patches/da-tim.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const EDITS = {
  'assets/index-Ctw_Wxtz.js': [
    ['get useSettings(){return Tp}', 'get useSettings(){return Tp},get hint(){return Sc}'],
    [
      'function d1({value:e,onSubmit:t,masked:n}){',
      'function __PCTim(e){let[t,n]=v.useState(()=>window.__pcTim||null);return v.useEffect(()=>{t||import(`./da-tim.js`).then(e=>{window.__pcTim=e,n(e)}).catch(()=>{})},[]),t?N.jsx(t.default,e):null}function __pcTimGhi(e){e.hash=location.hash;window.__pcTimCho&&import(`./da-tim.js`).then(t=>t.ghi(e)).catch(()=>{})}function d1({value:e,onSubmit:t,masked:n}){',
    ],
    ['className:`flex items-stretch gap-2`,onSubmit:e=>{e.preventDefault(),r.trim()&&t(r.trim())}', 'className:`relative flex items-stretch gap-2`,onSubmit:e=>{e.preventDefault(),r.trim()&&t(r.trim())}'],
    ['"aria-label":`Luyện câu này`,disabled:n,children:N.jsx(se,{size:20})})]})}', '"aria-label":`Luyện câu này`,disabled:n,children:N.jsx(se,{size:20})}),!n&&N.jsx(__PCTim,{text:r,value:e,onPick:e=>{i(e),t(e)}})]})}'],
    ['onSubmit:u,masked:s===`recall`', 'onSubmit:e=>{window.__pcTimCho={q:e,url:e},u(e)},masked:s===`recall`'],
    ['N.jsx(dC,{q:i,mode:s,setMode:d,onPick:u}', 'N.jsx(dC,{q:i,mode:s,setMode:d,onPick:__pcTimChon(u)}'],
    ['N.jsx(hC,{q:i,onPick:u})', 'N.jsx(hC,{q:i,onPick:__pcTimChon(u)})'],
    ['function __PCNap(e)', 'function __pcTimChon(e){return t=>{let n=window.__pcTimCho,r=new URLSearchParams(location.hash.split(`?`)[1]||``).get(`q`);window.__pcTimCho=n&&n.url===r?{q:n.q,url:t,chon:1}:null,e(t)}}function __PCNap(e)'],
    [
      'T=s.sentence?.id??`u:`+C.text;v.useEffect(',
      'T=s.sentence?.id??`u:`+C.text;v.useEffect(()=>{let e=s.needsConfirmation;__pcTimGhi({py:w,hz:e?``:C.text.replace(/[。！？，、,.!?\\s]/g,``),vi:s.sentence?.vi||s.hintVi||l.text||(!e&&s.words.length===1?s.words[0].candidates[s.words[0].chosen]?.vi:``),bad:s.parse.invalid.length>0||!s.words.length})},[s,w,C.text,l.text]);v.useEffect(',
    ],
    ['.filter(([e])=>typeof e==`string`&&/^(video|cau):/.test(e))', '.filter(([e])=>typeof e==`string`&&/^(video|cau|tim):/.test(e))'],
    ['typeof n[0]==`string`&&/^(video|cau):/.test(n[0])&&n[1]!=null', 'typeof n[0]==`string`&&/^(video|cau|tim):/.test(n[0])&&n[1]!=null'],
  ],
  'assets/hop-nhat.js': [
    [
      '  // lịch ôn: giữ lần ôn gần nhất\n',
      "  // câu đã tìm: giữ lần tìm sau\n  if (store === 'kv' && String(key).startsWith('tim:')) return (local?.at || 0) > (remote?.at || 0) ? local : remote\n  // lịch ôn: giữ lần ôn gần nhất\n",
    ],
  ],
  'sync.js': [
    [
      '          os.delete(key)\n          delete hash[hk]\n        } else {',
      '          os.delete(key)\n          delete hash[hk]\n          if (quiet(r.s, key)) continue\n        } else {',
    ],
    ['          os.keyPath ? os.put(keep) : os.put(keep, key)\n        }\n        changed++', '          os.keyPath ? os.put(keep) : os.put(keep, key)\n          if (quiet(r.s, key)) continue\n        }\n        changed++'],
    ['async function pullAll(db) {', '// câu đã tìm được đọc lại mỗi lần chạm ô nhập: có bản mới thì khỏi báo người học tải lại app\nconst quiet = (store, key) => store === \'kv\' && String(key).startsWith(\'tim:\')\n\nasync function pullAll(db) {'],
  ],
}
const out = []
for (const [file, list] of Object.entries(EDITS)) {
  let s = fs.readFileSync(file, 'utf8')
  let n = 0
  for (const [a, b] of list) {
    if (s.includes(b)) continue
    const c = s.split(a).length - 1
    if (c !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${c} lần: ${a.slice(0, 90)}`)
    s = s.replace(a, () => b)
    n++
  }
  out.push([file, s, n])
}
// mọi neo đều khớp mới ghi
for (const [file, s, n] of out) {
  fs.writeFileSync(file, s)
  console.log(`${file}: vá ${n} chỗ`)
}
