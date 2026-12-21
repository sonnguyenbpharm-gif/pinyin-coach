// Pinyin Coach service worker: offline app shell + cache-first audio/data.
// Paths are relative to the worker's scope, so the app works at a domain root or in a sub-folder.
const SHELL = 'pc-shell-v6' // v6: audio byte ranges for Safari, dictionary refreshed only on a new release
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
  // dictionaries (12 MB) and lists. Versioned URLs (?v=<content hash>) are kept forever and fetched once;
  // older versions of the same file are dropped. Unversioned ones: cached copy, refreshed in the background.
  if (path.startsWith('data/') || path === 'audio/manifest.json') {
    const versioned = url.searchParams.has('v')
    e.respondWith(
      caches.open(MEDIA).then(async (c) => {
        const hit = await c.match(e.request)
        if (hit && versioned) return hit
        const refresh = fetch(e.request)
          .then(async (res) => {
            if (res.ok) {
              if (versioned) for (const k of await c.keys()) if (new URL(k.url).pathname === url.pathname && k.url !== e.request.url) await c.delete(k)
              await c.put(e.request, res.clone())
            }
            return res
          })
          .catch(() => null)
        if (hit) {
          e.waitUntil(refresh)
          return hit
        }
        return (await refresh) || Response.error()
      }),
    )
    return
  }
  if (path.startsWith('audio/')) {
    e.respondWith(
      caches.open(MEDIA).then(async (c) => {
        const key = new Request(e.request.url)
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
  const saved = fresh.then((res) => {
    if (res.ok) {
      const copy = res.clone()
      caches.open(SHELL).then((c) => c.put(e.request, copy))
    }
    return res
  })
  e.waitUntil(saved.catch(() => null))
  const cached = () => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))
  // a weak signal must not leave a white screen: after 4 s use the cached copy if there is one
  const timeout = new Promise((res) => setTimeout(() => cached().then((r) => r && res(r)), 4000))
  e.respondWith(Promise.race([saved, timeout]).catch(() => cached().then((r) => r || Response.error())))
})

// Safari's audio player asks for byte ranges and can stall forever on a plain 200: answer with a 206 slice
async function withRange(req, res) {
  const range = req.headers.get('range')
  const m = range && /bytes=(\d*)-(\d*)/.exec(range)
  if (!m) return res
  const buf = await res.arrayBuffer()
  const size = buf.byteLength
  let start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1])
  let end = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), size - 1) : size - 1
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
