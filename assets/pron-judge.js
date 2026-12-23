// Từ điểm của máy chấm → nhận xét dễ hiểu. Tách riêng khỏi máy chấm và giao diện: đổi máy chấm khác thì chỉ
// cần trả đúng dạng `result` của Pronunciada (hoặc sửa readSyllables), phần còn lại giữ nguyên.
// 3 mức: easy (dễ hiểu) · near (gần đúng, vẫn đạt) · retry (dễ hiểu nhầm).
// Ngưỡng đo trên 38 câu giọng chuẩn (204 âm tiết) và 76 lỗi thanh giả lập; xem CHANGES-cham-phat-am.md.
const T_SURE = 0.1 // xác suất đúng thanh dưới mức này VÀ điểm âm dưới P_SURE: gần như chắc sai
const P_SURE = 0.65
const P_BAD = 0.35 // cả âm tiết rất khác mẫu
const P_WARN = 0.5

const MARKS = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' }
export function markPinyin(base, tone) {
  let s = String(base || '').replace(/v/g, 'ü')
  if (/^[jqxy]ü/.test(s)) s = s[0] + 'u' + s.slice(2)
  if (!(tone >= 1 && tone <= 4)) return s
  const m = s.search(/[ae]/)
  const idx = m >= 0 ? m : s.includes('ou') ? s.indexOf('o') : Math.max(...[...'iouü'].map((v) => s.lastIndexOf(v)))
  return idx < 0 ? s : s.slice(0, idx) + MARKS[s[idx]][tone - 1] + s.slice(idx + 1)
}

// [cần]-[đang đọc]: một câu nói rõ lệch ở đâu và làm gì
const FIX = {
  '1-2': 'Giọng bạn đang kéo lên. Giữ cao và ngang tới hết tiếng.',
  '1-3': 'Giọng bạn bị trầm. Nâng lên cao rồi giữ ngang.',
  '1-4': 'Giọng bạn đang rơi xuống. Giữ cao và ngang, đừng hạ ở cuối.',
  '2-1': 'Giọng bạn hơi bằng. Kéo lên ở cuối, như hỏi lại “hả?”.',
  '2-3': 'Giọng bạn bị trầm. Đi thẳng lên, như hỏi lại “hả?”.',
  '2-4': 'Giọng bạn đang rơi xuống. Làm ngược lại: kéo lên, như hỏi “hả?”.',
  '3-1': 'Giọng bạn hơi cao. Hạ hẳn xuống thấp.',
  '3-2': 'Giọng bạn kéo lên hơi sớm. Hạ xuống thấp trước đã.',
  '3-4': 'Bạn đang dằn mạnh từ cao xuống. Bắt đầu thấp luôn, nhẹ thôi.',
  '4-1': 'Giọng bạn hơi bằng. Bắt đầu cao rồi thả rơi nhanh, dứt khoát.',
  '4-2': 'Giọng bạn đang kéo lên. Làm ngược lại: từ cao rơi nhanh xuống.',
  '4-3': 'Bạn bắt đầu thấp quá. Lên cao trước rồi thả rơi nhanh.',
}
const HOW = {
  1: 'Đọc cao và ngang, như ngân một nốt.',
  2: 'Kéo giọng lên, như hỏi lại “hả?”.',
  3: 'Hạ giọng xuống thấp, nhẹ thôi.',
  4: 'Từ cao rơi nhanh xuống, dứt khoát.',
}
// theo phụ âm đầu và vần của Pinyin
const START = {
  zh: 'Cong đầu lưỡi lên, không bật hơi.',
  ch: 'Cong đầu lưỡi lên rồi bật mạnh hơi.',
  sh: 'Cong đầu lưỡi lên rồi thổi hơi.',
  r: 'Cong lưỡi như “sh” nhưng rung cổ họng nhẹ.',
  q: 'Như “ch” tiếng Việt nhưng bật mạnh hơi.',
  j: 'Gần giống “ch” tiếng Việt, không bật hơi.',
  x: 'Như “x” tiếng Việt nhưng môi cười dẹt, lưỡi nằm thấp.',
  c: 'Như “ts” bật mạnh hơi, đừng đọc thành “c/k”.',
  z: 'Như “ts” nhẹ, không bật hơi.',
  p: 'Bật mạnh hơi: đặt tay trước miệng phải thấy gió.',
  t: 'Bật hơi như “th” tiếng Việt.',
  k: 'Bật mạnh hơi, gọn như chữ “k” có gió.',
  h: 'Hơi khàn ở cổ, mạnh hơn “h” tiếng Việt.',
}
const startOf = (b) => (/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/.exec(b) || [''])[0]
const VOWEL_IPA = /[aɔɤɛəʊiuyɯɨœɑoe]/
function soundTip(y) {
  const w = y.weak[0]
  const st = startOf(y.base)
  if (!w) return START[st] || 'Nghe mẫu rồi đọc chậm lại tiếng này.'
  if (w === 'n') return 'Kết thúc bằng đầu lưỡi chạm chân răng trên, như “n” trong “an”.'
  if (w === 'ŋ') return 'Kết thúc bằng “ng”, miệng hơi mở, như “ang”.'
  if (w === 'y' || w === 'ɥ') return 'Giữ lưỡi như đọc “i” rồi chu tròn môi.'
  if (w === 'ɤ') return 'Đọc gần như “ơ”, môi không tròn.'
  if (!VOWEL_IPA.test(w) && START[st]) return START[st]
  return 'Nghe mẫu rồi đọc chậm lại tiếng này.'
}
// vài cặp hay nhầm nghĩa: [chữ, thanh đọc thành] → nghe ra nghĩa gì
const MIX = { 买4: ['mua', 'bán'], 卖3: ['bán', 'mua'], 糖1: ['đường, kẹo', 'canh'], 汤2: ['canh', 'đường, kẹo'], 水4: ['nước', 'ngủ'], 睡3: ['ngủ', 'nước'], 问2: ['hỏi', 'ngửi, nghe'], 那3: ['kia', 'nào'], 哪4: ['nào', 'kia'], 四2: ['bốn', 'mười'], 十4: ['mười', 'là hoặc bốn'] }

// từ hai tiếng mà người bản xứ thường đọc nhẹ tiếng sau (东西 dōngxi…): không nhắc về thanh của tiếng đó
// (danh sách của Pronunciada, thêm vài từ thông dụng)
const LIGHT = new Set(
  '东西 事情 什么 休息 便宜 先生 关系 告诉 商量 喜欢 地方 太太 头发 姑父 委屈 学生 客气 意思 打算 指头 早上 时候 明白 晚上 朋友 机灵 消息 清楚 漂亮 点心 爸爸 生意 看看 眼睛 知道 窗户 舒服 芝麻 衣服 觉得 认识 讲讲 钥匙 麻烦'.split(' '),
)

function readSyllables(result, syl) {
  const out = []
  let k = 0
  for (const w of result.words || [])
    for (const y of w.syllables || []) {
      const t = syl[k++] || { base: '', tone: y.tone_expected, alts: [], hz: '' }
      const weak = (w.phones || []).filter((p) => p.prob < 0.5 && p.end > y.start && p.start < y.end).sort((a, b) => a.prob - b.prob)
      out.push({ base: t.base, hz: t.hz, exp: t.tone, lex: t.lex, light: LIGHT.has(t.word) && t.hz === t.word[1], shift: t.lex === 3 && t.tone === 2, py: markPinyin(t.base, t.lex === 3 && t.tone === 2 ? 3 : t.tone), heard: y.tone_heard, okTones: [t.tone, ...t.alts], tp: y.tone_prob, p: w.omitted ? 0 : (y.prob ?? w.prob ?? 0), omitted: !!w.omitted, weak: weak.map((p) => p.ipa) })
    }
  return out
}

/** result: kết quả của máy chấm; syl: danh sách âm tiết từ buildTarget; heard: { same, syl } khi AI đã nghe thử cả câu */
export function judge(result, syl, heard = null) {
  const list = readSyllables(result, syl)
  list.forEach((y, i) => {
    // thanh nhẹ không bao giờ bị trách về thanh: người bản xứ cũng đọc rất khác nhau
    y.toneOff = y.exp !== 5 && !y.light && y.tp != null && y.tp < T_SURE && !!y.heard && !y.okTones.includes(y.heard)
    // sai chắc khi có thêm một dấu hiệu: điểm âm cũng thấp, hoặc đổi hẳn nghĩa, hoặc AI cũng nghe ra đúng thanh sai đó
    const g = heard?.same === false && heard.syl?.length === list.length ? heard.syl[i] : null
    y.echo = y.toneOff && !!g && g.base === y.base && g.lex === y.heard
    const sure = y.toneOff && (y.p < P_SURE || !!MIX[y.hz + y.heard] || y.echo)
    y.status = y.omitted || y.p < P_BAD || sure ? 'bad' : y.toneOff || y.p < P_WARN ? 'warn' : 'ok'
    y.rank = (y.status === 'bad' ? 0 : 1) + y.p
  })
  // AI nghe thử ra đúng câu: lỗi đơn lẻ chỉ nhắc nhẹ. Hai lỗi chắc trở lên vẫn phải đọc lại, vì AI hay tự đoán theo ngữ cảnh
  const bads = list.filter((y) => y.status === 'bad' && !y.omitted)
  if (heard?.same && bads.length === 1 && !list.some((y) => y.omitted)) bads[0].status = 'warn'
  // chỉ còn đúng một điều máy hơi nghi mà AI vẫn nghe ra đúng câu: cho qua
  else if (heard?.same && !bads.length) {
    const w = list.filter((y) => y.status === 'warn')
    if (w.length === 1) w[0].status = 'ok'
  }
  const missing = list.filter((y) => y.omitted || y.p < P_BAD).length // quá nửa câu không khớp: đọc câu khác hoặc thu hỏng
  const level = list.some((y) => y.status === 'bad') ? 'retry' : list.some((y) => y.status === 'warn') || heard?.same === false ? 'near' : 'easy'
  const tips = list.map((y, i) => ({ i, y })).filter((x) => x.y.status !== 'ok').sort((a, b) => a.y.rank - b.y.rank).slice(0, 2).map((x) => x.i).sort((a, b) => a - b)
  return { level, pass: level !== 'retry', syl: list, tips, unheard: list.length > 0 && missing / list.length > 0.5 }
}

/** Một, hai câu ngắn cho một âm tiết */
export function tipFor(y) {
  if (y.omitted) return 'App chưa nghe thấy tiếng này. Đọc rõ thêm một chút.'
  if (y.toneOff && y.status !== 'ok') {
    const mix = MIX[y.hz + y.heard]
    const as = y.shift ? `Trong câu này đọc thành ${markPinyin(y.base, 2)}. ` : ''
    return as + (mix ? `Nghe dễ thành “${mix[1]}” thay vì “${mix[0]}”. ` : '') + (FIX[`${y.exp}-${y.heard}`] || HOW[y.exp])
  }
  if (y.status !== 'ok') return soundTip(y)
  return 'Tiếng này ổn rồi. ' + (y.light || y.exp === 5 ? 'Đọc nhẹ và ngắn.' : HOW[y.exp])
}

export function headline(ev) {
  if (ev.level === 'easy') return { title: 'Rất ổn!', text: 'Người nghe hiểu được bạn.' }
  if (ev.level === 'near') return { title: 'Đạt rồi!', text: ev.tips.length ? 'Nghe hiểu được. Chỉnh thêm chút này là hay hơn.' : 'Nghe hiểu được, đọc rõ thêm chút nữa là đẹp.' }
  return { title: 'Gần được rồi!', text: ev.tips.length > 1 ? 'Sửa hai tiếng này rồi đọc lại nhé.' : 'Sửa một tiếng này rồi đọc lại nhé.' }
}
