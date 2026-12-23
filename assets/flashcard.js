// Chế độ Thẻ ghi nhớ (Flashcard) cho màn Ôn tập — kiểu Anki/Quizlet.
// Dùng lại dữ liệu và thuật toán FSRS sẵn có của app (không đổi cấu trúc IndexedDB):
//   mỗi câu đã lưu có 2 thẻ: `listen` (tiếng Trung → nghĩa) và `recall` (nghĩa → tiếng Trung).
//   Chiều "Pinyin → Việt" ôn thẻ listen, "Việt → Pinyin" ôn thẻ recall, "Cả hai" ôn cả hai.
//   Thẻ chỉ hiện pinyin và nghĩa (người học không học chữ Hán); nút Nghe vẫn đọc câu gốc.
// Chấm điểm bằng hàm FSRS của app (wt), xem trước hạn ôn bằng xt, đọc bằng hook W.
import {
  gn as interop,
  hn as reactMod,
  Wt as jsxRuntime,
  wt as rateCard,
  xt as previewCard,
  Dt as Rating,
  Ot as State,
  dt as getAllCards,
  _t as getLibrary,
  W as usePlayer,
  Ft as Card,
  Gt as Link,
  Kt as useNavigate,
  Jt as useSearchParams,
  _ as TOPICS,
  c as TOPIC_SETS,
  g as SENTENCES,
  m as WORDS,
  Zt as IconVolume,
  fn as IconDone,
} from './index-Ctw_Wxtz.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useRef, useCallback, useMemo } = React

// h(type, props, ...children) — gọn hơn viết jsx() tay
function h(type, props, ...children) {
  const p = { ...(props || {}) }
  const key = p.key
  delete p.key
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false && c !== '')
  if (kids.length === 1) p.children = kids[0]
  else if (kids.length > 1) p.children = kids
  return kids.length > 1 ? J.jsxs(type, p, key) : J.jsx(type, p, key)
}

const CSS = `
.pcfc-seg{display:inline-flex;gap:2px;padding:3px;border-radius:14px;background:var(--color-slate-100,#f1f5f9)}
.dark .pcfc-seg{background:var(--color-slate-800,#1e293b)}
.pcfc-seg button{padding:6px 10px;border-radius:11px;font-size:13px;line-height:1.2;color:var(--color-slate-500,#64748b);white-space:nowrap;-webkit-tap-highlight-color:transparent}
.pcfc-seg button[aria-pressed=true]{background:#fff;color:var(--color-slate-900,#0f172a);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.dark .pcfc-seg button[aria-pressed=true]{background:var(--color-slate-700,#334155);color:#fff}
.pcfc-counts{display:flex;gap:12px;font-size:13px;font-variant-numeric:tabular-nums}
.pcfc-counts b{font-weight:600}
.pcfc-new{color:#2563eb}.pcfc-lrn{color:#dc2626}.pcfc-rev{color:var(--color-brand-600,#15803d)}
.dark .pcfc-new{color:#60a5fa}.dark .pcfc-lrn{color:#f87171}.dark .pcfc-rev{color:#4ade80}
.pcfc-bar{height:4px;border-radius:4px;background:var(--color-slate-200,#e2e8f0);overflow:hidden}
.dark .pcfc-bar{background:var(--color-slate-800,#1e293b)}
.pcfc-bar>div{height:100%;background:var(--color-brand-500,#16a34a);transition:width .3s}
.pcfc-stage{touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.pcfc-card{display:grid;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .45s cubic-bezier(.2,.7,.2,1);cursor:pointer;-webkit-tap-highlight-color:transparent}
.pcfc-card.flipped{transform:rotateY(180deg)}
.pcfc-card.dragging{transition:none}
.pcfc-face{grid-area:1/1;min-height:16rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:28px 20px;text-align:center;border-radius:24px;background:#fff;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0),0 6px 20px -8px rgba(15,23,42,.15);backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow-wrap:anywhere}
.dark .pcfc-face{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.pcfc-back{transform:rotateY(180deg)}
.pcfc-card:not(.flipped) .pcfc-back,.pcfc-card.flipped .pcfc-face:not(.pcfc-back){pointer-events:none}
.pcfc-hz{font-size:2.1rem;line-height:1.3;font-weight:600}
.pcfc-hz.long{font-size:1.75rem}
.pcfc-vi{font-size:1.35rem;line-height:1.45;font-weight:500}
.pcfc-py{font-size:1.5rem;line-height:1.4;font-weight:600;color:var(--color-brand-600,#15803d)}
.pcfc-py.big{font-size:1.9rem}
.dark .pcfc-py{color:#4ade80}
.pcfc-sub{font-size:1.05rem;color:var(--color-slate-600,#475569)}
.dark .pcfc-sub{color:var(--color-slate-300,#cbd5e1)}
.pcfc-hint{font-size:12px;color:var(--color-slate-400,#94a3b8)}
.pcfc-tag{font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--color-slate-400,#94a3b8)}
.pcfc-speak{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;font-size:14px;background:var(--color-brand-50,#f0fdf4);color:var(--color-brand-700,#15803d);-webkit-tap-highlight-color:transparent}
.dark .pcfc-speak{background:rgba(22,163,74,.15);color:#4ade80}
.pcfc-speak:active{transform:scale(.96)}
.pcfc-learn{background:var(--color-slate-100,#f1f5f9);color:var(--color-slate-700,#334155)}
.dark .pcfc-learn{background:var(--color-slate-800,#1e293b);color:var(--color-slate-200,#e2e8f0)}
.pcfc-stamp{position:absolute;top:14px;padding:4px 10px;border-radius:10px;font-weight:700;font-size:14px;border:2px solid;opacity:0;pointer-events:none;transition:opacity .1s}
.pcfc-stamp.l{right:14px;color:#dc2626;border-color:#dc2626}
.pcfc-stamp.r{left:14px;color:#16a34a;border-color:#16a34a}
.pcfc-rates{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.pcfc-rate{border-radius:16px;padding:10px 4px;text-align:center;font-size:15px;font-weight:600;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0);background:#fff;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.pcfc-rate:active{transform:scale(.95)}
.pcfc-rate small{display:block;font-size:11px;font-weight:400;color:var(--color-slate-500,#64748b);margin-top:2px}
.pcfc-rate.again{background:#fef2f2;color:#b91c1c;box-shadow:0 0 0 1px #fecaca}
.pcfc-rate.hard{background:#fff7ed;color:#c2410c;box-shadow:0 0 0 1px #fed7aa}
.pcfc-rate.good{background:#f0fdf4;color:#15803d;box-shadow:0 0 0 1px #bbf7d0}
.pcfc-rate.easy{background:#eff6ff;color:#1d4ed8;box-shadow:0 0 0 1px #bfdbfe}
.dark .pcfc-rate{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.dark .pcfc-rate.again{color:#f87171}.dark .pcfc-rate.hard{color:#fb923c}.dark .pcfc-rate.good{color:#4ade80}.dark .pcfc-rate.easy{color:#60a5fa}
.pcfc-show{width:100%;padding:14px;border-radius:16px;font-size:16px;font-weight:600;color:#fff;background:var(--color-brand-600,#15803d);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pcfc-show:active{transform:scale(.98)}
.pcfc-keys{display:none}
.pcfc-decks{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr))}
.pcfc-deck{display:block;padding:14px 16px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pcfc-deck:active{transform:scale(.98)}
.dark .pcfc-deck{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.pcfc-deck b{font-weight:600}
.pcfc-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pcfc-pill{flex:none;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#eff6ff;color:#1d4ed8}
.pcfc-pill.ok{background:#f0fdf4;color:#15803d}
.dark .pcfc-pill{background:rgba(37,99,235,.2);color:#93c5fd}
.dark .pcfc-pill.ok{background:rgba(22,163,74,.2);color:#4ade80}
.pcfc-peek{margin:4px 0 10px;font-size:13px;color:var(--color-slate-500,#64748b);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (hover:hover) and (pointer:fine){.pcfc-keys{display:block}.pcfc-touch{display:none}}
`
function useStyle() {
  useEffect(() => {
    if (document.getElementById('pcfc-style')) return
    const s = document.createElement('style')
    s.id = 'pcfc-style'
    s.textContent = CSS
    document.head.appendChild(s)
  }, [])
}

const DIRS = [
  ['zh', 'Pinyin → Việt'],
  ['vi', 'Việt → Pinyin'],
  ['both', 'Cả hai'],
]
const SKILLS = { zh: ['listen'], vi: ['recall'], both: ['listen', 'recall'] }
const LABEL = { [Rating.Again]: 'Quên', [Rating.Hard]: 'Khó', [Rating.Good]: 'Nhớ', [Rating.Easy]: 'Dễ' }
const CLS = { [Rating.Again]: 'again', [Rating.Hard]: 'hard', [Rating.Good]: 'good', [Rating.Easy]: 'easy' }
const KEYS = { 1: Rating.Again, 2: Rating.Hard, 3: Rating.Good, 4: Rating.Easy }

function fmtDue(d) {
  const m = Math.round((+d - Date.now()) / 6e4)
  if (m < 60) return `${Math.max(1, m)} phút`
  const hr = Math.round(m / 60)
  if (hr < 24) return `${hr} giờ`
  const day = Math.round(hr / 24)
  return day < 31 ? `${day} ngày` : `${Math.round(day / 30)} tháng`
}
const isNew = (c) => c.card.state === State.New
const isLearning = (c) => c.card.state === State.Learning || c.card.state === State.Relearning
const byDue = (a, b) => +new Date(a.card.due) - +new Date(b.card.due)

// ---------------------------------------------------------------- chia bộ
const DECK_SIZE = 10
const byCreated = (a, b) => (a.createdAt || 0) - (b.createdAt || 0) || (a.id < b.id ? -1 : 1)
const isDue = (c, now) => new Date(c.card.due) <= now
const isHard = (c) => c.lapses > 0 && (c.lastRating === Rating.Again || c.lastRating === Rating.Hard)
const norm = (t) => (t || '').normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu, '')

// Chủ đề của câu: nhãn lưu kèm câu, không có thì tra câu trùng pinyin trong các bài học của app
let topicByPy = null
function topicOf(it) {
  const tag = (it.tags || []).find((t) => t && t !== 'ai')
  if (tag) return TOPICS[tag] || tag
  if (!topicByPy) {
    topicByPy = new Map()
    const add = (py, label) => label && !topicByPy.has(norm(py)) && topicByPy.set(norm(py), label)
    for (const s of TOPIC_SETS) for (const [py] of s.items) add(py, s.label)
    for (const s of SENTENCES) add(s.py, TOPICS[s.topic])
    for (const w of WORDS) add(w.py, TOPICS[w.tags && w.tags[0]])
  }
  return topicByPy.get(norm(it.py)) || (it.kind === 'word' ? 'Từ lẻ' : 'Câu khác')
}
const chunk = (list) => {
  const out = []
  for (let i = 0; i < list.length; i += DECK_SIZE) out.push(list.slice(i, i + DECK_SIZE))
  return out
}
// Trả về [{key, name, items}]; khóa bộ nằm trên địa chỉ (?deck=…) nên bấm Quay lại vẫn về đúng bộ
function buildDecks(lib, group) {
  const list = [...lib].sort(byCreated)
  if (group !== 'topic') return chunk(list).map((items, i) => ({ key: 's' + (i + 1), name: 'Bộ ' + (i + 1), items }))
  const topics = new Map()
  for (const it of list) {
    const t = topicOf(it)
    topics.has(t) ? topics.get(t).push(it) : topics.set(t, [it])
  }
  const last = (t) => (t === 'Từ lẻ' || t === 'Câu khác' ? 1 : 0)
  return [...topics]
    .sort((a, b) => last(a[0]) - last(b[0]) || b[1].length - a[1].length)
    .flatMap(([t, items]) => {
      const parts = chunk(items)
      return parts.map((p, i) => ({ key: 't:' + t + ':' + (i + 1), name: parts.length > 1 ? `${t} ${i + 1}` : t, items: p }))
    })
}
const findDeck = (lib, key) => buildDecks(lib, key.startsWith('t:') ? 'topic' : 'saved').find((d) => d.key === key)

// Câu có trong kho nhưng thiếu thẻ (ví dụ đồng bộ dở) → tạo thẻ mới đúng cấu trúc của app, không đụng thẻ đã có
async function addMissingCards(lib, cards) {
  const have = new Set(cards.map((c) => c.id))
  const add = []
  for (const it of lib)
    for (const skill of ['listen', 'recall']) {
      const id = `${it.id}:${skill}`
      if (have.has(id)) continue
      const card = { due: new Date(), stability: 0, difficulty: 0, elapsed_days: 0, scheduled_days: 0, reps: 0, lapses: 0, learning_steps: 0, state: State.New, last_review: undefined }
      add.push({ id, itemId: it.id, skill, card, reps: 0, lapses: 0 })
    }
  if (!add.length) return cards
  const db = await new Promise((res, rej) => {
    const r = indexedDB.open('pinyin-coach')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
  try {
    await new Promise((res, rej) => {
      const tx = db.transaction('cards', 'readwrite')
      for (const c of add) tx.objectStore('cards').add(c)
      tx.oncomplete = res
      tx.onerror = tx.onabort = () => rej(tx.error)
    })
  } finally {
    db.close()
  }
  return getAllCards()
}
async function loadAll() {
  const [lib, cards] = await Promise.all([getLibrary(), getAllCards()])
  const ids = new Set(lib.map((x) => x.id))
  let full = cards
  try {
    full = await addMissingCards(lib, cards)
  } catch {} // không ghi được thì vẫn ôn các thẻ đang có
  return { lib, cards: full.filter((c) => ids.has(c.itemId)) }
}

// Thứ tự: thẻ đến hạn đã học → thẻ mới (theo thứ tự lưu) → thẻ chưa đến hạn.
// "Cả hai": hỏi hết một chiều rồi mới tới chiều kia, để hai mặt của cùng một câu không nằm sát nhau.
function sortQueue(list, map, now) {
  const rank = (c) => (isNew(c) ? 1 : isDue(c, now) ? 0 : 2)
  const side = (c) => (c.skill === 'recall' ? 1 : 0)
  return [...list].sort(
    (a, b) => rank(a) - rank(b) || side(a) - side(b) || (isNew(a) ? byCreated(map[a.itemId], map[b.itemId]) : byDue(a, b)),
  )
}
function buildQueue({ lib, cards }, { dir, item, all, deck, whole }) {
  const now = new Date()
  const map = Object.fromEntries(lib.map((x) => [x.id, x]))
  let list = cards.filter((c) => (SKILLS[dir] || SKILLS.zh).includes(c.skill))
  let name = 'Tất cả câu đã lưu'
  let partial = false // bộ còn thẻ chưa đến hạn không nằm trong lượt này
  if (item) {
    list = list.filter((c) => c.itemId === item)
    name = 'Ôn một câu'
  } else if (deck === 'due') {
    list = list.filter((c) => isDue(c, now))
    name = 'Thẻ đến hạn'
  } else if (deck === 'hard') {
    list = list.filter(isHard)
    name = 'Câu hay quên'
  } else if (!all) {
    const d = findDeck(lib, deck)
    const ids = new Set(d ? d.items.map((x) => x.id) : [])
    list = list.filter((c) => ids.has(c.itemId))
    name = d ? d.name : 'Bộ này không còn'
    const due = list.filter((c) => isDue(c, now))
    // còn thẻ đến hạn thì ôn thẻ đến hạn trước; hết rồi (hoặc chọn "Cả bộ") thì ôn cả bộ
    if (due.length && !whole) {
      partial = due.length < list.length
      list = due
    }
  }
  return { map, name, partial, queue: sortQueue(list, map, now) }
}
const reviewedToday = (cards) => {
  const t = new Date().toDateString()
  return cards.filter((c) => c.card.last_review && new Date(c.card.last_review).toDateString() === t).length
}

function ModeSwitch({ mode, onMode }) {
  return h(
    'div',
    { className: 'pcfc-seg', role: 'group', 'aria-label': 'Kiểu ôn' },
    h('button', { type: 'button', 'aria-pressed': mode === 'flash', onClick: () => onMode('flash') }, 'Thẻ ghi nhớ'),
    h('button', { type: 'button', 'aria-pressed': mode === 'classic', onClick: () => onMode('classic') }, 'Luyện nói'),
  )
}
export { ModeSwitch }

// ---------------------------------------------------------------- nhớ chỗ đang học
// Lưu trên máy (localStorage) để quay lại từ Luyện câu, tải lại trang hay mở lại app vẫn đúng thẻ, đúng mặt
const SESSION = 'pc-fc-session'
const SESSION_MS = 12 * 3600e3
function readSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION))
    return s && Date.now() - s.at < SESSION_MS && s.ids.length ? s : null
  } catch {
    return null
  }
}
function writeSession(s) {
  try {
    s ? localStorage.setItem(SESSION, JSON.stringify({ ...s, at: Date.now() })) : localStorage.removeItem(SESSION)
  } catch {}
}
const resumeUrl = (s) => s.url + '&resume=1'

// Nút nổi ở màn Luyện câu (app mở từ Màn hình chính iPhone không có nút Back của trình duyệt)
function showBackBar() {
  const old = document.getElementById('pcfc-back')
  if (old) old.remove()
  const from = window.history.state && window.history.state.idx
  const b = document.createElement('button')
  b.id = 'pcfc-back'
  b.type = 'button'
  b.textContent = '‹ Quay lại thẻ đang học'
  b.style.cssText =
    'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));z-index:9998;padding:11px 18px;border-radius:999px;background:#15803d;color:#fff;font:600 15px system-ui;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.25);touch-action:manipulation'
  const onLearn = () => location.hash.startsWith('#/learn')
  const born = Date.now()
  const timer = setInterval(() => {
    if (onLearn() || (Date.now() - born < 1500 && !b.isConnected)) {
      if (!b.isConnected) document.body.appendChild(b)
      return
    }
    clearInterval(timer)
    b.remove()
  }, 150)
  b.onclick = () => {
    const s = readSession()
    const idx = window.history.state && window.history.state.idx
    // chỉ mới đi một bước thì lùi lại, khỏi dồn thêm lịch sử; đã đi xa hơn thì mở thẳng thẻ đang học
    if (typeof from === 'number' && idx === from + 1) window.history.back()
    else location.hash = '#' + (s ? resumeUrl(s) : '/review')
  }
}

const Seg = ({ label, options, value, onChange }) =>
  h(
    'div',
    { className: 'pcfc-seg', role: 'group', 'aria-label': label },
    options.map(([k, text]) => h('button', { key: k, type: 'button', 'aria-pressed': value === k, onClick: () => onChange(k) }, text)),
  )

export default function Flashcards(props) {
  useStyle()
  const [params] = useSearchParams()
  const deck = params.get('deck')
  const [dir, setDirState] = useState(() => localStorage.getItem('pc-fc-dir') || 'zh')
  const setDir = (d) => {
    localStorage.setItem('pc-fc-dir', d)
    setDirState(d)
  }
  const top = useRef(null)
  // Mỗi lần bấm một liên kết, router đổi khóa này, kể cả khi địa chỉ giữ nguyên → bấm "Ôn tất cả ngay" lần nữa vẫn chạy lại
  const nav = (window.history.state && window.history.state.key) || ''
  const studying = props.item || props.all || deck
  // Bấm "Ôn" ở cuối kho câu: đưa màn hình về thẻ
  useEffect(() => {
    if (studying && top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' })
  }, [nav, studying])
  return h(
    'div',
    { ref: top, style: { scrollMarginTop: '5rem' } },
    studying ? h(Study, { ...props, key: [props.item, props.all, deck, nav].join('|'), deck, nav, resume: params.get('resume') === '1', dir, setDir }) : h(DeckList, { ...props, dir, setDir }),
  )
}

// ---------------------------------------------------------------- danh sách bộ
function DeckList({ onMode, dir, setDir }) {
  const [data, setData] = useState(null)
  const [group, setGroup] = useState(() => localStorage.getItem('pc-fc-group') || 'saved')
  useEffect(() => {
    let live = true
    loadAll().then((d) => live && setData(d))
    return () => {
      live = false
    }
  }, [])
  const view = useMemo(() => {
    if (!data) return null
    const now = new Date()
    const cards = data.cards.filter((c) => SKILLS[dir].includes(c.skill))
    const by = new Map()
    for (const c of cards) by.has(c.itemId) ? by.get(c.itemId).push(c) : by.set(c.itemId, [c])
    const decks = buildDecks(data.lib, group).map((d) => {
      const own = d.items.map((x) => by.get(x.id) || [])
      return {
        ...d,
        due: own.filter((cs) => cs.some((c) => isDue(c, now))).length,
        known: own.filter((cs) => cs.length && cs.every((c) => c.card.state === State.Review)).length,
      }
    })
    return { decks, due: cards.filter((c) => isDue(c, now)).length, hard: cards.filter(isHard).length, today: reviewedToday(data.cards) }
  }, [data, group, dir])

  const chooseGroup = (g) => {
    localStorage.setItem('pc-fc-group', g)
    setGroup(g)
  }
  const head = h(
    'div',
    { className: 'flex flex-wrap items-end justify-between gap-2' },
    h(
      'div',
      null,
      h('h1', { className: 'text-2xl font-semibold tracking-tight' }, 'Ôn tập'),
      h('p', { className: 'text-sm text-slate-500' }, view ? `${data.lib.length} câu và từ đã lưu · hôm nay đã ôn ${view.today} thẻ` : 'Đang tải…'),
    ),
    h(ModeSwitch, { mode: 'flash', onMode }),
  )
  if (!view) return h('div', { className: 'space-y-4' }, head)
  if (!data.lib.length)
    return h(
      'div',
      { className: 'space-y-4' },
      head,
      h(
        Card,
        { className: 'p-8 text-center text-sm text-slate-500' },
        'Chưa có câu nào. Vào Luyện câu, bấm nút dấu trang cạnh câu để lưu; câu sẽ tự vào bộ thẻ ở đây.',
      ),
    )
  const last = readSession()
  const go = (key) => '/review?deck=' + encodeURIComponent(key)
  return h(
    'div',
    { className: 'space-y-4' },
    head,
    h(Seg, { label: 'Chiều thẻ', options: DIRS, value: dir, onChange: setDir }),
    last &&
      h(
        Link,
        { to: resumeUrl(last), className: 'pcfc-deck', onClick: () => setDir(last.dir) },
        h('div', { className: 'pcfc-row' }, h('b', null, 'Học tiếp: ' + last.name), h('span', { className: 'pcfc-pill' }, 'còn ', last.ids.length, ' thẻ')),
      ),
    view.due > 0
      ? h(Link, { to: go('due'), className: 'pcfc-show block text-center' }, `Ôn ${view.due} thẻ đến hạn`)
      : h('p', { className: 'text-sm text-slate-500' }, 'Hôm nay không còn thẻ đến hạn. Bạn vẫn mở được từng bộ để ôn thêm.'),
    view.hard > 0 &&
      h(
        Link,
        { to: go('hard'), className: 'pcfc-deck' },
        h('div', { className: 'pcfc-row' }, h('b', null, 'Câu hay quên'), h('span', { className: 'pcfc-pill' }, view.hard, ' thẻ')),
      ),
    h(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2' },
      h('h2', { className: 'font-semibold' }, 'Các bộ thẻ'),
      h(Seg, {
        label: 'Cách chia bộ',
        options: [
          ['saved', 'Theo thứ tự lưu'],
          ['topic', 'Theo chủ đề'],
        ],
        value: group,
        onChange: chooseGroup,
      }),
    ),
    h(
      'div',
      { className: 'pcfc-decks' },
      view.decks.map((d) =>
        h(
          Link,
          { key: d.key, to: go(d.key), className: 'pcfc-deck' },
          h(
            'div',
            { className: 'pcfc-row' },
            h('b', null, d.name),
            d.due ? h('span', { className: 'pcfc-pill' }, d.due, ' cần ôn') : h('span', { className: 'pcfc-pill ok' }, 'Xong hôm nay'),
          ),
          h('div', { className: 'pinyin pcfc-peek' }, d.items.slice(0, 3).map((x) => x.py || x.hz).join(' · ')),
          h('div', { className: 'pcfc-bar' }, h('div', { style: { width: (d.known / d.items.length) * 100 + '%' } })),
          h('div', { className: 'pcfc-hint', style: { marginTop: '6px' } }, `Đã nhớ ${d.known}/${d.items.length}`),
        ),
      ),
    ),
  )
}

// ---------------------------------------------------------------- ôn một bộ
function Study({ item, all, deck, nav, resume, onMode, dir, setDir }) {
  const url = '/review?' + (item ? 'item=' + encodeURIComponent(item) : all ? 'all=1' : 'deck=' + encodeURIComponent(deck))
  // Phiên dở của đúng bộ này: quay lại (cùng mục lịch sử) hoặc bấm "Học tiếp"
  const saved = useRef(undefined)
  if (saved.current === undefined) {
    const s = readSession()
    saved.current = s && s.url === url && s.dir === dir && (resume || (nav && s.nav === nav)) ? s : null
  }
  const [whole, setWhole] = useState(() => !!(saved.current && saved.current.whole))
  const [round, setRound] = useState(0)
  const [name, setName] = useState('')
  const [next, setNext] = useState(null)
  const [partial, setPartial] = useState(false)
  const [items, setItems] = useState(null)
  const [queue, setQueue] = useState(null)
  const [total, setTotal] = useState(0)
  const [done, setDone] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [seen, setSeen] = useState(false) // đã xem mặt sau ít nhất một lần → được chấm
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(0)
  const player = usePlayer()
  const navigate = useNavigate()
  const learnRef = useRef(null)
  const touch = useRef(null)
  const swiped = useRef(false)

  useEffect(() => {
    let live = true
    loadAll().then((data) => {
      if (!live) return
      const q = buildQueue(data, { dir, item, all, deck, whole })
      if (deck && /^[st]/.test(deck)) {
        const decks = buildDecks(data.lib, deck.startsWith('t:') ? 'topic' : 'saved')
        const i = decks.findIndex((d) => d.key === deck)
        setNext(i >= 0 ? decks[i + 1] || null : null)
      }
      setItems(q.map)
      setName(q.name)
      setPartial(q.partial)
      const s = saved.current
      saved.current = null
      const byId = s && new Map(data.cards.map((c) => [c.id, c]))
      const rest = s ? s.ids.map((id) => byId.get(id)).filter(Boolean) : []
      const back = rest.length > 0
      const same = back && rest[0].id === s.ids[0]
      setQueue(back ? rest : q.queue)
      setTotal(back ? s.total : q.queue.length)
      setDone(back ? s.done : 0)
      setFlipped(!!(same && s.flipped))
      setSeen(!!(same && s.seen))
    })
    return () => {
      live = false
    }
  }, [dir, item, all, deck, whole, round])

  useEffect(() => {
    if (!queue) return
    if (queue.length) writeSession({ url, nav, dir, whole, name, total, done, flipped, seen, ids: queue.map((c) => c.id) })
    else if (done) writeSession(null)
  }, [queue, done, flipped, seen, name])

  const cur = queue && queue[0]
  const it = cur && items[cur.itemId]
  const front = cur ? (cur.skill === 'recall' ? 'vi' : 'zh') : 'zh'
  const py = it ? it.py || it.hz : ''

  learnRef.current = it ? () => (showBackBar(), navigate('/learn?q=' + encodeURIComponent(it.py))) : null

  const speak = useCallback(() => {
    if (it) player.play(it.hz || it.py)
  }, [it, player])

  // Lật qua lại bao nhiêu lần cũng được; thẻ chỉ chuyển khi chấm điểm
  const flip = useCallback(() => {
    if (!cur) return
    if (flipped) return setFlipped(false)
    setFlipped(true)
    setSeen(true)
    speak() // trong cú chạm/phím: iPhone mới cho đọc
  }, [cur, flipped, speak])

  const rate = useCallback(
    async (r) => {
      if (!cur || !seen || busy) return
      setBusy(true)
      let next
      try {
        next = await rateCard(cur.id, r)
      } finally {
        setBusy(false)
      }
      setDone((n) => n + 1)
      setFlipped(false)
      setSeen(false)
      setDrag(0)
      // Quên: đưa thẻ lùi lại vài thẻ (như Anki học lại trong phiên); còn lại: bỏ khỏi hàng đợi
      setQueue((q) => {
        if (!q) return q
        const [head, ...rest] = q
        if (r !== Rating.Again) return rest
        const at = Math.min(rest.length, 3)
        return [...rest.slice(0, at), next ? { ...head, card: next } : head, ...rest.slice(at)]
      })
    },
    [cur, seen, busy],
  )

  // Phím tắt: Space/Enter lật qua lại, 1–4 chấm (sau khi đã xem mặt sau), R nghe lại
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.key === ' ' || e.key === 'Enter') {
        if (t && t.tagName === 'BUTTON') {
          if (e.key === 'Enter') return
          t.blur()
        }
        e.preventDefault()
        flip()
      } else if (KEYS[e.key] && seen) {
        e.preventDefault()
        rate(KEYS[e.key])
      } else if (e.key === 'r' || e.key === 'R') {
        speak()
      } else if ((e.key === 'l' || e.key === 'L') && flipped && learnRef.current) {
        learnRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipped, seen, flip, rate, speak])

  // Vuốt (sau khi lật): trái = Quên, phải = Nhớ
  const onTouchStart = (e) => {
    const p = e.touches[0]
    touch.current = { x: p.clientX, y: p.clientY, lock: null }
    swiped.current = false
  }
  const onTouchMove = (e) => {
    const s = touch.current
    if (!s || !seen) return
    const p = e.touches[0]
    const dx = p.clientX - s.x
    const dy = p.clientY - s.y
    if (s.lock === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) s.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    if (s.lock === 'x') setDrag(dx)
  }
  const onTouchEnd = () => {
    const s = touch.current
    touch.current = null
    if (!s || s.lock !== 'x') return setDrag(0)
    swiped.current = true
    if (drag < -80) rate(Rating.Again)
    else if (drag > 80) rate(Rating.Good)
    else setDrag(0)
  }
  const onCardClick = () => {
    if (swiped.current) {
      swiped.current = false
      return
    }
    flip()
  }

  const restart = () => {
    setQueue(null)
    setWhole(true)
    setRound((n) => n + 1)
  }
  const chooseDir = (d) => {
    if (d === dir) return
    setQueue(null)
    setDir(d)
  }

  const header = h(
    'div',
    { className: 'space-y-3' },
    h(
      'div',
      { className: 'flex flex-wrap items-end justify-between gap-2' },
      h(
        'div',
        null,
        h(Link, { to: '/review', className: 'text-sm font-medium text-brand-600' }, '‹ Tất cả bộ thẻ'),
        h('h1', { className: 'text-2xl font-semibold tracking-tight' }, name || 'Ôn tập'),
      ),
      h(ModeSwitch, { mode: 'flash', onMode }),
    ),
    h(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2' },
      h(Seg, { label: 'Chiều thẻ', options: DIRS, value: dir, onChange: chooseDir }),
      queue && queue.length > 0 && h(Counts, { queue }),
      queue && queue.length > 0 && partial && h('button', { type: 'button', className: 'text-sm font-medium text-brand-600', onClick: restart }, 'Ôn cả bộ'),
    ),
  )

  if (!queue) return h('div', { className: 'space-y-4' }, header, h('div', { className: 'p-8 text-slate-400' }, 'Đang tải…'))

  if (!cur) {
    return h(
      'div',
      { className: 'space-y-4' },
      header,
      h(
        Card,
        { className: 'flex flex-col items-center gap-4 p-8 text-center' },
        h(IconDone, { size: 32, className: 'text-brand-600' }),
        h('div', { className: 'text-lg font-semibold' }, done ? 'Xong bộ này' : 'Không có thẻ nào ở đây'),
        done > 0 && h('p', { className: 'text-sm text-slate-500' }, `Bạn vừa chấm ${done} lượt. Lịch ôn lại đã được tự xếp.`),
        next && h(Link, { to: '/review?deck=' + encodeURIComponent(next.key), className: 'pcfc-show block' }, 'Học tiếp: ' + next.name),
        done > 0 && deck !== 'due' && deck !== 'hard' && h('button', { type: 'button', className: 'pcfc-speak pcfc-learn', onClick: restart }, 'Ôn lại từ đầu'),
        h(Link, { to: '/review', className: 'text-sm font-medium text-brand-600' }, 'Về danh sách bộ'),
      ),
    )
  }

  const previews = seen ? previewCard(cur) : []
  const pct = total ? Math.min(100, Math.round((done / Math.max(total, done + queue.length)) * 100)) : 0
  const tilt = seen && drag ? `translateX(${drag}px) rotate(${drag / 20}deg)` : ''
  const longPy = py.length > 24

  const speakBtn = h(
    'button',
    { type: 'button', className: 'pcfc-speak', onClick: (e) => (e.stopPropagation(), speak()), 'aria-label': 'Nghe' },
    h(IconVolume, { size: 16 }),
    'Nghe',
  )

  return h(
    'div',
    { className: 'space-y-4' },
    header,
    h('div', { className: 'pcfc-bar', 'aria-hidden': true }, h('div', { style: { width: pct + '%' } })),
    h(
      'div',
      { className: 'pcfc-stage', onTouchStart, onTouchMove, onTouchEnd, onTouchCancel: onTouchEnd },
      h(
        'div',
        { style: { transform: tilt, transition: drag ? 'none' : 'transform .2s', position: 'relative', perspective: '1200px', WebkitPerspective: '1200px' } },
        h(
          'div',
          {
            key: cur.id + ':' + done,
            className: 'pcfc-card' + (flipped ? ' flipped' : ''),
            onClick: onCardClick,
            role: 'button',
            tabIndex: 0,
            'aria-label': flipped ? 'Mặt sau thẻ, chạm để lật lại' : 'Chạm để lật thẻ',
          },
          // Mặt trước
          h(
            'div',
            { className: 'pcfc-face', 'aria-hidden': flipped },
            h('div', { className: 'pcfc-tag' }, front === 'zh' ? 'Câu này nghĩa là gì?' : 'Nói bằng tiếng Trung'),
            front === 'zh'
              ? h('div', { className: 'pinyin pcfc-hz' + (longPy ? ' long' : '') }, py)
              : h('div', { className: 'pcfc-vi' }, it.vi),
            h(
              'button',
              { type: 'button', className: 'pcfc-speak', onClick: (e) => (e.stopPropagation(), speak()), 'aria-label': 'Nghe gợi ý' },
              h(IconVolume, { size: 16 }),
              'Nghe gợi ý',
            ),
            h('div', { className: 'pcfc-hint' }, seen ? 'Chạm để xem lại mặt sau' : 'Chạm vào thẻ để lật'),
          ),
          // Mặt sau
          h(
            'div',
            { className: 'pcfc-face pcfc-back', 'aria-hidden': !flipped },
            front === 'zh'
              ? h(React.Fragment, null, h('div', { className: 'pcfc-vi' }, it.vi), h('div', { className: 'pinyin pcfc-py' }, py))
              : h(React.Fragment, null, h('div', { className: 'pinyin pcfc-py big' }, py), h('div', { className: 'pcfc-sub' }, it.vi)),
            h(
              'div',
              { className: 'flex flex-wrap justify-center gap-2' },
              speakBtn,
              h(
                Link,
                {
                  to: '/learn?q=' + encodeURIComponent(it.py),
                  className: 'pcfc-speak pcfc-learn',
                  onClick: (e) => (e.stopPropagation(), showBackBar()),
                  tabIndex: flipped ? 0 : -1,
                },
                'Luyện câu này',
              ),
            ),
          ),
        ),
        h('div', { className: 'pcfc-stamp l', style: { opacity: Math.min(1, Math.max(0, -drag - 20) / 60) } }, 'QUÊN'),
        h('div', { className: 'pcfc-stamp r', style: { opacity: Math.min(1, Math.max(0, drag - 20) / 60) } }, 'NHỚ'),
      ),
    ),
    seen
      ? h(
          'div',
          { className: 'space-y-2' },
          h(
            'div',
            { className: 'pcfc-rates' },
            previews.map(({ rating, due }) =>
              h(
                'button',
                { key: rating, type: 'button', disabled: busy, className: 'pcfc-rate ' + CLS[rating], onClick: () => rate(rating) },
                LABEL[rating],
                h('small', null, fmtDue(due)),
              ),
            ),
          ),
          h('p', { className: 'pcfc-hint text-center pcfc-touch' }, 'Chạm thẻ để lật qua lại · chấm điểm mới sang thẻ mới · vuốt trái = Quên, phải = Nhớ'),
          h('p', { className: 'pcfc-hint text-center pcfc-keys' }, 'Space lật qua lại · 1 Quên · 2 Khó · 3 Nhớ · 4 Dễ · R nghe · L luyện câu'),
        )
      : h(
          'div',
          { className: 'space-y-2' },
          h('button', { type: 'button', className: 'pcfc-show', onClick: flip }, 'Lật thẻ'),
          h('p', { className: 'pcfc-hint text-center pcfc-keys' }, 'Phím Space để lật'),
        ),
  )
}

function Counts({ queue }) {
  let n = 0,
    l = 0,
    r = 0
  for (const c of queue) isNew(c) ? n++ : isLearning(c) ? l++ : r++
  return h(
    'div',
    { className: 'pcfc-counts', title: 'Mới · Đang học · Đến hạn ôn' },
    h('span', { className: 'pcfc-new' }, h('b', null, n), ' mới'),
    h('span', { className: 'pcfc-lrn' }, h('b', null, l), ' đang học'),
    h('span', { className: 'pcfc-rev' }, h('b', null, r), ' đến hạn'),
  )
}
