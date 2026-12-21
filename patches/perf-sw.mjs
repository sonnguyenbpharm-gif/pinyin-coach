// Service worker nhanh hơn (chạy từ thư mục gốc repo: node patches/perf-sw.mjs)
// 1. data/ (dict.json 12 MB, t2s.json, wordindex.json): trả ngay bản đã lưu; kiểm tra bản mới ở nền bằng một yêu cầu HEAD
//    (so ETag/Last-Modified, tối đa 1 lần/10 phút mỗi file) và chỉ tải lại khi file thật sự đổi.
//    Trước: mỗi lần mở app phải chờ mạng rồi còn ghi lại 12 MB vào bộ nhớ đệm -> chậm, nóng máy trên iPhone.
// 2. Trang/app shell: lấy từ mạng, quá 4 giây mà đã có bản lưu thì dùng bản lưu (mạng yếu không còn màn hình trắng).
// 3. audio/: trả lời yêu cầu Range bằng 206 cắt từ bản lưu (Safari đứng khi nhận 200 cho yêu cầu Range).
// 0. SỬA LỖI: từ khi có sync.js, app chỉ được nạp SAU sự kiện `load` (sync.js chờ kéo dữ liệu 2,5–8 s rồi mới import bundle),
//    nên dòng đăng ký service worker `window.addEventListener('load', ...)` không bao giờ chạy -> trên production service worker
//    KHÔNG được đăng ký: không có bộ nhớ đệm, không chạy offline, dict.json tải qua mạng mỗi lần. Nay: trang đã load xong thì
//    đăng ký luôn (trễ 1 s cho app vẽ xong trước).
// 4. pc-shell-v6 -> pc-shell-v7 để máy cũ nhận bản mới. Bộ nhớ pc-media-v2 (đã có dict.json) giữ nguyên.
// Không đụng yêu cầu khác nguồn (máy chủ đồng bộ workers.dev, MyMemory, AI): đi thẳng ra mạng như trước.
// Chạy lại nhiều lần không sao: chỗ đã vá sẽ được bỏ qua.
import fs from 'fs'
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8')
  let done = 0
  for (const [a, b] of pairs) {
    if (s.split(b).length - 1 === 1) continue // đã vá
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
    done++
  }
  fs.writeFileSync(file, s)
  console.log(`${file}: vá ${done} chỗ, ${pairs.length - done} chỗ đã vá từ trước`)
}
patch('sw.js', [
  ["const SHELL = 'pc-shell-v6'", "const SHELL = 'pc-shell-v7' // v7: data/ from cache (refreshed only when changed), 4 s shell timeout, audio ranges"],
  // 1. data/
  [`  // lists and dictionaries change between releases: network first, cached copy when offline
  if (path.startsWith('data/') || path === 'audio/manifest.json') {
    e.respondWith(
      caches.open(MEDIA).then((c) =>
        fetch(e.request)
          .then((res) => {
            if (res.ok) c.put(e.request, res.clone())
            return res
          })
          .catch(() => c.match(e.request).then((r) => r || Response.error())),
      ),
    )
    return
  }`,
   `  // dictionaries (12 MB) and lists: cached copy at once; a background HEAD request checks whether the file changed
  // and only then downloads it again (before: wait for the network and rewrite 12 MB to the cache on every launch)
  if (path.startsWith('data/') || path === 'audio/manifest.json') {
    e.respondWith(
      caches.open(MEDIA).then(async (c) => {
        const hit = await c.match(e.request)
        if (hit) {
          e.waitUntil(revalidate(c, e.request, hit))
          return hit
        }
        const res = await fetch(e.request).catch(() => null)
        if (!res) return Response.error()
        if (res.ok) e.waitUntil(c.put(e.request, res.clone()).catch(() => null))
        return res
      }),
    )
    return
  }`],
  // 3. audio ranges
  [`  if (path.startsWith('audio/')) {
    e.respondWith(
      caches.open(MEDIA).then(async (c) => {
        const hit = await c.match(e.request)
        if (hit) return hit
        const res = await fetch(e.request)
        if (res.ok) c.put(e.request, res.clone())
        return res
      }),
    )
    return
  }`,
   `  if (path.startsWith('audio/')) {
    e.respondWith(
      caches.open(MEDIA).then(async (c) => {
        const key = new Request(e.request.url) // without the Range header: the whole file is cached once
        let hit = await c.match(key)
        if (!hit) {
          const res = await fetch(key)
          if (!res.ok) return res
          await c.put(key, res.clone())
          hit = res
        }
        return withRange(e.request, hit)
      }),
    )
    return
  }`],
  // 2. app shell with a 4 s limit
  [`  e.respondWith(
    fresh
      .then((res) => {
        if (res.ok) caches.open(SHELL).then((c) => c.put(e.request, res.clone()))
        return res
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html'))),
  )
})`,
   `  let stored = null
  const saved = fresh.then((res) => {
    if (res.ok) {
      const copy = res.clone()
      stored = caches.open(SHELL).then((c) => c.put(e.request, copy)).catch(() => null)
    }
    return res
  })
  e.waitUntil(saved.then(() => stored).catch(() => null))
  const cached = () => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))
  // a weak signal must not leave a white screen: after 4 s use the cached copy if there is one
  const timeout = new Promise((res) => setTimeout(() => cached().then((r) => r && res(r)), 4000))
  e.respondWith(Promise.race([saved, timeout]).catch(() => cached().then((r) => r || Response.error())))
})

// ---- data/ revalidation: HEAD request, compare with the cached copy, download only when the file changed
const lastCheck = new Map()
async function revalidate(c, req, hit) {
  const now = Date.now()
  if (now - (lastCheck.get(req.url) || 0) < 600000) return
  lastCheck.set(req.url, now)
  try {
    const head = await fetch(req.url, { method: 'HEAD', cache: 'no-store' })
    if (!head.ok || sameVersion(head, hit)) return
    const res = await fetch(req.url, { cache: 'no-store' })
    if (res.ok) await c.put(req, res)
  } catch {
    /* offline: keep the cached copy */
  }
}
// GitHub Pages ETag = "<mtime hex>-<size hex>" (W/ when gzipped); edge servers differ by a few seconds in mtime
function stamp(r) {
  const t = (r.headers.get('etag') || '').replace(/^W\\//, '').replace(/"/g, '')
  const m = /^([0-9a-f]+)-([0-9a-f]+)$/.exec(t)
  return m ? { time: parseInt(m[1], 16), size: m[2] } : t ? { tag: t } : null
}
function sameVersion(a, b) {
  const x = stamp(a)
  const y = stamp(b)
  if (x && y) return x.tag !== undefined || y.tag !== undefined ? x.tag === y.tag : x.size === y.size && Math.abs(x.time - y.time) <= 120
  const la = a.headers.get('last-modified')
  return !!la && la === b.headers.get('last-modified')
}

// Safari's audio player asks for byte ranges and can stall forever on a plain 200: answer with a 206 slice
async function withRange(req, res) {
  const range = req.headers.get('range')
  const m = range && /bytes=(\\d*)-(\\d*)/.exec(range)
  if (!m) return res
  const buf = await res.arrayBuffer()
  const size = buf.byteLength
  const start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1])
  const end = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), size - 1) : size - 1
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': \`bytes */\${size}\` } })
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mp4',
      'Content-Range': \`bytes \${start}-\${end}/\${size}\`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  })
}`],
])
patch('assets/index-Ctw_Wxtz.js', [
  ['`serviceWorker`in navigator&&window.addEventListener(`load`,()=>navigator.serviceWorker.register(`./sw.js`).catch(()=>{}));',
   '`serviceWorker`in navigator&&(document.readyState===`complete`?setTimeout(()=>navigator.serviceWorker.register(`./sw.js`).catch(()=>{}),1e3):window.addEventListener(`load`,()=>navigator.serviceWorker.register(`./sw.js`).catch(()=>{})));'],
])
