// Luyện nghe = học qua video YouTube (assets/video-hoc.js). Các bài nghe cũ (thanh điệu, cặp âm…) bỏ hẳn khỏi app.
//  - bản chính: màn Luyện nghe nạp video-hoc.js thay Listen-BUcgSdww.js (giữ nguyên thứ tự nạp sẵn), bộ hàm __pcKit,
//    /listen = danh sách bài, /listen/video/:id = bài học, /listen/<bài cũ> → /listen; sao lưu kèm bài video (kv `video:…`)
//  - Hôm nay, Bài học hôm nay, Tiến độ, Thư viện lỗi, Thêm, AI: gỡ liên kết và chữ dựa vào bài nghe cũ
//    (dữ liệu nghe cũ trong kho `listening` giữ nguyên, vẫn đồng bộ và sao lưu; Tiến độ chỉ hiện khi đã có)
//  - Thẻ ghi nhớ: nhãn "Video: <tên bài>" là một chủ đề riêng, xếp trước các chủ đề có sẵn
// Chạy từ thư mục gốc repo, sau các bản vá khác: node patches/hoc-video.mjs. Chạy lại nhiều lần không sao.
import fs from 'fs'
const REMOVED = 'assets/Listen-BUcgSdww.js'
const NEEDED = ['assets/video-hoc.js', 'assets/video-doc.js']
// [neo, thay bằng, dấu nhận biết đã vá (nếu có)]
const EDITS = {
  'assets/index-Ctw_Wxtz.js': [
    [
      ',Cw=[{to:`/`,label:`Luyện câu`,',
      ',__pcKit={get loadDict(){return p_},get loadSimp(){return S9},get simp(){return C9},get pinyin(){return r1},get analyze(){return C_},get word(){return E_},get toVi(){return oS},get save(){return vd},get getItem(){return Cd},get openDb(){return pd},get useSettings(){return Tp}},Cw=[{to:`/`,label:`Luyện câu`,',
      '__pcKit={',
    ],
    ['import(`./Listen-BUcgSdww.js`)', 'import(`./video-hoc.js`)'],
    ['export{lp as $,', 'export{__pcKit,lp as $,', 'export{__pcKit,'],
    [
      'N.jsx(ba,{path:`/listen/:mode`,element:N.jsx(lw,{})})',
      'N.jsx(ba,{path:`/listen/video/:id`,element:N.jsx(lw,{})}),N.jsx(ba,{path:`/listen/:mode`,element:N.jsx(ya,{to:`/listen`,replace:!0})})',
      'path:`/listen/video',
    ],
    [
      'study:await t.getAll(`study`),recordings:n}}',
      'study:await t.getAll(`study`),videos:await __pcVidOut(t),recordings:n}}async function __pcVidOut(e){let t=e.transaction(`kv`).store,[n,r]=await Promise.all([t.getAllKeys(),t.getAll()]);return n.map((e,t)=>[e,r[t]]).filter(([e])=>typeof e==`string`&&e.startsWith(`video:`))}',
      '__pcVidOut',
    ],
    // đặt trước phần bản ghi âm: phần đó chờ fetch nên giao dịch có thể đã đóng ở các bước sau
    [
      'for(let n of e.recordings??[]){let e=await(await fetch(n.blob)).blob();',
      'for(let n of Array.isArray(e.videos)?e.videos:[])Array.isArray(n)&&typeof n[0]==`string`&&n[0].startsWith(`video:`)&&n[1]!=null&&await t.objectStore(`kv`).put(n[1],n[0]);for(let n of e.recordings??[]){let e=await(await fetch(n.blob)).blob();',
      'e.videos',
    ],
  ],
  'assets/Today-Dwxk4HXZ.js': [
    [
      'p.jsx(t,{to:`/listen/tone`,children:p.jsxs(e,{className:`h-full`,children:[p.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[p.jsx(d,{size:16}),`Luyện thanh điệu`]}),p.jsx(`div`,{className:`mt-2 text-sm font-medium`,children:`Nghe và chọn thanh`}),p.jsx(`div`,{className:`mt-1 text-xs text-slate-500`,children:`4 giọng nam & nữ`})',
      'p.jsx(t,{to:`/listen`,children:p.jsxs(e,{className:`h-full`,children:[p.jsxs(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[p.jsx(d,{size:16}),`Luyện nghe`]}),p.jsx(`div`,{className:`mt-2 text-sm font-medium`,children:`Học qua video YouTube`}),p.jsx(`div`,{className:`mt-1 text-xs text-slate-500`,children:`Nghe từng câu, nói theo, viết lại`})',
    ],
    [
      'p.jsx(t,{to:`/listen/minimal`,children:p.jsxs(e,{className:`h-full`,children:[p.jsx(d,{size:18,className:`text-brand-600`}),p.jsx(`div`,{className:`mt-2 font-medium`,children:`Cặp âm dễ nhầm`}),p.jsx(`div`,{className:`text-xs text-slate-500`,children:`zh/ch, j/q, an/ang, u/ü…`})',
      'p.jsx(t,{to:`/chart`,children:p.jsxs(e,{className:`h-full`,children:[p.jsx(f,{size:18,className:`text-brand-600`}),p.jsx(`div`,{className:`mt-2 font-medium`,children:`Bảng Pinyin`}),p.jsx(`div`,{className:`text-xs text-slate-500`,children:`Nghe từng âm và 4 thanh`})',
    ],
  ],
  'assets/Lesson-BadREt9c.js': [
    ['g as u,gn as d,gt as f,h as p,hn as m,', 'g as u,gn as d,gt as f,hn as m,'],
    ['{key:`discrim`,share:.175,title:`Nghe phân biệt`,', '{key:`discrim`,share:.175,title:`Luyện nghe qua video`,'],
    ['c=a.contrastAcc.find(e=>e.n>=4&&e.acc<80)?.id,l=p.find(e=>!t.some(t=>t.contrast===e.id))?.id,f=o.goal', 'f=o.goal', 'new Date).length,f=o.goal'],
    [
      'to:`/listen/minimal`,why:c?`Ưu tiên cặp còn yếu: ${p.find(e=>e.id===c)?.label}.`:l?`Thử cặp mới: ${p.find(e=>e.id===l)?.label}.`:`Tự động chọn cặp hay nhầm.`}',
      'to:`/listen`,why:`Chọn một bài, nghe từng câu rồi nói theo và viết lại.`}',
    ],
  ],
  'assets/Errors-HlC_AXaC.js': [
    ['Lt as i,Pt as a,Rt as o,', 'Lt as i,Rt as o,'],
    ['gt as d,h as f,hn as p,', 'gt as d,hn as p,'],
    [
      'let v=u.contrastAcc.filter(e=>e.n>=4&&e.acc<80),y=[];u.toneConfusion.forEach((e,t)=>e.forEach((e,n)=>t!==n&&e>0&&y.push({from:t+1,to:n+1,n:e}))),y.sort((e,t)=>t.n-e.n);let b=new Map;',
      'let b=new Map;',
    ],
    ['S=!v.length&&!y.length&&!x.length;', 'S=!x.length;'],
    ['`Tổng hợp từ bài nghe và các lần thu âm của bạn —', '`Tổng hợp từ các lần thu âm của bạn —'],
    ['`Hãy làm vài bài luyện nghe và thu âm; lỗi lặp lại sẽ xuất hiện ở đây.`', '`Hãy thu âm vài lần khi luyện câu; âm hay lệch thanh sẽ xuất hiện ở đây.`'],
    [
      'y.length>0&&_.jsxs(`section`,{children:[_.jsx(o,{children:`Nghe nhầm thanh điệu`}),_.jsx(`div`,{className:`grid gap-2 sm:grid-cols-2`,children:y.slice(0,6).map(t=>_.jsxs(e,{className:`flex items-center justify-between p-3`,children:[_.jsxs(`div`,{children:[`Thanh `,t.from,` → nghe thành thanh `,t.to]}),_.jsxs(`div`,{className:`text-sm tabular-nums text-slate-500`,children:[t.n,` lần`]})]},`${t.from}-${t.to}`))}),_.jsx(t,{to:`/listen/tone`,children:_.jsx(a,{size:`sm`,variant:`soft`,className:`mt-2`,children:`Luyện lại thanh điệu`})})]}),v.length>0&&_.jsxs(`section`,{children:[_.jsx(o,{children:`Cặp âm còn dưới 80% khi nghe`}),_.jsx(`div`,{className:`grid gap-2`,children:v.map(t=>_.jsxs(e,{className:`flex items-center justify-between p-3`,children:[_.jsxs(`div`,{children:[_.jsx(`div`,{className:`font-medium`,children:t.label}),_.jsx(`div`,{className:`pinyin text-sm text-slate-500`,children:f.find(e=>e.id===t.id)?.pairs.map(e=>`${e[0][0]}/${e[1][0]}`).join(` · `)})]}),_.jsxs(`div`,{className:`text-sm tabular-nums`,children:[t.acc,`% (`,t.n,`)`]})]},t.id))}),_.jsx(t,{to:`/listen/minimal`,children:_.jsx(a,{size:`sm`,variant:`soft`,className:`mt-2`,children:`Luyện cặp âm (tự ưu tiên cặp yếu)`})})]}),x.length>0&&_.jsxs(`section`,',
      'x.length>0&&_.jsxs(`section`,',
    ],
    [
      '`Phụ âm và vận mẫu hiện chỉ được luyện qua nghe phân biệt; app chưa tự đánh giá phụ âm/vận mẫu khi bạn nói.`',
      '`Trang này chỉ ghi lỗi thanh điệu. Phụ âm và vận mẫu: nghe và so sánh trong Bảng Pinyin.`',
    ],
  ],
  'assets/Progress-C9r6F0Ly.js': [
    // số liệu bài nghe cũ không tăng nữa: chỉ hiện cho người đã có, ghi rõ là bài cũ
    [
      '_.jsx(s,{label:`Câu nghe đã trả lời`,value:d.listening.n}),_.jsx(s,{label:`Tỷ lệ nghe đúng`,value:d.listening.acc===null?`—`:`${d.listening.acc}%`}),_.jsx(s,{label:`Thời gian phản xạ (trung vị)`,value:d.listening.rtMedianMs===null?`—`:`${(d.listening.rtMedianMs/1e3).toFixed(1)} s`,sub:`từ lúc nghe xong đến khi chọn`}),',
      'd.listening.n>0&&_.jsx(s,{label:`Tỷ lệ nghe đúng`,value:`${d.listening.acc}%`,sub:`${d.listening.n} câu, bài nghe cũ (đã dừng)`}),',
    ],
    ['`Bốn chỉ số khác nhau: `', '`Ba chỉ số khác nhau: `'],
    ['` (FSRS), `,_.jsx(`b`,{children:`nghe`}),` (tỷ lệ đúng), `,', '` (FSRS), `,'],
    [
      '_.jsxs(`section`,{children:[_.jsx(o,{sub:`Hàng: thanh đúng · Cột: thanh bạn chọn (bài nhận diện thanh điệu)`,children:`Ma trận nhầm lẫn thanh điệu khi nghe`}),d.toneConfusion.flat().every(e=>e===0)?_.jsx(r,{title:`Chưa có dữ liệu`,children:_.jsx(t,{to:`/listen/tone`,className:`text-brand-600`,children:`Luyện nhận diện thanh điệu`})}):_.jsx(e,',
      'd.toneConfusion.flat().some(e=>e>0)&&_.jsxs(`section`,{children:[_.jsx(o,{sub:`Kết quả bài nghe cũ (đã dừng) · Hàng: thanh đúng · Cột: thanh bạn chọn`,children:`Ma trận nhầm lẫn thanh điệu khi nghe`}),_.jsx(e,',
    ],
    ['_.jsx(o,{children:`Cặp âm dễ nhầm (nghe)`})', '_.jsx(o,{sub:`Kết quả bài nghe cũ (đã dừng)`,children:`Cặp âm dễ nhầm (nghe)`})'],
    ['title:`${e.listening} câu nghe, ${e.attempts} lần thu`', 'title:`${e.attempts} lần thu`'],
  ],
  'assets/Me-C7tkwfvT.js': [['desc:`Thời gian học, độ chính xác nghe, thanh điệu cần luyện`', 'desc:`Thời gian học, câu đã nhớ, thanh điệu cần luyện`']],
  // điểm yếu gửi cho AI: lấy từ các lần thu âm, không lấy số liệu bài nghe cũ đã đứng yên
  'assets/AiTools-VAdigFoy.js': [
    [
      'toneAccuracy:Object.fromEntries(Object.entries(m.toneListenAcc).map(([e,t])=>[`thanh ${e}`,t.acc===null?`chưa có`:`${t.acc}% (${t.n} câu)`])),weakContrasts:m.contrastAcc.filter(e=>e.acc<80).map(e=>`${e.label}: ${e.acc}%`),',
      'toneIssuesWhenSpeaking:Object.fromEntries(Object.entries(m.pronIssuesByTone).map(([e,t])=>[`thanh ${e}`,t.checked?`${Math.round(t.flagged/t.checked*100)}% bị lệch (${t.checked} âm tiết)`:`chưa có`])),',
    ],
    [
      'Object.entries(m.toneListenAcc).filter(([,e])=>e.acc!==null&&e.acc<80)',
      'Object.entries(m.pronIssuesByTone).filter(([,e])=>e.checked>=5&&e.flagged/e.checked>.2)',
    ],
    ['weakContrasts:m?.contrastAcc.filter(e=>e.acc<80).map(e=>e.label)??[],', 'weakContrasts:[],'],
    ['`Gồm thư viện câu, tỷ lệ nghe đúng theo thanh, cặp âm yếu, nhận xét phát âm lặp lại.', '`Gồm thư viện câu, tỷ lệ lệch thanh điệu khi thu âm, nhận xét phát âm lặp lại.'],
  ],
  'assets/flashcard.js': [
    [
      `let topicByPy = null
function topicOf(it) {
`,
      `let topicByPy = null
// Câu lưu từ bài video: nhãn "Video: <tên bài>" là một chủ đề riêng
const isVideo = (t) => typeof t === 'string' && t.startsWith('Video: ')
function topicOf(it) {
  const video = (it.tags || []).find(isVideo)
  if (video) return video
`,
      'const isVideo',
    ],
    [
      `const rank = (t) => (t === OTHER ? 99 : TOPIC_ORDER.indexOf(t))`,
      `const rank = (t) => (isVideo(t) ? -1 : t === OTHER ? 99 : TOPIC_ORDER.indexOf(t))`,
      'isVideo(t) ? -1',
    ],
    [
      `[...TOPIC_ORDER, OTHER].map((t) => h('option',`,
      `[...[topicOf(it)].filter(isVideo), ...TOPIC_ORDER, OTHER].map((t) => h('option',`,
      '.filter(isVideo)',
    ],
    // tên video dài không làm tràn màn hình điện thoại
    ['.pcfc-topic select{font-size:16px;', '.pcfc-topic select{min-width:0;max-width:100%;text-overflow:ellipsis;font-size:16px;', '.pcfc-topic select{min-width:0'],
    ['.pcfc-row{display:flex;align-items:center;justify-content:space-between;gap:8px}', '.pcfc-row{display:flex;align-items:center;justify-content:space-between;gap:8px}\n.pcfc-row b{min-width:0;overflow-wrap:anywhere}', '.pcfc-row b{'],
  ],
}
const count = (s, x) => s.split(x).length - 1
// Kiểm tra hết mọi tệp rồi mới ghi
for (const f of NEEDED) if (!fs.existsSync(f)) throw new Error('Thiếu tệp ' + f)
const out = new Map()
for (const [file, list] of Object.entries(EDITS)) {
  const old = fs.readFileSync(file, 'utf8')
  let s = old
  for (const [a, b, mark] of list) {
    const n = count(s, a)
    // đã vá: có đoạn mới, và đoạn cũ không còn (trừ khi đoạn mới chứa nguyên đoạn cũ)
    if (count(s, mark || b) >= 1 && (n === 0 || (n === 1 && b.includes(a)))) continue
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
  }
  out.set(file, [s, s !== old])
}
// màn cũ chỉ được xóa khi không còn tệp nào nhắc tới
const name = REMOVED.split('/').pop()
for (const f of ['index.html', 'account.html', 'sw.js', 'sync.js', ...fs.readdirSync('assets').filter((f) => /\.(js|css)$/.test(f)).map((f) => 'assets/' + f)])
  if (f !== REMOVED && (out.get(f)?.[0] ?? fs.readFileSync(f, 'utf8')).includes(name)) throw new Error(`${f} còn nhắc tới ${name}`)
for (const [file, [s, changed]] of out) {
  if (changed) fs.writeFileSync(file, s)
  console.log(changed ? 'Đã vá' : 'Đã có sẵn, không đổi', file)
}
if (fs.existsSync(REMOVED)) {
  fs.rmSync(REMOVED)
  console.log('Đã xóa', REMOVED)
}
