// Giảm lag khi chuyển màn trên iPhone, 23/12/2026 (chạy từ thư mục gốc repo: node patches/iphone-lag.mjs)
// 1. sw.js: trang, JS, CSS lấy ngay từ bản lưu nguyên bộ; ở nền dò mọi file, có file đổi thì lưu bộ mới, lần mở sau dùng.
// 2. App: nạp sẵn mọi màn sau khi mở; đọc dict.json từng khúc; bảng tìm tiếng Việt dựng từng lát ngắn.
// 3. sync.js: không chờ đồng bộ rồi mới mở app; chỉ đọc lại phần dữ liệu có thay đổi; không tự tải lại khi đang thao tác.
// Mỗi neo phải có đúng 1 lần, không thì dừng và không ghi gì. Chạy lại nhiều lần không sao.
import fs from 'fs'
const out = new Map()
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  let done = 0
  for (const [a, b] of pairs) {
    if (s.includes(b)) continue
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 90)}`)
    s = s.replace(a, () => b)
    done++
  }
  out.set(file, s)
  console.log(`${file}: vá ${done} chỗ, ${pairs.length - done} chỗ đã vá từ trước`)
}
// thay cả đoạn từ `from` tới ngay trước `to`
function between(file, from, to, b) {
  const s = out.get(file) ?? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  if (s.includes(b)) return
  const i = s.indexOf(from), j = s.indexOf(to, i)
  if (i < 0 || j < 0 || s.indexOf(from, i + 1) >= 0) throw new Error(`${file}: không tìm đúng đoạn ${from.slice(0, 60)}`)
  out.set(file, s.slice(0, i) + b + s.slice(j))
}

// ------------------------------------------------------------ 1. sw.js
patch('sw.js', [
  ["const SHELL = 'pc-shell-v7' // v7: data/ from cache (refreshed only when changed), 4 s shell timeout, audio ranges",
   "const SHELL = 'pc-shell-v8' // v8: app files cache-first from one complete snapshot, refreshed in the background"],
  ['  e.waitUntil(caches.open(SHELL).then((c) => c.addAll([\'./\', \'./index.html\', \'./manifest.webmanifest\', \'./icon.svg\'])))\n',
   '  e.waitUntil(refresh())\n'],
  ["(k.startsWith('pc-shell-') && k !== SHELL)", "(k.startsWith('pc-shell-') && !k.startsWith(SHELL))"],
])
between('sw.js', '  // network-first for the app itself', '// ---- data/ revalidation', `  // the app itself: at once from the saved snapshot (no network wait when switching screens); see below
  const nav = e.request.mode === 'navigate'
  if (nav) e.waitUntil(new Promise((r) => setTimeout(r, 2000)).then(check))
  e.respondWith(shell(e.request, nav))
})
self.addEventListener('message', (e) => {
  if (e.data === 'pc-check') e.waitUntil(check())
})

// ---- app shell: two slots (a/b). One is in use, the other receives the next version. Files keep their names when
// they are patched in place, so names say nothing: every check asks the server about every file, and one changed byte
// is enough to store a complete new set. The new set is used from the next page load on (never mixed with the old one).
const SLOTS = [SHELL + '-a', SHELL + '-b']
const USED = new URL('./__pc/used', self.location).href
const NEXT = new URL('./__pc/next', self.location).href
const CORE = ['./', './account.html', './manifest.webmanifest', './icon.svg', './icon-192.png']
const pointer = async (k) => {
  const r = await (await caches.open(SHELL)).match(k)
  return r ? r.text() : null
}
const setPointer = async (k, v) => {
  const c = await caches.open(SHELL)
  return v ? c.put(k, new Response(v)) : c.delete(k)
}
const keyOf = (u) => {
  const x = new URL(u, self.location)
  return x.origin + x.pathname.replace(/\\/index\\.html$/, '/')
}
let used = null
async function shell(req, nav) {
  try {
    if (nav) {
      const next = await pointer(NEXT)
      if (next) {
        await setPointer(USED, next)
        await setPointer(NEXT, null)
        used = next
      }
    }
    used ||= await pointer(USED)
    if (used) {
      const key = keyOf(req.url)
      for (const s of [used, ...SLOTS.filter((x) => x !== used)]) {
        const hit = await (await caches.open(s)).match(key)
        if (hit) return hit
      }
    }
  } catch {
    /* storage trouble: use the network */
  }
  try {
    return await (nav ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req))
  } catch {
    const home = nav && used && (await (await caches.open(used)).match(keyOf('./')))
    return home || Response.error()
  }
}
let checking = null
let checkedAt = 0
function check() {
  if (checking) return checking
  if (Date.now() - checkedAt < 60000) return Promise.resolve()
  checkedAt = Date.now()
  return (checking = refresh()
    .catch(() => null) // offline: keep the saved copy
    .finally(() => (checking = null)))
}
async function refresh() {
  const inUse = await pointer(USED)
  const base = (await pointer(NEXT)) || inUse
  const old = base && (await caches.open(base))
  const files = new Map()
  let changed = !old
  // follow the references: index.html -> sync.js, css, app -> screens -> their own imports (flashcard.js...)
  const visit = async (key, must) => {
    if (files.has(key)) return
    files.set(key, null)
    const res = await fetch(key, { cache: 'no-cache', credentials: 'same-origin' })
    if (!res.ok) {
      if (must || res.status !== 404) throw new Error(res.status + ' ' + key) // deploy still in progress: try later
      return
    }
    const buf = await res.arrayBuffer()
    const headers = new Headers(res.headers)
    headers.delete('content-encoding')
    headers.delete('content-length')
    files.set(key, new Response(buf, { headers }))
    if (!changed) changed = !same(buf, await old.match(key).then((r) => r && r.arrayBuffer()))
    if (!/\\.(js|html)$|\\/$/.test(key)) return
    const inAssets = key.includes('/assets/')
    const refs = [...new TextDecoder().decode(buf).matchAll(/["'\`](\\.\\/[\\w./-]+\\.(?:js|css))(?:\\?[^"'\`]*)?["'\`]/g)].map((m) => keyOf(new URL(m[1], key)))
    await Promise.all(refs.filter((r) => !r.endsWith('/sw.js')).map((r) => visit(r, !inAssets)))
  }
  await Promise.all(CORE.map((p) => visit(keyOf(p), true)))
  if (!changed) return
  const slot = SLOTS.find((s) => s !== inUse)
  await setPointer(NEXT, null)
  await caches.delete(slot)
  const c = await caches.open(slot)
  for (const [key, res] of files) if (res) await c.put(key, res)
  await setPointer(inUse ? NEXT : USED, slot) // last: an interrupted download is never used
  if (inUse) for (const w of await self.clients.matchAll({ type: 'window' })) w.postMessage('pc-update')
}
function same(a, b) {
  if (!b || a.byteLength !== b.byteLength) return false
  const x = new Uint8Array(a)
  const y = new Uint8Array(b)
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false
  return true
}

`)

// ------------------------------------------------------------ 2. app
const APP = 'assets/index-Ctw_Wxtz.js'
const LAZY = { sw: 'Today-Dwxk4HXZ', cw: 'Chart-BXXM_A1h', lw: 'Listen-BUcgSdww', uw: 'Shadowing-DXtN6NPF', dw: 'Conversation-Bm1bzzNV', fw: 'Studio-R5-qh8-i', pw: 'Review-qM8GNScz', mw: 'Me-C7tkwfvT', hw: 'Progress-C9r6F0Ly', gw: 'Library-nK-rBHlP', _w: 'Errors-HlC_AXaC', vw: 'History-c7atJbTp', yw: 'Settings-C_nGa-SE', bw: 'AiTools-VAdigFoy', xw: 'Onboarding-OG-mPIhr', Sw: 'Lesson-BadREt9c' }
patch(APP, [
  // màn đã nạp sẵn thì React dựng ngay, không qua bước chờ (trả thenable đồng bộ)
  ...Object.entries(LAZY).map(([v, f]) => [
    `${v}=v.lazy(()=>oc(()=>import(\`./${f}.js\`)`,
    (v === 'sw' ? '__pcPre=[],__pcLazy=e=>{let t,n=()=>e().then(e=>t=e);return __pcPre.push(n),v.lazy(()=>t?{then:e=>e(t)}:n())},' : '') + `${v}=__pcLazy(()=>oc(()=>import(\`./${f}.js\`)`,
  ]),
  // nạp sẵn: 4 màn của thanh menu ngay sau khi app hiện, các màn còn lại sau 1,5 giây
  ['),`serviceWorker`in navigator&&(document.readyState===`complete`',
   '),setTimeout(()=>{let e=[0,2,6,7],t=e=>__pcPre[e]().catch(()=>{});Promise.all(e.map(t)).then(()=>setTimeout(()=>__pcPre.forEach((n,r)=>e.includes(r)||t(r)),1500))},0),`serviceWorker`in navigator&&(document.readyState===`complete`'],
  // từ điển 12 MB: đọc theo luồng, JSON.parse từng khúc ~100 nghìn ký tự, nhường máy sau mỗi 8 ms; lỗi thì đọc cách cũ
  ['function p_(){if(u_)return Promise.resolve(u_);let e=e=>fetch(f_+e).then(e=>e.ok?e.json():null);return d_||=e(`dict.json`)',
   'var __pcDV=[];async function __pcDict(){let e=await fetch(f_+`dict.json`);if(!e.ok)return null;let t=e.body.getReader(),n=new TextDecoder,r={},i=``,a=!0,o=performance.now(),o1=[],s=e=>{let t=JSON.parse(e);for(let e in t)r[e]=t[e],o1.push(t[e])};for(;;){let{done:e,value:c}=await t.read();i+=e?n.decode():n.decode(c,{stream:!0}),a&&i&&(i=i.slice(1),a=!1);for(let e;(e=i.indexOf(`]],"`,1e5))>0;)s(`{`+i.slice(0,e+2)+`}`),i=i.slice(e+3),performance.now()-o>8&&(await new Promise(e=>{let t=new MessageChannel;t.port1.onmessage=()=>{t.port1.close(),e()},t.port2.postMessage(0)}),o=performance.now());if(e)break}return s(`{`+i),__pcDV=[r,o1],r}function p_(){if(u_)return Promise.resolve(u_);let e=e=>fetch(f_+e).then(e=>e.ok?e.json():null);return d_||=__pcDict().catch(()=>e(`dict.json`))'],
  // bảng tìm tiếng Việt: mỗi lát tối đa ~5 ms, nghỉ 30 ms, bắt đầu sau 2,5 giây (trước: lát 3000 khóa nối liền nhau)
  ['let t=()=>{__pcViStep(3e3)||setTimeout(t,0)};setTimeout(t,300)',
   'let t=()=>{let e=performance.now()+5,n;do n=__pcViStep(40);while(!n&&performance.now()<e);n||setTimeout(t,30)};setTimeout(t,2500)'],
  // danh sách nghĩa đã gom lúc đọc từ điển, khỏi liệt kê lại 95 nghìn khóa một lần
  ['__pcViK=u_?Object.values(u_):[]', '__pcViK=u_?__pcDV[0]===u_?__pcDV[1]:Object.values(u_):[]'],
  // quay lại Luyện câu: từ điển đã có thì không nháy "Đang nạp từ điển…"
  ['[a,o]=v.useState(!1),[s,c]=v.useState(n.viHint?`hint`:`pinyin`);', '[a,o]=v.useState(!!u_),[s,c]=v.useState(n.viHint?`hint`:`pinyin`);'],
])

// ------------------------------------------------------------ 3. sync.js
patch('sync.js', [
  ["async function readAll(db, store) {\n  const tx = db.transaction(store, 'readonly')\n  const os = tx.objectStore(store)\n  const [keys, vals] = await Promise.all([req(os.getAllKeys()), req(os.getAll())])\n  return keys.map((k, i) => [k, vals[i]])\n}\n",
   `// đọc từng trang 200 bản ghi để không khóa màn hình
async function* readAll(db, store) {
  for (let last; ; ) {
    const os = db.transaction(store, 'readonly').objectStore(store)
    const range = last === undefined ? undefined : IDBKeyRange.lowerBound(last, true)
    const [keys, vals] = await Promise.all([req(os.getAllKeys(range, 200)), req(os.getAll(range, 200))])
    for (let i = 0; i < keys.length; i++) yield [keys[i], vals[i]]
    if (keys.length < 200) return
    last = keys[keys.length - 1]
  }
}
// ghi nhớ store nào app vừa sửa: đồng bộ chỉ đọc lại store đó (lần đầu sau khi mở app: đọc hết)
const dirty = new Set(STORES)
const own = new WeakSet() // giao dịch của chính sync.js khi kéo dữ liệu về
for (const m of ['put', 'add', 'delete', 'clear']) {
  const f = IDBObjectStore.prototype[m]
  IDBObjectStore.prototype[m] = function (...a) {
    if (!own.has(this.transaction)) dirty.add(this.name)
    return f.apply(this, a)
  }
}
// nhường máy cho giao diện; đang ẩn app thì chạy thẳng để kịp gửi trước khi iPhone dừng trang
const breathe = () =>
  new Promise((r) => {
    const c = new MessageChannel()
    c.port1.onmessage = () => (c.port1.close(), r())
    c.port2.postMessage(0)
  })
`],
  ["async function pullAll(db) {\n  const hash = ls.get(LS.hash, {})\n  const map = ls.get(LS.map, {})\n",
   "async function pullAll(db) {\n  let hash = null // chỉ đọc khi có bản ghi mới\n  let map = null\n"],
  ["    if (recs.length) {\n      const tx = db.transaction(STORES, 'readwrite')\n",
   "    if (recs.length) {\n      hash ||= ls.get(LS.hash, {})\n      map ||= ls.get(LS.map, {})\n      const tx = db.transaction(STORES, 'readwrite')\n      own.add(tx)\n"],
  ["  ls.set(LS.hash, hash)\n  ls.set(LS.map, map)\n  return changed\n", "  if (hash) {\n    ls.set(LS.hash, hash)\n    ls.set(LS.map, map)\n  }\n  return changed\n"],
  ["async function pushAll(db) {\n",
   `async function pushAll(db) {
  const stores = STORES.filter((s) => dirty.has(s))
  if (!stores.length) return 0
  for (const s of stores) dirty.delete(s) // app ghi tiếp trong lúc đẩy → được đánh dấu lại, lần sau đẩy
  try {
    return await pushStores(db, stores)
  } catch (e) {
    for (const s of stores) dirty.add(s)
    throw e
  }
}
async function pushStores(db, stores) {
  let t = performance.now()
`],
  ["  for (const store of STORES) {\n    for (const [key, val] of await readAll(db, store)) {\n",
   "  for (const store of stores) {\n    for await (const [key, val] of readAll(db, store)) {\n      if (performance.now() - t > 8 && !document.hidden) {\n        await breathe()\n        t = performance.now()\n      }\n"],
  ["    const store = hk.slice(0, i)\n", "    const store = hk.slice(0, i)\n    if (!stores.includes(store)) continue\n"],
  // mở app: máy đã từng đồng bộ thì chỉ chờ 0,3 giây, phần còn lại chạy nền
  ["  const first = !ls.get(LS.since)\n  try {\n    await Promise.race([syncOnce({ pullOnly: true }), timeout(first ? 8000 : 2500)])\n  } catch {}\n",
   "  const first = !ls.get(LS.since)\n  let touched = 0 // lần chạm gần nhất\n  for (const t of ['pointerdown', 'click', 'keydown']) addEventListener(t, () => (touched = Date.now()), { capture: true, passive: true })\n  const start = syncOnce({ pullOnly: true })\n  let late = false // app mở trước khi kéo xong\n  try {\n    late = await Promise.race([start.then(() => false), timeout(first ? 8000 : 300).then(() => true)])\n  } catch {}\n"],
  ["  setInterval(() => {\n    if (document.visibilityState", "  if (late) start.then((r) => r && r.pulled && refresh(!touched)).catch(() => {})\n  setInterval(() => {\n    if (document.visibilityState"],
  // đang kéo lúc mở app mà có yêu cầu đẩy (đăng xuất, rời app): kéo xong thì đẩy, không bỏ qua
  ["let running = null\n", "let running = null\nlet runningPull = false\n"],
  ["  if (running) return running\n", "  if (running && runningPull && !pullOnly) return running.catch(() => {}).then(() => syncOnce())\n  if (running) return running\n  runningPull = pullOnly\n"],
  ["  const refresh = (auto) => {\n", "  const refresh = (auto, text = 'Có dữ liệu mới từ máy khác') => {\n"],
  ["    bar.innerHTML = '<span>Có dữ liệu mới từ máy khác</span>'\n", "    bar.innerHTML = `<span>${text}</span>`\n"],
  ["    const vis = document.visibilityState === 'visible'\n    syncOnce()\n      .then((r) => vis && r && r.pulled && refresh(true))\n      .catch(() => {})\n  })\n",
   `    const vis = document.visibilityState === 'visible'
    const at = Date.now()
    if (vis) navigator.serviceWorker?.controller?.postMessage('pc-check') // app mở sẵn lâu ngày vẫn nhận được bản mới
    syncOnce()
      .then((r) => vis && r && r.pulled && refresh(touched < at)) // đã chạm vào app thì chỉ báo, không tự tải lại
      .catch(() => {})
  })
  navigator.serviceWorker?.addEventListener('message', (e) => e.data === 'pc-update' && refresh(false, 'Có bản mới của app'))
`],
])
for (const [f, s] of out) fs.writeFileSync(f, s)
