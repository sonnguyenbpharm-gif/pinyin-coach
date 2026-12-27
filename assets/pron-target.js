// Pinyin (+ chữ Hán) → "bản mẫu âm" cho bộ chấm Pronunciada, chạy ngay trong app, không cần máy chủ.
// Viết lại từ pronunciada/reading/zh.py và pronunciada/text/_cjk_common.py (Pronunciada 1.4.1, Moglearn,
// Apache-2.0; xem assets/vendor/pronunciada/LICENSE). Khác bản gốc: Pinyin của app ghi 一/不 theo thanh đọc
// thật (yí, bú), ở đây đưa về thanh gốc rồi mới tính biến điệu.
const INITIALS = { b: 'p', p: 'pʰ', m: 'm', f: 'f', d: 't', t: 'tʰ', n: 'n', l: 'l', g: 'k', k: 'kʰ', h: 'x', j: 'tɕ', q: 'tɕʰ', x: 'ɕ', zh: 'ʈʂ', ch: 'ʈʂʰ', sh: 'ʂ', r: 'ʐ', z: 'ts', c: 'tsʰ', s: 's' }
const INIT_RE = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]?)(.*)$/
const F = (g, n, c) => [g, n, c]
const FINALS = {
  a: F('', 'a', ''), o: F('', 'ɔ', ''), e: F('', 'ɤ', ''), ê: F('', 'ɛ', ''), ai: F('', 'aɪ', ''), ei: F('', 'eɪ', ''), ao: F('', 'ɑʊ', ''), ou: F('', 'oʊ', ''),
  an: F('', 'a', 'n'), en: F('', 'ə', 'n'), ang: F('', 'ɑ', 'ŋ'), eng: F('', 'ɤ', 'ŋ'), ong: F('', 'ʊ', 'ŋ'), er: F('', 'ɑɻ', ''),
  i: F('', 'i', ''), ia: F('j', 'a', ''), ie: F('j', 'ɛ', ''), iao: F('j', 'ɑʊ', ''), iou: F('j', 'oʊ', ''), ian: F('j', 'ɛ', 'n'), in: F('', 'i', 'n'), iang: F('j', 'ɑ', 'ŋ'),
  ing: F('', 'i', 'ŋ'), iong: F('j', 'ʊ', 'ŋ'), io: F('j', 'ɔ', ''),
  u: F('', 'u', ''), ua: F('w', 'a', ''), uo: F('w', 'ɔ', ''), uai: F('w', 'aɪ', ''), uei: F('w', 'eɪ', ''), uan: F('w', 'a', 'n'), uen: F('w', 'ə', 'n'), uang: F('w', 'ɑ', 'ŋ'), ueng: F('w', 'ə', 'ŋ'),
  ü: F('', 'y', ''), üe: F('ɥ', 'œ', ''), üan: F('ɥ', 'œ', 'n'), ün: F('', 'y', 'n'),
  '-i': F('', 'ɯ', ''), '-ir': F('', 'ɨ', ''),
  m: F('', 'm', ''), n: F('', 'n', ''), ng: F('', 'ŋ', ''), hm: F('', 'm', ''), hng: F('', 'ŋ', ''),
}
const Y = { yi: 'i', ya: 'ia', ye: 'ie', yao: 'iao', you: 'iou', yan: 'ian', yin: 'in', yang: 'iang', ying: 'ing', yong: 'iong', yo: 'io', yu: 'ü', yue: 'üe', yuan: 'üan', yun: 'ün' }
const W = { wu: 'u', wa: 'ua', wo: 'uo', wai: 'uai', wei: 'uei', wan: 'uan', wen: 'uen', wang: 'uang', weng: 'ueng' }

function parsePinyin(base) {
  base = base.replace(/v|u:/g, 'ü')
  if (['m', 'n', 'ng', 'hm', 'hng'].includes(base)) return ['', base]
  if (['e', 'ê', 'eh'].includes(base)) return ['', base === 'e' ? 'e' : 'ê']
  if (Object.hasOwn(Y, base)) return ['', Y[base]]
  if (Object.hasOwn(W, base)) return ['', W[base]]
  const m = INIT_RE.exec(base)
  if (!m) return null
  let [, ini, fin] = m
  if (ini === 'y' || ini === 'w') return null
  const jqx = 'jqx'.includes(ini) && ini
  if (jqx && fin.startsWith('u')) fin = 'ü' + fin.slice(1)
  if (ini && fin === 'iu') fin = 'iou'
  else if (ini && fin === 'ui') fin = 'uei'
  else if (ini && fin === 'un') fin = jqx ? 'ün' : 'uen'
  if (fin === 'i' && ['z', 'c', 's'].includes(ini)) fin = '-i'
  else if (fin === 'i' && ['zh', 'ch', 'sh', 'r'].includes(ini)) fin = '-ir'
  if (['b', 'p', 'm', 'f'].includes(ini) && fin === 'o') fin = 'uo'
  return Object.hasOwn(FINALS, fin) ? [ini, fin] : null
}

const PARTICLES = new Set('的地得了着过吗呢吧啊呀嘛啦哦么们哇哪喽呗咯')
const ERHUA_NOT = new Set('女儿 婴儿 儿女 幼儿 孤儿 健儿 宠儿 胎儿 少儿 男儿 患儿 育儿 孙儿 混血儿 新生儿 儿 托儿 产儿 病儿 犬儿 侄儿'.split(' '))
const REDUP = new Set('想想 走走 等等 写写 洗洗 讲讲 找找 比比 哪里 小姐 打扫'.split(' '))
const TW = new Map(
  '期qi1:2 企qi3:4 危wei1:2 微wei1:2 质zhi4:2 识shi2:4 究jiu1:4 夕xi1:4 迹ji4:1 击ji1:2 室shi4:3 绩ji4:1 息xi1:2 惜xi1:2 昔xi1:2 熄xi1:2 档dang4:3 亚ya4:3 播bo1:4 帆fan1:2 突tu1:2 拥yong1:3 发fa4:3 框kuang4:1 跌die1:2'
    .split(' ')
    .map((x) => [x.split(':')[0], +x.split(':')[1]]),
)
const inSet = (c, set) => !!c && set.includes(c)

function yibuSandhi(P) {
  P.forEach((s, i) => {
    if ((s.ch !== '一' && s.ch !== '不') || s.neutral) return
    if (s.said) {
      s.tone = s.said // app đã ghi thanh đọc thật (yí, yì, bú)
      return
    }
    const nx = P[i + 1]
    const nt = nx ? (nx.tone === 5 ? nx.lex : nx.tone) : null
    if (s.ch === '不') {
      if (nt === 4) s.tone = 2
      return
    }
    const prev = i > 0 ? P[i - 1].ch : ''
    if (!nx || (s.ci === s.wl - 1 && s.wl > 1)) return
    if (inSet(nx.ch, '百千万亿')) {
      if (inSet(prev, '十零一二三四五六七八九〇')) return
    } else if (inSet(prev, '第零一二三四五六七八九十百千万亿两〇')) return
    else if (inSet(nx.ch, '零一二三四五六七八九十〇')) return
    if (inSet(nx.ch, '月号')) {
      s.alts.push(nt === 4 ? 2 : 4)
      return
    }
    s.tone = nt === 4 ? 2 : 4
  })
}
function thirdToneSandhi(P) {
  for (let i = 0; i < P.length; ) {
    if (P[i].tone !== 3) {
      i++
      continue
    }
    let j = i
    while (j < P.length && P[j].tone === 3) j++
    if (j - i >= 2) {
      const segs = []
      for (const s of P.slice(i, j)) {
        const last = segs[segs.length - 1]
        last && last[0].w === s.w ? last.push(s) : segs.push([s])
      }
      segs.forEach((seg, k) => {
        const m = seg.length
        const tones = [...Array(m - 1).fill(2), 3]
        const alts = tones.map((_, q) => (m > 3 && q < m - 1 && q % 2 === 1 ? [3] : []))
        if (k < segs.length - 1) {
          tones[m - 1] = 2
          alts[m - 1].push(3)
        }
        seg.forEach((s, q) => {
          s.tone = tones[q]
          s.alts.push(...alts[q])
        })
      })
    }
    i = j
  }
}
function afterSandhiAlts(P, useTw) {
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i]
    const b = P[i + 1]
    if (a.tone === 3 && b.tone === 5 && b.lex === 3 && a.w === b.w) {
      if (REDUP.has(a.word)) {
        a.tone = 2
        a.alts.push(3)
      } else a.alts.push(2)
    }
  }
  for (const s of P) {
    if (s.tone === 5 && !PARTICLES.has(s.ch) && s.lex !== 5) s.alts.push(s.lex)
    const t = useTw ? TW.get(s.ch + s.base + s.lex) : undefined
    if (t !== undefined && s.tone === s.lex) s.alts.push(t)
  }
}

const ph = (ipa, nucleus = false) => ({ ipa, nucleus, alts: [], tense: null, length: null })
function alt(p, ipa, prior) {
  if (ipa === p.ipa) return
  const old = p.alts.find((a) => a[0] === ipa)
  if (old) old[1] = Math.max(old[1], prior)
  else p.alts.push([ipa, prior])
}
function sylPhones(ini, fin, tone) {
  let [glide, nuc, coda] = FINALS[fin]
  const out = []
  if (ini) {
    const p = ph(INITIALS[ini])
    if (ini === 'r') alt(p, 'ɻ', -0.7)
    if (ini === 'h') alt(p, 'h', -1)
    out.push(p)
  }
  if (glide === 'j' && !ini && (fin === 'iou' || fin === 'iong')) glide = 'y'
  if (glide) {
    const g = ph(glide)
    if (glide === 'y') alt(g, 'j', -0.5)
    else if (glide === 'j' && ['j', 'q', 'x'].includes(ini)) alt(g, '', -1)
    out.push(g)
  }
  if (fin === 'eng' && ['sh', 'r', 'h'].includes(ini)) nuc = 'ə'
  const n = ph(nuc, true)
  if (fin === 'eng') alt(n, nuc === 'ə' ? 'ɤ' : 'ə', -0.3)
  if (fin === '-i' || fin === '-ir') {
    alt(n, '', -1.5)
    alt(n, fin === '-i' ? 'ɨ' : 'ɯ', -0.5)
  }
  if (tone === 5 && ['ɤ', 'a', 'ɔ', 'oʊ', 'ə', 'ɛ'].includes(nuc)) alt(n, 'ə', -0.7)
  out.push(n)
  if (fin === 'er') {
    alt(n, 'ɑ', -1)
    alt(n, 'ə˞', -1)
  }
  if (coda) {
    const c = ph(coda)
    alt(c, '', -2)
    if (fin === 'in') alt(c, 'ŋ', -1)
    out.push(c)
  }
  return out
}

// ---- đọc Pinyin
const MARKS = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 }
const validBase = (b) => (b.endsWith('r') && b.length > 1 && b !== 'er' && parsePinyin(b.slice(0, -1)) !== null) || parsePinyin(b) !== null
// Từ viết liền: chọn cách tách hợp quy tắc nhất. Mỗi tiếng có tối đa một dấu thanh; tiếng sau bắt đầu bằng
// a, e, o phải có dấu ' nên tránh tách kiểu đó (jī-ròu, không phải jīr-òu; kě-néng, không phải kěn-éng).
function splitLetters(s, marks = {}) {
  const memo = new Map([[s.length, { cost: 0, list: [] }]])
  const go = (i) => {
    if (memo.has(i)) return memo.get(i)
    let best = null
    for (let j = Math.min(s.length, i + 7); j > i; j--) {
      const b = s.slice(i, j)
      let n = 0
      for (let q = i; q < j; q++) if (marks[q]) n++
      const rest = n < 2 && validBase(b) && go(j)
      if (!rest) continue
      const cost = rest.cost + (i > 0 && /^[aeo]/.test(b) ? 2 : 0) + (b !== 'er' && b.endsWith('r') ? 1 : 0)
      if (!best || cost < best.cost) best = { cost, list: [b, ...rest.list] }
    }
    memo.set(i, best)
    return best
  }
  return go(0)?.list || null
}
function mk(b, t) {
  if (b.endsWith('r') && b !== 'er' && parsePinyin(b.slice(0, -1)) !== null) return { base: b.slice(0, -1), tone: t, erhua: true }
  if (parsePinyin(b) === null) throw new Error('Pinyin không đọc được: ' + b)
  return { base: b, tone: t, erhua: false }
}
function parseSyllables(word) {
  const w = word.trim().toLowerCase().normalize('NFD').replace(/u\u0308|u:|v/g, 'ü')
  const out = []
  for (const chunk of w.match(/[^'’\-·•=\d]+\d?/g) || []) {
    const d = /\d$/.test(chunk) ? +chunk.slice(-1) : null
    let letters = ''
    const marks = {}
    for (const ch of d === null ? chunk : chunk.slice(0, -1)) {
      if (MARKS[ch]) marks[letters.length - 1] = MARKS[ch]
      else if (!/\p{M}/u.test(ch)) letters += ch
    }
    if (letters === 'r' && out.length) {
      out[out.length - 1].erhua = true
      continue
    }
    const sy = d !== null && validBase(letters) ? [letters] : splitLetters(letters, d === null ? marks : {})
    if (!sy) throw new Error('Pinyin không đọc được: ' + chunk)
    let pos = 0
    sy.forEach((b, k) => {
      let t = 5
      if (d !== null) t = k === sy.length - 1 ? d || 5 : 5
      else for (let q = pos; q < pos + b.length; q++) if (marks[q]) t = marks[q]
      out.push(mk(b, t))
      pos += b.length
    })
  }
  return out
}

const HAN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff〇]|[\u{20000}-\u{2fa1f}]/u
/**
 * py: Pinyin có dấu thanh, từ cách nhau bằng dấu cách. hz: chữ Hán giản thể (tuỳ chọn, để tính biến điệu 一/不).
 * Trả { target, syl: [{base, tone, lex, alts, hz, word}] } với syl theo đúng thứ tự âm tiết của target.
 */
export function buildTarget(py, hz = '') {
  const words = []
  let brk = true
  for (const tok of String(py).split(/(\s+|[,.;:!?，。；：！？、…—()（）「」“”"《》])/)) {
    if (!tok || /^\s+$/.test(tok)) continue
    if (/^[,.;:!?，。；：！？、…—()（）「」“”"《》]$/.test(tok)) {
      brk = true
      continue
    }
    const syls = parseSyllables(tok)
    if (!syls.length) continue
    words.push({ syls, brk })
    brk = false
  }
  if (!words.length) throw new Error('Câu này chưa có Pinyin.')
  const han = [...hz].filter((c) => HAN.test(c))
  const need = words.reduce((n, w) => n + w.syls.reduce((k, s) => k + (s.erhua ? 2 : 1), 0), 0)
  const aligned = han.length === need
  let k = 0
  const phrases = []
  words.forEach((w, wi) => {
    const chars = w.syls.map((s) => (aligned ? han.slice(k, (k += s.erhua ? 2 : 1)).join('') : ''))
    w.text = aligned ? chars.join('') : w.syls.map((s) => s.base + (s.erhua ? 'r' : '') + s.tone).join(' ')
    const wl = w.syls.length + w.syls.filter((s) => s.erhua).length
    if (w.brk || !phrases.length) phrases.push([])
    const P = phrases[phrases.length - 1]
    let ci = 0
    w.syls.forEach((s, i) => {
      const ch = chars[i][0] || ''
      let tone = s.tone
      if (ch === '一' && (tone === 2 || tone === 4)) tone = 1
      if (ch === '不' && tone === 2) tone = 4
      const said = tone !== s.tone ? s.tone : 0
      const rec = { said, ch, w: wi, ci: ci++, wl, word: chars.join(''), base: s.base, lex: tone, tone, alts: [], neutral: tone === 5, shown: aligned ? ch : s.base + tone }
      P.push(rec)
      if (s.erhua) P.push({ ...rec, ch: '儿', ci: ci++, base: 'er', lex: 5, tone: 5, alts: [], neutral: true, shown: aligned ? chars[i].slice(1) : 'r', erhua: true })
    })
  })
  const out = words.map((w) => ({ text: w.text, char_span: [0, 0], syllables: [], alternatives: [], uncertain: false, oov: false }))
  const info = []
  for (const P of phrases) {
    P.forEach((s, i) => {
      if (s.ch === '过' && s.ci === 0 && s.wl === 1 && s.tone !== 5 && i > 0) s.alts.push(5)
    })
    yibuSandhi(P)
    thirdToneSandhi(P)
    afterSandhiAlts(P, aligned)
    let prev = null
    for (const s of P) {
      if (s.base === 'er' && prev && prev.w === s.w && (s.erhua || (s.ch === '儿' && s.ci === s.wl - 1 && s.wl >= 2 && !ERHUA_NOT.has(s.word)))) {
        prev.syl.text += s.shown
        const last = prev.syl.phones[prev.syl.phones.length - 1]
        if (!last.nucleus && (last.ipa === 'n' || last.ipa === 'j')) alt(last, '', -0.3)
        const er = ph('ɻ')
        alt(er, 'ɑɻ', -0.7)
        alt(er, 'ə˞', -1)
        prev.syl.phones.push(er)
        prev.info.base += 'r'
        continue
      }
      const phones = sylPhones(...parsePinyin(s.base), s.tone)
      // 这/那/哪 người bản xứ hay đọc zhèi/nèi/něi
      if (['这zhe', '那na', '哪na'].includes(s.ch + s.base)) alt(phones[phones.length - 1], 'eɪ', -0.5)
      const syl = { text: s.shown, stress: null, tone: s.tone, tone_lexical: s.lex, tone_alts: [...new Set(s.alts)].filter((t) => t !== s.tone).sort(), phones }
      out[s.w].syllables.push(syl)
      if (prev) {
        const last = prev.syl.phones[prev.syl.phones.length - 1]
        if (!last.nucleus && last.ipa === 'n') {
          if ('pm'.includes(phones[0].ipa[0])) alt(last, 'm', -1)
          else if ('kx'.includes(phones[0].ipa[0])) alt(last, 'ŋ', -1)
        }
      }
      const it = { w: s.w, base: s.base, tone: s.tone, lex: s.lex, alts: syl.tone_alts, hz: s.ch, word: aligned ? out[s.w].text : '' }
      info.push(it)
      prev = { w: s.w, syl, info: it }
    }
  }
  const text = aligned ? hz : words.map((w) => w.text).join(' ')
  let pos = 0
  out.forEach((w) => {
    const j = Math.max(text.indexOf(w.text, pos), 0)
    w.char_span = [j, j + w.text.length]
    pos = j + w.text.length
  })
  return { target: { format: 'pronunciada-target', version: 1, lang: 'zh', text, warnings: [], words: out }, syl: info }
}

// ---- âm hay nhầm: thay từng tiếng bằng âm dễ lẫn rồi so xem bản thu giống bên nào hơn
const RIVAL_INI = { zh: ['z', 'j'], z: ['zh'], ch: ['c', 'q'], c: ['ch'], sh: ['s', 'x'], s: ['sh'], x: ['sh'], q: ['ch', 'j'], j: ['zh', 'q'], p: ['b'], b: ['p'], t: ['d'], d: ['t'], k: ['g'], g: ['k'], r: ['l'], l: ['n', 'r'], n: ['l'] }
const RIVAL_FIN = { ü: ['u', 'i'], üe: ['uei'], üan: ['ian'], u: ['ü'], e: ['a', 'ei'], an: ['ang'], ang: ['an'], en: ['eng'], eng: ['en'], in: ['ing'], ing: ['in'], ian: ['iang'], iang: ['ian'], uan: ['uang'], uang: ['uan'], '-ir': ['i'] }
const SPELL = { uei: 'ui', '-ir': 'i', '-i': 'i' }
/** Trả các bản mẫu thay thế; mỗi bản: { target, marks: [null | {kind: 'ini'|'fin', want, said}] } theo thứ tự âm tiết */
export function rivalTargets(target, syl) {
  const cand = syl.map((y) => {
    const p = parsePinyin(y.base)
    if (!p) return [] // tiếng có đuôi -r: không so
    const [ini, fin] = p
    return [
      ...(RIVAL_INI[ini] || []).map((x) => [x, fin, { kind: 'ini', want: ini, said: x }]),
      ...(RIVAL_FIN[fin] || []).map((x) => [ini, x, { kind: 'fin', want: SPELL[fin] || fin, said: SPELL[x] || x }]),
    ]
  })
  const n = Math.max(0, ...cand.map((c) => c.length))
  return Array.from({ length: n }, (_, q) => {
    const t = structuredClone(target)
    let k = 0
    for (const w of t.words)
      for (const y of w.syllables) {
        const c = cand[k++]?.[q]
        if (c) y.phones = sylPhones(c[0], c[1], y.tone)
      }
    return { target: t, marks: cand.map((c) => c[q]?.[2] || null) }
  })
}
