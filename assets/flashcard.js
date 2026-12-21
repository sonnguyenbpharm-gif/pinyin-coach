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
  Nt as Badge,
  Gt as Link,
  Kt as useNavigate,
  Zt as IconVolume,
  fn as IconDone,
} from './index-Ctw_Wxtz.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useRef, useCallback } = React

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

function buildQueue(cards, { dir, item, all, newPerDay }) {
  const skills = SKILLS[dir] || SKILLS.zh
  let list = cards.filter((c) => skills.includes(c.skill))
  if (item) return list.filter((c) => c.itemId === item)
  if (all) return [...list].sort(byDue)
  const now = new Date()
  const due = list.filter((c) => new Date(c.card.due) <= now)
  const old = due.filter((c) => !isNew(c)).sort(byDue)
  const fresh = due.filter(isNew) // mọi câu đã lưu đều vào ôn, không giới hạn thẻ mới mỗi ngày
  return [...old, ...fresh]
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

export default function Flashcards({ item, all, settings, onMode }) {
  useStyle()
  const [dir, setDir] = useState(() => localStorage.getItem('pc-fc-dir') || 'zh')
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
    ;(async () => {
      const [lib, cards] = await Promise.all([getLibrary(), getAllCards()])
      if (!live) return
      const map = Object.fromEntries(lib.map((x) => [x.id, x]))
      const q = buildQueue(cards, { dir, item, all, newPerDay: settings.newPerDay }).filter((c) => map[c.itemId])
      setItems(map)
      setQueue(q)
      setTotal(q.length)
      setFlipped(false)
      setSeen(false)
    })()
    return () => {
      live = false
    }
  }, [dir, item, all, settings.newPerDay])

  const cur = queue && queue[0]
  const it = cur && items[cur.itemId]
  const front = cur ? (cur.skill === 'recall' ? 'vi' : 'zh') : 'zh'
  const py = it ? it.py || it.hz : ''

  learnRef.current = it ? () => navigate('/learn?q=' + encodeURIComponent(it.py)) : null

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

  const chooseDir = (d) => {
    localStorage.setItem('pc-fc-dir', d)
    setItems(null)
    setQueue(null)
    setDone(0)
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
        h('h1', { className: 'text-2xl font-semibold tracking-tight' }, 'Ôn tập'),
        h('p', { className: 'text-sm text-slate-500' }, 'Thẻ ghi nhớ · lặp lại ngắt quãng (FSRS). Hôm nay đã ôn ', done, ' thẻ.'),
      ),
      h(ModeSwitch, { mode: 'flash', onMode }),
    ),
    h(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2' },
      h(
        'div',
        { className: 'pcfc-seg', role: 'group', 'aria-label': 'Chiều thẻ' },
        DIRS.map(([k, label]) => h('button', { key: k, type: 'button', 'aria-pressed': dir === k, onClick: () => chooseDir(k) }, label)),
      ),
      queue && queue.length > 0 && h(Counts, { queue }),
    ),
  )

  if (!queue) return h('div', { className: 'space-y-4' }, header, h('div', { className: 'p-8 text-slate-400' }, 'Đang tải…'))

  if (!cur) {
    const empty = !Object.keys(items).length
    return h(
      'div',
      { className: 'space-y-4' },
      header,
      h(
        Card,
        { className: 'flex flex-col items-center gap-3 p-8 text-center' },
        h(IconDone, { size: 32, className: 'text-brand-600' }),
        h('div', { className: 'text-lg font-semibold' }, done ? 'Đã ôn xong các thẻ đến hạn' : 'Chưa có thẻ nào đến hạn'),
        h(
          'p',
          { className: 'text-sm text-slate-500' },
          empty
            ? 'Luyện một câu rồi bấm “Lưu câu” để đưa vào kho ôn tập.'
            : done
              ? `Bạn vừa ôn ${done} thẻ. Lịch ôn tiếp theo đã được FSRS sắp xếp.`
              : 'Các câu vẫn nằm trong kho; ôn thêm lúc nào cũng được.',
        ),
        !empty && !all && h(Link, { to: '/review?all=1', className: 'text-sm font-medium text-brand-600' }, 'Ôn tất cả ngay'),
        (all || item) && h(Link, { to: '/review', className: 'text-sm font-medium text-brand-600' }, 'Về thẻ đến hạn'),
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
                  onClick: (e) => e.stopPropagation(),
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
