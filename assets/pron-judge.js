// Từ điểm của máy chấm → nhận xét dễ hiểu. Tách riêng khỏi máy chấm và giao diện: đổi máy chấm khác thì chỉ
// cần trả đúng dạng `result` của Pronunciada (hoặc sửa readSyllables), phần còn lại giữ nguyên.
// 3 mức: easy (dễ hiểu) · near (gần đúng, vẫn đạt) · retry (dễ hiểu nhầm).
// Ngưỡng chọn trên giọng Tingting, kiểm lại trên giọng Meijia; số đo trong CHANGES-cham-phat-am.md.
const T_WARN = 0.08 // xác suất đúng thanh dưới mức này: nhắc
const T_BAD = 0.04 // dưới mức này: gần như chắc sai
const P_SURE = 0.65 // nghi sai thanh mà âm cũng không rõ: coi là sai chắc
const P_BAD = 0.12 // cả âm tiết rất khác mẫu
const P_WARN = 0.25
const R_WARN = 0.8 // bản thu giống âm dễ lẫn hơn âm cần đọc bao nhiêu (thang logit)
const R_BAD = 1.3
// Mỗi cặp âm có mức lệch thường gặp riêng khi đọc đúng, nên ngưỡng riêng (chọn cao hơn mọi mẫu đọc đúng đã đo)
const R_PAIR = { 'n>l': 0.15, 'r>l': 0.3, 'ü>i': 0.3, 'x>sh': 0.3, 'q>j': 0.5, 'p>b': 0.5, 'ü>u': 0.5, 'e>a': 0.6, 'an>ang': 0.5, 'ian>iang': 0.5, 'iang>ian': 0.5, 'uan>uang': 0.5, 'uang>uan': 0.5, 't>d': 1.1, 'k>g': 1.4, 'ch>c': 1.5, 'ch>q': 1.6 }
const W_PAIR = { 'n>l': 0.15, 'r>l': 1 } // khi đọc rời
// giọng chuẩn cũng hay bị máy nghi ở các chỗ này: đòi lệch rõ hơn mới nhắc (riêng zhè, nà thì không so, người bản xứ đọc nhiều kiểu)
const R_EASY = { 'zh>j': 1.2, 'i>i': 1.2 }
// Từ đọc rời không có câu đỡ nên người nghe dễ nhầm hơn: soát thanh 3/4 kỹ hơn, nhưng âm phải lệch rõ hơn mới nhắc.
// i>i và u>ü (yú…) đọc rời thì giọng chuẩn cũng bị nghi như giọng sai: không so.
const W_WARN = 1.25
const W_SAME = 0.3 // đọc lại để sửa đúng lỗi vừa bị nhắc: chỉ cần còn nghiêng về âm sai là chưa đạt
const logit = (p) => Math.log(Math.max(1e-4, p) / (1 - Math.min(0.9999, p)))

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
// so với thanh tiếng Việt, để biết đọc lại thế nào
const TRY = {
  1: 'Thử: như thanh ngang tiếng Việt nhưng cao hơn, ngân đều một nốt.',
  2: 'Thử: như thanh sắc nhưng kéo dài, từ giữa giọng lên cao.',
  3: 'Thử: giữ giọng trầm nhất của bạn, gần như thanh huyền đọc thật thấp.',
  4: 'Thử: nói dứt khoát như ra lệnh “Đi!”, bắt đầu cao rồi rơi hẳn xuống.',
}
// Cách đặt lưỡi, môi, hơi cho từng âm và một cách tự kiểm tra: [làm thế nào, tự kiểm tra]
const PAPER = 'Tự kiểm tra: để tờ giấy mỏng trước miệng, giấy phải bay lên.'
const STILL = 'Tự kiểm tra: để tờ giấy mỏng trước miệng, giấy gần như không động.'
const START = {
  zh: ['Cong đầu lưỡi lên phía sau lợi trên, bật nhẹ ra, không có gió.', 'Tự kiểm tra: gần như “tr” đọc cong lưỡi kiểu miền Nam.'],
  ch: ['Cong đầu lưỡi lên phía sau lợi trên rồi bật mạnh hơi.', PAPER],
  sh: ['Cong đầu lưỡi lên gần vòm miệng, không chạm, rồi thổi hơi qua.', 'Tự kiểm tra: gần như “s” đọc cong lưỡi kiểu miền Nam.'],
  r: ['Cong lưỡi như “sh”, không chạm vòm miệng, và rung cổ họng.', 'Tự kiểm tra: đặt tay lên cổ, phải thấy rung.'],
  z: ['Đầu lưỡi thẳng, chạm sau răng trên rồi bật nhẹ như “ts”, không có gió.', STILL],
  c: ['Đầu lưỡi thẳng, chạm sau răng trên rồi bật mạnh hơi như “ts”.', PAPER],
  s: ['Đầu lưỡi thẳng ở sau răng rồi thổi hơi, như “x” tiếng Việt.', 'Tự kiểm tra: lưỡi không cong lên.'],
  j: ['Đầu lưỡi hạ sau răng dưới, mặt lưỡi áp lên vòm, miệng như đang cười. Bật nhẹ, không có gió.', STILL],
  q: ['Đầu lưỡi hạ sau răng dưới, mặt lưỡi áp lên vòm, miệng như đang cười. Bật mạnh hơi.', PAPER],
  x: ['Đầu lưỡi hạ sau răng dưới, mặt lưỡi gần vòm, miệng như đang cười rồi thổi hơi.', 'Tự kiểm tra: đọc “xi” mà lưỡi không cong lên.'],
  p: ['Mím môi rồi bật mạnh hơi ra.', PAPER],
  t: ['Đầu lưỡi chạm sau răng trên rồi bật mạnh hơi, như “th” tiếng Việt.', PAPER],
  k: ['Cuống lưỡi chạm vòm sau như “c” tiếng Việt, rồi bật mạnh hơi.', PAPER],
  b: ['Mím môi rồi bật nhẹ, như “p” không có gió.', STILL],
  d: ['Đọc như “t” trong “ta”, không có gió.', STILL],
  g: ['Đọc như “c” trong “ca”, không có gió.', STILL],
  h: ['Hơi cọ nhẹ ở phía sau miệng, giữa “h” và “kh” tiếng Việt.', ''],
  n: ['Đầu lưỡi bịt kín sau răng trên, cho hơi ra đường mũi.', 'Tự kiểm tra: bịt mũi lại thì không ngân “n” được.'],
  l: ['Đầu lưỡi chạm sau răng trên, hơi thoát ra hai bên lưỡi, không ra mũi.', 'Tự kiểm tra: bịt mũi lại vẫn ngân “l” được.'],
}
const ENDING = {
  ü: ['Đọc “i” kéo dài, giữ nguyên lưỡi rồi chu tròn môi lại.', 'Tự kiểm tra: chỉ môi động, lưỡi đứng yên. Gần như “uy” đọc thành một tiếng.'],
  u: ['Chu tròn môi, lưỡi rụt về sau, như “u” tiếng Việt.', ''],
  e: ['Đọc gần như “ơ” hơi lùi về sau, môi để tự nhiên.', 'Tự kiểm tra: môi không tròn, miệng không mở to.'],
  n: ['Cuối tiếng, đầu lưỡi chạm sau răng trên, như “n” trong “an”.', 'Tự kiểm tra: đọc xong, đầu lưỡi vẫn đang chạm răng.'],
  ng: ['Cuối tiếng, cuống lưỡi nâng lên, đầu lưỡi không chạm răng, như “ng” trong “ang”.', 'Tự kiểm tra: đọc xong, miệng vẫn hơi mở.'],
  curl: ['Giữ đầu lưỡi cong tới hết tiếng, đừng chuyển sang “i” tiếng Việt.', 'Tự kiểm tra: kéo dài âm đầu ra, phần sau gần như giữ nguyên.'],
}
const LISTEN = ['Bấm Nghe, rồi đọc chậm lại tiếng này.', '']
const startOf = (b) => (/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/.exec(b) || [''])[0]
const VOWEL_IPA = /[aɔɤɛəʊiuyɯɨœɑoe]/
const howTo = (now, [fix, check]) => ({ now, fix, check })
function soundTip(y) {
  const w = y.weak[0]
  const st = START[startOf(y.base)]
  const now = 'Tiếng này nghe chưa rõ.'
  if (w === 'n') return howTo(now, ENDING.n)
  if (w === 'ŋ') return howTo(now, ENDING.ng)
  if (w === 'y' || w === 'ɥ') return howTo(now, ENDING.ü)
  if (w === 'ɤ') return howTo(now, ENDING.e)
  return howTo(now, (!w || !VOWEL_IPA.test(w)) && st ? st : LISTEN)
}
/** Bản thu giống một âm dễ lẫn hơn: nói đang giống âm nào rồi chỉ cách đọc lại */
function rivalTip({ kind, want, said }) {
  if (kind === 'ini') return howTo(`Âm đầu đang nghe giống “${said}” hơn “${want}”.`, START[want] || LISTEN)
  if (want === said) return howTo('Vần đang nghe giống “i” tiếng Việt.', ENDING.curl)
  return howTo(`Vần đang nghe giống “${said}” hơn “${want}”.`, /ng$/.test(want) ? ENDING.ng : /n$/.test(want) && /ng$/.test(said) ? ENDING.n : ENDING[want] || ENDING[want[0]] || LISTEN)
}
// Các cặp mà nhiều người Trung, nhất là miền Nam và Đài Loan, cũng đọc lẫn: người nghe vẫn hiểu, chỉ gợi ý
const SOFT = new Set('zh>z z>zh ch>c c>ch sh>s s>sh in>ing ing>in en>eng eng>en an>ang ang>an ian>iang iang>ian uan>uang uang>uan n>l l>n i>i'.split(' '))

// vài cặp hay nhầm nghĩa: [chữ, thanh đọc thành] → nghe ra nghĩa gì
const MIX = { 买4: ['mua', 'bán'], 卖3: ['bán', 'mua'], 糖1: ['đường, kẹo', 'canh'], 汤2: ['canh', 'đường, kẹo'], 水4: ['nước', 'ngủ'], 睡3: ['ngủ', 'nước'], 问2: ['hỏi', 'ngửi, nghe'], 那3: ['kia', 'nào'], 哪4: ['nào', 'kia'], 四2: ['bốn', 'mười'], 十4: ['mười', 'là hoặc bốn'] }

// từ hai tiếng mà người bản xứ thường đọc nhẹ tiếng sau (东西 dōngxi…): không nhắc về thanh của tiếng đó
// (danh sách của Pronunciada, thêm vài từ thông dụng)
const LIGHT = new Set(
  '东西 事情 什么 休息 便宜 先生 关系 告诉 商量 喜欢 地方 太太 头发 姑父 委屈 学生 客气 意思 打算 指头 早上 时候 明白 晚上 朋友 机灵 消息 清楚 漂亮 点心 爸爸 生意 看看 眼睛 知道 窗户 舒服 芝麻 衣服 觉得 认识 讲讲 钥匙 麻烦'.split(' '),
)

function readSyllables(result, syl, rivals, word) {
  const out = []
  let k = 0
  for (const w of result.words || [])
    for (const y of w.syllables || []) {
      const t = syl[k++] || { base: '', tone: y.tone_expected, alts: [], hz: '' }
      const weak = (w.phones || []).filter((p) => p.prob < 0.5 && p.end > y.start && p.start < y.end).sort((a, b) => a.prob - b.prob)
      // zhè, nà đọc lướt hay bị máy tưởng là thiếu: chỉ coi là thiếu khi gần như chắc
      const gone = !!w.omitted && !(/^(zhe|na)$/.test(t.base) && w.present_prob > 0.04)
      const p = gone ? 0 : (y.prob ?? w.prob ?? 0)
      const rv = ((!/^(zhe|na)$/.test(t.base) && rivals?.[out.length]) || []).filter((x) => !word || !(x.want === x.said || /^yu/.test(t.base))).map((x) => ({ ...x, d: logit(x.p) - logit(p) - (R_EASY[x.want + '>' + x.said] || 0) + (word?.[out.length] === x.want + '>' + x.said ? W_WARN - W_SAME : 0) })).filter((x) => x.d > ((word ? W_PAIR : R_PAIR)[x.want + '>' + x.said] ?? (word ? W_WARN : R_WARN))).sort((a, b) => b.d - a.d)[0]
      out.push({ rival: rv || null, base: t.base, hz: t.hz, exp: t.tone, lex: t.lex, light: LIGHT.has(t.word) && t.hz === t.word[1], shift: t.lex === 3 && t.tone === 2, py: markPinyin(t.base, t.lex === 3 && t.tone === 2 ? 3 : t.tone), heard: y.tone_heard, okTones: [t.tone, ...t.alts], tp: y.tone_prob, p, omitted: gone, weak: weak.map((p) => p.ipa) })
    }
  return out
}

/** result: kết quả của máy chấm; syl: danh sách âm tiết từ buildTarget; heard: { same, syl } khi AI đã nghe thử cả câu;
 *  rivals: với mỗi âm tiết, [{kind, want, said, p}] khi chấm lại bằng âm dễ lẫn; word: đang chấm một từ đọc rời, là danh sách lỗi vừa bị nhắc của từng tiếng ('n>l' hoặc '') */
export function judge(result, syl, heard = null, rivals = null, word = false) {
  const list = readSyllables(result, syl, rivals, word)
  const solo = word && list.length === 1
  list.forEach((y, i) => {
    // thanh nhẹ không bao giờ bị trách về thanh: người bản xứ cũng đọc rất khác nhau
    const k = y.exp === 3 && y.heard === 4 ? (MIX[y.hz + 4] ? (solo ? 2.5 : 1) : solo ? 1 : 0.35) : 1 // thanh 3 trong câu vốn trầm và hơi rơi, dễ giống thanh 4
    y.toneOff = y.exp !== 5 && !y.light && y.tp != null && y.tp < T_WARN * k && !!y.heard && y.heard !== 5 && !y.okTones.includes(y.heard)
    // sai chắc khi có thêm một dấu hiệu: điểm âm cũng thấp, hoặc đổi hẳn nghĩa, hoặc AI cũng nghe ra đúng thanh sai đó
    const g = heard?.same === false && heard.syl?.length === list.length ? heard.syl[i] : null
    y.echo = y.toneOff && !!g && g.base === y.base && g.lex === y.heard
    const sure = y.toneOff && (y.tp < T_BAD * k || y.p < P_SURE || !!MIX[y.hz + y.heard] || y.echo)
    if (/^(zhe|na)$/.test(y.base) && !y.omitted) y.p = Math.max(y.p, 0.5) // zhè, nà: người bản xứ đọc nhiều kiểu, máy hay nghi oan
    const soft = y.rival && SOFT.has(y.rival.want + '>' + y.rival.said)
    y.status = y.omitted || y.p < P_BAD || sure || (y.rival?.d > R_BAD && !soft) ? 'bad' : y.toneOff || y.rival || y.p < P_WARN ? 'warn' : 'ok'
    y.rank = (y.status === 'bad' ? 0 : 1) + y.p
  })
  // Mục tiêu là người Trung nghe hiểu, không phải giống hệt người bản xứ. Một tiếng lệch trong câu dài vẫn đoán được nghĩa.
  // Chỉ bắt đọc lại khi dễ hiểu nhầm: thiếu tiếng, lệch rõ từ hai tiếng, câu quá ngắn, hoặc đổi hẳn nghĩa (mua/bán).
  const bads = list.filter((y) => y.status === 'bad')
  const unclear = bads.some((y) => y.omitted || MIX[y.hz + y.heard]) || bads.length >= 2 || (bads.length === 1 && list.length <= 2)
  const missing = list.filter((y) => y.omitted || y.p < 0.35).length // quá nửa câu không khớp: đọc câu khác hoặc thu hỏng
  const marked = list.some((y) => y.status !== 'ok')
  // AI nghe ra đúng câu nghĩa là người nghe hiểu: đạt, các tiếng lệch thành gợi ý
  const level = unclear && !heard?.same ? 'retry' : marked || heard?.same === false ? 'near' : 'easy'
  if (level !== 'retry') for (const y of bads) y.status = 'warn'
  const tips = list.map((y, i) => ({ i, y })).filter((x) => x.y.status !== 'ok').sort((a, b) => a.y.rank - b.y.rank).slice(0, 2).map((x) => x.i).sort((a, b) => a - b)
  return { level, pass: level !== 'retry', syl: list, tips, wrong: list.filter((y) => y.status !== 'ok').length, unheard: list.length > 0 && missing / list.length > 0.5 && !heard?.same }
}

/** Hướng dẫn cho một âm tiết: { now: đang đọc thế nào, fix: đọc lại ra sao, check: tự kiểm tra } */
export function tipFor(y) {
  if (y.omitted) return { now: 'App chưa nghe thấy tiếng này.', fix: 'Đọc đủ từng tiếng, chậm lại một chút.', check: '' }
  if (y.toneOff && y.status !== 'ok') {
    const mix = MIX[y.hz + y.heard]
    const as = y.shift ? `Trong câu này đọc thành ${markPinyin(y.base, 2)}. ` : ''
    const [now, ...fix] = (FIX[`${y.exp}-${y.heard}`] || 'Giọng chưa đúng hướng. ' + HOW[y.exp]).split(/(?<=\.) /)
    return { now: as + now + (mix ? ` Nghe dễ thành “${mix[1]}” thay vì “${mix[0]}”.` : ''), fix: fix.join(' '), check: TRY[y.exp] || '' }
  }
  if (y.rival && y.status !== 'ok') return rivalTip(y.rival)
  if (y.status !== 'ok') return soundTip(y)
  return { now: 'Tiếng này ổn rồi.', fix: y.light || y.exp === 5 ? 'Đọc nhẹ và ngắn.' : HOW[y.exp], check: '' }
}

export function headline(ev) {
  if (ev.level === 'easy') return { title: 'Rất ổn!', text: 'Người Trung nghe hiểu được bạn.' }
  if (ev.level === 'near') return { title: 'Đạt rồi!', text: ev.tips.length ? 'Người Trung nghe hiểu được. Muốn rõ hơn thì chỉnh chỗ này:' : 'Nghe hiểu được, đọc rõ thêm chút nữa là đẹp.' }
  return { title: 'Gần được rồi!', text: ev.wrong > 2 ? 'Người nghe dễ hiểu nhầm. Sửa hai tiếng này trước nhé.' : ev.tips.length > 1 ? 'Người nghe dễ hiểu nhầm. Sửa hai tiếng này rồi đọc lại nhé.' : 'Người nghe dễ hiểu nhầm. Sửa tiếng này rồi đọc lại nhé.' }
}
