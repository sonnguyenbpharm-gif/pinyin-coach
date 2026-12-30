// Gợi ý câu đã tìm: ô nhập ở Luyện câu nhớ những câu, từ người học đã tìm ra để luyện, lần sau chọn nhanh.
// Mỗi lần tìm là một bản ghi kv `tim:<khóa>` = {q, py, hz, vi, at} trong IndexedDB của app, nên tự tách và đồng bộ theo tài khoản.
// hz chỉ để mở lại đúng từ, không bao giờ hiện ra.
import { __pcKit as kit, gn as interop, hn as reactMod, Wt as jsxRuntime } from './index-Ctw_Wxtz.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useRef, useMemo } = React
const h = (type, props, ...kids) => {
  const { key, ...p } = props || {}
  if (kids.length) p.children = kids.length === 1 ? kids[0] : kids
  return kids.length > 1 ? J.jsxs(type, p, key) : J.jsx(type, p, key)
}

const KEY = 'tim:'
const MAX = 300
const HAN = /[\u3400-\u9fff]/

// ------------------------------------------------------------ so chữ
const low = (s) => (s || '').normalize('NFC').toLowerCase()
/** bỏ dấu Việt, dấu thanh, số thanh, dấu câu */
export const fold = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/([a-z:])[1-5](?![0-9])/g, '$1 ')
    .replace(/u:/g, 'u')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
const tight = (s) => fold(s).replace(/ /g, '')

/** 0 = khớp đầu, 1 = khớp đầu một từ, 2 = khớp ở giữa, -1 = không khớp */
export function rank(rec, text) {
  const Q = fold(text)
  if (!Q) return -1
  const raw = low(text).trim()
  const T = Q.replace(/ /g, '')
  let best = 9
  for (const f of [rec.vi, rec.q, rec.py]) {
    const F = fold(f)
    if (!F) continue
    let r = F.startsWith(Q) ? 0 : (' ' + F).includes(' ' + Q) ? 1 : Q.length > 1 && F.includes(Q) ? 2 : 9
    if (r === 9 && f === rec.py && T.length > 1) {
      const P = F.replace(/ /g, '')
      for (const t of [T, T.replace(/v/g, 'u')]) if (P.startsWith(t)) r = 0.2
    }
    if (r < 9 && !low(f).includes(raw)) r += 0.5 // gõ có dấu thì câu đúng dấu đứng trước
    best = Math.min(best, r)
  }
  return best === 9 ? -1 : best
}

// cùng Pinyin và cùng từ (hoặc một bên chưa rõ từ) là một câu
const same = (a, b) => low(a.py) === low(b.py) && (a.hz === b.hz || !a.hz || !b.hz)
export function pickList(all, text, current) {
  const out = []
  const add = (r, n) => {
    if (out.length < n && !out.some((x) => same(x, r))) out.push(r)
  }
  if (!text) {
    for (const r of all) if (!current || (low(r.py) !== low(current) && low(r.q) !== low(current))) add(r, 5)
    return out
  }
  const hit = all.map((r) => [rank(r, text), r]).filter(([n]) => n >= 0)
  hit.sort((a, b) => a[0] - b[0] || b[1].at - a[1].at)
  for (const [, r] of hit) add(r, 6)
  return out
}

// ------------------------------------------------------------ kho
async function load() {
  const db = await kit.openDb()
  const range = IDBKeyRange.bound(KEY, KEY + '\uffff')
  const [ks, vs] = await Promise.all([db.getAllKeys('kv', range), db.getAll('kv', range)])
  return ks.map((k, i) => ({ ...vs[i], k })).filter((v) => v.py).sort((a, b) => b.at - a.at)
}
async function drop(keys) {
  if (keys.includes(window.__pcTimCho?.k)) window.__pcTimCho = null // câu đang mở: đừng ghi lại câu vừa xóa
  const tx = (await kit.openDb()).transaction('kv', 'readwrite')
  for (const k of keys) tx.store.delete(k)
  await tx.done
}

const urlQ = (hash) => new URLSearchParams(hash.split('?')[1] || '').get('q')
let timer = 0
/**
 * Màn luyện vừa hiện một câu. Chỉ nhớ khi câu đó là kết quả của lần tìm đang chờ (__pcTimCho, đặt lúc gửi ô nhập),
 * không nhớ câu mở từ chủ đề, thẻ ôn hay nút quay lại.
 */
export function ghi({ hash, py, hz, vi, bad }) {
  const c = window.__pcTimCho
  if (!c || !py || bad || urlQ(hash) !== c.url) return
  clearTimeout(timer)
  timer = setTimeout(async () => {
    if (window.__pcTimCho !== c) return
    c.k ||= KEY + low(c.q).replace(/\s+/g, ' ').slice(0, 200) + (c.chon ? '|' + low(py) : '')
    c.at ||= Date.now()
    const v = { q: c.q.slice(0, 200), py, hz: hz || '', vi: vi || '', at: c.at, ...(c.chon ? { chon: 1 } : {}) }
    const s = JSON.stringify(v)
    if (c.luu === s) return
    c.luu = s
    try {
      await (await kit.openDb()).put('kv', v, c.k)
      const old = (await load()).slice(MAX)
      if (old.length) await drop(old.map((r) => r.k))
    } catch {}
  }, 300)
}

// ------------------------------------------------------------ bảng gợi ý
const CSS = `
.pct{--g:var(--color-brand-600,#15803d);--ln:#e2e8f0;--mut:#64748b;--txt:#0f172a;--bg:#fff;--soft:#f1f5f9;--red:#b91c1c;position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:30;background:var(--bg);color:var(--txt);border:1px solid var(--ln);border-radius:16px;box-shadow:0 10px 30px rgba(15,23,42,.14);max-height:min(56vh,380px);overflow-y:auto;overscroll-behavior:contain;padding:6px}
.dark .pct{--g:#22a350;--ln:#334155;--mut:#94a3b8;--txt:#f1f5f9;--bg:#0f172a;--soft:#1e293b;--red:#fca5a5;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.pct button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pct .hd{display:flex;align-items:center;justify-content:space-between;min-height:36px;padding:0 4px 0 10px;font-size:13px;color:var(--mut)}
.pct .hd button{min-height:44px;margin:-4px 0;padding:0 8px;font-size:13px;color:var(--mut)}
.pct .hd button.sure{color:var(--red);font-weight:600}
.pct .li{display:grid;grid-template-columns:minmax(0,1fr) 44px;align-items:center;border-radius:12px}
.pct .li.on{background:var(--soft)}
.pct .go{text-align:left;padding:7px 10px;min-height:48px;border-radius:12px;cursor:pointer}
.pct .py{font-size:17px;line-height:1.35;overflow-wrap:anywhere}
.pct .vi{font-size:13px;line-height:1.4;color:var(--mut);overflow-wrap:anywhere}
.pct .x{width:44px;height:44px;color:var(--mut);font-size:20px;line-height:1}
@media (hover:hover){.pct .li:hover{background:var(--soft)}.pct .x:hover,.pct .hd button:hover{color:var(--txt)}}
`
const sub = (r) => {
  const typed = r.q && !HAN.test(r.q) && tight(r.q) !== tight(r.py) && fold(r.q) !== fold(r.vi) ? r.q : ''
  return r.vi && typed ? `${r.vi} · đã gõ “${typed}”` : r.vi || typed
}

/** text: chữ đang có trong ô, value: câu đang mở, onPick(chữ): mở câu đó */
export default function DaTim({ text, value, onPick }) {
  const root = useRef(null)
  const [open, setOpen] = useState(false)
  const [all, setAll] = useState([])
  const [at, setAt] = useState(-1)
  const [sure, setSure] = useState(false)
  const typed = text.trim() && text !== value ? text : ''
  const list = useMemo(() => (open ? pickList(all, typed, value) : []), [open, all, typed, value])
  const show = open && list.length > 0
  const reload = () => load().then(setAll, () => {})

  const pick = (r) => {
    setOpen(false)
    root.current?.closest('form')?.querySelector('input')?.blur() // cất bàn phím điện thoại
    if (r.hz) kit.hint(r.py, r.hz, r.vi)
    const go = r.hz || r.chon ? r.py : r.q
    onPick(go)
    window.__pcTimCho = { q: r.q, url: go.trim(), k: r.k, chon: r.chon }
  }
  const remove = async (r) => {
    await drop(all.filter((x) => same(x, r)).map((x) => x.k)).catch(() => {})
    reload()
  }
  const clear = async () => {
    if (!sure) return setSure(true)
    await drop(all.map((x) => x.k)).catch(() => {})
    setSure(false)
    reload()
  }

  const live = useRef({})
  live.current = { show, list, at, pick }
  useEffect(() => {
    const form = root.current.closest('form')
    const input = form.querySelector('input')
    const box = input.parentElement
    const wake = () => {
      setOpen(true)
      reload()
    }
    const type = () => setOpen(true)
    const key = (e) => {
      const { show, list, at, pick } = live.current
      if (e.isComposing || e.keyCode === 229 || !show) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const n = list.length
        setAt(e.key === 'ArrowDown' ? (at + 1 >= n ? -1 : at + 1) : at < 0 ? n - 1 : at - 1)
      } else if (e.key === 'Enter' && list[at]) {
        e.preventDefault()
        pick(list[at])
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      }
    }
    const out = (e) => box.contains(e.target) || root.current?.contains(e.target) || setOpen(false)
    const left = (e) => e.relatedTarget && !form.contains(e.relatedTarget) && setOpen(false)
    const sent = () => setOpen(false)
    const on = [[input, 'focus', wake], [input, 'click', wake], [input, 'input', type], [input, 'keydown', key], [form, 'submit', sent], [form, 'focusout', left], [document, 'pointerdown', out]]
    for (const [t, n, f] of on) t.addEventListener(n, f)
    for (const [k, v] of [['role', 'combobox'], ['aria-autocomplete', 'list'], ['autocomplete', 'off']]) input.setAttribute(k, v)
    if (document.activeElement === input) wake() // đã chạm vào ô trước khi phần này tải xong
    return () => {
      for (const [t, n, f] of on) t.removeEventListener(n, f)
    }
  }, [])
  useEffect(() => {
    setAt(-1)
    setSure(false)
  }, [typed, open])
  useEffect(() => {
    const input = root.current.closest('form').querySelector('input')
    input.setAttribute('aria-expanded', String(show))
    show ? input.setAttribute('aria-controls', 'pc-da-tim') : input.removeAttribute('aria-controls')
    show && at >= 0 ? input.setAttribute('aria-activedescendant', 'pc-da-tim-' + at) : input.removeAttribute('aria-activedescendant')
    if (at >= 0) document.getElementById('pc-da-tim-' + at)?.scrollIntoView({ block: 'nearest' })
  }, [show, at])

  const keep = (e) => e.preventDefault() // bấm trong bảng không làm ô nhập mất con trỏ
  return h(
    'div',
    { ref: root },
    show &&
      h(
        'div',
        { className: 'pct', onMouseDown: keep },
        h('style', null, CSS),
        h(
          'div',
          { className: 'hd' },
          h('span', { id: 'pc-da-tim-ten' }, typed ? 'Câu bạn đã tìm' : 'Đã tìm gần đây'),
          !typed && h('button', { type: 'button', className: sure ? 'sure' : '', onClick: clear }, sure ? 'Bấm lần nữa để xóa hết' : 'Xóa hết'),
        ),
        h(
          'div',
          { role: 'listbox', id: 'pc-da-tim', 'aria-labelledby': 'pc-da-tim-ten' },
          ...list.map((r, i) =>
            h(
              'div',
              { key: r.k, className: 'li' + (i === at ? ' on' : ''), role: 'presentation' },
              h('div', { className: 'go', role: 'option', id: 'pc-da-tim-' + i, 'aria-selected': i === at, onClick: () => pick(r) }, h('div', { className: 'pinyin py' }, r.py), sub(r) && h('div', { className: 'vi' }, sub(r))),
              h('button', { type: 'button', className: 'x', tabIndex: -1, 'aria-label': `Bỏ gợi ý ${r.py}`, onClick: () => remove(r) }, '×'),
            ),
          ),
        ),
      ),
  )
}
