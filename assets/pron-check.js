// Khung chấm phát âm. Ba phần tách rời:
//   máy chấm  : assets/vendor/pronunciada (chạy trên máy người học, miễn phí, không gửi giọng đi đâu)
//   bản mẫu âm: pron-target.js (Pinyin → âm và thanh cần đọc)
//   nhận xét  : pron-judge.js (3 mức và lời khuyên ngắn)
// Tuỳ chọn: AI (Whisper trên máy chủ của app, window.__pcHear) nghe thử cả câu, chỉ để bớt chấm oan.
import { gn as interop, hn as reactMod, Wt as jsxRuntime, U as Recorder, W as usePlayer } from './index-Ctw_Wxtz.js'
import { buildTarget, rivalTargets } from './pron-target.js'
import { judge, tipFor, headline } from './pron-judge.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useRef } = React

function h(type, props, ...children) {
  const p = { ...(props || {}) }
  const key = p.key
  delete p.key
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false && c !== '')
  if (kids.length === 1) p.children = kids[0]
  else if (kids.length > 1) p.children = kids
  return kids.length > 1 ? J.jsxs(type, p, key) : J.jsx(type, p, key)
}
const store = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k)
    v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)
  } catch {}
  return null
}
const READY = 'pc-pron-ready' // đã tải bộ chấm ít nhất một lần
const HEAR = 'pc-pron-hear' // người học đã đồng ý cho AI nghe cả câu

// ---- máy chấm (dùng chung cho cả app)
let scorerP = null
let onLoad = null
const WASM = './vendor/pronunciada/pronunciada-module.wasm'
async function wasmUrl() {
  const url = new URL(WASM, import.meta.url).href
  const key = url + '?v=1.4.0'
  let c = null
  let res = null
  try {
    c = await caches.open('pronunciada-1')
    res = await c.match(key)
  } catch {}
  if (!res) {
    res = await fetch(url)
    if (!res.ok) throw new Error('Không tải được bộ chấm. Kiểm tra mạng rồi thử lại.')
    if (c) await c.put(key, res.clone()).catch(() => null)
  }
  return URL.createObjectURL(new Blob([await res.arrayBuffer()], { type: 'application/wasm' }))
}
function getScorer(progress) {
  onLoad = progress
  scorerP ||= (async () => {
    const [m, wasm] = await Promise.all([import('./vendor/pronunciada/pronunciada.js'), wasmUrl()])
    const got = {}
    const s = await m.createScorer({
      lang: 'zh',
      locateFile: () => wasm,
      onProgress: (p) => {
        got[p.url] = p
        const all = Object.values(got)
        const total = all.reduce((n, x) => n + x.total, 0)
        if (total) onLoad?.(Math.min(99, Math.round((all.reduce((n, x) => n + x.loaded, 0) / total) * 100)))
      },
    })
    URL.revokeObjectURL(wasm)
    store(READY, '1')
    return { s, to16k: m.to16k }
  })().catch((e) => {
    scorerP = null
    throw /download|fetch|load failed|network/i.test(e.message) ? new Error('Không tải được bộ chấm. Kiểm tra mạng rồi thử lại.') : e
  })
  return scorerP
}

// Đọc bản thu thành 16 kHz. Dùng bộ đọc không cần loa trước: iPhone hay từ chối mở thêm bộ âm thanh khi vừa dùng micro.
async function decode(blob, to16k) {
  const run = async (ctx) => {
    const ab = await blob.arrayBuffer()
    return new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)?.then?.(res, rej))
  }
  try {
    return await to16k(await run(new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 16000, 16000)))
  } catch {}
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  try {
    return await to16k(await run(ctx))
  } catch {
    throw new Error('Không đọc được bản thu này. Bạn thu lại nhé.')
  } finally {
    ctx.close?.()
  }
}
/** Bản thu có tiếng nói không: có đoạn đủ to và nổi hẳn trên nền */
function hasVoice(x) {
  const n = 800
  const e = []
  for (let i = 0; i + n <= x.length; i += n) {
    let s = 0
    for (let k = i; k < i + n; k++) s += x[k] * x[k]
    e.push(Math.sqrt(s / n))
  }
  e.sort((a, b) => a - b)
  const top = e[Math.max(0, e.length - 3)] || 0 // một từ ngắn chỉ có vài khung to
  return top > 0.003 && (top > 2 * (e[Math.floor(e.length * 0.1)] || 0) || top > 0.05)
}
/** Tiếng nói dài bao nhiêu giây, tính từ lúc bắt đầu tới lúc ngừng */
function voiceSpan(x) {
  const n = 320
  const e = []
  for (let i = 0; i + n <= x.length; i += n) {
    let s = 0
    for (let k = i; k < i + n; k++) s += x[k] * x[k]
    e.push(Math.sqrt(s / n))
  }
  const top = [...e].sort((a, b) => b - a)[2] || 0
  const on = e.map((v, i) => (v > Math.max(0.004, top * 0.12) ? i : -1)).filter((i) => i >= 0)
  return on.length ? ((on[on.length - 1] - on[0] + 1) * n) / 16000 : 0
}
// Một micro cho cả hai việc. Nhớ lần đọc cả câu gần nhất; bản thu sau ngắn hơn hẳn thì hiểu là đọc lại một từ trong câu đó.
let last = null // { py, st, ai, redo, sel, span }
/** Bản thu ngắn là từ nào trong câu: thử từ đang chọn và các từ vừa bị nhắc trước, rồi tới các từ còn lại */
async function findWord(s, x, prev, live) {
  const ev = judge(prev.st.result, prev.st.syl, prev.ai, prev.st.rivals)
  const syl = prev.st.syl
  const pad = new Float32Array(x.length + 9600) // thêm im lặng hai đầu: từ ngắn mà sát mép thì máy dễ nghe sót
  pad.set(x, 4800)
  // nền rất nhỏ, luôn giống nhau: im lặng tuyệt đối quanh một từ ngắn làm máy nghe sót (yú, rè)
  for (let i = 0, r = 1; i < pad.length; i++) pad[i] += (((r = (r * 16807) % 2147483647) / 2147483647) - 0.5) * 0.004
  const first = [prev.sel, ...ev.tips, ...ev.syl.map((y, i) => (y.status !== 'ok' ? i : null))].filter((i) => i != null).map((i) => syl[i].w)
  const order = [...new Set([...first, ...syl.map((y) => y.w)])].slice(0, 14)
  const hot = new Set(first)
  let best = null
  for (const w of order) {
    if (!live()) return null
    const at = syl.map((_, i) => i).filter((i) => syl[i].w === w)
    const t = buildTarget(at.map((i) => ev.syl[i].py).join("'"), syl[at[0]].word)
    const result = s.score(pad, t.target)
    const ps = result.words.flatMap((a) => a.syllables.map((y) => (a.omitted ? y.prob * a.present_prob : y.prob)))
    const fit = ps.reduce((a, b) => a + b, 0) / ps.length + (hot.has(w) ? 0.15 : 0)
    if (!best || fit > best.fit) best = { w, at, fit, result, pad, ...t }
    if (hot.has(w) && fit > 0.95) break // khớp rõ với từ vừa bị nhắc
    await pause(10)
  }
  if (!best || best.fit < 0.4) return null
  const want = best.at.map((i) => (ev.syl[i].rival ? ev.syl[i].rival.want + '>' + ev.syl[i].rival.said : ''))
  return { w: best.w, at: best.at, ev: judge(best.result, best.syl, null, await compare(s, pad, best.target, best.syl, live), want) }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
/** Chấm lại câu với các âm dễ lẫn. Trả [{kind, want, said, p}] cho từng âm tiết. Máy chậm thì dừng sớm. */
async function compare(s, x, target, syl, live) {
  const out = syl.map(() => [])
  const t0 = performance.now()
  for (const { target: t, marks } of rivalTargets(target, syl)) {
    if (!live() || performance.now() - t0 > 5000) break
    let k = 0
    for (const w of s.score(x, t).words || [])
      for (const y of w.syllables || []) {
        if (marks[k]) out[k]?.push({ ...marks[k], p: y.prob ?? 0 })
        k++
      }
    await pause(20) // để màn hình không đứng
  }
  return out
}

// ---- AI nghe thử cả câu: trả { py, same }; same = null khi không so được (có số, chữ Latinh…)
async function hear(blob, want) {
  const r = await Promise.race([window.__pcHear(blob), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 20000))])
  if (!r?.hz) return { py: '', same: null }
  if (!r.py || /[a-z0-9]/i.test(r.hz)) return { py: r.py || r.hz, same: null }
  let got
  try {
    got = buildTarget(r.py, r.hz).syl
  } catch {
    return { py: r.py, same: null }
  }
  const eq = (a, b) => a.base === b.base && (a.lex === b.lex || a.lex === 5 || b.lex === 5 || a.alts.includes(b.lex))
  return { py: r.py, syl: got, same: got.length === want.length && got.every((x, i) => eq(want[i], x)) }
}

const CSS = `
.pcpr{border-radius:20px;padding:14px;background:#fff;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0);display:flex;flex-direction:column;gap:12px}
.dark .pcpr{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.pcpr-title{font-weight:600;font-size:14px}
.pcpr-sub{font-size:13px;line-height:1.45;color:var(--color-slate-500,#64748b)}
.pcpr-btn{min-height:44px;padding:9px 14px;border-radius:12px;font-size:14px;font-weight:600;color:#fff;background:var(--color-brand-600,#15803d);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pcpr-btn.soft{background:var(--color-brand-50,#f0fdf4);color:var(--color-brand-700,#15803d)}
.dark .pcpr-btn.soft{background:rgba(22,163,74,.15);color:#4ade80}
.pcpr-head b{display:block;font-size:20px;line-height:1.3}
.pcpr-head.easy b,.pcpr-head.near b{color:var(--color-brand-700,#15803d)}
.pcpr-head.retry b{color:#b45309}
.dark .pcpr-head.easy b,.dark .pcpr-head.near b{color:#4ade80}.dark .pcpr-head.retry b{color:#fbbf24}
.pcpr-head span{font-size:14px}
.pcpr-chips{display:flex;flex-wrap:wrap;gap:6px}
.pcpr-chip{min-height:40px;padding:6px 10px;border-radius:12px;font-size:17px;font-weight:600;line-height:1.2;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.pcpr-chip.ok{background:#f0fdf4;color:#15803d}
.pcpr-chip.warn,.pcpr-chip.bad{background:#fffbeb;color:#b45309;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
.pcpr-chip.bad{background:#ffedd5;color:#c2410c}
.dark .pcpr-chip.ok{background:rgba(22,163,74,.15);color:#4ade80}
.dark .pcpr-chip.warn{background:rgba(245,158,11,.15);color:#fbbf24}
.dark .pcpr-chip.bad{background:rgba(249,115,22,.2);color:#fb923c}
.pcpr-chip[aria-pressed=true]{box-shadow:0 0 0 2px currentColor}
.pcpr-tip{display:flex;flex-direction:column;gap:10px;border-radius:14px;padding:10px 12px;font-size:15px;line-height:1.45;background:var(--color-slate-50,#f8fafc)}
.dark .pcpr-tip{background:var(--color-slate-800,#1e293b)}
.pcpr-row{display:flex;align-items:center;gap:12px}
.pcpr-say{flex:1;min-width:0;font-size:14px;line-height:1.35}
.pcpr-good{font-weight:600;color:var(--color-brand-700,#15803d)}.dark .pcpr-good{color:#4ade80}
.pcpr-tip b{font-size:17px}
.pcpr-fix{margin-top:4px;font-weight:600}
.pcpr-tip .pcpr-sub{margin-top:4px}
.pcpr-link{min-height:44px;padding:0 2px;font-size:13px;text-align:left;text-decoration:underline;text-underline-offset:3px;color:var(--color-slate-500,#64748b)}
.pcpr-err{font-size:14px;color:#b45309}
`
function useStyle() {
  useEffect(() => {
    if (document.getElementById('pcpr-style')) return
    const s = document.createElement('style')
    s.id = 'pcpr-style'
    s.textContent = CSS
    document.head.appendChild(s)
  }, [])
}

/** props: py (Pinyin của câu), hz (chữ Hán, không hiển thị), blob (bản thu có sẵn; không có thì khung tự có nút thu), title */
export default function PronCheck({ py, hz, blob: given, title, onResult }) {
  useStyle()
  const [mine, setMine] = useState(null)
  const [st, setSt] = useState({ phase: 'idle' }) // idle | busy | done | error
  const [ai, setAi] = useState(null) // null | {busy} | {py, same} | {err}
  const [sel, setSel] = useState(null)
  const [useAi, setUseAi] = useState(() => store(HEAR) === '1')
  const player = usePlayer()
  const [redo, setRedo] = useState({}) // từ đọc lại riêng: { [số từ]: kết quả chấm }
  const [note, setNote] = useState('')
  const run = useRef(0)
  const blob = given || mine
  const canHear = typeof window.__pcHear === 'function'

  const askAi = async (b, want, id) => {
    setAi({ busy: true })
    const r = await hear(b, want).catch(() => ({ err: true }))
    if (id !== run.current) return
    setAi(r)
    if (last?.py === py) last.ai = r
  }
  const grade = async (b) => {
    const id = ++run.current
    const live = () => id === run.current
    setSel(null)
    setRedo({})
    setNote('')
    setAi(null)
    setSt({ phase: 'busy', msg: 'Đang nghe bạn đọc…' })
    try {
      const simp = hz && window.__pcSimp ? await window.__pcSimp(hz) : hz // chế độ Đài Loan lưu chữ phồn thể
      const { target, syl } = buildTarget(py, simp)
      const { s, to16k } = await getScorer((pc) => live() && setSt({ phase: 'busy', msg: `Đang tải bộ chấm, chỉ lần đầu: ${pc}%` }))
      if (!live()) return
      setSt({ phase: 'busy', msg: 'Đang nghe bạn đọc…' })
      const x = await decode(b, to16k)
      if (x.length < 4800) throw new Error('Bản thu ngắn quá. Bạn đọc trọn cả câu nhé.')
      if (!hasVoice(x)) throw new Error('Micro chưa thu được tiếng của bạn. Nói to hơn, đưa điện thoại lại gần rồi thu lại nhé.')
      await pause(30) // cho màn hình kịp hiện dòng chờ
      if (!live()) return
      const span = voiceSpan(x)
      const prev = last?.py === py && last.st.syl.some((y) => y.w !== last.st.syl[0].w) ? last : null
      if (prev && span < prev.span * 0.55) {
        const got = await findWord(s, x, prev, live)
        if (!live()) return
        if (got) {
          prev.redo = { ...prev.redo, [got.w]: got.ev }
          const was = judge(prev.st.result, prev.st.syl, prev.ai, prev.st.rivals).syl
          prev.sel = got.at.find((i, k) => got.ev.syl[k]?.status !== 'ok') ?? got.at.find((i) => was[i].status !== 'ok') ?? got.at[0]
        }
        setRedo(prev.redo)
        setSel(prev.sel)
        setAi(prev.ai)
        setNote(got ? '' : 'App nghe thấy một từ ngắn nhưng chưa rõ là từ nào. Chạm vào từ bạn muốn luyện rồi đọc lại, hoặc đọc cả câu.')
        setSt(prev.st)
        return
      }
      const result = s.score(x, target)
      await pause(20)
      const rivals = await compare(s, x, target, syl, live)
      if (!live()) return
      const done = { phase: 'done', result, syl, rivals }
      const first = judge(result, syl, null, rivals)
      if (!first.unheard) last = { py, st: done, ai: null, redo: {}, sel: null, span }
      setSt(done)
      onResult?.(first)
      if (canHear && store(HEAR) === '1') askAi(b, syl, id)
    } catch (e) {
      // bộ chấm hết bộ nhớ thì không dùng tiếp được, phải mở lại app
      const dead = e instanceof WebAssembly.RuntimeError || /abort|out of memory/i.test(e.message || '')
      if (live()) setSt({ phase: 'error', msg: dead ? 'Bộ chấm bị đứng. Đóng hẳn app rồi mở lại nhé.' : e.message || String(e) })
    }
  }
  // có bản thu mới: chấm luôn nếu đã tải bộ chấm; lần đầu chờ người học bấm vì phải tải nhiều
  useEffect(() => {
    run.current++
    setAi(null)
    setRedo({})
    setSt({ phase: 'idle' })
    if (blob && store(READY) === '1') grade(blob)
    return () => void run.current++
  }, [blob, py])

  if (!py) return null
  const ev = st.phase === 'done' ? judge(st.result, st.syl, ai, st.rivals) : null
  const toggleAi = () => {
    if (useAi) {
      store(HEAR, null)
      setUseAi(false)
      return setAi(null)
    }
    if (!confirm('Để AI nghe cả câu, app gửi bản thu tới máy chủ Pinyin Coach (Cloudflare AI). Máy chủ của app không lưu âm thanh. Đồng ý?')) return
    store(HEAR, '1')
    setUseAi(true)
    if (ev && blob) askAi(blob, st.syl, run.current)
  }
  // tiếng đã đọc lại riêng thì lấy kết quả mới nhất của từ đó
  const now = ev
    ? ev.syl.map((y, i) => {
        const e = redo[st.syl[i].w]
        if (!e || e.unheard) return y
        const first = st.syl.findIndex((t) => t.w === st.syl[i].w)
        return e.syl[i - first] || y
      })
    : []
  const left = now.filter((y) => y.status !== 'ok').length
  const fixed = ev && ev.wrong > 0 && left === 0
  const shown = ev ? (sel !== null ? [sel] : ev.tips) : []
  const head = ev && !ev.unheard && (fixed ? { title: 'Đã sửa xong!', text: 'Muốn chắc hơn thì đọc lại cả câu.' } : !ev.wrong && left ? { title: 'Cả câu ổn rồi!', text: 'Từ vừa đọc riêng còn chỗ cần chỉnh:' } : headline(ev))
  const tips = Object.fromEntries(shown.map((i) => [i, tipFor(now[i])]))

  return h(
    'div',
    { className: 'pcpr', onClick: (e) => e.stopPropagation() },
    h('div', { className: 'pcpr-title' }, title || 'Nghe thử bạn đọc'),
    !given && h(Recorder, { compact: true, onDone: (e) => setMine(e.blob) }),
    blob &&
      st.phase === 'idle' &&
      h(
        React.Fragment,
        null,
        h('div', { className: 'pcpr-sub' }, 'Lần đầu cần tải bộ chấm khoảng 75 MB, nên dùng Wi-Fi. Sau đó chấm ngay trên máy, không gửi giọng đi đâu.'),
        h('button', { type: 'button', className: 'pcpr-btn', onClick: () => grade(blob) }, 'Tải và nghe thử'),
      ),
    st.phase === 'busy' && h('div', { className: 'pcpr-sub', role: 'status' }, st.msg),
    st.phase === 'error' &&
      h(React.Fragment, null, h('div', { className: 'pcpr-err', role: 'alert' }, st.msg), blob && h('button', { type: 'button', className: 'pcpr-btn soft', onClick: () => grade(blob) }, 'Thử lại')),
    ev && ev.unheard && h('div', { className: 'pcpr-err' }, 'App chưa nghe ra câu này. Bạn nghe mẫu rồi đọc lại gần micro hơn nhé.'),
    head &&
      h(
        React.Fragment,
        null,
        h('div', { className: 'pcpr-head ' + (fixed ? 'easy' : ev.level), role: 'status' }, h('b', null, head.title), h('span', null, head.text)),
        h(
          'div',
          { className: 'pcpr-chips' },
          now.map((y, i) =>
            h('button', { key: i, type: 'button', className: 'pinyin pcpr-chip ' + y.status, 'aria-pressed': sel === i, onClick: () => { const v = sel === i ? null : i; setSel(v); if (last?.py === py) last.sel = v } }, y.py),
          ),
        ),
        note && h('div', { className: 'pcpr-err', role: 'status' }, note),
        shown.map((i) => {
          const w = st.syl[i].w
          const word = ev.syl.filter((_, k) => st.syl[k].w === w).map((y) => y.py).join('')
          const good = redo[w] && !redo[w].unheard && redo[w].syl.every((y) => y.status === 'ok')
          return h(
            'div',
            { key: i, className: 'pcpr-tip' },
            h(
              'div',
              null,
              h('b', { className: 'pinyin' }, now[i].py),
              ' ',
              good ? h('span', { className: 'pcpr-good' }, 'Đúng rồi!') : tips[i].now,
              !good && tips[i].fix && h('div', { className: 'pcpr-fix' }, tips[i].fix),
              !good && tips[i].check && h('div', { className: 'pcpr-sub' }, tips[i].check),
            ),
            h(
              'div',
              { className: 'pcpr-row' },
              st.syl[i].word && h('button', { type: 'button', className: 'pcpr-btn soft', onClick: () => player.play(st.syl[i].word) }, 'Nghe'),
              h(
                'div',
                { className: 'pcpr-say' },
                good ? 'Đọc tiếp từ khác, hoặc đọc cả câu.' : [redo[w] ? 'Chưa được. Bấm micro, đọc lại ' : 'Bấm micro, chỉ cần đọc ', h('b', { key: 'w', className: 'pinyin' }, word)],
              ),
            ),
          )
        }),
        ai?.busy && h('div', { className: 'pcpr-sub' }, 'AI đang nghe cả câu…'),
        ai?.err && h('div', { className: 'pcpr-sub' }, 'AI nghe cả câu đang bận, kết quả trên vẫn dùng được.'),
        ai && !ai.busy && !ai.err && h('div', { className: 'pcpr-sub' }, ai.same ? 'AI nghe ra đúng câu của bạn.' : ai.py ? ['AI nghe thành: ', h('b', { key: 'p', className: 'pinyin' }, ai.py)] : 'AI chưa nghe rõ cả câu.'),
        h('button', { type: 'button', className: 'pcpr-btn soft', onClick: () => player.play(hz || py) }, 'Nghe mẫu cả câu'),
      ),
    canHear && ev && h('button', { type: 'button', className: 'pcpr-link', onClick: toggleAi }, useAi ? 'Tắt AI nghe cả câu' : 'Nhờ AI nghe thử cả câu'),
  )
}

window.__pcPronCheck = PronCheck
