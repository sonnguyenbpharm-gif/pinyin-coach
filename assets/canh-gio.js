// Tự canh giờ: đặt mốc giờ từng câu theo quãng nói và quãng nghỉ nghe được trong video.
// Vào: các câu có mốc ước chừng (từ phụ đề) và "đường tiếng" (độ to của tiếng, 50 số mỗi giây, mỗi số một ký tự).
// Đường tiếng chỉ là độ to nhỏ, không dựng lại được lời nói.
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const HOP = 0.02
const CLEAR = 20
const DIP = 10

/** Đọc đường tiếng thành mảng dB (-63..0); null = đoạn không nghe được (quảng cáo, tua). */
export function readSound(text) {
  if (typeof text !== 'string' || !/^[\w.-]{200,200000}$/.test(text)) return null
  const db = Array.from(text, (c) => (c === '.' ? null : ABC.indexOf(c) - 63))
  const got = db.filter((x) => x !== null).length
  return got > db.length * 0.9 ? db : null
}

const rank = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))]

/** Các quãng nói [bắt đầu, kết thúc] tính bằng giây. */
export function speech(db) {
  const n = db.length
  const x = db.map((v) => v ?? -63)
  // làm mượt 60 ms để một tiếng động ngắn không thành lời nói
  const y = x.map((_, i) => (x[Math.max(0, i - 1)] + x[i] + x[Math.min(n - 1, i + 1)]) / 3)
  const on = new Uint8Array(n)
  const half = Math.round(8 / HOP)
  for (let c = 0; c < n; c += 50) {
    const win = y.slice(Math.max(0, c - half), c + half).sort((a, b) => a - b)
    const low = rank(win, 0.08)
    const top = rank(win, 0.9)
    const limit = Math.max(low + (top - low) * 0.42, top - 26)
    for (let i = c; i < Math.min(n, c + 50); i++) on[i] = top - low > 6 && y[i] > limit ? 1 : 0
  }
  const out = []
  for (let i = 0; i < n; i++) {
    if (!on[i]) continue
    let j = i
    while (j < n && on[j]) j++
    const last = out[out.length - 1]
    // trong một từ cũng có chỗ bật hơi im rất ngắn
    if (last && i * HOP - last[1] < 0.06) last[1] = j * HOP
    else out.push([i * HOP, j * HOP])
    i = j
  }
  // hai câu đọc dính liền: chỗ tiếng hạ hẳn xuống trong một quãng dài cũng có thể là ranh giới câu
  const cut = []
  for (const [a, b] of out.filter(([a, b]) => b - a >= 0.08)) {
    let from = a
    for (let i = Math.round((a + 0.3) / HOP); i < (b - 0.3) / HOP; i++) {
      const near = y.slice(i - 8, i + 9)
      if (y[i] > Math.min(...near)) continue
      if (Math.max(...near.slice(0, 8)) - y[i] < DIP || Math.max(...near.slice(9)) - y[i] < DIP || i * HOP - from < 0.3) continue
      cut.push([from, i * HOP])
      from = i * HOP + 0.01
    }
    cut.push([from, b])
  }
  return cut
}

/** Số âm tiết đọc lên của câu (chữ Trung; cụm chữ Latinh tính 2). */
const beats = (hz) => (hz.match(/[\u3400-\u9fff]/g) || []).length + 2 * (hz.match(/[A-Za-z]+/g) || []).length || 1

/**
 * lines: [{ s, e, hz, about? }] từ parseTranscript. Câu không có `about` là câu đầu đoạn phụ đề: YouTube làm tròn xuống giây.
 * Trả [{ s, e, sure }] cùng thứ tự; sure = false khi tiếng không đủ rõ để chắc chắn.
 */
export function align(lines, db) {
  const seg = speech(db)
  if (seg.length < lines.length * 0.5) return null
  const starts = lines.map((l, i) => !i || !l.about || Math.abs(l.s - Math.round(l.s)) < 0.001)
  const dur = [0]
  for (const [a, b] of seg) dur.push(dur[dur.length - 1] + b - a)
  const talk = (i, j) => dur[j] - dur[i] // tổng thời gian có tiếng của các quãng i..j-1
  // nhạc nền to gần bằng giọng thì chỗ nghỉ không còn rõ: không nhận là chắc
  const lv = db.filter((v) => v !== null).sort((a, b) => a - b)
  const clear = rank(lv, 0.9) - rank(lv, 0.1) >= CLEAR
  // phụ âm gió đầu câu (x, sh, t…) nhỏ hơn nguyên âm nhiều: lùi về chỗ tiếng bắt đầu nổi lên khỏi nền
  const soft = (t) => {
    let i = Math.round(t / HOP)
    const min = i - 12
    const floor = Math.max(-50, Math.min(...db.slice(Math.max(0, i - 30), i + 1).map((x) => x ?? -63)) + 12)
    while (clear && i > Math.max(1, min) && (db[i - 1] ?? -63) > floor) i--
    return Math.min(t, i * HOP)
  }
  const gap = seg.map((x, i) => (i ? x[0] - seg[i - 1][1] : 9))
  // tốc độ đọc chung của bài (giây mỗi âm tiết)
  const all = lines.reduce((a, l) => a + beats(l.hz), 0)
  const from = seg.findIndex((x) => x[1] > lines[0].s)
  const pace = talk(Math.max(0, from), seg.length) / all
  const cand = lines.map((l, i) => {
    let a = i
    while (a > 0 && !starts[a]) a--
    let b = i + 1
    while (b < lines.length && !starts[b]) b++
    // câu giữa đoạn có thể nằm bất cứ đâu trong đoạn phụ đề của nó
    const lo = starts[i] ? l.s - 1.6 : lines[a].s - 0.5
    const hi = starts[i] ? l.s + 3 : b < lines.length ? lines[b].s + 1.5 : Infinity
    const list = []
    seg.forEach((x, k) => {
      if (x[0] > lo && x[0] < hi) list.push(k)
    })
    return list
  })
  const place = (i, k) => {
    const d = seg[k][0] - lines[i].s
    // phụ đề thường hiện sớm hơn tiếng một chút và bị làm tròn xuống: tiếng tới trong 0..1,3 giây sau là bình thường
    const off = starts[i] ? Math.max(0, -d, d - 1.3) : Math.abs(d - 0.5) / 2.2
    return off * off * 2 - 1.6 * Math.min(1, gap[k] / 0.6) - Math.min(1, gap[k] / 1.8)
  }
  const span = (i, k, j) => {
    const r = Math.log(talk(k, j) / (beats(lines[i].hz) * pace))
    let inner = 0
    for (let q = k + 1; q < j; q++) inner = Math.max(inner, gap[q])
    return r * r * 2.2 + Math.min(1, inner / 0.8) * 0.7
  }
  // quy hoạch động: chọn quãng nói mở đầu cho từng câu sao cho tổng độ lệch nhỏ nhất
  let prev = new Map(cand[0].map((k) => [k, { c: place(0, k), p: null, k }]))
  if (!prev.size) return null
  for (let i = 1; i < lines.length; i++) {
    const now = new Map()
    for (const k of cand[i]) {
      let best = null
      for (const [q, st] of prev) {
        if (q >= k) continue
        const c = st.c + span(i - 1, q, k)
        if (!best || c < best.c) best = { c, p: st }
      }
      if (best) now.set(k, { c: best.c + place(i, k), p: best.p, k })
    }
    if (!now.size) return null
    prev = now
  }
  let end = null
  const L = lines.length - 1
  const stop = (k) => {
    // câu cuối hết ở quãng nghỉ dài đầu tiên sau khi đã đủ lời
    let j = k + 1
    while (j < seg.length && (talk(k, j) < beats(lines[L].hz) * pace * 0.7 || gap[j] < 0.5)) j++
    return j
  }
  for (const [k, st] of prev) {
    const c = st.c + span(L, k, stop(k))
    if (!end || c < end.c) end = { c, st }
  }
  const pick = []
  for (let st = end.st; st; st = st.p) pick.unshift(st.k)
  return lines.map((l, i) => {
    const k = pick[i]
    const j = i < L ? pick[i + 1] : stop(k)
    const next = i < L ? seg[j][0] : Infinity
    const s = Math.max(i ? seg[k - 1][1] + 0.02 : 0, soft(seg[k][0]) - 0.1)
    const e = Math.min(seg[j - 1][1] + 0.25, next - 0.06)
    const r = talk(k, j) / (beats(l.hz) * pace)
    const sure = clear && r > 0.5 && r < 1.9 && gap[k] >= 0.14 && (i === L || gap[j] >= 0.14)
    return { s: +s.toFixed(2), e: +e.toFixed(2), sure }
  })
}
