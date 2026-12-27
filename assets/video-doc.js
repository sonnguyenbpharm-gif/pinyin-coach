// Học qua video — phần đọc dữ liệu (không phụ thuộc app, chạy thử được bằng Node: patches/thu-video.mjs)

const CJK = /[\u3400-\u9fff]/

export function youtubeId(text) {
  const s = String(text || '').trim()
  if (/^[\w-]{11}$/.test(s)) return s
  const m = s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/)
  return m ? m[1] : null
}

const secs = (t) =>
  t
    .replace(',', '.')
    .split(':')
    .reduce((a, x) => a * 60 + Number(x), 0)

// nhãn đọc màn hình YouTube chèn sau mốc giờ: "4 giây", "1 phút, 5 giây", "1 minute, 5 seconds", "4 秒鐘"
const SPOKEN = /^\s*(?:\d+\s*(?:giờ|phút|giây|hours?|minutes?|seconds?|小时|小時|分钟|分鐘|分|秒钟|秒鐘|秒)[,，、\s]*)+/i
const UNIT = [/^(giờ|hour|小时|小時)/i, /^(phút|minute|分)/i]
const unlabel = (t, at) => {
  const m = t.match(SPOKEN)
  if (!m) return t
  let sum = 0
  for (const [, n, u] of m[0].matchAll(/(\d+)\s*([^\d\s,，、]+)/g)) sum += n * (UNIT[0].test(u) ? 3600 : UNIT[1].test(u) ? 60 : 1)
  return sum === at ? t.slice(m[0].length) : t
}
const clean = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\[[^\]]*\]|【[^】]*】|♪/g, '')
    .replace(/〇/g, '零')
    .replace(/\s+/g, ' ')
    .trim()

const TONED = /[ăĕĭŏŭāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i
const D = '零一二三四五六七八九'
/** Số Ả Rập → chữ để có Pinyin đúng cách đọc: 44 → 四十四, 2点 → 两点, 2025年 → 二零二五年. */
export function readNumbers(t) {
  return t
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(/第(\d{1,4})/g, (_, a) => '第' + whole(+a))
    .replace(/(\d{1,2}):(\d{2})(?!\d)/g, (_, a, b) => `${+a}点${+b ? (+b < 10 ? '零' : '') + +b + '分' : ''}`)
    .replace(/(\d+)(?:\.(\d+))?([^\d]?)/g, (_, a, dec, nx) => {
      const each = (x) => [...x].map((c) => D[+c]).join('')
      if (dec) return whole(+a) + '点' + each(dec) + nx
      if (a.length > 8 || (a.length > 4 && !/0$/.test(a) && !/[块塊元人米个個]/.test(nx)) || (nx === '年' && a.length === 4) || (a.length > 1 && a[0] === '0')) return each(a) + nx
      if (a === '2' && /[点點个個杯位张張本件只块塊天年次条條家岁歲瓶碗]/.test(nx)) return '两' + nx
      return whole(+a) + nx
    })
}
function whole(n) {
  if (n < 10) return D[n]
  if (n >= 1e4) {
    const hi = Math.floor(n / 1e4)
    const lo = n % 1e4
    return (hi === 2 ? '两' : whole(hi)) + '万' + (lo ? (lo < 1000 ? '零' : '') + (lo < 20 && lo > 9 ? '一' : '') + whole(lo) : '')
  }
  let r = ''
  let zero = false
  for (const [u, name] of [[1000, '千'], [100, '百'], [10, '十'], [1, '']]) {
    const d = Math.floor(n / u) % 10
    if (d) {
      if (zero && r) r += '零'
      r += (u === 1000 && d === 2 ? '两' : u === 10 && d === 1 && !r ? '' : D[d]) + name
      zero = false
    } else zero = true
  }
  return r
}

/**
 * Tách một đoạn phụ đề thành các câu. YouTube hay gộp 2–3 câu vào một mốc giờ và chèn Pinyin,
 * bản dịch xen giữa; chỗ chèn đó, dấu hết câu và khoảng trắng giữa hai cụm chữ Trung là ranh giới câu.
 */
export function splitSentences(text) {
  const marked = text.replace(/[^\u3400-\u9fff，。！？、；：,.!?;:0-9]+(?:[，。！？、；：]*[^\u3400-\u9fff，。！？、；：]+)*/g, (x) => {
    if (TONED.test(x) || x.trim().split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length >= 3) return '\n' + (x.match(/(\d[\d:]*)\s*$/)?.[1] || '')
    return x.trim() ? x : /\s/.test(x) ? '\n' : x
  })
  const out = []
  for (const part of marked.split('\n'))
    for (const m of part.match(/[^。！？!?…]+[。！？!?…]*[”」』"]?|[。！？!?…]+/g) || []) {
      const t = m.trim().replace(/^[，,、；;：:.\s]+/, '')
      if (CJK.test(t)) out.push(t)
      else if (out.length && /^[。！？!?…]+$/.test(t)) out[out.length - 1] += t
    }
  return out
}

/**
 * Đọc phụ đề: bản chép lời sao chép từ YouTube (0:04 …), hoặc tệp .srt / .vtt.
 * Trả [{ s, e, hz, about? }] theo thứ tự thời gian; e là lúc hết câu (giây).
 * about: mốc giờ ước theo độ dài câu, vì nhiều câu chung một mốc.
 */
export const parseTranscript = (raw) => zhCues(raw).flatMap((c) => c.lines)

/** Các đoạn phụ đề theo mốc giờ, chưa lọc ngôn ngữ: [{ s, e?, t }]. */
function readCues(raw) {
  const text = String(raw || '').replace(/^\ufeff/, '').replace(/\r\n?/g, '\n')
  const cues = []
  if (/\d[.,]\d{3}\s*-->/.test(text)) {
    // theo từng dòng mốc giờ, vì có tệp thiếu dòng trống giữa hai đoạn
    const rows = text.split('\n')
    let cur = null
    rows.forEach((row, k) => {
      const m = row.match(/((?:\d+:)?\d{1,2}:\d{2}[.,]\d{3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{3})/)
      if (m) cues.push((cur = { s: secs(m[1]), e: secs(m[2]), t: '' }))
      else if (cur && !(/^\s*\d+\s*$/.test(row) && /-->/.test(rows[k + 1] || ''))) cur.t += row + '\n'
    })
    // phụ đề tự động của YouTube cuộn hai dòng: dòng trên lặp lại câu trước
    if (/<\d+:\d{2}:\d{2}\.\d{3}>/.test(text)) {
      let seen = ''
      for (const c of cues) {
        const list = c.t.split('\n').map(clean).filter(Boolean)
        const fresh = list.filter((x) => x !== seen)
        if (list.length) seen = list[list.length - 1]
        c.t = fresh.join('\n')
      }
    }
  } else {
    let cur = null
    const rows = text.split('\n').map((line) => {
      const m = line.match(/^\s*[[(]?((?:\d{1,2}:)?\d{1,3}:[0-5]\d)[\])]?(?!\d)(\s*)(.*)$/)
      return { line, at: m ? secs(m[1]) : null, tight: !!m && !m[2] && CJK.test(m[3][0] || ''), t: m?.[3] }
    })
    rows.forEach((r, k) => {
      // "7:30我起床" là lời nói, không phải mốc giờ, khi nó lạc khỏi thứ tự thời gian
      const next = rows.slice(k + 1).find((x) => x.at !== null)
      const talk = r.tight && cur && (r.at < cur.s || (next && !next.tight ? next.at < r.at : r.at - cur.s > 120))
      if (r.at !== null && !talk) cues.push((cur = { s: r.at, t: unlabel(r.t, r.at) }))
      else if (cur && r.line.trim()) cur.t += ' ' + (cur.t ? r.line : unlabel(r.line, cur.s))
    })
  }
  return cues.sort((a, b) => a.s - b.s)
}

function zhCues(raw) {
  const out = []
  for (const c of readCues(raw)) {
    // phụ đề hai thứ tiếng: chỉ giữ dòng có chữ Trung
    const zh = clean(c.t.split('\n').filter((x) => CJK.test(x)).join(' '))
    if (!CJK.test(zh)) continue
    const last = out[out.length - 1]
    if (last && last.zh === zh && c.s - last.s < 1) continue
    if (last && last.s === c.s) last.zh += ' ' + zh
    else out.push({ s: c.s, e: c.e, zh })
  }
  return out.map((x, i) => {
    const next = out[i + 1]?.s ?? Infinity
    let e = Math.min(x.e ?? next, next)
    const parts = splitSentences(x.zh).map(readNumbers)
    const len = parts.map((p) => p.replace(/[^\u3400-\u9fffA-Za-z]/g, '').length + 1.5) // 1,5: quãng nghỉ giữa hai câu
    const sum = len.reduce((a, b) => a + b, 0)
    if (!Number.isFinite(e)) e = x.s + Math.max(3, sum * 0.45)
    let at = x.s
    const lines = parts.map((hz, k) => {
      const s = at
      at = k === parts.length - 1 ? e : at + ((e - x.s) * len[k]) / sum
      return { s: +s.toFixed(2), e: +at.toFixed(2), hz, ...(parts.length > 1 && { about: true }) }
    })
    return { s: x.s, lines }
  })
}

const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉĩịọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i
/** Phụ đề này có phải tiếng Việt không (có mốc giờ và chữ riêng của tiếng Việt). */
export const viCues = (raw) => {
  const cues = readCues(raw)
    .map((c) => ({ s: c.s, t: clean(c.t.replace(/\n/g, ' ')) }))
    .filter((c) => c.t && !CJK.test(c.t))
  return cues.filter((c) => VI.test(c.t)).length * 2 > cues.length ? cues : []
}
/**
 * Ghép phụ đề tiếng Việt của kênh vào từng câu tiếng Trung. Hai bản hay gộp câu khác nhau, nên chỉ so
 * trong đoạn mà hai bên cùng bắt đầu; số câu không khớp thì để trống (máy dịch câu đó), không đoán.
 * Trả mảng nghĩa cùng thứ tự với parseTranscript(rawZh); '' = chưa ghép được.
 */
export function matchVi(rawZh, rawVi) {
  const Z = zhCues(rawZh)
  const V = viCues(rawVi)
  const out = []
  const cuts = [] // [đoạn Trung, đoạn Việt] cùng bắt đầu, lệch dưới 1 giây
  let j = 0
  Z.forEach((z, i) => {
    let k = j
    while (k < V.length && V[k].s < z.s - 0.999) k++
    if (k < V.length && Math.abs(V[k].s - z.s) < 1) cuts.push([i, k]), (j = k + 1)
  })
  let done = 0
  cuts.forEach(([i, k], n) => {
    const [i2, k2] = cuts[n + 1] || [Z.length, V.length]
    while (done < i) out.push(...Z[done++].lines.map(() => ''))
    const zh = Z.slice(i, i2).flatMap((c) => c.lines)
    const cues = V.slice(k, k2).map((c) => c.t)
    const all = cues.join(' ')
    const sent = (all.match(/(?:[^.!?…]|[.](?=\d))+[.!?…]*["”’]*/g) || []).map((x) => x.trim()).filter((x) => /[\p{L}\d]/u.test(x))
    let vi = zh.length === 1 ? [all] : [sent, cues].find((x) => x.length === zh.length)
    if (vi && zh.length > 1) {
      // câu dài phải ứng với nghĩa dài; lệch hẳn tức là ghép nhầm chỗ
      const size = zh.map((l) => l.hz.replace(/[^\u3400-\u9fff\w]/g, '').length)
      const rate = all.length / size.reduce((a, b) => a + b, 0)
      if (vi.some((t, x) => t.length / size[x] > rate * 2.5 || t.length / size[x] < rate / 2.5)) vi = null
    }
    out.push(...zh.map((_, x) => (vi ? vi[x][0].toUpperCase() + vi[x].slice(1) : '')))
    done = i2
  })
  while (done < Z.length) out.push(...Z[done++].lines.map(() => ''))
  return out
}

/** Dòng đang nói ở giây t (-1 nếu chưa tới câu đầu). */
export function lineAt(lines, t) {
  let lo = 0
  let hi = lines.length - 1
  let r = -1
  while (lo <= hi) {
    const m = (lo + hi) >> 1
    if (lines[m].s <= t + 0.02) (r = m), (lo = m + 1)
    else hi = m - 1
  }
  return r
}

/** Bỏ dấu, dấu câu, khoảng trắng để so bài viết với Pinyin (chỉ so chữ, chưa so thanh; ü = u = v). */
export const letters = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/v/g, 'u')
    .replace(/[^a-z0-9]/g, '')

/** So bài viết với các từ của câu. Trả { ok, words: [đúng?] }; từ thiếu/sai không làm hỏng các từ sau. */
export function checkDictation(input, words) {
  const got = letters(input)
  const want = words.map((w) => letters(w))
  if (got === want.join('')) return { ok: true, words: want.map(() => true) }
  // dãy con chung dài nhất theo từng chữ cái; một từ đúng khi mọi chữ của nó khớp liền nhau
  const all = want.join('')
  const n = got.length
  const m = all.length
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = got[i] === all[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const hit = new Array(m).fill(-1)
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (got[i] === all[j]) hit[j++] = i++
    else if (L[i + 1][j] >= L[i][j + 1]) i++
    else j++
  }
  let p = 0
  const ok = want.map((w) => {
    const from = p
    p += w.length
    for (let k = from; k < p; k++) if (hit[k] < 0 || (k > from && hit[k] !== hit[k - 1] + 1)) return false
    return true
  })
  return { ok: false, words: ok }
}

// ---------------------------------------------------------------- tách từ và đọc Pinyin theo từ điển của app
const MARK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' }
const syllable = (s) => {
  const t = +s.slice(-1)
  const b = s.slice(0, -1).replace(/v|u:/, 'ü')
  if (!(t >= 1 && t <= 4)) return b
  const at = /[ae]/.test(b) ? b.search(/[ae]/) : b.includes('ou') ? b.indexOf('o') : Math.max(...[...'iouü'].map((c) => b.lastIndexOf(c)))
  return at < 0 ? b : b.slice(0, at) + MARK[b[at]][t - 1] + b.slice(at + 1)
}
const joined = (num) =>
  num
    .split(' ')
    .map((s, i, a) => (i && s === 'er5' && i === a.length - 1 ? 'r' : (i && /^[aoe]/.test(s) ? '’' : '') + syllable(s)))
    .join('')
const NUMERAL = /^[零一二两三四五六七八九十百千万]+$/
function valueOf(z) {
  let n = 0
  let d = 0
  for (const c of z) {
    if (c === '万') {
      n = (n + d) * 1e4
      d = 0
      continue
    }
    const u = { 十: 10, 百: 100, 千: 1000 }[c]
    if (u) (n += (d || 1) * u), (d = 0)
    else d = c === '两' ? 2 : D.indexOf(c)
  }
  return n + d
}
// chữ nhiều âm đứng một mình: chọn âm theo chữ đứng cạnh
// p, n: từ đứng trước, đứng sau; pre: cả đoạn đứng trước
const WHO = /(我|你|您|他|她|它|们|大家|妈妈|爸爸|妈|爸|老师|学生|同学|朋友|医生|先生|小姐|哥哥|姐姐|弟弟|妹妹|孩子|人|小[\u4e00-\u9fff])$/
const ALONE = {
  得: (p, n, pre) =>
    /^(了|到|过|第)/.test(n) && (!pre || WHO.test(pre)) ? ['de2', 'được, đạt được']
      : !pre || WHO.test(pre) || /^(就|还|都|也|又|今天|明天|现在|必)$/.test(p) ? ['dei3', 'phải'] : ['de5', '(trợ từ nối động từ với mức độ, kết quả)'],
  地: (p, n) => (n && p.length > 1 && !NUMERAL.test(p) && !WHO.test(p) ? ['de5', '(trợ từ đứng sau từ chỉ cách làm)'] : null),
  长: (p, n) => (/^(得|高|胖|出)/.test(n) || (/^[我你他她它]$|们$/.test(p) && !n) ? ['zhang3', 'lớn lên; trông (có vẻ)'] : ['chang2', 'dài']),
  还: (p, n, pre) => (/^(给|钱|书|了|我|你|他|她|您)/.test(n) || (!n && /把/.test(pre)) ? ['huan2', 'trả lại'] : null),
  只: (p) => (NUMERAL.test(p) || /^[这那几每]$/.test(p) ? ['zhi1', '(lượng từ cho con vật)'] : null),
  着: (p, n, pre) => (/(睡|找|买|猜|用|借|够)[不得没]?$/.test(pre) && !/^[他她我你]/.test(n) ? ['zhao2', '(đạt được kết quả)'] : null),
  教: () => ['jiao1', 'dạy'],
  弹: () => ['tan2', 'chơi (đàn), gảy'],
  大夫: () => ['dai4 fu5', 'bác sĩ'],
  觉: () => ['jiao4', 'giấc ngủ'],
  女儿: () => ['nv3 er2', 'con gái'],
  嗯: () => ['en5', 'ừ, vâng'],
}
/** Phần từ điển đủ để makeReader đọc đoạn này: một bài chỉ cần vài trăm mục trong 130.000 mục. */
export function dictFor(dict, text) {
  // bảng tra theo mã ký tự: chạy qua cả từ điển nhanh hơn nhiều so với Set
  const mine = new Uint8Array(65536)
  for (let i = 0; i < text.length; i++) mine[text.charCodeAt(i)] = 1
  const lists = Object.values(dict)
  const own = new Set()
  const out = []
  const scan = (keep) => {
    for (let n = 0; n < lists.length; n++) {
      const list = lists[n]
      for (let m = 0; m < list.length; m++) if (keep(list[m][1])) out.push(list[m])
    }
  }
  const all = (hz) => {
    for (let i = 0; i < hz.length; i++) if (!mine[hz.charCodeAt(i)]) return false
    return true
  }
  scan((hz) => all(hz) && !!own.add(hz))
  // chữ không có mục riêng: makeReader lấy âm trong từ ghép, nên giữ cả các từ ghép có chữ đó
  const lone = [...new Set(text)].filter((c) => CJK.test(c) && !own.has(c))
  if (lone.length) scan((hz) => hz.length > 1 && lone.some((c) => hz.includes(c)) && !all(hz))
  return { x: out }
}

/**
 * Dựng bộ đọc từ từ điển của app { khóa: [[âm có số, chữ, thứ hạng thông dụng, nghĩa]] }.
 * read(đoạn chữ Trung) → [{ py, hz, vi }]: chọn cách cắt có tổng độ thông dụng cao nhất.
 */
export function makeReader(dict, text, std = 'cn') {
  const chars = new Set(text)
  const best = new Map()
  for (const k in dict)
    for (const [num, hz, rank, vi] of dict[k]) {
      let mine = true
      for (const c of hz) if (!chars.has(c)) (mine = false)
      if (!mine) continue
      const old = best.get(hz)
      if (!old) best.set(hz, { num, rank, vi })
      else {
        // giọng phổ thông: âm cuối đọc nhẹ (xǐhuan, péngyou); Đài Loan giữ thanh
        const [lo, hi] = rank < old.rank ? [{ num, rank, vi }, old] : [old, { num, rank, vi }]
        const light = hz.length > 1 && hi.num.endsWith('5') && hi.num.slice(0, -1) === lo.num.slice(0, -1)
        best.set(hz, { num: (std === 'cn' && light) || (std === 'cn' && hi.num === 'shei2') ? hi.num : lo.num, rank: lo.rank, vi: lo.vi || hi.vi })
      }
    }
  // chữ từ điển không có mục riêng (纸, 渴, 养…): lấy âm của nó trong từ ghép thông dụng nhất; không có nữa thì hiện "?"
  const lone = new Map()
  for (const c of chars) if (CJK.test(c) && !best.has(c)) lone.set(c, null)
  if (lone.size)
    for (const k in dict)
      for (const [num, hz, rank] of dict[k]) {
        if (hz.length < 2) continue
        for (let i = 0; i < hz.length; i++) {
          if (!lone.has(hz[i])) continue
          const s = num.split(' ')
          const old = lone.get(hz[i])
          if (s.length === hz.length && !s[i].endsWith('5') && (!old || rank < old.rank)) lone.set(hz[i], { num: s[i], rank })
        }
      }
  const single = (hz) => (lone.get(hz) ? joined(lone.get(hz).num) : '?')
  return (run) => {
    const n = run.length
    const cost = new Array(n + 1).fill(Infinity)
    const from = new Array(n + 1).fill(0)
    cost[0] = 0
    for (let i = 0; i < n; i++)
      for (let l = 1; l <= 7 && i + l <= n; l++) {
        const w = run.slice(i, i + l)
        if (w === '起来' && run[i - 1] === '一') continue // 一起来 = 一起 + 来
        const number = l > 1 && NUMERAL.test(w) && /[十百千万]/.test(w) // 四十四 là một số
        const e = number ? { rank: 0, vi: '1' } : best.get(w)
        if (!e && l > 1) continue
        const c = cost[i] + Math.log((e ? e.rank : 3e5) + 3) + 2.5 + (l > 1 && !e.vi ? 7 : 0) // từ ghép chưa có nghĩa: tách nhỏ để tra được
        if (c < cost[i + l]) (cost[i + l] = c), (from[i + l] = i)
      }
    const words = []
    for (let i = n; i > 0; i = from[i]) words.unshift(run.slice(from[i], i))
    const list = words.map((hz, i) => {
      if (NUMERAL.test(hz) && hz.length > 1 && /[十百千万]/.test(hz) && !(best.has(hz) && best.get(hz).vi))
        return { hz, py: (/^一[百千]/.test(hz) ? 'yì' : /^一万/.test(hz) ? 'yí' : joined(best.get(hz[0])?.num || '')) + [...hz.slice(1)].map((c) => joined(best.get(c)?.num || '')).join(''), vi: String(valueOf(hz)) }
      const e = best.get(hz)
      const alone = ALONE[hz]?.(words[i - 1] || '', words[i + 1] || '', words.slice(0, i).join(''))
      if (alone) return { hz, py: joined(alone[0]), vi: alone[1] }
      if (std === 'tw' && hz.startsWith('星期') && e) return { hz, py: joined(e.num.replace('qi1', 'qi2')), vi: e.vi }
      return { hz, py: e ? joined(e.num) : single(hz), vi: e?.vi || '' }
    })
    // 儿 đứng rời là âm cuốn lưỡi của từ trước: yìdiǎnr, huàhuàr
    for (let i = list.length - 1; i > 0; i--)
      if (list[i].hz === '儿' && list[i - 1].py && list[i - 1].py !== '?') {
        list[i - 1].hz += '儿'
        list[i - 1].py += 'r'
        list.splice(i, 1)
      }
    // yī, bù đứng riêng đọc theo thanh của chữ sau: yí gè, yì bēi, bú shì
    list.forEach((w, i) => {
      const c0 = w.hz[0]
      // 看一看: 一 giữa hai động từ lặp đọc nhẹ
      if (w.hz === '一' && list[i - 1]?.hz.length === 1 && list[i - 1].hz === list[i + 1]?.hz) return (w.py = 'yi')
      if (/^(.)一\1$/.test(w.hz)) return (w.py = w.py.replace(/y[īíǐì]/, 'yi'))
      if (/^一[月号日]/.test(w.hz)) return (w.py = 'yī' + w.py.slice(2))
      const before = list[i - 1]?.hz || ''
      if ((c0 !== '一' && c0 !== '不') || (NUMERAL.test(w.hz) && w.hz.length > 1) || NUMERAL.test(before) || before === '第') return
      const own = w.hz.length > 1
      const after = own ? w.hz[1] : list[i + 1]?.hz[0]
      if (!after || NUMERAL.test(after) || (c0 === '一' && /[月号日]/.test(after))) return
      const c = (own ? w.py.slice(2) : list[i + 1].py).match(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/)
      const four = after === '个' || (c && /[àèìòùǜ]/.test(c[0]))
      const rest = own ? w.py.slice(2) : ''
      w.py = (c0 === '不' ? (four ? 'bú' : 'bù') : four ? 'yí' : 'yì') + rest
    })
    return list
  }
}
