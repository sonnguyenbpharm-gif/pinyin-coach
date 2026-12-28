// Luyện nghe — học từng câu theo video YouTube.
// Video phát bằng trình phát chính thức của YouTube (không tải video). Phụ đề do người học dán vào.
// Mỗi bài là một bản ghi kv `video:<mã video>` trong IndexedDB của app, nên tự đồng bộ theo tài khoản.
// Màn học chỉ hiện Pinyin và tiếng Việt; chữ Trung (hz) chỉ dùng nội bộ để tra từ, dịch và đọc.
import {
  __pcKit as kit,
  gn as interop,
  hn as reactMod,
  Wt as jsxRuntime,
  Gt as Link,
  Kt as useNavigate,
  q as useSettings,
  _t as getLibrary,
  __pcSpeak as speak,
} from './index-Ctw_Wxtz.js'
import PronCheck from './pron-check.js'
import Pin from './linh-vat.js'
import { showBackBar } from './flashcard.js'
import { mergeDone } from './hop-nhat.js'
import { gloss, cleanVi } from './nghia-tu.js'
import { youtubeId, parseTranscript, viCues, pairVi, lineAt, checkDictation, makeReader, dictFor, grabLink, readGrab } from './video-doc.js'
import { align, readSound } from './canh-gio.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useRef, useMemo } = React
function h(type, props, ...children) {
  const { key, ...p } = props || {}
  // giữ nguyên chỗ của phần tử ẩn: lọc bỏ thì các phần tử sau đổi vị trí, React dựng lại và mất chữ đang gõ
  const kids = children
  if (kids.length) p.children = kids.length === 1 ? kids[0] : kids
  return kids.length > 1 ? J.jsxs(type, p, key) : J.jsx(type, p, key)
}

const CSS = `
.pcv{--g:var(--color-brand-600,#15803d);--g5:var(--color-brand-50,#f0fdf4);--ln:#e2e8f0;--mut:#64748b;--txt:#0f172a;--bg:#fff;--soft:#f1f5f9;display:grid;gap:14px}
.dark .pcv{--g:#22a350;--g5:#0b2a18;--ln:#334155;--mut:#94a3b8;--txt:#f1f5f9;--bg:#0f172a;--soft:#1e293b}
.pcv button,.pcv a{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pcv :focus-visible{outline:2px solid var(--g);outline-offset:2px}
.pcv-grid{display:grid;gap:12px}
.pcv-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.pcv-card{border-radius:16px;background:var(--bg);border:1px solid var(--ln);padding:16px}
.pcv-h1{font-size:22px;line-height:1.3;font-weight:600;letter-spacing:-.01em}
.pcv-h2{font-size:17px;line-height:1.35;font-weight:600}
.pcv-sub{font-size:13px;line-height:1.5;color:var(--mut)}
.pcv-lab{font-size:14px;font-weight:600}
.pcv-err{font-size:14px;line-height:1.5;color:#b91c1c;background:#fef2f2;border-radius:12px;padding:10px 12px}
.dark .pcv-err{color:#fca5a5;background:#450a0a}
.pcv-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border-radius:12px;font-size:15px;font-weight:600;background:var(--soft);color:var(--txt);white-space:nowrap}
.pcv-btn:active{opacity:.75}
.pcv-btn:disabled{opacity:.4}
.pcv-btn.main{background:var(--color-brand-600,#15803d);color:#fff}
.pcv-btn.bad{background:#fef2f2;color:#b91c1c}
.dark .pcv-btn.bad{background:#450a0a;color:#fca5a5}
.pcv-btn.sm{min-height:40px;padding:0 12px;font-size:14px}
.pcv-btn.line{background:none;border:1px solid var(--ln)}
.pcv-ic{flex:none;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;color:var(--mut)}
.pcv-ic:active{background:var(--soft)}
.pcv-ic.on{color:var(--g)}
.pcv-chip{flex:none;min-height:40px;padding:0 13px;border-radius:999px;font-size:14px;font-weight:500;color:var(--mut);border:1px solid var(--ln);background:var(--bg);white-space:nowrap}
.pcv-chip[aria-pressed=true]{background:var(--g5);color:var(--g);border-color:var(--g);font-weight:600}
.pcv-chips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px}
.pcv-chips::-webkit-scrollbar,.pcv-tabs::-webkit-scrollbar{display:none}
.pcv-seg,.pcv-tabs{display:flex;gap:2px;padding:3px;border-radius:12px;background:var(--soft);overflow-x:auto;scrollbar-width:none}
.pcv-seg button,.pcv-tabs button{flex:1 0 auto;min-height:40px;padding:0 9px;border-radius:9px;font-size:14px;color:var(--mut);white-space:nowrap}
.pcv-seg button[aria-pressed=true],.pcv-tabs button[aria-selected=true]{background:var(--bg);color:var(--txt);font-weight:600;box-shadow:0 1px 2px rgba(15,23,42,.12)}
.dark .pcv-seg button[aria-pressed=true],.dark .pcv-tabs button[aria-selected=true]{background:#475569}
.pcv-in{width:100%;border-radius:12px;background:var(--bg);color:var(--txt);border:1px solid #cbd5e1;padding:11px 13px;font-size:16px;outline:none}
.dark .pcv-in{border-color:#475569}
.pcv-in:focus{border-color:var(--g);box-shadow:0 0 0 1px var(--g)}
.pcv-bar{height:4px;border-radius:4px;background:var(--ln);overflow:hidden}
.pcv-bar>div{height:100%;background:var(--g);transition:width .3s}
.pcv-head{display:flex;align-items:center;gap:2px;margin:-6px -10px -6px -12px}
.pcv-head h1{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px;font-weight:600}
.pcv-stick{position:sticky;top:0;z-index:20;margin:0 -16px;padding:0 16px 8px;background:var(--pg,#f3f4f6)}
.pcv-video{position:relative;aspect-ratio:16/9;max-height:40vh;margin:0 auto;border-radius:14px;overflow:hidden;background:#0f172a}
.pcv-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.pcv-ctl{display:flex;align-items:center;gap:6px;margin-top:8px}
.pcv-ctl .pcv-btn{flex:1 1 0;min-width:0;padding:0 4px;font-size:14px}
.pcv-ctl .pcv-btn:not(.main){background:var(--bg);border:1px solid var(--ln)}
.pcv-ctl .pcv-btn.main{flex:1.4 1 0}
.pcv-ctl .pcv-btn.wide{flex:1.5 1 0}
.pcv-list{position:relative;max-height:56vh;overflow-y:auto;overscroll-behavior:auto;border-radius:16px;background:var(--bg);border:1px solid var(--ln);-webkit-overflow-scrolling:touch}
.pcv-line{display:flex;gap:10px;padding:12px 4px 12px 12px;border-bottom:1px solid var(--soft);border-left:3px solid transparent;cursor:pointer}
.pcv-line:last-child{border-bottom:0}
.pcv-line.on{background:var(--g5);border-left-color:var(--g)}
.pcv-time{flex:none;align-self:flex-start;min-width:40px;min-height:32px;margin-top:-1px;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--g);text-align:left}
.pcv-acts{flex:none;display:flex;margin:-8px 0}
.pcv-acts .pcv-ic{width:40px}
.pcv-py{font-size:calc(19px*var(--k,1));line-height:1.45;font-weight:500;overflow-wrap:anywhere;color:var(--txt)}
.pcv-py.big{font-size:calc(24px*var(--k,1));font-weight:600}
.pcv-w{border-radius:6px;cursor:pointer}
@media (hover:hover){.pcv-w:hover{background:var(--color-brand-100,#dcfce7)}.dark .pcv-w:hover{background:#14532d}}
.pcv-vi{font-size:calc(15px*var(--k,1));line-height:1.5;color:var(--mut)}
.pcv-blur{filter:blur(6px);user-select:none;-webkit-user-select:none}
.pcv-ok{color:var(--g)}.pcv-no{color:#b91c1c;text-decoration:underline wavy;text-underline-offset:5px}
.dark .pcv-no{color:#f87171}
.pcv-link{min-height:40px;font-size:13px;color:var(--mut);text-decoration:underline;text-underline-offset:3px}
.pcv-dim{position:fixed;inset:0;z-index:59;background:rgba(15,23,42,.4)}
.pcv-sheet{position:fixed;left:0;right:0;bottom:0;z-index:60;max-width:32rem;max-height:80vh;overflow-y:auto;margin:0 auto;border-radius:20px 20px 0 0;background:var(--bg);box-shadow:0 -8px 40px rgba(15,23,42,.25);padding:16px 16px calc(20px + env(safe-area-inset-bottom))}
.pcv-toast{position:fixed;left:16px;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:70;width:fit-content;max-width:30rem;margin:0 auto;border-radius:12px;background:#0f172a;color:#fff;font-size:14px;line-height:1.45;padding:11px 16px;box-shadow:0 8px 28px rgba(15,23,42,.3)}
.dark .pcv-toast{background:#334155}
.pcv-thumb{flex:none;width:112px;height:63px;border-radius:10px;object-fit:cover;background:var(--soft)}
.pcv-set{display:grid;gap:6px}
.pcv-opt{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;font-size:15px}
.pcv-sw{flex:none;width:46px;height:28px;border-radius:999px;background:#cbd5e1;padding:3px;transition:background .15s}
.pcv-sw>span{display:block;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .15s}
.pcv-sw[aria-checked=true]{background:var(--color-brand-600,#15803d)}.pcv-sw[aria-checked=true]>span{transform:translateX(18px)}
.dark .pcv-sw[aria-checked=false]{background:#475569}
@media (min-width:768px){.pcv-stick{top:64px}.pcv-toast{bottom:24px}.pcv-sheet{bottom:24px;border-radius:20px}}
@media (prefers-reduced-motion:reduce){.pcv-bar>div,.pcv-sw,.pcv-sw>span{transition:none}}
`
function useStyle() {
  useEffect(() => {
    if (document.getElementById('pcv-style')) return
    const s = document.createElement('style')
    s.id = 'pcv-style'
    s.textContent = CSS
    document.head.appendChild(s)
  }, [])
}

// ---------------------------------------------------------------- dữ liệu bài
const KEY = 'video:'
const CJK = /[\u3400-\u9fff]/
const MAX_LINES = 800
const MAX_BYTES = 230000 // máy chủ nhận tối đa 256 KB mỗi bản ghi

const LEVELS = [1, 2, 3, 4, 5, 6]
// Video gợi ý: chỉ có link tới kênh gốc, không kèm phụ đề của kênh
const SUGGEST = [
  { id: 'o51Dsn7YTjw', level: 1, title: 'Cuộc sống của Mary', about: 'Đời thường', by: 'Mandarin Click', len: '3:29' },
  // bài khóa Giáo trình chuẩn HSK 1, bài 1–5; đã kiểm 27/12/2026: cho nhúng, có phụ đề zh-Hans của kênh
  { id: '8rF4nh1-0n0', level: 1, title: 'Bài 1: Xin chào', about: 'Chào hỏi', by: 'ExcellentChinese', len: '3:16' },
  { id: 'nnWHNgUb5n8', level: 1, title: 'Bài 2: Cảm ơn bạn', about: 'Cảm ơn, tạm biệt', by: 'ExcellentChinese', len: '3:47' },
  { id: 'z6NEcgeFcJk', level: 1, title: 'Bài 3: Bạn tên là gì?', about: 'Giới thiệu bản thân', by: 'ExcellentChinese', len: '5:20' },
  { id: 'DbOGc5hs9UU', level: 1, title: 'Bài 4: Cô ấy là cô giáo tiếng Trung của tôi', about: 'Người quen', by: 'ExcellentChinese', len: '8:00' },
  { id: 'hYhcdK3trjE', level: 1, title: 'Bài 5: Con gái cô ấy năm nay 20 tuổi', about: 'Gia đình, tuổi tác', by: 'ExcellentChinese', len: '7:04' },
  // vlog người bản xứ nói chậm; đã kiểm 28/12/2026: cho nhúng, có phụ đề tiếng Trung của kênh
  { id: 'QsIZAfU4ysw', level: 1, title: 'Vlog chỉ dùng từ HSK 1', about: 'Một ngày ở nhà', by: 'jiayouchinese', len: '10:37' },
  { id: '_ruair2VGnk', level: 1, title: 'Trong công viên có gì?', about: 'Đi dạo công viên', by: '大大 Mandarin Chinese', len: '12:37' },
  { id: 'cFoO_C77l5Q', level: 1, title: 'Một ngày của Emily', about: 'Sinh hoạt hằng ngày', by: 'Emily Chinese', len: '9:50' },
  { id: '4N33a-_OpJw', level: 2, title: 'Buổi sáng của tôi', about: 'Thói quen buổi sáng', by: 'jiayouchinese', len: '9:01' },
  { id: 'ive5H8hCBFs', level: 2, title: 'Đi siêu thị', about: 'Mua đồ, hỏi giá', by: 'jiayouchinese', len: '7:20' },
  { id: 'g75_ZqCjulc', level: 2, title: 'Buổi tối ở Trung Quốc', about: 'Đi dạo buổi tối', by: '大大 Mandarin Chinese', len: '12:37' },
  { id: 'RsK2Ro4R5pQ', level: 2, title: 'Trời mưa ở công viên', about: 'Thời tiết', by: 'Two days', len: '4:36' },
]
// hội thoại của sách mở Elementary Chinese I: giấy phép CC BY-NC 4.0 buộc ghi nguồn, báo có chỉnh sửa, không dùng để bán
const BOOK = new Set(['hhC_hwP_BvE', '9JobXL2IaZA', 'ZUnyXj0wGIA', '9RJuv0EcyXQ', 'KjG7NPOySqY', 'VrAqYFfe9_E', '5Dp35luJZa8', 'jrw5CH2_5V8', 'SciVrM9pdWI', 'wl5fnGOmkvM'])
const credit = (id) =>
  BOOK.has(id) &&
  h('p', { className: 'pcv-sub' }, 'Lời thoại: ', h('a', { href: 'https://openbooks.lib.msu.edu/chs101/', target: '_blank', rel: 'noreferrer', style: { textDecoration: 'underline' } }, 'Elementary Chinese I'), ', Wenying Zhou, ', h('a', { href: 'https://creativecommons.org/licenses/by-nc/4.0/', target: '_blank', rel: 'noreferrer', style: { textDecoration: 'underline' } }, 'CC BY-NC 4.0'), '. App thêm mốc giờ, Pinyin, nghĩa tiếng Việt và sửa vài chữ theo lời nói trong video.')
// bài lưu trước 26/12/2026 có thể mang chữ bị bảng phồn → giản đổi nhầm (什幺); sửa lại và dịch lại câu đó
const mend = (z) => z.replace(/幺/g, '么').replace(/㝉/g, '宁').replace(/着(?=名|作)/g, '著').replace(/〇/g, '零')
const getLesson = async (id) => {
  const v = await (await kit.openDb()).get('kv', KEY + id)
  if (!v?.lines?.some((l) => mend(l.hz) !== l.hz || cleanVi(l.vi) !== (l.vi || ''))) return v
  const fix = (x) => ({ ...x, lines: x.lines.map((l) => (mend(l.hz) === l.hz ? { ...l, vi: cleanVi(l.vi) } : { ...l, hz: mend(l.hz), vi: '' })) })
  await patchLesson(id, fix)
  return fix(v)
}
async function listLessons() {
  const db = await kit.openDb()
  const keys = (await db.getAllKeys('kv')).filter((k) => typeof k === 'string' && k.startsWith(KEY))
  const all = await Promise.all(keys.map((k) => db.get('kv', k)))
  return all.filter((x) => x && x.lines).sort((a, b) => (b.openedAt || b.at) - (a.openedAt || a.at))
}
async function putLesson(v) {
  await (await kit.openDb()).put('kv', v, KEY + v.id)
}
// đọc–sửa–ghi trong một giao dịch: bản dịch chạy nền và tiến độ không ghi đè nhau; bài đã xóa thì không sống lại
async function patchLesson(id, fn) {
  const tx = (await kit.openDb()).transaction('kv', 'readwrite')
  const v = await tx.store.get(KEY + id)
  if (v) await tx.store.put(fn(v), KEY + id)
  await tx.done
}
// kho bài chung trên máy chủ: admin chia sẻ, mọi tài khoản mở là học được (đủ phụ đề và nghĩa)
const SHARED = 'pc-bai-chung' // danh sách lần trước, để hiện ngay khi mở
const askServer = (path, body) => (window.PCSync ? window.PCSync.api('/lessons/' + path, body) : Promise.reject(new Error('Chưa đăng nhập.')))
const sharedCache = () => {
  try {
    const x = JSON.parse(localStorage.getItem(SHARED))
    return Array.isArray(x?.lessons) ? x : { lessons: [] }
  } catch {
    return { lessons: [] }
  }
}
const removeLesson = async (id) => (await kit.openDb()).delete('kv', KEY + id)

const fmt = (s) => {
  const t = Math.floor(s)
  const m = Math.floor(t / 60)
  return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(t % 60).padStart(2, '0')
}
const PUNCT = { '，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '；': ';', '：': ':', '…': '…' }
const shortVi = (vi) =>
  String(vi || '')
    .replace(/\([^)]*\)/g, '')
    .split(/[;；]/)
    .map((x) => x.trim())
    .find(Boolean) || String(vi || '').trim()

/** Tách câu thành từ: { py, hz, vi } (tên riêng, số: hz rỗng); dấu câu gắn vào từ đứng trước. */
function tokenize(hz, read) {
  const out = []
  for (const m of hz.matchAll(/([\u3400-\u9fff]+)|([，。！？、；：,.!?;:…]+)|([^\u3400-\u9fff，。！？、；：,.!?;:…]+)/g)) {
    if (m[2]) {
      if (out.length) out[out.length - 1].end = [...m[2]].map((c) => PUNCT[c] || c).join('')
    } else if (m[3]) {
      const t = m[3].replace(/["“”‘’「」『』（）()《》~～—–]/g, ' ').trim()
      if (t) out.push({ py: t, hz: '', vi: '', end: '' })
    } else {
      for (const w of read(m[1])) out.push({ ...w, end: '' })
    }
  }
  if (out.length) out[0].py = out[0].py[0].toUpperCase() + out[0].py.slice(1)
  return out
}
const pinyinOf = (toks) => toks.map((t) => t.py + t.end).join(' ')
const bare = (hz) => hz.replace(/[^\u3400-\u9fffA-Za-z0-9]/g, '')
const deckTag = (l) => 'Video: ' + l.title

// ---------------------------------------------------------------- trình phát YouTube
let ytApi = null
function loadYouTube() {
  return (ytApi ||= new Promise((res, rej) => {
    if (window.YT?.Player) return res(window.YT)
    const fail = () => {
      ytApi = null
      s.remove()
      rej(new Error('Không tải được trình phát YouTube. Kiểm tra mạng rồi bấm Thử lại.'))
    }
    const timer = setTimeout(fail, 15000)
    const before = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      before?.()
      clearTimeout(timer)
      res(window.YT)
    }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.onerror = () => (clearTimeout(timer), fail())
    document.head.appendChild(s)
  }))
}
const YT_ERR = {
  2: 'Mã video không đúng.',
  5: 'Trình duyệt này không phát được video.',
}
// YouTube không cho app biết chắc lý do (kênh đã đóng cũng báo 150), nên chỉ nói điều biết chắc.
// Gặp các mã này thì bài vẫn học được: giọng của máy đọc từng câu thay cho video.
const GONE = new Set([100, 101, 150, 152, 153])

/** Điều khiển video theo từng câu. stopEach: luôn dừng cuối câu (các chế độ luyện). */
function useVideo({ std, id, lines, offset, start, stopEach, onHeard, onTitle }) {
  const box = useRef(null)
  const player = useRef(null)
  const [act, setAct] = useState(start)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [err, setErr] = useState(null)
  const [tryNo, setTryNo] = useState(0)
  const [how, setHow] = useState(() => localStorage.getItem('pc-video-how') || 'step') // step từng câu, loop lặp câu, flow liền mạch, all lặp cả bài
  const loop = how === 'loop' && !stopEach
  const auto = how === 'step'
  const [rate, setRate] = useState(() => +localStorage.getItem('pc-video-rate') || 1)
  const [voice, setVoice] = useState(false) // video không phát được: đọc từng câu bằng giọng của máy
  const [mute, setMute] = useState(false) // máy không có giọng tiếng Trung
  const S = useRef({ turn: 0, act: start, passed: -1, hold: 0, target: 0, stopping: 0, stopAt: 0, started: false }).current
  Object.assign(S, { lines, offset, how, auto, loop, stopEach, rate, onHeard, onTitle })

  const move = (i) => {
    S.act = i
    setAct(i)
  }
  const hush = () => {
    S.turn++
    window.speechSynthesis?.cancel()
    setPlaying(false)
  }
  const read = (n) => {
    const turn = ++S.turn
    setPlaying(true)
    speak(S.lines[n].hz, 0.9 * S.rate, std).then((ok) => {
      if (turn !== S.turn) return // đã bấm dừng hoặc sang câu khác
      if (ok === false) return setPlaying(false), setMute(true)
      setMute(false)
      S.onHeard?.(n)
      const last = n === S.lines.length - 1
      const next = S.loop ? n : S.auto || S.stopEach || (last && S.how !== 'all') ? -1 : last ? 0 : n + 1
      if (next < 0) return (S.passed = n), setPlaying(false)
      setTimeout(() => turn === S.turn && (move(next), read(next)), 500)
    })
  }
  const go = (i, play = true) => {
    const n = Math.max(0, Math.min(S.lines.length - 1, i))
    move(n)
    if (S.voice) {
      S.passed = -1
      return play ? read(n) : hush()
    }
    S.passed = -1
    S.stopping = 0
    S.started = true
    const p = player.current
    if (!p?.seekTo) return
    S.target = Math.max(0, S.lines[n].s + S.offset - (S.lines[n].about ? 0.25 : 0))
    S.hold = Date.now() + 2500
    p.seekTo(S.target, true)
    if (play) p.playVideo()
  }
  const pause = () => (S.voice ? hush() : player.current?.pauseVideo?.())
  const toggle = () => {
    if (S.voice) return playing ? hush() : go(S.passed === S.act && !S.stopEach ? S.act + 1 : S.act)
    const p = player.current
    if (!p?.playVideo) return
    if (playing) return pause()
    if (!S.started) return go(S.act)
    const now = p.getCurrentTime()
    const t = now - S.offset
    if (S.passed === S.act && Math.abs(now - S.stopAt) < 1.2) return go(S.stopEach ? S.act : S.act + 1)
    const k = lineAt(S.lines, t)
    if (k !== S.act && lineAt(S.lines, t + 0.3) !== S.act) {
      // người học kéo thanh thời gian của YouTube lúc đang dừng: học tiếp từ chỗ đó
      if (S.stopEach || k < 0) return go(S.act)
      move(k)
    }
    S.passed = -1
    S.stopping = 0
    p.playVideo()
  }

  useEffect(() => {
    let dead = false
    let p = null
    let slow = 0
    S.voice = false
    setVoice(false)
    setMute(false)
    setErr(null)
    setReady(false)
    loadYouTube()
      .then((YT) => {
        if (dead) return
        const el = document.createElement('div')
        box.current.replaceChildren(el)
        slow = setTimeout(() => !dead && setErr('Video chưa tải được. Kiểm tra mạng rồi bấm Thử lại.'), 15000)
        p = new YT.Player(el, {
          videoId: id,
          host: 'https://www.youtube-nocookie.com',
          playerVars: { playsinline: 1, rel: 0, hl: 'vi', origin: location.origin },
          events: {
            onReady: () => {
              if (dead) return
              clearTimeout(slow)
              player.current = p
              setReady(true)
              p.setPlaybackRate(S.rate)
              S.onTitle?.(p.getVideoData?.().title)
            },
            onStateChange: (e) => {
              if (dead || S.voice) return
              setPlaying(e.data === 1 || e.data === 3)
              if (e.data === 1) S.started = true
              if (e.data === 2) S.stopping = 0
              // bấm phát ngay trong khung YouTube sau khi câu đã dừng: khi luyện thì nghe lại đúng câu đó
              if (e.data === 1 && !S.free && S.stopEach && S.passed === S.act && !S.stopping) return go(S.act)
              if (e.data === 1 && !S.ccOff) {
                // phụ đề của YouTube lộ đáp án khi luyện nghe, viết; người học vẫn bật lại được bằng nút CC
                S.ccOff = true
                for (const ms of [0, 700, 2000])
                  setTimeout(() => {
                    try {
                      p.setOption('captions', 'track', {})
                      p.unloadModule('captions')
                    } catch {}
                  }, ms)
              }
              if (e.data === 0) S.boundary?.(true)
            },
            onError: (e) => {
              if (dead) return
              clearTimeout(slow)
              if (!GONE.has(e.data)) return setErr(YT_ERR[e.data] || 'Video báo lỗi. Thử lại sau.')
              S.voice = true
              S.passed = -1
              setVoice(true)
              setPlaying(false)
              setReady(true)
            },
          },
        })
      })
      .catch((e) => !dead && setErr(e.message))
    return () => {
      dead = true
      clearTimeout(slow)
      if (S.voice) S.turn++, window.speechSynthesis?.cancel()
      player.current = null
      try {
        p?.destroy()
      } catch {}
    }
  }, [id, tryNo])

  // hết một câu: lặp, dừng, hoặc chạy tiếp
  S.boundary = (ended) => {
    if (S.free) return
    if (S.passed === S.act && !ended) return
    S.onHeard?.(S.act)
    if (S.loop) return go(S.act)
    if (S.how === 'all' && !S.stopEach && S.act === S.lines.length - 1) return go(0)
    S.passed = S.act
    if (S.auto || S.stopEach) {
      // máy chậm: lệnh dừng tới trễ, trong lúc chờ không được nhảy sang câu sau
      S.stopping = Date.now()
      S.stopAt = player.current?.getCurrentTime?.() || 0
      pause()
    }
  }
  useEffect(() => {
    if (!playing || S.voice || S.free) return
    const t = setInterval(() => {
      const p = player.current
      if (!p?.getCurrentTime) return
      // đã dừng ở cuối câu: YouTube dừng trễ vài chục mili giây, không coi là sang câu sau
      if (S.passed === S.act && p.getPlayerState?.() === 2) return
      const now = p.getCurrentTime() - S.offset
      if (S.stopping) {
        S.stopAt = now + S.offset
        if (Date.now() - S.stopping > 800) (S.stopping = Date.now()), pause()
        return
      }
      if (S.hold) {
        // vừa tua: trình phát còn báo giờ cũ trong chốc lát
        if (Math.abs(now + S.offset - S.target) > 0.8 && Date.now() < S.hold) return
        S.hold = 0
      }
      const L = S.lines[S.act]
      if (S.stopEach) {
        if (now >= L.e - 0.05 && S.passed !== S.act) S.boundary()
        return
      }
      if (now >= L.e - 0.05 && now < L.e + 0.7 && S.passed !== S.act) {
        S.boundary()
        if (S.loop || S.auto || S.stopEach) return
      }
      const k = lineAt(S.lines, now)
      if (k >= 0 && k !== S.act && !(k === S.act - 1 && L.s - now < 0.4)) {
        move(k)
        S.passed = -1
      }
    }, 60)
    return () => clearInterval(t)
  }, [playing])

  return {
    // canh giờ: video chạy thẳng, không dừng theo câu
    free: (from) => {
      S.free = from !== null
      if (!S.free) return player.current?.pauseVideo?.()
      player.current?.seekTo?.(Math.max(0, from), true)
      player.current?.playVideo?.()
    },
    now: () => player.current?.getCurrentTime?.() ?? 0,
    box, act, playing, ready, err, voice, mute, rate, go, pause, toggle,
    retry: () => setTryNo((n) => n + 1),
    how,
    setHow: (h) => (localStorage.setItem('pc-video-how', h), setHow(h)),
    setRate: (r) => (localStorage.setItem('pc-video-rate', r), setRate(r), player.current?.setPlaybackRate?.(r)),
  }
}

// ---------------------------------------------------------------- phần dùng chung
const ICON = {
  back: 'M15 5l-7 7 7 7',
  prev: 'M6 5v14M19 5L9 12l10 7z',
  next: 'M18 5v14M5 5l10 7-10 7z',
  play: 'M7 4l13 8-13 8z',
  pause: 'M8 5v14M16 5v14',
  save: 'M6 3h12v18l-6-4-6 4z',
  learn: 'M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2zM8 8h9M8 12h6', // cùng hình với mục Luyện câu ở thanh dưới
  set: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 4.5v5M7 14.5v5',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  close: 'M6 6l12 12M18 6L6 18',
  sound: 'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6',
}
const Icon = ({ d, fill, size = 20 }) =>
  h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: fill ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: d === 'more' ? 3 : 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, h('path', { d: ICON[d] }))
const Btn = ({ cls = '', ...p }) => h('button', { type: 'button', className: 'pcv-btn ' + cls, ...p }, p.children)
const IconBtn = ({ d, label, on, fill, onClick, ...p }) =>
  h('button', { type: 'button', className: 'pcv-ic' + (on ? ' on' : ''), 'aria-label': label, title: label, onClick: (e) => (e.stopPropagation(), onClick(e)), ...p }, h(Icon, { d, fill }))
const Chip = ({ on, ...p }) => h('button', { type: 'button', className: 'pcv-chip', 'aria-pressed': on, ...p }, p.children)
const Seg = ({ label, options, value, onChange }) =>
  h('div', { className: 'pcv-set' }, h('span', { className: 'pcv-lab' }, label), h('div', { className: 'pcv-seg', role: 'group', 'aria-label': label }, options.map(([k, text]) => h('button', { key: String(k), type: 'button', 'aria-pressed': value === k, onClick: () => onChange(k) }, text))))
const Switch = ({ label, on, onClick }) => h('div', { className: 'pcv-opt' }, h('span', null, label), h('button', { type: 'button', role: 'switch', 'aria-checked': on, 'aria-label': label, className: 'pcv-sw', onClick }, h('span', null)))
const num = (x) => String(x).replace('.', ',')

function Sheet({ title, onClose, children }) {
  const box = useRef(null)
  useEffect(() => {
    const before = document.activeElement
    box.current?.focus({ preventScroll: true })
    const key = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', key)
    return () => {
      removeEventListener('keydown', key)
      before?.focus?.({ preventScroll: true })
    }
  }, [])
  return h(
    React.Fragment,
    null,
    h('div', { className: 'pcv-dim', onClick: onClose }),
    h(
      'div',
      { className: 'pcv-sheet pcv-grid', role: 'dialog', 'aria-modal': true, 'aria-label': title, tabIndex: -1, ref: box, style: { outline: 'none' } },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '-6px -8px 0 0' } }, h('span', { className: 'pcv-h2' }, title), h(IconBtn, { d: 'close', label: 'Đóng', onClick: onClose })),
      children,
    ),
  )
}

function Words({ toks, onWord, big, marks }) {
  return h(
    'div',
    { className: 'pinyin pcv-py' + (big ? ' big' : '') },
    toks.map((t, i) =>
      h(
        React.Fragment,
        { key: i },
        h('span', { className: marks ? (marks[i] ? 'pcv-ok' : 'pcv-no') : t.hz && onWord ? 'pcv-w' : '', ...(t.hz && onWord && { role: 'button', tabIndex: 0, onClick: (e) => (e.stopPropagation(), onWord(t)), onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), e.stopPropagation(), onWord(t)) }) }, t.py),
        t.end + ' ',
      ),
    ),
  )
}

// ---------------------------------------------------------------- màn danh sách + thêm bài
const todoOf = (l) => {
  if (!l.moi) return ''
  const a = l.lines.filter((x) => x.about).length
  const b = l.lines.filter((x) => !x.nguoi).length
  return [a && `Còn ${a} câu mốc giờ ước chừng.`, b && `${b} câu nghĩa do máy dịch.`].filter(Boolean).join(' ')
}
/** Mở thử video bằng đúng trình phát của app: biết ngay video bị gỡ hoặc kênh cấm phát, trước khi soạn bài. */
function VideoCheck({ id, onResult }) {
  const box = useRef(null)
  const [state, setState] = useState({ id })
  useEffect(() => {
    let dead = false
    let p = null
    const put = (x) => !dead && (setState(x), onResult(x))
    onResult(null)
    loadYouTube()
      .then((YT) => {
        if (dead) return
        const el = document.createElement('div')
        box.current.replaceChildren(el)
        p = new YT.Player(el, {
          videoId: id,
          host: 'https://www.youtube-nocookie.com',
          playerVars: { playsinline: 1, rel: 0, hl: 'vi', origin: location.origin },
          events: {
            onReady: () => put({ id, ok: true, len: p.getDuration?.() || 0 }),
            onError: (e) => put({ id, bad: GONE.has(e.data) ? 'Video này không phát được trong app: đã bị gỡ, hoặc kênh không cho phát ngoài YouTube. Chọn video khác.' : YT_ERR[e.data] || 'Video báo lỗi. Chọn video khác.' }),
          },
        })
      })
      .catch(() => {})
    return () => {
      dead = true
      try {
        p?.destroy()
      } catch {}
    }
  }, [])
  return h('div', { className: 'pcv-set' }, h('div', { className: 'pcv-video', ref: box, style: state.bad ? { display: 'none' } : { width: '100%', maxWidth: 300, margin: 0 } }), h('span', { className: state.bad ? 'pcv-err' : 'pcv-sub', role: 'status' }, state.bad || (state.ok ? 'Bấm phát thử để chắc video chạy được trong app.' : 'Đang kiểm tra video…')))
}

// Cài và dùng nút "Lấy phụ đề" trên thanh dấu trang (chỉ trình duyệt máy tính)
const GRABBED = 'pc-nut-phu-de'
// trang tìm kiếm YouTube với bộ lọc "Phụ đề" bật sẵn
const FIND = 'https://www.youtube.com/results?search_query=' + encodeURIComponent('HSK 1 听力') + '&sp=EgIoAQ%253D%253D'
function GrabHelp({ id }) {
  const [again, setAgain] = useState(false)
  const [tip, setTip] = useState(false)
  const has = localStorage.getItem(GRABBED) && !again
  const link = useRef(null)
  useEffect(() => {
    // React không cho đặt địa chỉ javascript: nên gắn thẳng vào thẻ
    link.current?.setAttribute('href', grabLink(new URL('./', location.href).href))
  }, [has])
  if (!matchMedia('(pointer:fine)').matches) return h('div', { className: 'pcv-sub' }, 'Lấy phụ đề tự động cần làm trên máy tính. Bài tạo xong sẽ tự có trên điện thoại.')
  const mac = /Mac/.test(navigator.platform)
  const open = h('a', { href: id ? `https://www.youtube.com/watch?v=${id}` : FIND, target: '_blank', rel: 'noreferrer', className: 'pcv-btn sm' }, id ? 'Mở video trên YouTube' : 'Mở YouTube')
  if (has)
    return h(
      'div',
      { className: 'pcv-set' },
      h('div', { className: 'pcv-lab' }, 'Lấy phụ đề tự động'),
      h('div', { className: 'pcv-sub' }, 'Mở video trên YouTube, bấm “Lấy phụ đề” trên thanh dấu trang. Nút sẽ phát lướt video (tắt tiếng, tốc độ 2x) để canh giờ từng câu theo giọng nói, rồi tự mở lại app với phụ đề điền sẵn.'),
      h('div', { className: 'pcv-row' }, open, h('button', { type: 'button', className: 'pcv-btn sm line', onClick: () => setAgain(true) }, 'Cài lại nút')),
    )
  return h(
    'div',
    { className: 'pcv-set' },
    h('div', { className: 'pcv-lab' }, 'Lấy phụ đề tự động'),
    h('div', { className: 'pcv-sub' }, `Làm một lần: kéo nút xanh dưới đây lên thanh dấu trang của trình duyệt. Không thấy thanh đó thì bấm ${mac ? '⌘ Shift B' : 'Ctrl Shift B'}.`),
    h(
      'div',
      { className: 'pcv-row' },
      h('a', { ref: link, className: 'pcv-btn sm main', draggable: true, style: { cursor: 'grab' }, onClick: (e) => (e.preventDefault(), setTip(true)) }, 'Lấy phụ đề'),
      open,
    ),
    h('div', { className: 'pcv-sub', role: tip ? 'alert' : undefined }, tip ? 'Nút này để kéo, không bấm ở đây. Giữ chuột rồi kéo lên thanh dấu trang.' : 'Sau đó mở video trên YouTube và bấm “Lấy phụ đề” trên thanh dấu trang.'),
  )
}

function Home() {
  const nav = useNavigate()
  const { settings } = useSettings()
  const [list, setList] = useState(null)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ url: '', title: '', text: '', textVi: '', level: 1 })
  const sound = useRef(null) // { zh, tieng }: đường tiếng đi kèm phụ đề do nút gửi sang
  const [auto, setAuto] = useState(false) // phụ đề do nút "Lấy phụ đề" gửi sang
  const [byHand, setByHand] = useState(false)
  const [check, setCheck] = useState(null) // video có phát được trong app không: { id, ok, len } | { id, bad }
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)
  const [ask, setAsk] = useState(null)
  const [level, setLevel] = useState(0)
  const [pool, setPool] = useState(sharedCache)
  const [wait, setWait] = useState(null) // mã bài đang mở hoặc đang chia sẻ
  const [msg, setMsg] = useState(null)
  const loadPool = () =>
    askServer('list').then((x) => {
      localStorage.setItem(SHARED, JSON.stringify(x))
      setPool(x)
    })
  useEffect(() => {
    loadPool().catch(() => {})
    // máy chưa có từ điển (4,8 MB qua mạng): tải sẵn khi người học còn đang chọn bài; chỉ tải, chưa nạp
    const url = './data/dict.json'
    const early = setTimeout(async () => {
      if (!(await caches.match(url).catch(() => 1))) fetch(url).then((r) => r.arrayBuffer()).catch(() => {})
    }, 1500)
    return () => clearTimeout(early)
  }, [])
  const openShared = async (id) => {
    if (wait) return
    setWait(id)
    setMsg(null)
    try {
      // máy khác của bạn có thể đã học bài này: kéo tiến độ về trước
      if (!(await getLesson(id))) await window.PCSync?.syncOnce({ pullOnly: true }).catch(() => {})
      if (!(await getLesson(id))) {
        const { lesson } = await askServer('get', { id })
        await putLesson({ ...lesson, at: Date.now(), openedAt: Date.now(), done: {}, last: 0 })
      }
      nav('/listen/video/' + id)
    } catch (e) {
      setMsg(e.auth ? 'Phiên đăng nhập đã hết hạn. Đăng nhập lại để mở bài.' : e.status === 404 ? 'Bài này không còn được chia sẻ.' : 'Chưa mở được bài. Kiểm tra mạng rồi thử lại.')
      if (e.status === 404) loadPool().catch(() => {})
    } finally {
      setWait(null)
    }
  }
  const share = async (l, on) => {
    if (wait) return
    if (on && l.lines.some((x) => !x.vi)) return setMsg('Bài còn câu chưa có nghĩa. Mở bài, chờ dịch xong rồi chia sẻ.')
    setWait(l.id)
    setMsg(null)
    try {
      const { id, title, level, offset, lines } = l
      await askServer(on ? 'share' : 'unshare', on ? { lesson: { id, title, level, offset, lines } } : { id })
      await loadPool()
      setAsk(null)
      setMsg(on ? `Đã chia sẻ “${title}”. Ai dùng app cũng học được.` : `Đã ngừng chia sẻ “${title}”. Người đã mở bài vẫn giữ bài của họ.`)
    } catch (e) {
      setMsg(e.auth ? 'Phiên đăng nhập đã hết hạn. Đăng nhập lại rồi thử tiếp.' : e.info || 'Chưa làm được. Kiểm tra mạng rồi thử lại.')
    } finally {
      setWait(null)
    }
  }
  const form = useRef(null)
  const load = () => listLessons().then((x) => (setList(x), x))
  useEffect(() => {
    load().catch(() => setList([]))
  }, [])
  const set = (k) => (e) => {
    setErr(null)
    setF((o) => ({ ...o, [k]: e.target.value }))
  }
  const pair = useMemo(() => (f.text.trim() && f.textVi.trim() && viCues(f.textVi).length ? pairVi(f.text, f.textVi) : null), [f.text, f.textVi])
  const preview = useMemo(() => pair?.lines || (f.text.trim() ? parseTranscript(f.text) : null), [f.text, pair])
  const own = pair ? pair.vi : f.textVi.trim() ? (viCues(f.textVi).length ? [] : null) : []
  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 2e6) return setErr('Tệp phụ đề quá lớn.')
    const text = await file.text()
    setErr(null)
    setF((o) => ({ ...o, text }))
  }
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const id = youtubeId(f.url)
    if (!id) return setErr('Link YouTube chưa đúng. Ví dụ: https://www.youtube.com/watch?v=…')
    if (check?.id === id && check.bad) return setErr(check.bad)
    if (own === null) return setErr('Ô nghĩa tiếng Việt chưa đúng: không thấy chữ Việt kèm mốc giờ. Dán lại, hoặc để trống để máy dịch.')
    if (!f.text.trim()) return setErr('Chưa có phụ đề. Bấm “Lấy phụ đề” trên trang YouTube, hoặc dán bằng tay.')
    if (!preview?.length)
      return setErr(CJK.test(f.text) ? 'Phụ đề thiếu mốc giờ (0:04, 0:17…). Trên YouTube, mở bản chép lời có hiện mốc giờ rồi sao chép lại.' : 'Phụ đề này không có chữ Trung. Có thể YouTube đang hiện bản chép lời tiếng Việt hoặc tiếng Anh; hãy chọn video khác hoặc dùng tệp .srt tiếng Trung.')
    if (check?.id === id && check.len && preview[preview.length - 1].s > check.len + 2) return setErr('Phụ đề dài hơn video. Có thể bạn dán nhầm phụ đề của video khác.')
    if (preview.length > MAX_LINES) return setErr(`Bài dài quá (${preview.length} câu). Chọn video dưới ${MAX_LINES} câu.`)
    setBusy(true)
    try {
      if (await getLesson(id)) return setErr(['Bạn đã có bài này rồi. ', h(Link, { key: 'l', to: '/listen/video/' + id, className: 'underline' }, 'Mở bài')])
      await kit.loadSimp()
      if (kit.simp('說') !== '说') return setErr('Chưa tải được dữ liệu chữ Trung. Kiểm tra mạng rồi bấm lại.')
      let title = f.title.trim().slice(0, 60)
      if (CJK.test(title)) title = (await kit.toVi(kit.simp(title), settings.standard).catch(() => null))?.text?.slice(0, 60) || ''
      if (CJK.test(title)) title = ''
      // phụ đề còn nguyên như lúc lấy thì đặt mốc theo giọng nói; câu nào tiếng không rõ vẫn ghi là ước chừng
      const db = sound.current?.zh === f.text ? readSound(sound.current.tieng) : null
      const heard = db && align(preview, db)
      const timed = heard ? preview.map((x, i) => ({ ...x, s: heard[i].s, e: Math.max(heard[i].e, heard[i].s + 0.4), about: !heard[i].sure })) : preview
      const lesson = {
        id,
        title: title || 'Bài ' + new Date().toLocaleDateString('vi-VN'),
        autoTitle: !title,
        level: +f.level,
        moi: true, // bài tự thêm: nhắc kiểm mốc giờ, nghĩa trước khi chia sẻ
        at: Date.now(),
        openedAt: Date.now(),
        offset: 0,
        lines: timed.map((x, i) => ({ s: +x.s.toFixed(2), e: +x.e.toFixed(2), hz: kit.simp(x.hz), vi: cleanVi(own[i] || ''), ...(own[i] && { nguoi: true }), ...(x.about && { about: true }) })),
        done: {},
        last: 0,
      }
      if (new Blob([JSON.stringify(lesson)]).size * 1.6 > MAX_BYTES) return setErr('Phụ đề dài quá. Chọn video ngắn hơn.')
      await putLesson(lesson)
      sessionStorage.removeItem('pc-phu-de')
      nav('/listen/video/' + id)
    } catch (x) {
      setErr('Chưa lưu được bài: ' + (x.message || x))
    } finally {
      setBusy(false)
    }
  }
  const show = (v) => {
    setErr(null)
    setAuto(false)
    if (v) setF({ url: 'https://www.youtube.com/watch?v=' + v.id, title: v.title, text: '', textVi: '', level: v.level })
    setOpen(true)
    setTimeout(() => form.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }
  // vừa từ YouTube sang: sync.js đã cất gói phụ đề (giữ tới khi tạo bài, để đăng nhập hay nhận bản mới không làm mất)
  useEffect(() => {
    const got = readGrab(sessionStorage.getItem('pc-phu-de'))
    if (!got) return sessionStorage.removeItem('pc-phu-de')
    localStorage.setItem(GRABBED, '1')
    show()
    setF({ url: 'https://www.youtube.com/watch?v=' + got.id, title: '', text: got.zh, textVi: got.vi, level: 1 })
    if (got.tieng) sound.current = { zh: got.zh, tieng: got.tieng }
    setAuto(true)
  }, [])
  const mine = new Set(list?.map((x) => x.id))
  const inPool = new Set(pool.lessons.map((x) => x.id))
  const ready = list ? pool.lessons.filter((v) => !mine.has(v.id)) : []
  // gợi ý chưa có phụ đề: chỉ người thêm bài (admin) mới cần thấy
  const ideas = list && pool.canShare ? SUGGEST.filter((v) => !mine.has(v.id) && !inPool.has(v.id)) : []
  const at = (k) => (list || []).filter((x) => x.level === k).length + [...ready, ...ideas].filter((x) => x.level === k).length
  const inLevel = (x) => !level || x.level === level
  const shown = list?.filter(inLevel)
  const fid = youtubeId(f.url)
  const thumb = (id) => h('img', { src: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`, alt: '', loading: 'lazy', className: 'pcv-thumb' })
  return h(
    'div',
    { className: 'pcv' },
    h(
      'div',
      { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 } },
      h('div', null, h('h1', { className: 'pcv-h1' }, 'Luyện nghe'), h('p', { className: 'pcv-sub' }, 'Học từng câu theo video, theo trình độ của bạn.')),
      !open && h(Btn, { cls: 'main sm', onClick: () => show() }, 'Thêm video'),
    ),
    open &&
      h(
        'form',
        { className: 'pcv-card pcv-grid', onSubmit: submit, ref: form, style: { scrollMarginTop: 72, gap: 16 } },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '-8px -10px -8px 0' } }, h('span', { className: 'pcv-h2' }, 'Thêm video'), h(IconBtn, { d: 'close', label: 'Đóng', onClick: () => (setOpen(false), setErr(null), setAuto(false), sessionStorage.removeItem('pc-phu-de')) })),
        h('label', { className: 'pcv-set' }, h('span', { className: 'pcv-lab' }, 'Link YouTube'), h('input', { className: 'pcv-in', value: f.url, onChange: (e) => (auto && (setAuto(false), sessionStorage.removeItem('pc-phu-de'), setF((o) => ({ ...o, text: '', textVi: '' }))), set('url')(e)), placeholder: 'https://www.youtube.com/watch?v=…', inputMode: 'url', autoCapitalize: 'none', autoCorrect: 'off' })),
        fid && h(VideoCheck, { key: fid, id: fid, onResult: setCheck }),
        auto
          ? h(
              'div',
              { className: 'pcv-set', role: 'status' },
              h('div', { className: 'pcv-lab' }, `Đã lấy ${preview?.length || 0} câu tiếng Trung.`),
              h('div', { className: 'pcv-sub' }, f.textVi ? `Có sẵn nghĩa tiếng Việt cho ${(own || []).filter(Boolean).length} câu. Câu còn lại máy dịch.` : 'Kênh không có phụ đề Việt. Máy sẽ dịch.'),
            )
          : h(GrabHelp, { id: fid }),
        h(
          'details',
          { className: 'pcv-grid', open: byHand, onToggle: (e) => setByHand(e.currentTarget.open) },
          h('summary', { className: 'pcv-lab', style: { cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center' } }, byHand ? 'Ẩn phần dán tay' : auto ? 'Xem hoặc sửa phụ đề' : 'Dán phụ đề bằng tay'),
          h('div', { className: 'pcv-grid', style: { gap: 16 } },
        h(
          'div',
          { className: 'pcv-set' },
          h('label', { htmlFor: 'pcv-text', className: 'pcv-lab' }, 'Phụ đề tiếng Trung'),
          h('div', { className: 'pcv-sub' }, fid ? 'Bấm nút dưới đây: YouTube mở ra bằng tiếng Trung. Bấm “…更多” dưới tên video, rồi “内容转文字”. Bôi đen cả bảng chữ hiện ra, sao chép và dán vào đây.' : 'Dán link YouTube ở trên trước.'),
          h('textarea', { id: 'pcv-text', className: 'pcv-in', rows: 4, value: f.text, onChange: set('text'), placeholder: '0:00 …\n0:04 …' }),
          h(
            'div',
            { className: 'pcv-row' },
            fid && h('a', { href: `https://www.youtube.com/watch?v=${fid}&hl=zh-CN&persist_hl=0`, target: '_blank', rel: 'noreferrer', className: 'pcv-btn sm' }, 'Mở bản tiếng Trung'),
            h('label', { className: 'pcv-btn sm', style: { cursor: 'pointer', position: 'relative' } }, 'Chọn tệp .srt, .vtt', h('input', { type: 'file', accept: '.srt,.vtt,.txt,text/plain', onChange: pick, 'aria-label': 'Chọn tệp phụ đề', style: { position: 'absolute', inset: 0, opacity: 0, width: '100%' } })),
          ),
          preview && !auto && h('span', { className: 'pcv-sub', role: 'status' }, preview.length ? `Đọc được ${preview.length} câu, dài ${fmt(preview[preview.length - 1].e)}.` : 'Chưa đọc được câu nào.'),
        ),
        h(
          'div',
          { className: 'pcv-set' },
          h('label', { htmlFor: 'pcv-text-vi', className: 'pcv-lab' }, 'Nghĩa tiếng Việt của kênh (nếu có)'),
          h('div', { className: 'pcv-sub' }, (fid ? 'Bấm nút dưới, mở “Bản chép lời”, sao chép và dán. ' : '') + 'Để trống thì máy dịch.'),
          h('textarea', { id: 'pcv-text-vi', className: 'pcv-in', rows: 3, value: f.textVi, onChange: set('textVi'), placeholder: '0:00 …\n0:04 …' }),
          fid && h('div', { className: 'pcv-row' }, h('a', { href: `https://www.youtube.com/watch?v=${fid}&hl=vi&persist_hl=0`, target: '_blank', rel: 'noreferrer', className: 'pcv-btn sm' }, 'Mở bản tiếng Việt')),
          f.textVi.trim() && h('span', { className: 'pcv-sub', role: 'status' }, own === null ? 'Đây chưa phải phụ đề tiếng Việt có mốc giờ.' : preview?.length ? `Ghép được nghĩa cho ${own.filter(Boolean).length}/${preview.length} câu. Câu còn lại máy dịch.` : 'Dán phụ đề tiếng Trung trước.'),
        ),
          ),
        ),
        h('label', { className: 'pcv-set' }, h('span', { className: 'pcv-lab' }, 'Tên bài'), h('input', { className: 'pcv-in', value: f.title, onChange: set('title'), maxLength: 60, placeholder: 'Để trống thì lấy tên video' })),
        h(Seg, { label: 'Trình độ', options: LEVELS.map((k) => [k, 'HSK ' + k]), value: +f.level, onChange: (k) => setF((o) => ({ ...o, level: k })) }),
        err && h('div', { className: 'pcv-err', role: 'alert' }, err),
        h('button', { type: 'submit', className: 'pcv-btn main', disabled: busy }, busy ? 'Đang tạo bài…' : 'Tạo bài học'),
      ),
    list && h('div', { className: 'pcv-chips', role: 'group', 'aria-label': 'Lọc theo trình độ' }, h(Chip, { on: !level, onClick: () => setLevel(0) }, 'Tất cả'), LEVELS.map((k) => h(Chip, { key: k, on: level === k, onClick: () => setLevel(k) }, 'HSK ' + k, at(k) > 0 && ` (${at(k)})`))),
    msg && h('div', { className: 'pcv-card pcv-sub', role: 'status' }, msg),
    !list && h('div', { className: 'pcv-sub' }, 'Đang tải…'),
    shown && !shown.length && !ready.some(inLevel) && !ideas.some(inLevel) && h('div', { className: 'pcv-card pcv-sub' }, 'Chưa có bài ở cấp này. Bấm “Thêm video” để thêm.'),
    shown?.map((l) => {
      const n = l.lines.length
      const heard = Math.min(n, l.done?.nghe?.length || 0)
      const days = l.days?.length || 0
      return h(
        'div',
        { key: l.id, className: 'pcv-card pcv-grid', style: { padding: 12 } },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 4 } },
          h(
            Link,
            { to: '/listen/video/' + l.id, style: { display: 'flex', gap: 12, alignItems: 'center', flex: 1, minWidth: 0 } },
            thumb(l.id),
            h('div', { style: { minWidth: 0 } }, h('div', { className: 'pcv-lab', style: { fontSize: 15 } }, l.title), h('div', { className: 'pcv-sub' }, `${l.level ? `HSK ${l.level} · ` : ''}${n} câu${pool.canShare && inPool.has(l.id) ? ' · Đang chia sẻ' : ''}`), h('div', { className: 'pcv-sub' }, heard ? `Đã nghe ${heard}/${n}${days > 1 ? ` · ${days} ngày học` : ''}` : 'Chưa học')),
          ),
          h(IconBtn, { d: 'more', label: 'Tùy chọn của bài ' + l.title, onClick: () => setAsk(ask === l.id ? null : l.id) }),
        ),
        h('div', { className: 'pcv-bar' }, h('div', { style: { width: (heard / n) * 100 + '%' } })),
        ask === l.id &&
          pool.canShare &&
          h(
            'div',
            { className: 'pcv-row' },
            todoOf(l) && h('span', { className: 'pcv-sub', style: { width: '100%' } }, todoOf(l) + ' Mở bài để kiểm lại trước khi chia sẻ.'),
            h(Btn, { cls: 'sm main', disabled: !!wait, onClick: () => share(l, true) }, wait === l.id ? 'Đang gửi…' : inPool.has(l.id) ? 'Cập nhật bản chia sẻ' : 'Cho mọi người cùng học'),
            inPool.has(l.id) && h(Btn, { cls: 'sm', disabled: !!wait, onClick: () => share(l, false) }, 'Ngừng chia sẻ'),
          ),
        ask === l.id && h('div', { className: 'pcv-grid', style: { gap: 8 } }, h('span', { className: 'pcv-sub' }, 'Xóa bài này? Câu và từ đã lưu trong Ôn tập vẫn giữ.'), h('div', { className: 'pcv-row' }, h(Btn, { cls: 'sm bad', onClick: () => removeLesson(l.id).then(load).then(() => setAsk(null)) }, 'Xóa bài'), h(Btn, { cls: 'sm', onClick: () => setAsk(null) }, 'Giữ lại'))),
      )
    }),
    ready.some(inLevel) && h('h2', { className: 'pcv-h2', style: { marginTop: 4 } }, 'Bài có sẵn'),
    ready.filter(inLevel).map((v) =>
      h(
        'div',
        { key: v.id, className: 'pcv-card', style: { display: 'flex', gap: 12, alignItems: 'center', padding: 12 } },
        thumb(v.id),
        h('div', { style: { minWidth: 0, flex: 1 } }, h('div', { className: 'pcv-lab', style: { fontSize: 15 } }, v.title), h('div', { className: 'pcv-sub' }, `HSK ${v.level} · ${v.n} câu · ${fmt(v.len)}`)),
        h(Btn, { cls: 'sm main', disabled: !!wait, 'aria-label': 'Học bài ' + v.title, onClick: () => openShared(v.id) }, wait === v.id ? 'Đang mở…' : 'Học'),
      ),
    ),
    ideas.some(inLevel) && h('h2', { className: 'pcv-h2', style: { marginTop: 4 } }, 'Video gợi ý, cần dán phụ đề'),
    ideas.filter(inLevel).map((v) =>
      h(
        'div',
        { key: v.id, className: 'pcv-card', style: { display: 'flex', gap: 12, alignItems: 'center', padding: 12 } },
        thumb(v.id),
        h('div', { style: { minWidth: 0, flex: 1 } }, h('div', { className: 'pcv-lab', style: { fontSize: 15 } }, v.title), h('div', { className: 'pcv-sub' }, `HSK ${v.level} · ${v.len}`), h('div', { className: 'pcv-sub' }, `Kênh ${v.by}`)),
        h(Btn, { cls: 'sm', onClick: () => show(v) }, 'Thêm'),
      ),
    ),
  )
}

// ---------------------------------------------------------------- màn học
const MODES = [
  ['nghe', 'Nghe'],
  ['viet', 'Viết'],
  ['noi', 'Nói'],
  ['nho', 'Nhớ'],
  ['tu', 'Từ vựng'],
]
const HOW = [
  ['step', 'Từng câu'],
  ['loop', 'Lặp câu'],
  ['flow', 'Liền mạch'],
  ['all', 'Lặp bài'],
]
const VIEW = { py: true, vi: 'all', blur: false, size: 1, scroll: true }
function useView() {
  const [v, set] = useState(() => {
    try {
      return { ...VIEW, ...JSON.parse(localStorage.getItem('pc-video-view')) }
    } catch {
      return VIEW
    }
  })
  const put = (part) =>
    set((o) => {
      const n = { ...o, ...part }
      localStorage.setItem('pc-video-view', JSON.stringify(n))
      return n
    })
  return [v, put]
}
const BACK = 'pc-video-back' // chế độ đang học trước khi sang Luyện câu

// Từ của từng bài được cất riêng, nên lần sau mở bài không phải nạp cả từ điển 12 MB.
// Đổi data/dict.json hoặc cách dictFor chọn từ thì tăng số trong tên kho.
const WORDS = 'pc-bai-tu-v1'
async function lessonDict(lesson) {
  const text = lesson.lines.map((l) => l.hz).join('')
  let n = 5381
  for (let i = 0; i < text.length; i++) n = (Math.imul(n, 33) ^ text.charCodeAt(i)) >>> 0
  const url = new URL(`./__pc/tu/${lesson.id}-${text.length}-${n}`, location.href).href
  const box = await caches.open(WORDS).catch(() => null)
  const hit = await box?.match(url).then((r) => r?.json()).catch(() => null)
  if (hit?.x?.length) return hit
  const all = await kit.loadDict()
  if (!all) return null
  const own = dictFor(all, text)
  box?.put(url, new Response(JSON.stringify(own))).catch(() => {})
  return own
}

function LessonGate({ id }) {
  const [st, setSt] = useState(null)
  const [no, setNo] = useState(0)
  useEffect(() => {
    let live = true
    setSt(null)
    const got = getLesson(id)
    Promise.all([got, got.then((l) => (l ? lessonDict(l) : null)), kit.loadSimp(), getLibrary()])
      .then(([lesson, dict, , lib]) => live && setSt({ lesson, dict, lib }))
      .catch((e) => live && setSt({ err: e.message || String(e) }))
    return () => (live = false)
  }, [id, no])
  if (st?.lesson && st.dict) return h(Lesson, { first: st.lesson, dict: st.dict, lib: st.lib })
  const msg = !st ? null : st.err ? 'Chưa mở được bài: ' + st.err : !st.lesson ? 'Không có bài này trên máy. Nếu bạn thêm ở máy khác, chờ đồng bộ xong rồi mở lại.' : 'Chưa tải được từ điển. Kiểm tra mạng rồi bấm Thử lại.'
  return h('div', { className: 'pcv' }, h(Link, { to: '/listen', className: 'pcv-lab', style: { minHeight: 44, display: 'inline-flex', alignItems: 'center' } }, h(Icon, { d: 'back' }), 'Luyện nghe'), msg ? h('div', { className: 'pcv-err' }, msg, ' ', h(Btn, { cls: 'sm', onClick: () => setNo((n) => n + 1) }, 'Thử lại')) : h('div', { className: 'pcv-sub' }, 'Đang mở bài…'))
}

function Lesson({ first, dict, lib }) {
  const id = first.id
  const nav = useNavigate()
  const { settings } = useSettings()
  const std = settings.standard
  const [title, setTitle] = useState(first.title)
  const [lines, setLines] = useState(first.lines)
  const [offset, setOffset] = useState(first.offset || 0)
  const [done, setDone] = useState(first.done || {})
  const [mode, setMode] = useState(() => {
    try {
      const b = JSON.parse(sessionStorage.getItem(BACK))
      sessionStorage.removeItem(BACK)
      if (b?.id === id) return b.mode
    } catch {}
    return 'nghe'
  })
  const [view, setView] = useView()
  const [saved, setSaved] = useState(() => new Set(lib.map((x) => x.id)))
  const [inDeck, setInDeck] = useState(() => lib.some((x) => x.tags?.includes(deckTag(first))))
  const [sheet, setSheet] = useState(null) // { word } | { edit: số câu } | { set: true }
  const [note, setNote] = useState(null)
  const [tr, setTr] = useState({ on: false, err: null, no: 0 })
  const read = useMemo(() => {
    const read = makeReader(dict, first.lines.map((l) => l.hz).join(''), std)
    return first.lines.map((l) => tokenize(l.hz, read))
  }, [first, std])
  // g: nghĩa của từ trong đúng câu này, chọn theo bản dịch cả câu
  const toks = useMemo(() => read.map((L, k) => L.map((t, j) => {
    if (!t.hz) return t
    const { text, hit } = gloss(L, j, lines[k]?.vi)
    return { ...t, g: text, guess: !hit && !!lines[k]?.vi && !!text && text[0] !== '(' }
  })), [read, lines])

  // tiến độ: gom lại, ghi sau 1,5 giây hoặc khi rời màn
  const pend = useRef({ done, last: first.last || 0, dirty: false, t: 0 }).current
  const flush = () => {
    clearTimeout(pend.t)
    if (!pend.dirty) return
    pend.dirty = false
    const { done, last } = pend
    return patchLesson(id, (v) => ({ ...v, done: mergeDone(v.done, done), last, openedAt: Date.now() })).catch(() => (pend.dirty = true))
  }
  const later = () => {
    pend.dirty = true
    clearTimeout(pend.t)
    pend.t = setTimeout(flush, 1500)
  }
  const mark = (m, i) => {
    const list = pend.done[m] || []
    if (list.includes(i)) return
    pend.done = { ...pend.done, [m]: [...list, i] }
    setDone(pend.done)
    later()
  }
  const restart = (m) => {
    pend.done = { ...pend.done, [m]: [], vong: (pend.done.vong || 0) + 1 } // máy khác cũng biết là đã bắt đầu vòng mới
    setDone(pend.done)
    later()
  }

  // thanh video dính trên cùng: lấy đúng màu nền của trang
  const root = useRef(null)
  useEffect(() => {
    const paint = () => {
      for (let el = root.current?.parentElement; el; el = el.parentElement) {
        const c = getComputedStyle(el).backgroundColor
        if (c && c !== 'transparent' && !/,\s*0\)|\/\s*0\)/.test(c)) return root.current.style.setProperty('--pg', c)
      }
    }
    paint()
    const watch = new MutationObserver(() => setTimeout(paint, 250))
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => watch.disconnect()
  }, [])

  const v = useVideo({
    std,
    id,
    lines,
    offset,
    start: Math.min(first.last || 0, first.lines.length - 1),
    stopEach: mode !== 'nghe',
    onHeard: (i) => mark('nghe', i),
    onTitle: async (t) => {
      if (!first.autoTitle || !t) return
      first.autoTitle = false
      const head = t.split(/\s*[|｜]\s*/)[0] // bỏ phần tên loạt bài của kênh
      if (head.length > 2) t = head
      if (CJK.test(t)) t = (await kit.toVi(kit.simp(t), std).catch(() => null))?.text
      if (!t || CJK.test(t)) return
      t = [...t.trim()].slice(0, 60).join('')
      setTitle(t)
      patchLesson(id, (x) => ({ ...x, title: t, autoTitle: false })).catch(() => {})
    },
  })
  useEffect(() => {
    if (pend.last === v.act) return
    pend.last = v.act
    later()
  }, [v.act])
  useEffect(() => {
    const today = new Date().toLocaleDateString('sv-SE')
    patchLesson(id, (x) => ({ ...x, openedAt: Date.now(), days: [...new Set([...(x.days || []), today])] })).catch(() => {})
    const hide = () => flush()
    addEventListener('pagehide', hide)
    document.addEventListener('visibilitychange', hide)
    return () => {
      removeEventListener('pagehide', hide)
      document.removeEventListener('visibilitychange', hide)
      flush()
    }
  }, [])

  // dịch nền từng câu (MyMemory trước, AI khi không được); dừng khi lỗi hai câu liền để không gọi vô ích
  useEffect(() => {
    let live = true
    const todo = lines.map((l, i) => i).filter((i) => !lines[i].vi)
    if (!todo.length) return
    const fresh = {}
    const store = () => {
      const part = { ...fresh }
      if (Object.keys(part).length) return patchLesson(id, (x) => ({ ...x, lines: x.lines.map((l, i) => (part[i] && !l.vi ? { ...l, vi: part[i] } : l)) })).catch(() => {})
    }
    ;(async () => {
      setTr((t) => ({ ...t, on: true, err: null }))
      let bad = 0
      let n = 0
      for (const i of todo) {
        if (!live) break
        try {
          // câu chỉ là một từ (再见, 谢谢): từ điển đúng hơn dịch máy
          const one = toks[i].length === 1 && toks[i][0].hz.length > 1 && gloss(toks[i], 0, '').text.replace(/[!.]+$/, '')
          const text = one ? one[0].toUpperCase() + one.slice(1) : cleanVi((await kit.toVi(lines[i].hz, std)).text)
          if (!text || CJK.test(text)) throw new Error('Chưa dịch được.')
          fresh[i] = text
          bad = 0
          if (live) setLines((L) => L.map((l, k) => (k === i && !l.vi ? { ...l, vi: text } : l)))
          if (++n % 8 === 0) await store()
        } catch (e) {
          if (++bad >= 2) {
            if (live) setTr((t) => ({ ...t, on: false, err: e.message === 'consent' ? 'Dịch online đang tắt trong Cài đặt.' : 'Kiểm tra mạng, hoặc hôm nay đã hết lượt dịch.' }))
            await store()
            return
          }
        }
      }
      await store()
      if (live) setTr((t) => ({ ...t, on: false }))
    })()
    return () => {
      live = false
      store()
    }
  }, [tr.no])
  const missing = lines.filter((l) => !l.vi).length
  const again = () => setTr((t) => ({ on: false, err: null, no: t.no + 1 }))

  const say = (hz) => {
    v.pause()
    speak(hz, 0.9, std).then((ok) => ok === false && setNote('Máy này chưa có giọng đọc tiếng Trung. Vào cài đặt giọng nói của máy để thêm.'))
  }
  const store = async (item) => {
    try {
      const got = await kit.save({ approximateAudio: false, source: 'video', tags: [deckTag({ title })], ...item })
      setSaved((s) => new Set(s).add(item.id))
      if (got?.tags?.includes(deckTag({ title }))) setInDeck(true)
      setNote(got?.tags?.includes(deckTag({ title })) ? 'Đã lưu vào bộ thẻ của bài này.' : 'Đã có sẵn trong kho, vẫn ở bộ thẻ cũ.')
    } catch (e) {
      setNote('Chưa lưu được: ' + (e.message || e))
    }
  }
  const lineId = (i) => 'u:' + bare(lines[i].hz)
  const saveLine = (i) => {
    if (saved.has(lineId(i))) return setNote('Câu này đã lưu. Muốn bỏ thì vào Ôn tập bấm Xóa.')
    if (!lines[i].vi) return setNote('Câu này chưa có nghĩa. Chờ dịch xong hoặc bấm “Sửa câu” rồi lưu.')
    return store({ id: lineId(i), py: pinyinOf(toks[i]), vi: lines[i].vi, hz: lines[i].hz, kind: 'sentence' })
  }
  const saveWord = (t) => (saved.has('u:' + t.hz) ? setNote('Từ này đã lưu.') : store({ id: 'u:' + t.hz, py: t.py.toLowerCase(), vi: t.g || shortVi(t.vi), hz: t.hz, kind: 'word' }))

  // sang Luyện câu với đúng chữ, đúng nghĩa của câu; thanh "Quay lại video" đưa về đúng câu, đúng chế độ
  const practice = async (list, vi) => {
    const zh = list.filter((t) => t.hz)
    if (!zh.length) return
    v.pause()
    const py = (t) => (t.hz.length > 1 && t.hz.endsWith('儿') && /[^eéěèē]r$/.test(t.py) ? t.py.slice(0, -1) + ' er' : t.py).replace(/’/g, "'")
    let q = zh.map((t) => py(t) + t.end.replace(/…/g, '.')).join(' ')
    q = q[0].toUpperCase() + q.slice(1)
    try {
      const hints = JSON.parse(sessionStorage.getItem('pc-hz-hints') || '{}')
      hints[q] = { hz: zh.map((t) => t.hz).join(''), vi, src: 'input' }
      sessionStorage.setItem('pc-hz-hints', JSON.stringify(hints))
      sessionStorage.setItem(BACK, JSON.stringify({ id, mode }))
    } catch {}
    await flush()
    showBackBar('‹ Quay lại video', '/listen/video/' + id)
    nav('/learn?q=' + encodeURIComponent(q))
  }
  const practiceLine = (i) => practice(toks[i], lines[i].vi)

  const setVi = (i, x) => {
    if (!x || x === lines[i].vi) return
    if (CJK.test(x)) return setNote('Nghĩa chỉ viết tiếng Việt, chưa lưu.')
    const old = lines[i].vi
    kit
      .getItem(lineId(i))
      .then(async (it) => it && it.vi === old && (await kit.openDb()).put('library', { ...it, vi: x })) // thẻ đã lưu theo nghĩa vừa sửa
      .catch(() => {})
    setLines((L) => L.map((l, k) => (k === i ? { ...l, vi: x, nguoi: true } : l)))
    patchLesson(id, (r) => ({ ...r, lines: r.lines.map((l, k) => (k === i ? { ...l, vi: x, nguoi: true, ed: Date.now() } : l)) })).catch(() => setNote('Chưa lưu được nghĩa mới.'))
  }
  // chỉnh chỗ bắt đầu của một câu (mốc ước chưa khớp); câu trước kết thúc đúng chỗ đó
  const nudge = (i, d) => {
    const lo = i ? lines[i - 1].s + 0.4 : 0
    const at = +Math.max(lo, Math.min(lines[i].e - 0.4, lines[i].s + d)).toFixed(2)
    const old = lines[i].s
    const now = Date.now()
    const fix = (L) => L.map((l, k) => (k === i ? { ...l, s: at, ed: now } : k === i - 1 && (l.e > at || Math.abs(l.e - old) < 0.05) ? { ...l, e: at, ed: now } : l))
    setLines(fix)
    patchLesson(id, (x) => ({ ...x, lines: fix(x.lines) })).catch(() => setNote('Chưa lưu được mốc giờ mới.'))
  }
  const [canh, setCanh] = useState(false)
  // marks[i] = giây bắt đầu câu i do người học chạm; câu trước kết thúc ở đó
  const saveTimes = (marks) => {
    const now = Date.now()
    const fix = (L) => {
      const out = L.map((l, k) => (marks[k] === undefined ? l : (({ about, ...x }) => ({ ...x, s: marks[k], ed: now }))(l)))
      return out.map((l, k) => {
        const next = out[k + 1]
        const e = next && (marks[k + 1] !== undefined || l.e > next.s) ? next.s : l.e
        return e === l.e && marks[k] === undefined ? l : { ...l, e: +Math.max(l.s + 0.4, e).toFixed(2), ed: now }
      })
    }
    setLines(fix)
    return patchLesson(id, (x) => ({ ...x, lines: fix(x.lines) })).then(() => setNote('Đã lưu mốc giờ mới.'), () => setNote('Chưa lưu được mốc giờ mới.'))
  }
  const rough = lines.filter((l) => l.about).length
  const shift = (d) => {
    const o = +Math.max(-10, Math.min(10, offset + d)).toFixed(1)
    setOffset(o)
    patchLesson(id, (x) => ({ ...x, offset: o, offsetAt: Date.now() })).catch(() => {})
  }
  useEffect(() => {
    if (!note) return
    const t = setTimeout(() => setNote(null), 3500)
    return () => clearTimeout(t)
  }, [note])

  const change = (m) => {
    v.pause()
    setSheet(null)
    setMode(m)
  }
  const keys = useRef(null)
  keys.current = (e) => {
    if (sheet || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName)) return
    const f = { ' ': v.toggle, arrowleft: () => v.go(v.act - 1), arrowright: () => v.go(v.act + 1), r: () => v.setHow(v.how === 'loop' ? 'step' : 'loop') }[e.key.toLowerCase()]
    if (f) (e.preventDefault(), f())
  }
  useEffect(() => {
    const f = (e) => keys.current(e)
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])

  const i = v.act
  const n = lines.length
  const setWord = (word) => (v.pause(), setSheet({ word }))
  const ctx = { v, i, n, lines, toks, done, mark, restart, saved, lineId, saveLine, saveWord, practiceLine, say, setWord, view, edit: (k) => (v.pause(), setSheet({ edit: k })) }
  const Body = { nghe: Listen, viet: Dictation, noi: Speaking, nho: Recall, tu: Vocabulary }[mode]
  const count = (m) => Math.min(n, (done[m] || []).length)
  const nextMode = MODES.find(([m]) => m !== 'tu' && m !== mode && count(m) < n)
  const finished = mode !== 'tu' && mode !== 'nho' && count(mode) === n
  const howAt = HOW.findIndex(([k]) => k === v.how)
  return h(
    'div',
    { className: 'pcv', ref: root, style: { '--k': view.size } },
    h('div', { className: 'pcv-head' }, h(Link, { to: '/listen', className: 'pcv-ic', 'aria-label': 'Về danh sách bài' }, h(Icon, { d: 'back' })), h('h1', null, title), h(IconBtn, { d: 'set', label: 'Cài đặt bài học', onClick: () => setSheet({ set: true }) })),
    h(
      'div',
      { className: 'pcv-stick' },
      h('div', { className: 'pcv-video', ref: v.box, style: v.voice ? { display: 'none' } : null }),
      v.voice &&
        h('div', { className: 'pcv-card pcv-grid', role: 'status', style: { padding: 12, gap: 8 } }, h('span', { className: 'pcv-lab' }, 'Video này không còn phát được'), h('span', { className: 'pcv-sub' }, v.mute ? 'Máy này cũng chưa có giọng đọc tiếng Trung. Vào cài đặt giọng nói của máy để thêm, rồi bấm Phát.' : 'Video đã bị gỡ, hoặc chủ kênh không cho phát ngoài YouTube. Bạn vẫn học được cả bài: bấm Phát để nghe giọng máy đọc từng câu.'), h('div', { className: 'pcv-row' }, h(Btn, { cls: 'sm', onClick: v.retry }, 'Thử lại video'))),
      v.err && h('div', { className: 'pcv-err', role: 'alert', style: { marginTop: 8 } }, v.err, h('div', { className: 'pcv-row', style: { marginTop: 8 } }, h(Btn, { cls: 'sm', onClick: v.retry }, 'Thử lại'), h('a', { href: 'https://www.youtube.com/watch?v=' + id, target: '_blank', rel: 'noreferrer', className: 'pcv-btn sm' }, 'Mở trên YouTube'))),
      !canh && h(
        'div',
        { className: 'pcv-ctl', role: 'toolbar', 'aria-label': 'Điều khiển video' },
        h(Btn, { 'aria-label': 'Câu trước', disabled: !v.ready || i === 0, onClick: () => v.go(i - 1) }, h(Icon, { d: 'prev' })),
        h(Btn, { cls: 'main', 'aria-label': v.playing ? 'Tạm dừng' : 'Phát', disabled: !v.ready, onClick: v.toggle }, h(Icon, { d: v.playing ? 'pause' : 'play', fill: !v.playing })),
        h(Btn, { 'aria-label': 'Câu sau', disabled: !v.ready || i === n - 1, onClick: () => v.go(i + 1) }, h(Icon, { d: 'next' })),
        mode === 'nghe' && h(Btn, { cls: 'wide', 'aria-label': 'Kiểu phát: ' + HOW[howAt][1] + '. Bấm để đổi', onClick: () => v.setHow(HOW[(howAt + 1) % HOW.length][0]) }, HOW[howAt][1]),
        h(Btn, { 'aria-label': 'Tốc độ ' + num(v.rate) + ' lần. Bấm để đổi', onClick: () => v.setRate({ 1: 0.75, 0.75: 0.5, 0.5: 1.25, 1.25: 1 }[v.rate]) }, num(v.rate) + '×'),
      ),
    ),
    !canh && !v.err && !v.voice && !v.playing && v.ready && !count('nghe') && h('div', { className: 'pcv-sub' }, 'Nếu bấm Phát mà video chưa chạy, chạm thẳng vào video một lần.'),
    !canh && h(
      'div',
      { className: 'pcv-tabs', role: 'tablist' },
      MODES.map(([m, label]) => h('button', { key: m, type: 'button', role: 'tab', 'aria-selected': mode === m, onClick: () => change(m) }, label)),
    ),
    mode !== 'tu' && h('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, h('div', { className: 'pcv-bar', style: { flex: 1 } }, h('div', { style: { width: (count(mode) / n) * 100 + '%' } })), h('span', { className: 'pcv-sub' }, `${count(mode)}/${n} câu`)),
    h(Pin, { loai: 'xong', moi: true, xong: n > 0 && MODES.every(([m]) => m === 'tu' || count(m) === n), text: 'Bạn đã học xong cả bài!' }),
    finished && nextMode && h('div', { className: 'pcv-card', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 12 } }, h('span', { className: 'pcv-vi' }, 'Xong phần này. Nghe lại bài vài ngày liền sẽ nhớ lâu hơn.'), h(Btn, { cls: 'main sm', onClick: () => change(nextMode[0]) }, 'Sang ' + nextMode[1])),
    missing > 0 &&
      (tr.on
        ? h('div', { className: 'pcv-sub', role: 'status' }, `Đang dịch, còn ${missing} câu…`)
        : h('div', { className: tr.err ? 'pcv-err' : 'pcv-sub', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 } }, `Còn ${missing} câu chưa dịch. ${tr.err || ''}`, h(Btn, { cls: 'sm', onClick: again }, 'Dịch tiếp'))),
    first.moi && rough > 0 && !canh && !v.voice && h('div', { className: 'pcv-card', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 12 } }, h('span', { className: 'pcv-sub' }, `${rough} câu có mốc giờ ước chừng. Canh lại để video dừng đúng chỗ.`), h(Btn, { cls: 'sm', disabled: !v.ready, onClick: () => (v.pause(), setCanh(true)) }, 'Canh giờ')),
    canh ? h(Timing, { v, lines, toks, offset, onClose: (marks) => (v.free(null), setCanh(false), Object.keys(marks).length && saveTimes(marks)) }) : h(Body, { key: mode, ...ctx }),
    h('div', { className: 'pcv-row', style: { justifyContent: 'space-between' } }, inDeck && h(Link, { to: '/review?deck=' + encodeURIComponent('t:' + deckTag({ title }) + ':1'), className: 'pcv-btn sm line' }, 'Ôn thẻ của bài này'), h('span', { className: 'pcv-sub' }, BOOK.has(id) ? 'Pinyin do máy tạo.' : 'Pinyin và bản dịch do máy tạo.')),
    credit(id),
    sheet?.set &&
      h(
        Sheet,
        { title: 'Cài đặt bài học', onClose: () => setSheet(null) },
        h(Seg, { label: 'Kiểu phát', options: HOW, value: v.how, onChange: v.setHow }),
        h(Seg, { label: 'Tốc độ', options: [0.5, 0.75, 1, 1.25].map((r) => [r, num(r) + '×']), value: v.rate, onChange: v.setRate }),
        h(Seg, { label: 'Nghĩa tiếng Việt', options: [['all', 'Mọi câu'], ['now', 'Câu đang học'], ['off', 'Ẩn']], value: view.vi, onChange: (vi) => setView({ vi }) }),
        h(Seg, { label: 'Cỡ chữ', options: [[0.88, 'Nhỏ'], [1, 'Vừa'], [1.2, 'Lớn']], value: view.size, onChange: (size) => setView({ size }) }),
        h('div', null, h(Switch, { label: 'Hiện Pinyin', on: view.py, onClick: () => setView({ py: !view.py }) }), h(Switch, { label: 'Chế độ nghe (làm mờ chữ)', on: view.blur, onClick: () => setView({ blur: !view.blur }) }), h(Switch, { label: 'Tự cuộn theo câu', on: view.scroll, onClick: () => setView({ scroll: !view.scroll }) })),
        !v.voice && h('div', { className: 'pcv-opt' }, h('span', null, 'Canh giờ từng câu' + (rough ? ` (${rough} câu ước chừng)` : '')), h(Btn, { cls: 'sm', disabled: !v.ready, onClick: () => (setSheet(null), v.pause(), setCanh(true)) }, 'Bắt đầu')),
        h('div', { className: 'pcv-opt' }, h('span', null, 'Chữ lệch tiếng cả bài'), h('span', { className: 'pcv-row', style: { gap: 4, flexWrap: 'nowrap' } }, h(Btn, { cls: 'sm', 'aria-label': 'Chữ hiện sớm hơn', onClick: () => shift(-0.2) }, '−'), h('span', { style: { minWidth: 48, textAlign: 'center' } }, num(offset) + ' s'), h(Btn, { cls: 'sm', 'aria-label': 'Chữ hiện muộn hơn', onClick: () => shift(0.2) }, '+'))),
      ),
    sheet?.word &&
      h(
        Sheet,
        { key: sheet.word.hz, title: 'Nghĩa của từ', onClose: () => setSheet(null) },
        h('div', { className: 'pinyin pcv-py big' }, sheet.word.py),
        h('div', { className: 'pcv-vi' }, sheet.word.g || 'Từ điển chưa có nghĩa của từ này.'),
        sheet.word.guess && h('div', { className: 'pcv-sub' }, 'Nghĩa thường gặp, chưa khớp được với bản dịch của câu này.'),
        sheet.word.vi && h('div', { className: 'pcv-sub' }, 'Từ điển: ' + sheet.word.vi),
        h('div', { className: 'pcv-row' }, h(Btn, { onClick: () => say(sheet.word.hz) }, h(Icon, { d: 'sound' }), 'Nghe'), h(Btn, { onClick: () => practice([{ ...sheet.word, end: '' }], sheet.word.g || shortVi(sheet.word.vi)) }, h(Icon, { d: 'learn' }), 'Luyện câu'), h(Btn, { cls: 'main', disabled: !sheet.word.g || saved.has('u:' + sheet.word.hz), onClick: () => saveWord(sheet.word) }, saved.has('u:' + sheet.word.hz) ? 'Đã lưu' : 'Lưu từ')),
      ),
    sheet?.edit >= 0 && h(EditLine, { key: sheet.edit, k: sheet.edit, line: lines[sheet.edit], toks: toks[sheet.edit], v, nudge, setVi, onClose: () => setSheet(null) }),
    note && h('div', { className: 'pcv-toast', role: 'status' }, note),
  )
}

// ---- Canh giờ: video chạy thẳng, nghe câu mới bắt đầu thì chạm
const REACT = 0.25 // tay chạm trễ hơn tai chừng này giây
function Timing({ v, lines, toks, offset, onClose }) {
  const [k, setK] = useState(() => Math.max(0, lines.findIndex((l) => l.about)))
  const marks = useRef({}).current
  const run = (i) => {
    v.free((marks[i - 1] ?? lines[i - 1]?.s ?? lines[i].s - 3) + offset)
  }
  const tap = () => {
    if (!v.playing) return run(k) // video chưa chạy hoặc đang dừng: chạm lúc này không phải mốc giờ
    const lo = k ? (marks[k - 1] ?? lines[k - 1].s) + 0.4 : 0
    marks[k] = +Math.max(lo, v.now() - offset - REACT * v.rate).toFixed(2)
    if (k === lines.length - 1) return onClose(marks)
    setK(k + 1)
  }
  const back = () => {
    const i = Math.max(0, k - 1)
    delete marks[i]
    setK(i)
    run(i)
  }
  return h(
    'div',
    { className: 'pcv-card pcv-grid', style: { padding: 16, gap: 12 } },
    h('div', { className: 'pcv-sub' }, `Câu ${k + 1}/${lines.length}. Nghe câu này vừa bắt đầu thì chạm nút xanh. Nếu video chưa chạy, chạm thẳng vào video một lần.`),
    h(Words, { toks: toks[k], big: true }),
    h('div', { className: 'pcv-vi' }, lines[k].vi || '…'),
    h('button', { type: 'button', className: 'pcv-btn main', style: { minHeight: 72 }, onPointerDown: (e) => e.button === 0 && tap(), onClick: (e) => e.detail === 0 && tap() }, v.playing ? 'Câu này bắt đầu' : 'Phát video'),
    h('div', { className: 'pcv-row' }, h(Btn, { cls: 'sm', disabled: !k, onClick: back }, 'Làm lại câu trước'), h(Btn, { cls: 'sm', onClick: () => onClose(marks) }, Object.keys(marks).length ? 'Dừng và lưu' : 'Đóng')),
  )
}

function EditLine({ k, line, toks, v, nudge, setVi, onClose }) {
  const [text, setText] = useState(line.vi)
  return h(
    Sheet,
    { title: `Sửa câu ${k + 1}`, onClose },
    h(Words, { toks }),
    h('label', { className: 'pcv-set' }, h('span', { className: 'pcv-lab' }, 'Nghĩa tiếng Việt'), h('textarea', { className: 'pcv-in', rows: 2, maxLength: 300, value: text, onChange: (e) => setText(e.target.value) })),
    h(
      'div',
      { className: 'pcv-set' },
      h('span', { className: 'pcv-lab' }, `Chỗ bắt đầu câu: ${fmt(line.s)},${Math.floor((line.s % 1) * 10)}`),
      h('span', { className: 'pcv-sub' }, 'Nghe bị mất đầu câu thì bấm Sớm hơn; lẫn câu trước thì bấm Muộn hơn.'),
      h('div', { className: 'pcv-row' }, h(Btn, { cls: 'sm', onClick: () => nudge(k, -0.3) }, 'Sớm hơn'), h(Btn, { cls: 'sm', onClick: () => nudge(k, 0.3) }, 'Muộn hơn'), h(Btn, { cls: 'sm', disabled: !v.ready, onClick: () => v.go(k) }, h(Icon, { d: 'play', fill: true, size: 16 }), 'Nghe thử')),
    ),
    h(Btn, { cls: 'main', onClick: () => (setVi(k, text.trim()), onClose()) }, 'Xong'),
  )
}

const Acts = ({ i, saved, lineId, saveLine, practiceLine, column }) =>
  h('div', { className: 'pcv-acts', style: column ? { flexDirection: 'column' } : null }, h(IconBtn, { d: 'save', fill: saved.has(lineId(i)), on: saved.has(lineId(i)), label: saved.has(lineId(i)) ? 'Đã lưu vào thẻ ôn' : 'Lưu câu vào thẻ ôn', onClick: () => saveLine(i) }), h(IconBtn, { d: 'learn', label: 'Luyện câu này', onClick: () => practiceLine(i) }))

// ---- Nghe: lời thoại chạy theo video
function Listen(c) {
  const { v, i, lines, toks, setWord, view, edit } = c
  const box = useRef(null)
  const [peek, setPeek] = useState(-1)
  const seen = useRef(false)
  useEffect(() => {
    const el = box.current?.children[i]
    if (el && view.scroll) box.current.scrollTo({ top: el.offsetTop - box.current.clientHeight / 2 + el.clientHeight / 2, behavior: seen.current ? 'smooth' : 'instant' })
    seen.current = true
    setPeek(-1)
  }, [i])
  return h(
    'div',
    { className: 'pcv-list', ref: box },
    lines.map((l, k) => {
      const on = k === i
      const hide = view.blur && peek !== k
      const vi = view.vi === 'all' || (view.vi === 'now' && on)
      return h(
        'div',
        { key: k, className: 'pcv-line' + (on ? ' on' : ''), 'aria-current': on || undefined, onClick: () => (hide ? setPeek(k) : v.go(k)) },
        h('button', { type: 'button', className: 'pcv-time', 'aria-label': `Phát câu ${k + 1}`, onClick: (e) => (e.stopPropagation(), v.go(k)) }, fmt(l.s)),
        h(
          'div',
          { style: { flex: 1, minWidth: 0 } },
          h('div', { className: hide ? 'pcv-blur' : '', 'aria-hidden': hide || undefined }, (view.py || !vi) && h(Words, { toks: toks[k], onWord: hide ? null : setWord }), vi && h('div', { className: 'pcv-vi' }, l.vi || '…')),
          on && !hide && h('button', { type: 'button', className: 'pcv-link', onClick: (e) => (e.stopPropagation(), edit(k)) }, 'Sửa câu'),
        ),
        h(Acts, { ...c, i: k, column: true }),
      )
    }),
  )
}

const Head = (c) => h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginRight: -10 } }, h('span', { className: 'pcv-sub' }, `Câu ${c.i + 1}/${c.n}`), h(Acts, c))
const Hear = ({ v, i, text = 'Nghe câu' }) => h(Btn, { disabled: !v.ready, onClick: () => v.go(i) }, h(Icon, { d: 'sound' }), text)
const Foot = ({ v, i, n, children }) => h('div', { className: 'pcv-row' }, children, i < n - 1 && h(Btn, { cls: 'main', style: { marginLeft: 'auto' }, onClick: () => v.go(i + 1) }, 'Câu tiếp'))

// ---- Viết: nghe rồi gõ Pinyin không cần dấu
function Dictation(c) {
  const { v, i, toks, lines, mark, setWord } = c
  const [text, setText] = useState('')
  const [res, setRes] = useState(null)
  const input = useRef(null)
  useEffect(() => {
    setText('')
    setRes(null)
  }, [i])
  const check = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    const r = checkDictation(text, toks[i].map((t) => t.py))
    setRes(r)
    if (r.ok) mark('viet', i)
  }
  return h(
    'div',
    { className: 'pcv-card pcv-grid' },
    h(Head, c),
    h('div', { className: 'pcv-sub' }, 'Nghe rồi gõ Pinyin, không cần dấu. App chỉ so chữ, chưa so dấu thanh.'),
    h(Hear, c),
    h('form', { className: 'pcv-grid', onSubmit: check }, h('input', { ref: input, className: 'pcv-in pinyin', value: text, onChange: (e) => (setText(e.target.value), setRes(null)), placeholder: 'wo xiang he shui', 'aria-label': 'Gõ Pinyin nghe được', autoCapitalize: 'none', autoCorrect: 'off', autoComplete: 'off', spellCheck: false, enterKeyHint: 'done' }), !res && h('div', { className: 'pcv-row' }, h('button', { type: 'submit', className: 'pcv-btn main', style: { flex: 1 }, disabled: !text.trim() }, 'Kiểm tra'), h(Btn, { onClick: () => setRes({ ok: false, shown: true }) }, 'Xem đáp án'))),
    res &&
      h(
        'div',
        { className: 'pcv-grid', role: 'status' },
        !res.shown && h('b', { className: res.ok ? 'pcv-ok' : '' }, res.ok ? 'Đúng hết rồi!' : res.words.every(Boolean) ? 'Đủ các từ, nhưng bạn gõ thừa chữ.' : `Đúng ${res.words.filter(Boolean).length}/${res.words.length} từ. Nghe lại chỗ gạch chân.`),
        h(Words, { toks: toks[i], big: true, marks: res.shown ? null : res.words, onWord: setWord }),
        h('div', { className: 'pcv-vi' }, lines[i].vi),
        h(Foot, c, !res.ok && h(Btn, { onClick: () => (setText(''), setRes(null), input.current?.focus()) }, 'Viết lại')),
      ),
  )
}

// ---- Nói: nghe, đọc lại, dùng bộ chấm sẵn có của app
function Speaking(c) {
  const { v, i, toks, lines, done, mark, setWord } = c
  const zh = toks[i].filter((t) => t.hz)
  const ok = (done.noi || []).includes(i)
  return h(
    'div',
    { className: 'pcv-card pcv-grid' },
    h(Head, c),
    h(Words, { toks: toks[i], big: true, onWord: setWord }),
    h('div', { className: 'pcv-vi' }, lines[i].vi),
    h(Hear, c),
    zh.length > 0 && h('div', { onPointerDownCapture: v.pause }, h(PronCheck, { key: i, py: zh.map((t) => t.py + t.end).join(' '), hz: zh.map((t) => t.hz).join(''), title: 'Đọc lại câu này' })),
    h(Foot, c, h(Btn, { disabled: ok, onClick: () => mark('noi', i) }, ok ? 'Đã luyện' : 'Đánh dấu đã luyện')),
  )
}

// ---- Nhớ: nhìn nghĩa, tự nhớ câu; câu quên quay lại sau 3 câu
function Recall(c) {
  const { v, lines, toks, done, mark, restart, setWord } = c
  const left = (all) => lines.map((_, k) => k).filter((k) => lines[k].vi && (all || !(done.nho || []).includes(k)))
  const [q, setQ] = useState(() => left(false))
  const [open, setOpen] = useState(false)
  const k = q[0]
  if (k === undefined) {
    const wait = lines.filter((l) => !l.vi).length
    const more = left(false).length > 0 // vừa dịch xong thêm câu
    const any = left(true).length > 0
    return h(
      'div',
      { className: 'pcv-card pcv-grid' },
      h('b', null, more ? 'Có thêm câu vừa dịch xong.' : !any ? 'Chưa có câu nào dịch xong để ôn.' : wait ? 'Bạn đã nhớ các câu đã dịch.' : 'Bạn đã nhớ hết các câu của bài.'),
      wait > 0 && h('span', { className: 'pcv-sub' }, `Còn ${wait} câu chưa dịch nên chưa ôn được.`),
      (more || any) && h(Btn, { cls: 'main', onClick: () => (!more && restart('nho'), setQ(left(!more))) }, more ? 'Ôn tiếp' : 'Ôn lại từ đầu'),
    )
  }
  const rate = (good) => {
    v.pause()
    setOpen(false)
    if (good) (mark('nho', k), setQ(q.slice(1)))
    else setQ([...q.slice(1, 4), k, ...q.slice(4)])
  }
  return h(
    'div',
    { className: 'pcv-card pcv-grid' },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginRight: -10 } }, h('span', { className: 'pcv-sub' }, `Còn ${q.length} câu`), h(Acts, { ...c, i: k })),
    h('div', { style: { fontSize: 21, lineHeight: 1.45, fontWeight: 600 } }, lines[k].vi),
    open ? h(Words, { toks: toks[k], big: true, onWord: setWord }) : h('div', { className: 'pcv-sub' }, 'Nói câu này bằng tiếng Trung, rồi mở đáp án để so.'),
    h(Hear, { v, i: k, text: open ? 'Nghe lại' : 'Nghe gợi ý' }),
    open ? h('div', { className: 'pcv-row' }, h(Btn, { cls: 'bad', style: { flex: 1 }, onClick: () => rate(false) }, 'Quên'), h(Btn, { cls: 'main', style: { flex: 1 }, onClick: () => rate(true) }, 'Nhớ')) : h(Btn, { cls: 'main', onClick: () => setOpen(true) }, 'Hiện câu'),
  )
}

// ---- Từ vựng của bài
function Vocabulary({ v, toks, saved, saveWord, say, setWord }) {
  const words = useMemo(() => {
    const m = new Map()
    toks.forEach((L, k) =>
      L.forEach((t) => {
        if (!t.hz || !t.g) return
        const w = m.get(t.hz)
        if (w) w.n++, (w.by[t.g] = (w.by[t.g] || 0) + 1)
        else m.set(t.hz, { ...t, py: t.py.toLowerCase(), n: 1, k, by: { [t.g]: 1 } })
      }),
    )
    // từ gặp nhiều câu: lấy nghĩa dùng nhiều nhất trong bài
    return [...m.values()].map((w) => ({ ...w, g: Object.entries(w.by).sort((a, b) => b[1] - a[1])[0][0] }))
  }, [toks])
  if (!words.length) return h('div', { className: 'pcv-card' }, 'Bài này chưa tra được từ nào.')
  return h(
    React.Fragment,
    null,
    h('div', { className: 'pcv-sub' }, `${words.length} từ trong bài. Chạm vào từ để xem đủ nghĩa.`),
    h(
      'div',
      { className: 'pcv-list' },
      words.map((w) =>
        h(
          'div',
          { key: w.hz, className: 'pcv-line', style: { alignItems: 'center', padding: '10px 4px 10px 12px' }, onClick: () => setWord(w) },
          h('div', { style: { flex: 1, minWidth: 0 } }, h('div', { className: 'pinyin pcv-py' }, w.py, w.n > 1 && h('span', { className: 'pcv-sub' }, `  ${w.n} lần`)), h('div', { className: 'pcv-vi' }, w.g)),
          h('div', { className: 'pcv-acts' }, h(IconBtn, { d: 'sound', label: 'Nghe từ này', onClick: () => say(w.hz) }), h(IconBtn, { d: 'play', label: 'Nghe trong câu', disabled: !v.ready, onClick: () => v.go(w.k) }), h(IconBtn, { d: 'save', fill: saved.has('u:' + w.hz), on: saved.has('u:' + w.hz), label: saved.has('u:' + w.hz) ? 'Đã lưu' : 'Lưu từ vào thẻ ôn', onClick: () => saveWord(w) })),
        ),
      ),
    ),
  )
}

export default function VideoScreen() {
  useStyle()
  const m = location.hash.match(/^#\/listen\/video\/([\w-]{11})/)
  return m ? h(LessonGate, { key: m[1], id: m[1] }) : h(Home, { key: 'home' })
}
