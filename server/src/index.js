// Máy chủ Pinyin Coach: AI (giữ nguyên) + tài khoản người dùng + đồng bộ dữ liệu học.
import { translate, stt, assess, interpret } from './ai.js'

const DAY = 86400000
const SESSION_DAYS = 180
const PUSH_MAX = 500 // bản ghi mỗi lần đẩy
const PULL_MAX = 1000 // bản ghi mỗi lần kéo
const REC_MAX = 600 * 1024 // ký tự mỗi bản ghi (D1 nhận tối đa 2 MB một dòng); sync.js dùng cùng số này
const SYNC_STORES = new Set(['library', 'cards', 'attempts', 'listening', 'study', 'kv'])
const USER_RE = /^[a-z0-9._-]{3,32}$/

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || ''
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0] || '',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-App-Key, X-App-User',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    }
    const json = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } })
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    const url = new URL(req.url)
    const route = url.pathname.replace(/\/+$/, '')
    if (req.method === 'GET' && (route === '' || route === '/'))
      return new Response(
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Pinyin Coach</title><body style="font-family:system-ui;max-width:32rem;margin:3rem auto;padding:0 1rem;line-height:1.5"><h1 style="font-size:1.3rem">Máy chủ Pinyin Coach đang chạy ✓</h1><p>Mở app tại <a href="https://sonnguyenbpharm-gif.github.io/pinyin-coach/">sonnguyenbpharm-gif.github.io/pinyin-coach</a>.</p></body>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
      )
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405)
    if (allowed.length && !allowed.includes(origin)) return json({ error: 'origin not allowed' }, 403)

    try {
      const body = route.startsWith('/stt') || route.startsWith('/assess') ? null : await req.json().catch(() => ({}))

      // --- không cần đăng nhập ---
      if (route === '/auth/login') return json(await login(env, body, req))
      if (route === '/auth/register') return json(await register(env, body), 201)

      // --- cần đăng nhập ---
      const me = await authenticate(env, req)
      if (!me) return json({ error: 'wrong app key' }, 401)

      if (route === '/auth/me') return json(publicUser(me))
      if (route === '/auth/password') return json(await changePassword(env, me, body, req))
      if (route === '/auth/logout') return json(await logout(env, req))

      if (route.startsWith('/admin/')) {
        if (me.role !== 'admin') return json({ error: 'admin only' }, 403)
        return json(await admin(env, me, route.slice(7), body))
      }

      if (route === '/sync/pull') return json(await pull(env, me, body))
      if (route === '/sync/push') return json(await push(env, me, body))
      if (route.startsWith('/lessons/')) return json(await lessons(env, me, route.slice(9), body))

      if (!underLimit(env, me, route)) return json({ error: 'daily limit reached' }, 429)
      if (route === '/translate') return json(await translate(env, body))
      if (route === '/stt') return json(await stt(env, url, req))
      if (route === '/assess') return json(await assess(env, url, req))
      if (route === '/interpret') return json(await interpret(env, body))
      return json({ error: 'unknown route' }, 404)
    } catch (e) {
      return json({ error: String(e.message || e) }, e.status || 502)
    }
  },
}

// ---------------------------------------------------------------- tiện ích
function fail(msg, status = 400) {
  const e = new Error(msg)
  e.status = status
  return e
}
function safeEqual(a, b) {
  a = String(a)
  b = String(b)
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const randomToken = (n = 32) =>
  b64(crypto.getRandomValues(new Uint8Array(n))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
async function sha256(s) {
  return b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
}
async function hashPassword(pass, salt = crypto.getRandomValues(new Uint8Array(16)), iter = 100000) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256)
  return `pbkdf2$${iter}$${b64(salt)}$${b64(bits)}`
}
async function verifyPassword(pass, stored) {
  const [kind, iter, salt] = String(stored).split('$')
  if (kind !== 'pbkdf2') return false
  return safeEqual(await hashPassword(pass, unb64(salt), Number(iter)), stored)
}
function tempPassword() {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789'
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => abc[x % abc.length]).join('')
}
function publicUser(u) {
  return {
    id: u.id,
    user: u.username,
    display: u.display,
    role: u.role,
    status: u.status,
    mustChange: !!u.must_change,
    note: u.note,
    createdAt: u.created_at,
    approvedAt: u.approved_at,
    lastLogin: u.last_login,
  }
}
const adminName = (env) => String(env.ADMIN_USER || 'admin').toLowerCase()

// tài khoản admin gốc lấy từ ADMIN_USER/ADMIN_PASS; tạo dòng trong bảng users lần đầu
async function ensureAdminRow(env) {
  const name = adminName(env)
  let u = await env.DB.prepare('SELECT * FROM users WHERE username=?').bind(name).first()
  if (!u) {
    await env.DB.prepare(
      "INSERT INTO users (username, display, pass_hash, role, status, created_at, approved_at) VALUES (?, 'Admin', ?, 'admin', 'active', ?, ?)",
    )
      .bind(name, await hashPassword(env.ADMIN_PASS), Date.now(), Date.now())
      .run()
    u = await env.DB.prepare('SELECT * FROM users WHERE username=?').bind(name).first()
  } else if (u.role !== 'admin' || u.status !== 'active') {
    await env.DB.prepare("UPDATE users SET role='admin', status='active' WHERE id=?").bind(u.id).run()
    u = { ...u, role: 'admin', status: 'active' }
  }
  return u
}

// ---------------------------------------------------------------- xác thực
async function authenticate(env, req) {
  const key = req.headers.get('X-App-Key') || ''
  const user = (req.headers.get('X-App-User') || '').trim().toLowerCase()
  if (!key) return null
  // tương thích bản cũ: admin đăng nhập bằng mật khẩu gốc
  if (env.ADMIN_PASS && user === adminName(env) && safeEqual(key, env.ADMIN_PASS)) return ensureAdminRow(env)
  // tương thích bản cũ: khóa app chung, không tên người dùng → chỉ dùng AI
  if (env.APP_KEY && !user && safeEqual(key, env.APP_KEY)) return { id: 0, anonymous: true, role: 'app', username: '' }
  const row = await env.DB.prepare(
    "SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.status='active'",
  )
    .bind(await sha256(key), Date.now())
    .first()
  if (!row || (user && row.username !== user)) return null
  return row
}

async function newSession(env, u, req) {
  const token = randomToken()
  const now = Date.now()
  const device = (req.headers.get('User-Agent') || '').slice(0, 120)
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at, device) VALUES (?,?,?,?,?)').bind(
      await sha256(token),
      u.id,
      now,
      now + SESSION_DAYS * DAY,
      device,
    ),
    env.DB.prepare('UPDATE users SET last_login=? WHERE id=?').bind(now, u.id),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at<?').bind(now),
  ])
  return token
}

async function login(env, body, req) {
  const name = String(body?.user || '').trim().toLowerCase()
  const pass = String(body?.pass || '')
  if (!name || !pass) throw fail('Thiếu tài khoản hoặc mật khẩu', 400)
  let u
  if (env.ADMIN_PASS && name === adminName(env) && safeEqual(pass, env.ADMIN_PASS)) u = await ensureAdminRow(env)
  else {
    u = await env.DB.prepare('SELECT * FROM users WHERE username=?').bind(name).first()
    if (!u || !(await verifyPassword(pass, u.pass_hash))) throw fail('Sai tài khoản hoặc mật khẩu', 401)
    if (u.status === 'pending') throw fail('Tài khoản đang chờ admin duyệt', 423)
    if (u.status !== 'active') throw fail('Tài khoản đã bị khóa', 410)
  }
  return { token: await newSession(env, u, req), ...publicUser(u) }
}

async function register(env, body) {
  const name = String(body?.user || '').trim().toLowerCase()
  const pass = String(body?.pass || '')
  const display = String(body?.display || '').trim().slice(0, 60)
  const note = String(body?.note || '').trim().slice(0, 300)
  if (!USER_RE.test(name)) throw fail('Tên đăng nhập 3–32 ký tự: chữ thường không dấu, số, dấu . _ -', 400)
  if (name === adminName(env)) throw fail('Tên đăng nhập này đã có người dùng', 409)
  if (pass.length < 6) throw fail('Mật khẩu tối thiểu 6 ký tự', 400)
  const pending = await env.DB.prepare("SELECT COUNT(*) n FROM users WHERE status='pending'").first()
  if (pending.n >= 100) throw fail('Đang có quá nhiều đơn chờ duyệt, thử lại sau', 429)
  const exists = await env.DB.prepare('SELECT id FROM users WHERE username=?').bind(name).first()
  if (exists) throw fail('Tên đăng nhập này đã có người dùng', 409)
  await env.DB.prepare('INSERT INTO users (username, display, note, pass_hash, created_at) VALUES (?,?,?,?,?)')
    .bind(name, display || name, note, await hashPassword(pass), Date.now())
    .run()
  return { ok: true, status: 'pending' }
}

async function changePassword(env, me, body, req) {
  if (me.anonymous) throw fail('Cần đăng nhập tài khoản', 403)
  const oldPass = String(body?.old || '')
  const pass = String(body?.pass || '')
  if (pass.length < 6) throw fail('Mật khẩu mới tối thiểu 6 ký tự', 400)
  if (!(await verifyPassword(oldPass, me.pass_hash))) throw fail('Mật khẩu hiện tại không đúng', 401)
  const keep = await sha256(req.headers.get('X-App-Key') || '')
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET pass_hash=?, must_change=0 WHERE id=?').bind(await hashPassword(pass), me.id),
    // đăng xuất các thiết bị khác
    env.DB.prepare('DELETE FROM sessions WHERE user_id=? AND token_hash<>?').bind(me.id, keep),
  ])
  return { ok: true }
}

async function logout(env, req) {
  await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256(req.headers.get('X-App-Key') || '')).run()
  return { ok: true }
}

// ---------------------------------------------------------------- quản trị
async function admin(env, me, action, body) {
  const id = Number(body?.id)
  const target = id ? await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(id).first() : null
  const needTarget = () => {
    if (!target) throw fail('Không tìm thấy tài khoản', 404)
    if (target.id === me.id && action !== 'reset') throw fail('Không tự thao tác trên tài khoản của chính mình', 400)
  }
  switch (action) {
    case 'users': {
      const { results } = await env.DB.prepare(
        `SELECT u.*, (SELECT COUNT(*) FROM records r WHERE r.user_id=u.id AND r.del=0) recs
         FROM users u ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'active' THEN 1 ELSE 2 END, created_at DESC`,
      ).all()
      return { users: results.map((u) => ({ ...publicUser(u), records: u.recs })) }
    }
    case 'approve':
      needTarget()
      await env.DB.prepare("UPDATE users SET status='active', approved_at=? WHERE id=?").bind(Date.now(), id).run()
      return { ok: true }
    case 'disable':
      needTarget()
      await env.DB.batch([
        env.DB.prepare("UPDATE users SET status='disabled' WHERE id=?").bind(id),
        env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(id),
      ])
      return { ok: true }
    case 'delete':
      needTarget()
      await env.DB.batch([
        env.DB.prepare('DELETE FROM records WHERE user_id=?').bind(id),
        env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(id),
        env.DB.prepare('DELETE FROM users WHERE id=?').bind(id),
      ])
      return { ok: true }
    case 'role':
      needTarget()
      if (!['user', 'admin'].includes(body?.role)) throw fail('Quyền không hợp lệ')
      await env.DB.prepare('UPDATE users SET role=? WHERE id=?').bind(body.role, id).run()
      return { ok: true }
    case 'reset': {
      if (!target) throw fail('Không tìm thấy tài khoản', 404)
      if (target.username === adminName(env)) throw fail('Mật khẩu admin gốc đổi bằng lệnh wrangler secret put ADMIN_PASS', 400)
      const pass = tempPassword()
      await env.DB.batch([
        env.DB.prepare('UPDATE users SET pass_hash=?, must_change=1 WHERE id=?').bind(await hashPassword(pass), id),
        env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(id),
      ])
      return { ok: true, tempPassword: pass }
    }
  }
  throw fail('unknown admin action', 404)
}

// ---------------------------------------------------------------- đồng bộ dữ liệu học
async function pull(env, me, body) {
  if (me.anonymous) throw fail('Cần đăng nhập tài khoản', 403)
  const since = Number(body?.since) || 0
  const { results } = await env.DB.prepare(
    'SELECT store s, k, v, del, upd FROM records WHERE user_id=? AND upd>? ORDER BY upd LIMIT ?',
  )
    .bind(me.id, since, PULL_MAX + 1)
    .all()
  const more = results.length > PULL_MAX
  const recs = results.slice(0, PULL_MAX)
  return { recs, next: recs.length ? recs[recs.length - 1].upd : since, more }
}

let lastUpd = 0
async function push(env, me, body) {
  if (me.anonymous) throw fail('Cần đăng nhập tài khoản', 403)
  const recs = Array.isArray(body?.recs) ? body.recs : []
  if (recs.length > PUSH_MAX) throw fail('Quá nhiều bản ghi một lần', 413)
  const stmts = []
  for (const r of recs) {
    const s = String(r?.s || '')
    const k = String(r?.k ?? '')
    if (!SYNC_STORES.has(s) || !k || k.length > 200) continue
    const del = r.del ? 1 : 0
    const v = del ? null : typeof r.v === 'string' ? r.v : JSON.stringify(r.v ?? null)
    if (v && v.length > REC_MAX) continue
    // upd tăng dần, không trùng, để máy khác kéo về theo thứ tự
    lastUpd = Math.max(lastUpd + 1, Date.now() * 1000)
    stmts.push(
      env.DB.prepare(
        'INSERT INTO records (user_id, store, k, v, del, upd) VALUES (?,?,?,?,?,?) ON CONFLICT(user_id, store, k) DO UPDATE SET v=excluded.v, del=excluded.del, upd=excluded.upd',
      ).bind(me.id, s, k, v, del, lastUpd),
    )
  }
  if (stmts.length) await env.DB.batch(stmts)
  return { ok: true, saved: stmts.length, upd: lastUpd }
}

// ---------------------------------------------------------------- kho bài Luyện nghe chung
// Admin chia sẻ, mọi tài khoản đã duyệt đều mở được. Dùng lại bảng records với user_id = 0 (không tài khoản nào có số này),
// nên không phải đổi cấu trúc database: store 'bai' = cả bài, 'bai-ten' = tên, cấp độ, số câu.
const SHARED = 0
const LESSONS_MAX = 200
async function lessons(env, me, action, body) {
  if (me.anonymous) throw fail('Cần đăng nhập tài khoản', 403)
  if (action === 'list') {
    const { results } = await env.DB.prepare("SELECT v FROM records WHERE user_id=? AND store='bai-ten' AND del=0 ORDER BY upd LIMIT ?")
      .bind(SHARED, LESSONS_MAX)
      .all()
    return { lessons: results.map((r) => JSON.parse(r.v)), canShare: me.role === 'admin' }
  }
  const id = String(body?.id || body?.lesson?.id || '')
  if (!/^[\w-]{11}$/.test(id)) throw fail('Mã video không đúng')
  if (action === 'get') {
    const r = await env.DB.prepare("SELECT v FROM records WHERE user_id=? AND store='bai' AND k=? AND del=0").bind(SHARED, id).first()
    if (!r) throw fail('Bài này không còn được chia sẻ', 404)
    return { lesson: JSON.parse(r.v) }
  }
  if (me.role !== 'admin') throw fail('Chỉ admin chia sẻ được bài', 403)
  if (action === 'unshare') {
    await env.DB.prepare("DELETE FROM records WHERE user_id=? AND store IN ('bai','bai-ten') AND k=?").bind(SHARED, id).run()
    return { ok: true }
  }
  if (action === 'share') {
    const x = body.lesson || {}
    const lines = (Array.isArray(x.lines) ? x.lines : [])
      .map((l) => ({ s: Number(l?.s), e: Number(l?.e), hz: String(l?.hz || '').slice(0, 300), vi: String(l?.vi || '').slice(0, 600), ...(l?.about && { about: true }) }))
      .filter((l) => l.hz && Number.isFinite(l.s) && l.e > l.s)
    if (!lines.length) throw fail('Bài chưa có câu nào')
    if (lines.some((l) => !l.vi)) throw fail('Bài còn câu chưa có nghĩa')
    if ([x.title, ...lines.map((l) => l.vi)].some((t) => /[\u3400-\u9fff]/.test(t || ''))) throw fail('Tên bài và nghĩa chỉ viết tiếng Việt')
    const level = Math.min(6, Math.max(1, Math.round(Number(x.level)) || 1))
    const meta = { id, title: String(x.title || 'Bài nghe').slice(0, 60), level, n: lines.length, len: Math.round(lines[lines.length - 1].e) }
    const v = JSON.stringify({ id, title: meta.title, level, offset: Number(x.offset) || 0, lines })
    if (v.length > REC_MAX) throw fail('Bài dài quá', 413)
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM records WHERE user_id=? AND store='bai-ten' AND k<>?").bind(SHARED, id).first()
    if (n.n >= LESSONS_MAX) throw fail('Kho chung đã đầy', 413)
    const put = (store, val) =>
      env.DB.prepare(
        'INSERT INTO records (user_id, store, k, v, del, upd) VALUES (?,?,?,?,0,?) ON CONFLICT(user_id, store, k) DO UPDATE SET v=excluded.v, del=0',
      ).bind(SHARED, store, id, val, Date.now() * 1000)
    await env.DB.batch([put('bai', v), put('bai-ten', JSON.stringify(meta))])
    return { ok: true }
  }
  throw fail('unknown route', 404)
}

// ---------------------------------------------------------------- giới hạn dùng AI mỗi ngày
const counters = new Map()
function underLimit(env, me, route) {
  if (me.role === 'admin') return true
  const k = new Date().toISOString().slice(0, 10) + route + ':' + (me.id || 'app')
  const n = (counters.get(k) || 0) + 1
  counters.set(k, n)
  if (counters.size > 5000) counters.clear()
  return n <= Number(env.DAILY_LIMIT || 300)
}
