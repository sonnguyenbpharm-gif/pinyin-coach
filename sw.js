// Pinyin Coach service worker: offline app shell + cache-first audio/data.
// Paths are relative to the worker's scope, so the app works at a domain root or in a sub-folder.
const SHELL = 'pc-shell-v5'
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
  // lists and dictionaries change between releases: network first, cached copy when offline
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
  }
  if (path.startsWith('audio/')) {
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
  }
  // network-first for the app itself, fall back to cache when offline
  // revalidate with the server: GitHub Pages lets browsers keep index.html for 10 minutes, which would
  // keep an old build (pointing at old assets) after an update
  const fresh = e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request)
  e.respondWith(
    fresh
      .then((res) => {
        if (res.ok) caches.open(SHELL).then((c) => c.put(e.request, res.clone()))
        return res
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html'))),
  )
})
