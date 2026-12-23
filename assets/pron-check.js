// Khung chấm phát âm. Ba phần tách rời:
//   máy chấm  : assets/vendor/pronunciada (chạy trên máy người học, miễn phí, không gửi giọng đi đâu)
//   bản mẫu âm: pron-target.js (Pinyin → âm và thanh cần đọc)
//   nhận xét  : pron-judge.js (3 mức và lời khuyên ngắn)
// Tuỳ chọn: AI (Whisper trên máy chủ của app, window.__pcHear) nghe thử cả câu, chỉ để bớt chấm oan.
import { gn as interop, hn as reactMod, Wt as jsxRuntime, U as Recorder, W as usePlayer } from './index-Ctw_Wxtz.js'
import { buildTarget } from './pron-target.js'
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

async function decode(blob, to16k) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  try {
    const ab = await blob.arrayBuffer()
    const buf = await new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)?.then?.(res, rej))
    return await to16k(buf)
  } catch {
    throw new Error('Không đọc được bản thu này. Bạn thu lại nhé.')
  } finally {
    ctx.close?.()
  }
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
.pcpr-tip{display:flex;align-items:center;gap:10px;border-radius:14px;padding:10px 12px;font-size:15px;line-height:1.45;background:var(--color-slate-50,#f8fafc)}
.dark .pcpr-tip{background:var(--color-slate-800,#1e293b)}
.pcpr-tip>div{flex:1;min-width:0}
.pcpr-tip b{font-size:17px}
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
export default function PronCheck({ py, hz, blob: given, title }) {
  useStyle()
  const [mine, setMine] = useState(null)
  const [st, setSt] = useState({ phase: 'idle' }) // idle | busy | done | error
  const [ai, setAi] = useState(null) // null | {busy} | {py, same} | {err}
  const [sel, setSel] = useState(null)
  const [useAi, setUseAi] = useState(() => store(HEAR) === '1')
  const player = usePlayer()
  const run = useRef(0)
  const blob = given || mine
  const canHear = typeof window.__pcHear === 'function'

  const askAi = async (b, want, id) => {
    setAi({ busy: true })
    const r = await hear(b, want).catch(() => ({ err: true }))
    if (id === run.current) setAi(r)
  }
  const grade = async (b) => {
    const id = ++run.current
    const live = () => id === run.current
    setSel(null)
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
      await new Promise((r) => setTimeout(r, 30)) // cho màn hình kịp hiện dòng chờ
      if (!live()) return
      const result = s.score(x, target)
      setSt({ phase: 'done', result, syl })
      if (canHear && store(HEAR) === '1') askAi(b, syl, id)
    } catch (e) {
      if (live()) setSt({ phase: 'error', msg: e.message || String(e) })
    }
  }
  // có bản thu mới: chấm luôn nếu đã tải bộ chấm; lần đầu chờ người học bấm vì phải tải nhiều
  useEffect(() => {
    run.current++
    setAi(null)
    setSt({ phase: 'idle' })
    if (blob && store(READY) === '1') grade(blob)
    return () => void run.current++
  }, [blob, py])

  if (!py) return null
  const ev = st.phase === 'done' ? judge(st.result, st.syl, ai) : null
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
  const shown = ev ? (sel !== null ? [sel] : ev.tips) : []
  const head = ev && !ev.unheard && headline(ev)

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
        h('div', { className: 'pcpr-head ' + ev.level, role: 'status' }, h('b', null, head.title), h('span', null, head.text)),
        h(
          'div',
          { className: 'pcpr-chips' },
          ev.syl.map((y, i) =>
            h('button', { key: i, type: 'button', className: 'pinyin pcpr-chip ' + (y.status !== 'ok' && ev.tips.includes(i) ? y.status : 'ok'), 'aria-pressed': sel === i, onClick: () => setSel(sel === i ? null : i) }, y.py),
          ),
        ),
        shown.map((i) =>
          h(
            'div',
            { key: i, className: 'pcpr-tip' },
            h('div', null, h('b', { className: 'pinyin' }, ev.syl[i].py), ' ', tipFor(ev.syl[i])),
            st.syl[i].word && h('button', { type: 'button', className: 'pcpr-btn soft', onClick: () => player.play(st.syl[i].word) }, 'Nghe'),
          ),
        ),
        ai?.busy && h('div', { className: 'pcpr-sub' }, 'AI đang nghe cả câu…'),
        ai?.err && h('div', { className: 'pcpr-sub' }, 'AI nghe cả câu đang bận, kết quả trên vẫn dùng được.'),
        ai && !ai.busy && !ai.err && h('div', { className: 'pcpr-sub' }, ai.same ? 'AI nghe ra đúng câu của bạn.' : ai.py ? ['AI nghe thành: ', h('b', { key: 'p', className: 'pinyin' }, ai.py)] : 'AI chưa nghe rõ cả câu.'),
        h('button', { type: 'button', className: 'pcpr-btn soft', onClick: () => player.play(hz || py) }, 'Nghe mẫu cả câu'),
      ),
    canHear && ev && h('button', { type: 'button', className: 'pcpr-link', onClick: toggleAi }, useAi ? 'Tắt AI nghe cả câu' : 'Nhờ AI nghe thử cả câu'),
  )
}

window.__pcPronCheck = PronCheck
