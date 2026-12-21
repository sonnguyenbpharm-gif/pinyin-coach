// Pinyin Coach service worker: offline app shell + cache-first audio/data.
// Paths are relative to the worker's scope, so the app works at a domain root or in a sub-folder.
const SHELL = 'pc-shell-v7' // v7: data/ from cache (refreshed only when changed), 4 s shell timeout, audio ranges
const MEDIA = 'pc-media-v2' // v2: drops cached audio of voices no longer published
const BASE = new URL('./', self.location).pathname
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg'])))
  self.skipWaiting()
})
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => (k.startsWith('pc-shell-') && k !== SHELL) || (k.startsWith('pc-media-') && k !== MEDIA)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(BASE)) return
  const path = url.pathname.slice(BASE.length)
  if (path.startsWith('api/')) return // never cache the local backend
  // dictionaries (12 MB) and lists: cached copy at once; a background HEAD request checks whether the file changed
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
  }
  if (path.startsWith('audio/')) {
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
  }
  // network-first for the app itself, fall back to cache when offline
  // revalidate with the server: GitHub Pages lets browsers keep index.html for 10 minutes, which would
  // keep an old build (pointing at old assets) after an update
  const fresh = e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request)
  let stored = null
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
  const t = (r.headers.get('etag') || '').replace(/^W\//, '').replace(/"/g, '')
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
  const m = range && /bytes=(\d*)-(\d*)/.exec(range)
  if (!m) return res
  const buf = await res.arrayBuffer()
  const size = buf.byteLength
  const start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1])
  const end = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), size - 1) : size - 1
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mp4',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  })
}
