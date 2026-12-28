// Đọc phần chữ dán vào, viết kiểu nào cũng được, rồi tự ngắt thành từng câu Pinyin (kèm nghĩa tiếng Việt nếu có).
// Không đụng giao diện. ok(từ) → true nếu từ đó ghép được từ các âm tiết Pinyin (app truyền vào).
const HANS = /[\u3400-\u9fff][\u3400-\u9fff\s，、。？！；：“”《》（）]*/g
const HAN = /[\u3400-\u9fff]/
const TONED = /[āēīōūǖǎěǐǒǔǚǜ]/i // dấu ngang, dấu ngã ngược: tiếng Việt không có
// chữ chỉ tiếng Việt có (không tính ă: hay bị chép nhầm từ ǎ)
const VI = /[đơưạảãẹẻẽịỉĩọỏõụủũỵỷỹầấậẩẫềếệểễồốộổỗờớợởỡừứựửữằắặẳẵâêô]/i
const MARKED = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]|[a-z][1-4](?!\d)/i // có ghi thanh
const BREVE = { ă: 'ǎ', ĕ: 'ě', ĭ: 'ǐ', ŏ: 'ǒ', ŭ: 'ǔ' }
const MARK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' }
// câu viết liền không dấu câu: chữ hoa ở các từ này thường là đầu câu mới, không phải tên riêng
const START = new Set(
  'wǒ wǒmen nǐ nǐmen nín tā tāmen zhè zhèlǐ zhèr zhège nà nàge nàlǐ nǎlǐ nǎr qǐng qǐngwèn jīntiān míngtiān zuótiān xiànzài shénme shéi duōshao duìbuqǐ méiguānxi méi bù bú bié xièxie zàijiàn zǎo hǎo shì yǒu wèishénme zěnme jǐ dàjiā lǎoshī kěyǐ'.split(' '),
)
const HEAD = /^(pinyin|phiên âm|bính âm|nghĩa|tiếng việt|tiếng trung|hán tự|chữ hán|stt|câu)$/i
const END = /[.?!…]["”'’)]*$/

function toMark(syl, n) {
  const s = syl.replace(/u:|v/g, 'ü').replace(/U:|V/g, 'Ü')
  if (n < 1 || n > 4) return s
  const low = s.toLowerCase()
  let i = low.search(/[ae]/)
  if (i < 0) i = low.indexOf('ou')
  if (i < 0) for (i = low.length - 1; i >= 0 && !'iouü'.includes(low[i]); i--);
  if (i < 0) return s
  const m = MARK[low[i]][n - 1]
  return s.slice(0, i) + (s[i] === low[i] ? m : m.toUpperCase()) + s.slice(i + 1)
}

/** Đưa mọi kiểu gõ về Pinyin có dấu: ă→ǎ, wo3→wǒ, lv4→lǜ, CHỮ HOA → thường, dấu câu Trung → Latinh. */
export function cleanPy(s) {
  s = s
    .normalize('NFC')
    .replace(/[ăĕĭŏŭ]/gi, (c) => BREVE[c] || BREVE[c.toLowerCase()].toUpperCase())
    .replace(/ɑ/g, 'a')
    .replace(/ɡ/g, 'g')
    .replace(/((?:u:|[a-zü])+)([0-5])(?!\d)/gi, (_, a, n) => toMark(a, +n))
    .replace(/[，、]/g, ', ')
    .replace(/[。．]/g, '. ')
    .replace(/？/g, '? ')
    .replace(/！/g, '! ')
    .replace(/\s+([,.?!])/g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,.;:?!"“”()\-–—/]+|[\s,;:"“”(\-–—/]+$/g, '')
  if (s.length > 3 && s === s.toUpperCase() && s !== s.toLowerCase()) s = s[0] + s.slice(1).toLowerCase()
  return s
}

/** Khóa so trùng và khóa lưu: bỏ dấu câu, khoảng trắng, chữ hoa. */
export const keyOf = (py) => py.normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu, '')

const cleanVi = (s) => s.replace('\u0001', '').replace(/^[\s"“”()（）\-–—:|=]+|[\s"“”()（）|]+$/g, '').replace(/\s+/g, ' ')
const words = (s) => s.split(/[^\p{L}\d:'’]+/u).filter((w) => /\p{L}/u.test(w))
const sentences = (s) => (s.match(/[^.?!…]+[.?!…]*["”'’)]*/g) || []).map((x) => x.trim()).filter((x) => /\p{L}/u.test(x))

/** Ngắt một đoạn Pinyin thành từng câu: theo . ? ! ; và theo chữ hoa đầu câu khi không có dấu câu. */
export function splitSentences(py) {
  const out = []
  for (const s of sentences(cleanPy(py).replace(/;/g, '.'))) {
    let cur = []
    for (const w of s.split(' ')) {
      const bare = w.replace(/[^\p{L}]/gu, '')
      const cap = bare && bare[0] !== bare[0].toLowerCase()
      if (cap && cur.length && !/[,:]$/.test(cur.at(-1)) && START.has(bare.toLowerCase())) {
        out.push(cur.join(' '))
        cur = []
      }
      cur.push(w)
    }
    if (cur.length) out.push(cur.join(' '))
  }
  return out.map(cleanPy).filter(Boolean)
}

/** → [{py, vi}] theo thứ tự; dòng chỉ có chữ Hán trả {hz} để app đổi sang Pinyin. */
export function readText(text, ok = () => true) {
  const isPy = (w) => ok(cleanPy(w))
  const isVi = (s) => !TONED.test(s) && !/[a-zü:][1-4](?!\d)/i.test(s) && (VI.test(s) || /\bxin chào\b/i.test(s) || words(s).filter((w) => !isPy(w)).length * 2 >= words(s).length)
  // tách "Pinyin nghĩa" viết liền trên một dòng, không có dấu ngăn: tìm từ đầu tiên không phải Pinyin,
  // rồi lùi về chữ hoa gần nhất ("Lǎoshī hǎo Chào thầy cô" → "Chào thầy cô")
  const cutVi = (s) => {
    const at = [...s.matchAll(/[^\s]+/g)]
    const xin = s.search(/(?<!\p{L})xin chào(?!\p{L})/iu)
    let i = xin >= 0 ? at.findIndex((m) => m.index === xin) : at.findIndex((m) => words(m[0]).some((w) => !isPy(w)))
    if (i < 0) return [s]
    for (let j = i; j >= 0 && !TONED.test(at[j][0]); j--)
      if (/^\p{Lu}/u.test(at[j][0])) {
        i = j
        break
      }
    if (i === 0) return [s]
    const [head, tail] = [s.slice(0, at[i].index), s.slice(at[i].index)]
    return MARKED.test(head) && isVi(tail) ? [head, tail] : [s]
  }

  // 1. từng dòng → mảnh Pinyin / nghĩa / chữ Hán
  const parts = []
  for (const raw of String(text).normalize('NFC').replace(/\s(?=[A-D][:：]\s)/g, '\n').split(/\r?\n/)) {
    const bare = raw.replace(/[*_`#>]+/g, '').trim()
    const line = bare.replace(/^(?:[-–—•·●▪+]|\(?\d{1,3}[.)、:]|\d{1,3}\s(?=\p{L})|[A-D][:：])\s*/u, '').trim()
    const fresh = line !== bare // có số thứ tự, gạch đầu dòng, A:/B: → chắc chắn là câu mới
    if (!/\p{L}/u.test(line)) {
      parts.push({ gap: true })
      continue
    }
    const hasLatin = /[a-zà-ỹāēīōūǎěǐǒǔǖ]/i.test(line.replace(HANS, ''))
    if (!hasLatin) {
      parts.push({ hz: line })
      continue
    }
    const cells = line
      .replace(/[(（]\s*[\u3400-\u9fff][^)）]*[)）]/g, ' | ')
      .replace(HANS, ' | ')
      .split(/\s*[|\t]\s*|\s[-–—]+\s|\s*[=→]\s*|\s*[(（](?=[^)）]{2,}[)）]?)|(?<=\p{L}{2})\s*[:：]\s+/u)
      .flatMap((c, i, all) => (i && MARKED.test(all[0]) && !MARKED.test(c) && words(c).some((w) => !isPy(w)) ? ['\u0001' + c] : i && isVi(c) ? [c] : cutVi(c)))
      .map((c) => c.trim())
      .filter((c) => /\p{L}/u.test(c) && !HEAD.test(cleanVi(c)))
    cells.forEach((c, i) => {
      // trong một dòng, ô sau Pinyin không có dấu thanh nào là nghĩa ("Bú kèqi - Khong co gi")
      if (c[0] === '\u0001' || isVi(c)) i && parts.at(-1).vi ? (parts.at(-1).vi += ` (${cleanVi(c)})`) : parts.push({ vi: cleanVi(c), fresh: fresh && !i })
      else parts.push({ py: c, fresh: (fresh && !i) || i > 0 })
    })
  }

  // 2. nối dòng bị xuống hàng giữa câu, ghép nghĩa vào đúng câu, rồi ngắt câu
  const upper = parts.filter((p) => p.py && /^\p{Lu}/u.test(p.py)).length
  const blocks = []
  const han = []
  let gap = true
  for (const p of parts) {
    const last = blocks.at(-1)
    if (p.gap) gap = true
    else if (p.hz) han.push(p.hz)
    else if (p.vi) {
      if (last?.py && !last.vi) last.vi = p.vi
      else if (last?.vi && !gap && !p.fresh && /^\p{Ll}/u.test(p.vi)) last.vi += ' ' + p.vi
      else blocks.push({ py: p.vi, bad: true })
    } else {
      const wrapped = last?.py && !last.vi && !last.bad && !gap && !p.fresh && upper && !END.test(last.py) && /^\p{Ll}/u.test(p.py)
      if (wrapped) last.py += ' ' + p.py
      else blocks.push({ py: p.py })
    }
    if (!p.gap) gap = false
  }
  const out = []
  // chữ Hán chỉ dùng khi cả đoạn không có Pinyin
  if (!blocks.some((b) => b.py && !b.bad))
    for (const z of han) for (const x of z.match(/[^。？！；?!]+[。？！；?!]*/g) || []) if (HAN.test(x)) out.push({ hz: x.trim(), py: '', vi: '' })
  for (const b of blocks) {
    if (b.bad) {
      out.push({ py: b.py, vi: '' }) // không đọc ra Pinyin: vẫn đưa lên để người học thấy mà sửa
      continue
    }
    const ss = splitSentences(b.py)
    const vs = b.vi ? sentences(b.vi) : []
    ss.forEach((py, i) => out.push({ py, vi: ss.length === 1 ? b.vi || '' : vs.length === ss.length ? vs[i] : '' }))
  }
  return out
}
