// Pinyin Coach service worker: offline app shell + cache-first audio/data.
// Paths are relative to the worker's scope, so the app works at a domain root or in a sub-folder.
const SHELL = 'pc-shell-v8' // v8: app files cache-first from one complete snapshot, refreshed in the background
const MEDIA = 'pc-media-v2' // v2: drops cached audio of voices no longer published
const BASE = new URL('./', self.location).pathname
self.addEventListener('install', (e) => {
  e.waitUntil(refresh())
  self.skipWaiting()
})
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => (k.startsWith('pc-shell-') && !k.startsWith(SHELL)) || (k.startsWith('pc-media-') && k !== MEDIA)).map((k) => caches.delete(k))))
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
  // the app itself: at once from the saved snapshot (no network wait when switching screens); see below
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
  return x.origin + x.pathname.replace(/\/index\.html$/, '/')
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
    if (!/\.(js|html)$|\/$/.test(key)) return
    const inAssets = key.includes('/assets/')
    const refs = [...new TextDecoder().decode(buf).matchAll(/["'`](\.\/(?:[\w./-]+\.(?:js|css)|linh-vat\/[\w-]+\.svg))(?:\?[^"'`]*)?["'`]/g)].map((m) => keyOf(new URL(m[1], key)))
    // tệp được import thẳng thì bắt buộc phải có, thiếu là app không mở được
    const hard = new Set([...new TextDecoder().decode(buf).matchAll(/\b(?:from|import)\s*["'](\.\/[\w./-]+\.js)["']/g)].map((m) => keyOf(new URL(m[1], key))))
    await Promise.all(refs.filter((r) => !r.endsWith('/sw.js')).map((r) => visit(r, !inAssets || hard.has(r))))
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
