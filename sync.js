// Pinyin Coach — đồng bộ dữ liệu học theo tài khoản (chạy trước app).
// Đọc/ghi thẳng IndexedDB "pinyin-coach" của app; đẩy/kéo qua máy chủ /sync/push, /sync/pull.
// Không đồng bộ bản ghi âm (store "recordings").
import { merge } from './assets/hop-nhat.js'

// nút "Lấy phụ đề" trên YouTube mở app kèm phụ đề sau dấu #: cất ngay và dọn địa chỉ, để đăng nhập hay tải lại không làm mất
if (location.hash.startsWith('#/listen?phu-de=')) {
  try {
    sessionStorage.setItem('pc-phu-de', decodeURIComponent(location.hash.slice(16)))
  } catch {}
  history.replaceState(null, '', '#/listen')
}

const DB_NAME = 'pinyin-coach'
const STORES = ['library', 'cards', 'attempts', 'listening', 'study', 'kv']
const AUTO_INC = new Set(['attempts', 'listening']) // khóa tự tăng: đổi sang khóa toàn cục deviceId:id
const LS = { cloud: 'pc-cloud', user: 'pc-sync-user', since: 'pc-sync-since', hash: 'pc-sync-hash', map: 'pc-sync-map', dev: 'pc-sync-device', last: 'pc-sync-last' }
const PERIOD = 60000
const DEFAULT_URL = 'https://pinyin-coach.sonnguyen-bpharm.workers.dev'

// ------------------------------------------------------------ tiện ích
const ls = {
  get: (k, d = null) => {
    try {
      const v = localStorage.getItem(k)
      return v == null ? d : JSON.parse(v)
    } catch {
      return d
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v))
    } catch {}
  },
  del: (k) => localStorage.removeItem(k),
}
function cloud() {
  const c = ls.get(LS.cloud, {}) || {}
  let url = c.url || DEFAULT_URL
  if (/son-nguyen-a04\.workers\.dev/.test(url)) url = DEFAULT_URL
  return { url: url.replace(/\/+$/, ''), user: (c.user || '').trim().toLowerCase(), key: c.key || '' }
}
const deviceId = () => {
  let d = ls.get(LS.dev)
  if (!d) ls.set(LS.dev, (d = Math.random().toString(36).slice(2, 10)))
  return d
}
function fnv(s) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36) + s.length.toString(36)
}
// mã hóa giá trị IndexedDB sang JSON (giữ Date, mảng số, ArrayBuffer); Blob/File thì bỏ qua cả bản ghi
const b64 = (u8) => {
  let s = ''
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000))
  return btoa(s)
}
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
class Unsyncable extends Error {}
function enc(v) {
  if (v === null || typeof v !== 'object') return v
  if (v instanceof Date) return { $d: v.getTime() }
  if (typeof Blob !== 'undefined' && v instanceof Blob) throw new Unsyncable()
  if (v instanceof ArrayBuffer) return { $ab: b64(new Uint8Array(v)) }
  if (ArrayBuffer.isView(v)) return { $ta: v.constructor.name, d: b64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) }
  if (Array.isArray(v)) return v.map(enc)
  if (v instanceof Map) return { $map: [...v].map(([a, b]) => [enc(a), enc(b)]) }
  if (v instanceof Set) return { $set: [...v].map(enc) }
  const o = {}
  for (const k of Object.keys(v)) if (v[k] !== undefined) o[k] = enc(v[k])
  return o
}
function dec(v) {
  if (v === null || typeof v !== 'object') return v
  if (Array.isArray(v)) return v.map(dec)
  if ('$d' in v) return new Date(v.$d)
  if ('$ab' in v) return unb64(v.$ab).buffer
  if ('$ta' in v) {
    const u8 = unb64(v.d)
    const T = globalThis[v.$ta] || Uint8Array
    return new T(u8.buffer, 0, u8.byteLength / (T.BYTES_PER_ELEMENT || 1))
  }
  if ('$map' in v) return new Map(v.$map.map(([a, b]) => [dec(a), dec(b)]))
  if ('$set' in v) return new Set(v.$set.map(dec))
  const o = {}
  for (const k of Object.keys(v)) o[k] = dec(v[k])
  return o
}

// ------------------------------------------------------------ IndexedDB
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, 1)
    // DB chưa có: tạo đúng cấu trúc như app (app sẽ không chạy lại bước nâng cấp)
    r.onupgradeneeded = () => {
      const db = r.result
      for (const k of [LS.since, LS.hash, LS.map]) ls.del(k) // kho mới tinh: mốc cũ không còn đúng, kéo lại từ đầu
      db.createObjectStore('library', { keyPath: 'id' }).createIndex('createdAt', 'createdAt')
      const c = db.createObjectStore('cards', { keyPath: 'id' })
      c.createIndex('itemId', 'itemId')
      c.createIndex('due', 'card.due')
      const a = db.createObjectStore('attempts', { keyPath: 'id', autoIncrement: true })
      a.createIndex('at', 'at')
      a.createIndex('itemId', 'itemId')
      db.createObjectStore('listening', { keyPath: 'id', autoIncrement: true }).createIndex('at', 'at')
      const rec = db.createObjectStore('recordings', { keyPath: 'id', autoIncrement: true })
      rec.createIndex('at', 'at')
      rec.createIndex('itemId', 'itemId')
      db.createObjectStore('study', { keyPath: 'day' })
      db.createObjectStore('kv')
    }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
    r.onblocked = () => rej(new Error('blocked'))
  })
}
const done = (tx) => new Promise((res, rej) => ((tx.oncomplete = res), (tx.onerror = tx.onabort = () => rej(tx.error))))
const req = (r) => new Promise((res, rej) => ((r.onsuccess = () => res(r.result)), (r.onerror = () => rej(r.error))))

// đọc từng trang 200 bản ghi để không khóa màn hình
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

// ------------------------------------------------------------ gọi máy chủ
async function api(path, body) {
  const c = cloud()
  const r = await fetch(c.url + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-App-Key': c.key, 'X-App-User': c.user },
    body: JSON.stringify(body || {}),
    signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined,
  })
  if (r.status === 401) throw Object.assign(new Error('auth'), { auth: true })
  if (!r.ok) throw Object.assign(new Error('sync ' + r.status), { status: r.status, info: await r.json().then((x) => x.error, () => '') })
  return r.json()
}

// ------------------------------------------------------------ đồng bộ
const syncKey = (store, key, map) => {
  if (!AUTO_INC.has(store)) return JSON.stringify(key)
  return map[store + '|' + key] || deviceId() + ':' + key
}
let running = null
let runningPull = false
let state = { status: 'idle', at: 0, error: '' }
const emit = () => window.dispatchEvent(new CustomEvent('pc-sync', { detail: state }))

// câu đã tìm được đọc lại mỗi lần chạm ô nhập: có bản mới thì khỏi báo người học tải lại app
const quiet = (store, key) => store === 'kv' && String(key).startsWith('tim:')

async function pullAll(db) {
  let hash = null // chỉ đọc khi có bản ghi mới
  let map = null
  let since = ls.get(LS.since, 0)
  let changed = 0
  for (let page = 0; page < 200; page++) {
    const { recs, next, more } = await api('/sync/pull', { since })
    if (recs.length) {
      hash ||= ls.get(LS.hash, {})
      map ||= ls.get(LS.map, {})
      const tx = db.transaction(STORES, 'readwrite')
      own.add(tx)
      for (const r of recs) {
        if (!STORES.includes(r.s)) continue
        const os = tx.objectStore(r.s)
        let key
        if (AUTO_INC.has(r.s)) {
          const [dev, id] = r.k.split(':')
          // bản ghi của chính máy này: giữ khóa gốc; của máy khác: khóa số lớn, không đụng khóa tự tăng
          key = dev === deviceId() ? Number(id) : 1e12 + parseInt(fnv(r.k).slice(0, 6), 36)
          map[r.s + '|' + key] = r.k
        } else key = JSON.parse(r.k)
        const hk = r.s + '|' + JSON.stringify(key)
        // chỉ đếm thay đổi thật (bản ghi máy này vừa đẩy lên quay về thì bỏ qua)
        if (r.del) {
          if (!(hk in hash)) continue
          os.delete(key)
          delete hash[hk]
          if (quiet(r.s, key)) continue
        } else {
          let v = dec(JSON.parse(r.v))
          if (os.keyPath) v = { ...v, [os.keyPath]: key }
          const h = fnv(JSON.stringify(enc(v)))
          if (hash[hk] === h) continue
          // máy này cũng có bản ghi đó: gộp thay vì chép đè, rồi đẩy bản gộp lên ở bước sau
          const mine = AUTO_INC.has(r.s) ? undefined : await req(os.get(key))
          let hm = null
          if (mine !== undefined) {
            try {
              hm = fnv(JSON.stringify(enc(mine)))
            } catch {}
          }
          const keep = merge(r.s, key, v, mine, hm !== hash[hk], hk in hash)
          const hn = keep === mine ? hm : keep === v ? h : fnv(JSON.stringify(enc(keep)))
          hash[hk] = h // bản máy chủ đang giữ; khác bản trên máy thì bước đẩy sẽ gửi
          if (hn !== h) dirty.add(r.s)
          if (hn === hm) continue // trên máy không đổi gì
          os.keyPath ? os.put(keep) : os.put(keep, key)
          if (quiet(r.s, key)) continue
        }
        changed++
      }
      await done(tx)
    }
    since = next
    ls.set(LS.since, since)
    if (!more) break
  }
  if (hash) {
    ls.set(LS.hash, hash)
    ls.set(LS.map, map)
  }
  return changed
}

async function pushAll(db) {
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
// bản ghi khác với lần gửi trước (kể cả bản đã xóa)
async function collect(db, stores) {
  let t = performance.now()
  const hash = ls.get(LS.hash, {})
  const map = ls.get(LS.map, {})
  const seen = new Set()
  const out = []
  for (const store of stores) {
    for await (const [key, val] of readAll(db, store)) {
      if (performance.now() - t > 8 && !document.hidden) {
        await breathe()
        t = performance.now()
      }
      const hk = store + '|' + JSON.stringify(key)
      seen.add(hk)
      let e
      try {
        e = JSON.stringify(enc(val))
      } catch (x) {
        if (x instanceof Unsyncable) continue
        throw x
      }
      const h = fnv(e)
      if (hash[hk] !== h) out.push({ hk, h, rec: { s: store, k: syncKey(store, key, map), v: e } })
    }
  }
  for (const hk of Object.keys(hash)) {
    if (seen.has(hk)) continue
    const i = hk.indexOf('|')
    const store = hk.slice(0, i)
    if (!stores.includes(store)) continue
    const key = JSON.parse(hk.slice(i + 1))
    out.push({ hk, h: null, rec: { s: store, k: syncKey(store, key, map), del: 1 } })
  }
  return { out, hash }
}
const REC_MAX = 600 * 1024 // như máy chủ
let big = 0 // số mục quá dài, chỉ nằm trên máy này
async function pushStores(db, stores) {
  const { out: all, hash } = await collect(db, stores)
  // quá dài thì máy chủ không nhận: không gửi, không đánh dấu đã gửi (đăng xuất vẫn cất lại), và báo người học
  const out = all.filter((x) => !(x.rec.v?.length > REC_MAX))
  big += all.length - out.length
  for (let i = 0; i < out.length; i += 200) {
    const part = out.slice(i, i + 200)
    await api('/sync/push', { recs: part.map((x) => x.rec) })
    for (const x of part) x.h ? (hash[x.hk] = x.h) : delete hash[x.hk]
    ls.set(LS.hash, hash)
  }
  return out.length
}

// máy đang có dữ liệu của tài khoản khác → xóa dữ liệu học trên máy trước khi kéo của tài khoản mới
async function wipeLocal(db) {
  const tx = db.transaction([...STORES, 'recordings'], 'readwrite')
  for (const s of [...STORES, 'recordings']) tx.objectStore(s).clear()
  await done(tx)
  for (const k of [LS.since, LS.hash, LS.map, ...PERSONAL]) ls.del(k)
  for (const k of PERSONAL_TAB) sessionStorage.removeItem(k)
  const c = ls.get(LS.cloud)
  if (c?.voice) ls.set(LS.cloud, { ...c, voice: false })
}
// thứ của riêng người học nằm ngoài IndexedDB: danh sách bài chung, bộ thẻ đang ôn dở, câu đã dịch
const PERSONAL = ['pc-bai-chung', 'pc-fc-session', 'pc-mt-cache-v1', 'pc-mic-ok2', 'pc-pron-hear']
const PERSONAL_TAB = ['pc-vi-said', 'pc-hz-hints', 'pc-mic-zh-ai']

// ------------------------------------------------------------ phần chưa gửi được khi đổi tài khoản
// Mất mạng hoặc phiên hết hạn mà đăng xuất: cất phần chưa gửi vào kho riêng theo tên tài khoản,
// đăng nhập lại đúng tài khoản đó trên máy này thì trả về và gửi nốt. Không xóa khi chưa cất xong.
const openStash = () =>
  new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME + '-cho-gui', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('cho')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
async function stash(db, owner) {
  const { out } = await collect(db, STORES)
  if (!out.length) return 0
  const box = await openStash()
  try {
    const tx = box.transaction('cho', 'readwrite')
    const os = tx.objectStore('cho')
    const byKey = new Map(((await req(os.get(owner))) || []).map((r) => [r.s + '|' + r.k, r]))
    for (const { rec } of out) byKey.set(rec.s + '|' + rec.k, rec)
    os.put([...byKey.values()], owner)
    await done(tx)
  } finally {
    box.close()
  }
  return out.length
}
async function unstash(db, owner) {
  const box = await openStash()
  try {
    const recs = await req(box.transaction('cho').objectStore('cho').get(owner))
    if (!recs?.length) return 0
    const tx = db.transaction(STORES, 'readwrite')
    own.add(tx)
    for (const r of recs) {
      const os = tx.objectStore(r.s)
      const [dev, id] = AUTO_INC.has(r.s) ? r.k.split(':') : []
      if (dev && dev !== deviceId()) continue // của máy khác: máy chủ đã có
      const key = dev ? Number(id) : JSON.parse(r.k)
      dirty.add(r.s)
      if (r.del) {
        os.delete(key)
        continue
      }
      let v = dec(JSON.parse(r.v))
      if (os.keyPath) v = { ...v, [os.keyPath]: key }
      const cur = await req(os.get(key))
      const keep = cur === undefined ? v : merge(r.s, key, cur, v, true, true)
      os.keyPath ? os.put(keep) : os.put(keep, key)
    }
    await done(tx)
    const t2 = box.transaction('cho', 'readwrite')
    t2.objectStore('cho').delete(owner)
    await done(t2)
    return recs.length
  } finally {
    box.close()
  }
}

async function syncOnce({ pullOnly = false } = {}) {
  const c = cloud()
  if (!c.user || !c.key) return { skipped: true }
  if (running && runningPull && !pullOnly) return running.catch(() => {}).then(() => syncOnce())
  if (running) return running
  runningPull = pullOnly
  running = (async () => {
    state = { ...state, status: 'syncing' }
    emit()
    const db = await openDB()
    try {
      const owner = ls.get(LS.user)
      if (owner !== c.user) {
        await api('/auth/me') // máy chủ xác nhận đúng tài khoản rồi mới đổi chủ dữ liệu trên máy; sai thì dừng, giữ nguyên
        if (owner) {
          await stash(db, owner)
          await wipeLocal(db)
        }
      }
      ls.set(LS.user, c.user) // dữ liệu hiện có trên máy (nếu chưa gắn ai) thuộc về tài khoản này
      const pulled = (await pullAll(db)) + (await unstash(db, c.user))
      if (!pullOnly) big = 0
      const pushed = pullOnly ? 0 : await pushAll(db)
      state = { status: 'ok', at: Date.now(), error: '', pulled, pushed, big }
      ls.set(LS.last, state.at)
      return state
    } catch (e) {
      state = { ...state, status: e.auth ? 'auth' : 'error', error: String(e.message || e) }
      throw e
    } finally {
      db.close()
      emit()
      running = null
    }
  })()
  return running
}

// đăng xuất: đẩy nốt dữ liệu, rồi xóa dữ liệu học trên máy (máy dùng chung không lộ dữ liệu)
async function logout({ keepLocal = false } = {}) {
  let kept = 0 // số mục chưa gửi được, đang cất trên máy này
  try {
    await syncOnce()
  } catch {}
  if (!keepLocal) {
    const db = await openDB()
    try {
      kept = await stash(db, ls.get(LS.user) || cloud().user) // lỗi ở đây thì dừng, không xóa gì
    } finally {
      db.close()
    }
  }
  try {
    await api('/auth/logout')
  } catch {}
  if (!keepLocal) {
    const db = await openDB()
    await wipeLocal(db)
    db.close()
    ls.del(LS.user)
  }
  const c = ls.get(LS.cloud, {}) || {}
  ls.set(LS.cloud, { url: c.url, user: c.user, key: '', voice: c.voice })
  return { kept }
}

window.PCSync = { syncOnce, logout, state: () => state, cloud, api }

// ------------------------------------------------------------ khởi động
const timeout = (ms) => new Promise((r) => setTimeout(r, ms))
async function boot() {
  // lần đầu trên máy (chưa từng đồng bộ): chờ kéo dữ liệu về rồi mới mở app, tối đa 8 giây
  try {
    ;(await openDB()).close() // kho bị máy dọn mất → tạo lại và xóa mốc đồng bộ trước khi xét "lần đầu"
  } catch {}
  const first = !ls.get(LS.since)
  let touched = 0 // lần chạm gần nhất
  const bootAt = Date.now()
  for (const t of ['pointerdown', 'click', 'keydown']) addEventListener(t, () => (touched = Date.now()), { capture: true, passive: true })
  const start = syncOnce({ pullOnly: true })
  let late = false // app mở trước khi kéo xong
  try {
    late = await Promise.race([start.then(() => false), timeout(first ? 8000 : 300).then(() => true)])
  } catch {}
  await import('./assets/index-Ctw_Wxtz.js')
  setTimeout(() => syncOnce().then((r) => r && r.pulled && refresh(false)).catch(() => {}), 3000)
  // dữ liệu mới từ máy khác: app đọc IndexedDB khi mở màn hình, nên cần tải lại mới hiện ra
  const busy = () => {
    const a = document.activeElement
    return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)
  }
  const refresh = (auto, text = 'Có dữ liệu mới từ máy khác', label = 'Cập nhật', act = () => location.reload()) => {
    if (auto && !busy()) return location.reload()
    if (document.getElementById('pc-sync-bar')) return
    const bar = document.createElement('div')
    bar.id = 'pc-sync-bar'
    bar.style.cssText =
      'position:fixed;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 24px);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:14px;background:#0f172a;color:#fff;font:14px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.25)'
    bar.innerHTML = `<span>${text}</span>`
    const b = document.createElement('button')
    b.textContent = label
    b.style.cssText = 'background:#16a34a;color:#fff;border:0;border-radius:10px;padding:10px 12px;white-space:nowrap;font:600 14px system-ui'
    b.onclick = act
    bar.appendChild(b)
    document.body.appendChild(bar)
  }
  // phiên hết hạn hoặc bị thu hồi: báo ngay, không để ngừng đồng bộ âm thầm; dữ liệu trên máy giữ nguyên
  const expired = () => {
    if (state.status !== 'auth' || !cloud().key) return
    refresh(false, 'Phiên đăng nhập đã hết hạn', 'Đăng nhập lại', () => {
      const c = ls.get(LS.cloud, {}) || {}
      ls.set(LS.cloud, { ...c, key: '' })
      location.reload()
    })
  }
  let toldBig = false
  window.addEventListener('pc-sync', () => {
    expired()
    if (state.status !== 'ok' || !state.big || toldBig) return
    toldBig = true
    refresh(false, `${state.big} mục quá dài, chỉ lưu trên máy này`, 'Đã hiểu', () => document.getElementById('pc-sync-bar')?.remove())
  })
  expired()
  if (late) start.then((r) => r && r.pulled && refresh(!touched)).catch(() => {})
  setInterval(() => {
    if (document.visibilityState !== 'visible') return
    syncOnce()
      .then((r) => r && r.pulled && refresh(false))
      .catch(() => {})
  }, PERIOD)
  // iPhone: Safari có thể dừng trang bất cứ lúc nào khi rời app → đẩy dữ liệu ngay khi ẩn;
  // quay lại app → kéo ngay, có dữ liệu mới thì tải lại
  document.addEventListener('visibilitychange', () => {
    const vis = document.visibilityState === 'visible'
    const at = Date.now()
    if (vis) navigator.serviceWorker?.controller?.postMessage('pc-check') // app mở sẵn lâu ngày vẫn nhận được bản mới
    syncOnce()
      .then((r) => vis && r && r.pulled && refresh(touched < at)) // đã chạm vào app thì chỉ báo, không tự tải lại
      .catch(() => {})
  })
  navigator.serviceWorker?.addEventListener('message', (e) => {
    if (e.data !== 'pc-update') return
    // vừa mở app, chưa chạm gì: nhận bản mới ngay; mỗi lần mở app chỉ tự tải lại một lần
    const now = !touched && Date.now() - bootAt < 30000 && !sessionStorage.getItem('pc-moi')
    if (now) sessionStorage.setItem('pc-moi', '1')
    refresh(now, 'Có bản mới của app')
  })
  window.addEventListener('pagehide', () => syncOnce().catch(() => {}))
  window.addEventListener('online', () => syncOnce().catch(() => {}))
  // vừa đăng nhập trong app: kéo dữ liệu tài khoản về rồi tải lại để app đọc
  let lastKey = cloud().key
  window.addEventListener('pc-cloud', async () => {
    const c = cloud()
    if (c.key && c.key !== lastKey) {
      lastKey = c.key
      try {
        const r = await syncOnce()
        // mở lại từ trang chính (app có thể đã chuyển sang màn giới thiệu khi máy còn trống)
        if (r && r.pulled) location.replace(location.pathname)
      } catch {}
    }
  })
}
if (!new URL(import.meta.url).searchParams.has("lib")) boot()
