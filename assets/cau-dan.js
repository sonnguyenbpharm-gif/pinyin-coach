// Nạp câu: dán Pinyin viết kiểu nào cũng được, app tự ngắt câu, người học xem lại rồi lưu vào "Câu của tôi".
// Mỗi câu là một bản ghi kv `cau:<khóa>` = {py, vi, at} trong IndexedDB của app, nên tự đồng bộ theo tài khoản.
import { __pcKit as kit, gn as interop, hn as reactMod, Wt as jsxRuntime } from './index-Ctw_Wxtz.js'
import { readText, cleanPy, keyOf } from './cau-doc.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useRef } = React
const h = (type, props, ...kids) => {
  const { key, ...p } = props || {}
  if (kids.length) p.children = kids.length === 1 ? kids[0] : kids
  return kids.length > 1 ? J.jsxs(type, p, key) : J.jsx(type, p, key)
}

const CSS = `
.pcn{--g:var(--color-brand-600,#15803d);--ln:#e2e8f0;--mut:#64748b;--txt:#0f172a;--bg:#fff;--soft:#f1f5f9;--or:#c2410c;--red:#b91c1c;color:var(--txt);margin-top:10px;display:grid;gap:10px}
.dark .pcn{--g:#22a350;--ln:#334155;--mut:#94a3b8;--txt:#f1f5f9;--bg:#0f172a;--soft:#1e293b;--or:#fdba74;--red:#fca5a5}
.pcn button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pcn :focus-visible{outline:2px solid var(--g);outline-offset:1px}
.pcn textarea,.pcn input{width:100%;font-size:16px;line-height:1.5;border:1px solid var(--ln);border-radius:12px;background:var(--bg);color:var(--txt);padding:9px 12px;outline:none}
.pcn textarea:focus,.pcn input:focus{border-color:var(--g)}
.pcn .big{min-height:132px;resize:vertical;display:block}
.pcn .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pcn .btn{min-height:44px;padding:0 14px;border-radius:12px;font-size:15px;font-weight:600;background:var(--soft);color:var(--txt)}
.pcn .btn.main{background:var(--g);color:#fff;flex:1 1 auto}
.pcn .btn:disabled{opacity:.45}
.pcn .sub{font-size:13px;line-height:1.5;color:var(--mut)}
.pcn .bad{color:var(--red)}.pcn .warn{color:var(--or)}
.pcn .it{display:grid;grid-template-columns:1fr 44px;gap:6px;border:1px solid var(--ln);border-radius:14px;padding:8px 0 8px 8px}
.pcn .it.err{border-color:var(--red)}
.pcn .it .f{display:grid;gap:6px;min-width:0}
.pcn .it .py{resize:none;overflow:hidden;display:block;font-size:17px}
.pcn .it .vi{padding:6px 12px;font-size:16px}
.pcn .x{width:44px;height:44px;color:var(--mut);font-size:20px;line-height:1}
.pcn .li{display:grid;grid-template-columns:1fr 44px;align-items:center}
.pcn .li>button:first-child{text-align:left;padding:8px 12px;border-radius:12px;min-height:44px}
.pcn .li.on>button:first-child{background:var(--soft)}
.pcn details{font-size:14px;line-height:1.55}
.pcn summary{cursor:pointer;min-height:36px;display:flex;align-items:center;font-weight:600;color:var(--g)}
.pcn ol{list-style:decimal;padding-left:20px;margin-bottom:8px}
`
const KEY = 'cau:'
const DRAFT = 'pc-nap-cau'
const ASK = 'Chép lại toàn bộ Pinyin trong ảnh này, mỗi câu một dòng, giữ đúng dấu thanh (ā á ǎ à). Sau mỗi câu thêm dấu | rồi nghĩa tiếng Việt ngắn gọn. Chỗ nào không đọc rõ thì ghi (?). Chỉ trả về các dòng đó, không giải thích.'

async function load() {
  const db = await kit.openDb()
  const range = IDBKeyRange.bound(KEY, KEY + '\uffff')
  const [ks, vs] = await Promise.all([db.getAllKeys('kv', range), db.getAll('kv', range)])
  return ks.map((k, i) => ({ k, ...vs[i] })).filter((v) => v.py).sort((a, b) => b.at - a.at || (a.no || 0) - (b.no || 0))
}

const okWord = (w) => {
  const r = kit.parse(w)
  return r.syllables.length > 0 && !r.invalid.length
}
/** Kiểm một câu: err = không lưu được, warn = lưu được nhưng nên xem lại. */
function check(py) {
  const p = cleanPy(py)
  if (!p) return { err: 'Chưa có chữ nào.' }
  const r = kit.parse(p)
  if (r.invalid.length) return { err: `Không phải Pinyin: ${r.invalid.join(', ')}. Sửa lại rồi mới lưu được.` }
  if (!r.syllables.length) return { err: 'Không thấy Pinyin.' }
  if (r.syllables.every((s) => s.tone === null) && r.syllables.length > 1) return { warn: 'Chưa có dấu thanh. Nên thêm dấu để học đúng.' }
  let miss = []
  try {
    for (const w of kit.analyze(p).words) {
      const c = w.candidates[w.chosen]
      w.input.forEach((s, i) => s.tone === null && c && c.syls[i].tone !== 5 && miss.push(s.base))
    }
  } catch {}
  if (miss.length) return { warn: `Có thể thiếu dấu ở: ${[...new Set(miss)].join(', ')}.` }
  if (r.syllables.length > 22) return { warn: 'Câu dài. Đặt con trỏ vào chỗ muốn ngắt rồi bấm Enter.' }
  return {}
}

let uid = 0
const row = (r) => ({ id: ++uid, py: r.py, vi: r.vi || '' })

function Row({ r, have, onChange, onSplit, onDrop }) {
  const ta = useRef(null)
  useEffect(() => {
    const t = ta.current
    t.style.height = 'auto'
    t.style.height = t.scrollHeight + 2 + 'px'
  }, [r.py])
  const c = check(r.py)
  const note = c.err || (have ? 'Đã có trong danh sách, sẽ không lưu trùng.' : c.warn)
  return h(
    'div',
    { className: 'it' + (c.err ? ' err' : '') },
    h(
      'div',
      { className: 'f' },
      h('textarea', {
        ref: ta, rows: 1, className: 'py pinyin', value: r.py, 'aria-label': 'Câu Pinyin', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false,
        onChange: (e) => onChange({ py: e.target.value.replace(/\n/g, ' ') }),
        onKeyDown: (e) => {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
          e.preventDefault()
          const at = e.target.selectionStart
          const [a, b] = [r.py.slice(0, at).trim(), r.py.slice(at).trim()]
          if (a && b) onSplit(a, b)
        },
      }),
      h('input', { className: 'vi', value: r.vi, placeholder: 'Nghĩa (để trống thì app tự dịch)', 'aria-label': 'Nghĩa tiếng Việt', onChange: (e) => onChange({ vi: e.target.value }) }),
      note && h('div', { className: 'sub ' + (c.err ? 'bad' : 'warn') }, note),
    ),
    h('button', { type: 'button', className: 'x', 'aria-label': 'Bỏ câu này', onClick: onDrop }, '×'),
  )
}

export default function NapCau({ current, onPick }) {
  const [list, setList] = useState(null)
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState(() => sessionStorage.getItem(DRAFT) || '')
  const [rows, setRows] = useState(null)
  const [msg, setMsg] = useState('')
  const reload = () => load().then((l) => (setList(l), l))
  useEffect(() => {
    reload().then((l) => (!l.length || text) && setAdding(true), () => (setList([]), setAdding(true)))
  }, [])
  useEffect(() => {
    // app có thể tự tải lại khi có bản mới: giữ chữ đang dán
    try {
      text ? sessionStorage.setItem(DRAFT, text) : sessionStorage.removeItem(DRAFT)
    } catch {}
  }, [text])
  if (!list) return h('div', { className: 'pcn' }, h('style', null, CSS), h('p', { className: 'sub' }, 'Đang mở…'))

  const have = new Set(list.map((x) => x.k))
  const cut = async (t = text) => {
    setMsg('')
    await kit.loadDict()
    let got = readText(t, okWord)
    if (got.some((r) => r.hz)) {
      await kit.loadSimp()
      got = got.map((r) => (r.hz ? { ...r, py: kit.pinyin(kit.simp(r.hz)) || '' } : r)).filter((r) => r.py)
    }
    const seen = new Set()
    got = got.filter((r) => !seen.has(keyOf(r.py)) && seen.add(keyOf(r.py)))
    if (!got.length) return setMsg('Chưa thấy câu Pinyin nào trong phần vừa dán.')
    setRows(got.map(row))
  }
  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText()
      if (!t.trim()) return setMsg('Bộ nhớ tạm đang trống. Chép câu trước rồi bấm lại.')
      setText(t)
      cut(t)
    } catch {
      setMsg('Máy không cho đọc bộ nhớ tạm. Chạm giữ vào ô trên rồi chọn Dán.')
    }
  }
  const copyAsk = () => navigator.clipboard.writeText(ASK).then(() => setMsg('Đã chép lời nhờ. Mở ứng dụng AI, gửi kèm ảnh.'), () => setMsg('Không chép được. Chạm giữ vào lời nhờ để chép.'))
  const patch = (id, p) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)))
  const good = rows?.filter((r) => !check(r.py).err && !have.has(KEY + keyOf(cleanPy(r.py)))) || []
  const save = async () => {
    try {
      const tx = (await kit.openDb()).transaction('kv', 'readwrite')
      const at = Date.now()
      good.forEach((r, no) => {
        const py = cleanPy(r.py)
        tx.store.put({ py, vi: r.vi.trim(), at, no }, KEY + keyOf(py))
      })
      await tx.done
    } catch {
      return setMsg('Chưa lưu được. Thử lại giúp nhé.')
    }
    const left = rows.filter((r) => check(r.py).err)
    await reload()
    setMsg(`Đã lưu ${good.length} câu.` + (left.length ? ` Còn ${left.length} câu cần sửa.` : ''))
    if (left.length) return setRows(left)
    setRows(null)
    setText('')
    setAdding(false)
  }
  const drop = async (x) => {
    if (!confirm(`Xóa câu "${x.py}" khỏi Câu của tôi?`)) return
    await (await kit.openDb()).delete('kv', x.k)
    reload()
  }

  const status = msg && h('p', { className: 'sub', role: 'status' }, msg)
  if (rows)
    return h(
      'div',
      { className: 'pcn' },
      h('style', null, CSS),
      h('p', { className: 'sub' }, `App ngắt thành ${rows.length} câu. Xem lại trước khi lưu. Muốn ngắt thêm: đặt con trỏ trong câu rồi bấm Enter.`),
      ...rows.map((r) =>
        h(Row, {
          key: r.id, r, have: have.has(KEY + keyOf(cleanPy(r.py))),
          onChange: (p) => patch(r.id, p),
          onSplit: (a, b) => setRows(rows.flatMap((x) => (x.id === r.id ? [{ ...x, py: a }, row({ py: b })] : [x]))),
          onDrop: () => {
            const n = rows.filter((x) => x.id !== r.id)
            setRows(n.length ? n : null)
          },
        }),
      ),
      status,
      h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn', onClick: () => (setRows(null), setMsg('')) }, 'Quay lại'), h('button', { type: 'button', className: 'btn main', disabled: !good.length, onClick: save }, `Lưu ${good.length} câu`)),
    )
  return h(
    'div',
    { className: 'pcn' },
    h('style', null, CSS),
    adding
      ? h(
          React.Fragment,
          null,
          h('textarea', {
            className: 'big', value: text, 'aria-label': 'Dán hoặc gõ các câu Pinyin', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false,
            placeholder: 'Dán hoặc gõ Pinyin vào đây, bao nhiêu câu cũng được.\nVí dụ: Nǐ hǎo! Wǒ jiào Lán. Wo3 xiang3 chi1 mian4',
            onChange: (e) => setText(e.target.value),
          }),
          h('p', { className: 'sub' }, 'Nhận mọi kiểu viết: có dấu (nǐ), số thanh (ni3), cả đoạn văn, từng dòng, kèm nghĩa tiếng Việt hoặc chữ Hán.'),
          status,
          h(
            'div',
            { className: 'row' },
            h('button', { type: 'button', className: 'btn', onClick: paste }, 'Dán'),
            h('button', { type: 'button', className: 'btn main', disabled: !text.trim(), onClick: () => cut() }, 'Tự ngắt câu'),
            list.length > 0 && h('button', { type: 'button', className: 'btn', onClick: () => (setAdding(false), setMsg('')) }, 'Đóng'),
          ),
          h(
            'details',
            null,
            h('summary', null, 'Pinyin đang ở trong ảnh?'),
            h('ol', null, h('li', null, 'Mở ứng dụng AI trên điện thoại (Gemini, ChatGPT hoặc Claude), gửi ảnh kèm lời nhờ dưới đây.'), h('li', null, 'Chép câu trả lời, quay lại đây bấm Dán.')),
            h('p', { className: 'sub', style: { userSelect: 'text', WebkitUserSelect: 'text' } }, ASK),
            h('button', { type: 'button', className: 'btn', style: { marginTop: 8 }, onClick: copyAsk }, 'Chép lời nhờ'),
          ),
        )
      : h(
          React.Fragment,
          null,
          h('div', { className: 'row' }, h('button', { type: 'button', className: 'btn main', onClick: () => (setAdding(true), setMsg('')) }, '+ Nạp thêm câu')),
          status,
          h(
            'div',
            { className: 'grid gap-1 sm:grid-cols-2' },
            ...list.map((x) =>
              h(
                'div',
                { key: x.k, className: 'li' + (x.py === current ? ' on' : '') },
                h('button', { type: 'button', onClick: () => onPick(x.py) }, h('div', { className: 'pinyin' }, x.py), x.vi && h('div', { className: 'sub' }, x.vi)),
                h('button', { type: 'button', className: 'x', 'aria-label': `Xóa câu ${x.py}`, onClick: () => drop(x) }, '×'),
              ),
            ),
          ),
        ),
  )
}
