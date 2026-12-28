// Bài thử phần đọc phụ đề và so bài viết (node patches/thu-video.mjs)
import assert from 'node:assert/strict'
import { grabLink, readGrab, youtubeId, parseTranscript, matchVi, pairVi, viCues, splitSentences, readNumbers, lineAt, checkDictation } from '../assets/video-doc.js'
const id = 'aqz-KE-bpKQ'
for (const u of [id, `https://youtu.be/${id}?t=3`, `https://www.youtube.com/watch?v=${id}`, `https://m.youtube.com/watch?app=desktop&v=${id}&t=4s`, `https://youtube.com/shorts/${id}`]) assert.equal(youtubeId(u), id, u)
assert.equal(youtubeId('https://example.com/abc'), null)
// bản chép lời: mốc giờ riêng dòng, liền dòng, và có nhãn đọc màn hình
assert.deepEqual(parseTranscript('0:00\n你好！\n0:04\n我在家。\n1:02\n再见').map((x) => [x.s, x.e, x.hz]), [[0, 4, '你好！'], [4, 62, '我在家。'], [62, 65, '再见']])
assert.deepEqual(parseTranscript('0:04 你好\n0:07我在家').map((x) => x.hz), ['你好', '我在家'])
assert.deepEqual(parseTranscript('0:04\n4 giây\n你好\n1:05\n1 phút, 5 giây我在家').map((x) => [x.s, x.hz]), [[4, '你好'], [65, '我在家']])
assert.equal(parseTranscript('1:02:03\n你好')[0].s, 3723)
// srt / vtt, hai thứ tiếng, khoảng lặng giữa hai câu
const srt = '1\n00:00:01,000 --> 00:00:02,500\n你好\nXin chào\n\n2\n00:00:05,000 --> 00:00:06,000\n<i>再见</i>\n'
assert.deepEqual(parseTranscript(srt).map((x) => [x.s, x.e, x.hz]), [[1, 2.5, '你好'], [5, 6, '再见']])
assert.equal(parseTranscript('WEBVTT\n\n00:01.000 --> 00:02.000 align:start\n你好\n')[0].hz, '你好')
assert.equal(parseTranscript('[音乐]\n0:01\n[音乐]\n').length, 0)
assert.equal(parseTranscript('không có mốc giờ 你好').length, 0)
// YouTube gộp nhiều câu vào một mốc giờ, chèn Pinyin / bản dịch xen giữa (câu tự viết)
assert.deepEqual(splitSentences('你好,我是小安 Nǐ hǎo, wǒ shì Xiǎo Ān. 你呢? Nǐ ne? 8点了 Bā diǎn le.'), ['你好,我是小安', '你呢?', '8点了'])
assert.deepEqual(splitSentences('我喝茶。你喝什么？我也喝茶'), ['我喝茶。', '你喝什么？', '我也喝茶'])
assert.deepEqual(splitSentences('我喝茶 我不喝酒'), ['我喝茶', '我不喝酒'])
assert.deepEqual(splitSentences('我叫 Mark，你好'), ['我叫 Mark，你好'])
assert.deepEqual(splitSentences('你好吗 How are you today 我很好'), ['你好吗', '我很好'])
assert.deepEqual(splitSentences('大家好 Dàjiā hǎo Hello，everyone 我在家'), ['大家好', '我在家'])
assert.deepEqual(['7点44分', '2点', '2025年', '110', '205', '我有2个', '12', '20', '7:05', '1.5'].map(readNumbers), ['七点四十四分', '两点', '二零二五年', '一百一十', '二百零五', '我有两个', '十二', '二十', '七点零五分', '一点五'])
const M = parseTranscript('0:00\n你好 Nǐ hǎo. 我今天不工作 Wǒ jīntiān bù gōngzuò.\n0:10\n再见')
assert.deepEqual(M.map((x) => [x.s, x.hz, !!x.about]), [[0, '你好', true], [3.18, '我今天不工作', true], [10, '再见', false]])
assert.equal(M[1].e, 10)
const L = parseTranscript(srt)
assert.deepEqual([0, 1, 3, 5, 99].map((t) => lineAt(L, t)), [-1, 0, 0, 1, 1])
const w = ['wǒ', 'xiǎng', 'hē', 'shuǐ']
assert.equal(checkDictation('wo xiang he shui', w).ok, true)
assert.equal(checkDictation('Wǒ xiǎng hē shuǐ.', w).ok, true)
assert.deepEqual(checkDictation('wo xian he shui', w).words, [true, false, true, true])
assert.deepEqual(checkDictation('wo he shui', w).words, [true, false, true, true])
assert.deepEqual(checkDictation('', w).words, [false, false, false, false])
assert.equal(checkDictation('nv ren', ['nǚrén']).ok, true)
// ghép nghĩa tiếng Việt: hai bản gộp câu khác nhau; không khớp thì để trống (câu tự viết)
const zhT = '0:01\n1秒钟\n我叫小安。 我是老师。\n0:09\n9秒钟\n我住在这里。\n0:15\n15秒钟\n他是医生。 她是学生。\n1:09\n1分钟9秒钟\n你好。 再见。'
const viT = '0:01\n1 giây\nTôi tên là Tiểu An. Tôi là giáo viên.\n0:09\n9 giây\nTôi sống ở đây. Anh ấy là bác sĩ.\n0:19\n19 giây\nCô ấy là học sinh.\n1:09\n1 phút, 9 giây\nXin chào. Chào nhé. Tạm biệt.'
assert.deepEqual(parseTranscript(zhT).map((x) => x.s).filter((s) => [1, 9, 15, 69].includes(s)), [1, 9, 15, 69])
assert.deepEqual(matchVi(zhT, viT), ['Tôi tên là Tiểu An.', 'Tôi là giáo viên.', 'Tôi sống ở đây.', 'Anh ấy là bác sĩ.', 'Cô ấy là học sinh.', '', ''])
assert.equal(viCues('0:01\nMy name is An.\n0:05\nI live here.').length, 0)
assert.equal(matchVi(zhT, viT).length, parseTranscript(zhT).length)
// hai bản chia đoạn giống nhau, đoạn Trung bị tách vì dấu cách: gộp lại, lấy mốc và nghĩa của kênh
{
  const zh = '0:06\n今天早上 我在家喝茶\n0:14\n你好！我是小安。\n0:20\n再见'
  const vi = '0:06\nSáng nay tôi uống trà ở nhà\n0:14\nXin chào! Tôi là Tiểu An.\n0:20\nTạm biệt nhé'
  const x = pairVi(zh, vi)
  assert.deepEqual(x.lines.map((l) => [l.s, l.hz, !!l.about]), [[6, '今天早上，我在家喝茶', false], [14, '你好！', true], [17.1, '我是小安。', true], [20, '再见', false]].map((r, i) => [x.lines[i].s, r[1], r[2]]))
  assert.deepEqual([x.lines[0].s, x.lines[0].e], [6, 14])
  assert.deepEqual(x.vi, ['Sáng nay tôi uống trà ở nhà', 'Xin chào!', 'Tôi là Tiểu An.', 'Tạm biệt nhé'])
  // chia đoạn khác nhau thì giữ như cũ
  const y = pairVi(zh, '0:06\nSáng nay tôi uống trà\n0:10\nở nhà của tôi\n0:20\nTạm biệt nhé')
  assert.equal(y.lines.length, parseTranscript(zh).length)
  assert.equal(y.vi.length, y.lines.length)
}
// tách từ và Pinyin (từ điển thật của app, câu tự viết)
import fs from 'node:fs'
import { makeReader } from '../assets/video-doc.js'
const dict = JSON.parse(fs.readFileSync(new URL('../data/dict.json', import.meta.url), 'utf8'))
const read = (z, std) => makeReader(dict, z, std)(z).map((w) => w.py).join(' ')
for (const [z, p] of [
  ['我喜欢吃鸡蛋', 'wǒ xǐhuan chī jīdàn'], ['吃水果', 'chī shuǐguǒ'], ['吃什么呢', 'chī shénme ne'], ['一个苹果', 'yí gè píngguǒ'], ['一杯牛奶', 'yì bēi niúnǎi'],
  ['我不是老师', 'wǒ búshì lǎoshī'], ['他说得很好', 'tā shuō de hěn hǎo'], ['我得走了', 'wǒ děi zǒu le'], ['头发很长', 'tóufa hěn cháng'], ['两只猫', 'liǎng zhī māo'],
  ['休息一下', 'xiūxi yíxià'], ['我们一起去', 'wǒmen yìqǐ qù'], ['他们一起来中国', 'tāmen yìqǐ lái zhōngguó'], ['不想看', 'bùxiǎng kàn'], ['第一个', 'dìyī gè'],
  ['七点四十四分', 'qī diǎn sìshísì fēn'], ['我们在哪儿', 'wǒmen zài nǎr'], ['女儿', 'nǚ’ér'],
  // lỗi QC 2026-12-26
  ['我想买纸', 'wǒ xiǎng mǎi zhǐ'], ['我渴了', 'wǒ kě le'], ['我养了一只鸡', 'wǒ yǎng le yì zhī jī'],
  ['他教我汉语', 'tā jiāo wǒ hànyǔ'], ['一点儿', 'yìdiǎnr'], ['一块儿', 'yíkuàir'], ['高兴地说', 'gāoxìng de shuō'], ['认真地听', 'rènzhēn de tīng'],
  ['我还你钱', 'wǒ huán nǐ qián'], ['把书还了', 'bǎ shū huán le'], ['我还没吃', 'wǒ hái méi chī'], ['他得了第一名', 'tā dé le dìyī míng'],
  ['妈妈得走了', 'māma děi zǒu le'], ['小明得走了', 'xiǎo míng děi zǒu le'], ['长得真漂亮', 'zhǎng de zhēn piàoliang'], ['弹钢琴', 'tán gāngqín'], ['睡不着', 'shuì bù zháo'],
  ['大夫', 'dàifu'], ['一月', 'yīyuè'], ['一百', 'yìbǎi'], ['一千', 'yìqiān'], ['三百一十', 'sānbǎiyīshí'], ['看一看', 'kànyikàn'], ['试一试', 'shìyishì'], ['画画儿', 'huàhuàr'],
  // hội thoại HSK 1 (28/12/2026)
  ['今天你好漂亮', 'jīntiān nǐ hǎo piàoliang'], ['你好', 'nǐhǎo'], ['下个星期一有考试', 'xià gè xīngqīyī yǒu kǎoshì'], ['你们喜欢吃哪国菜', 'nǐmen xǐhuan chī nǎ guó cài'], ['那她是哪国人', 'nà tā shì nǎ guó rén'], ['高大中在吗', 'gāo dà zhōng zài ma'],
]) assert.equal(read(z), p, z)
assert.equal(read('星期', 'tw'), 'xīngqí')
// bảng phồn → giản không được đụng chữ đã giản thể
const T = JSON.parse(fs.readFileSync(new URL('../data/t2s.json', import.meta.url), 'utf8'))
for (const c of '什么怎么这么宁榜着后里只') assert.equal(T.c[c] ?? c, c, c)
assert.equal(T.w['著名'], '著名')
assert.deepEqual(['第2个', '10000块', '3,000块', '25000人', '12000', '13800138000'].map(readNumbers), ['第二个', '一万块', '三千块', '两万五千人', '一万两千', '一三八零零一三八零零零'])
assert.deepEqual(parseTranscript('0:04\n4 giây\n5分钟后我们走\n0:09\n5分钟后见').map((x) => x.hz), ['五分钟后我们走', '五分钟后见'])
assert.deepEqual(parseTranscript('0:04\n我早上\n7:30我起床\n0:12\n再见').map((x) => x.s), parseTranscript('0:04\n我早上 7:30我起床\n0:12\n再见').map((x) => x.s))
assert.deepEqual(parseTranscript('1\n00:00:01,000 --> 00:00:02,000\n你好\n2\n00:00:03,000 --> 00:00:04,000\n再见').map((x) => [x.s, x.hz]), [[1, '你好'], [3, '再见']])
assert.deepEqual(parseTranscript('WEBVTT\n\n00:00:01.000 --> 00:00:02.000\n你好<00:00:01.500><c>啊</c>\n\n00:00:02.000 --> 00:00:04.000\n你好啊\n我<00:00:02.500><c>在家</c>\n').map((x) => x.hz), ['你好啊', '我在家'])
// nút "Lấy phụ đề": mã phải chạy được khi tách riêng, gói lạ thì bỏ
const code = decodeURIComponent(grabLink('https://a.b/c/').slice('javascript:'.length))
new Function(code)
assert.ok(code.endsWith('("https://a.b/c/")') && !/\b(parseTranscript|viCues|CJK)\b/.test(code))
const zh0 = '0:01\n1秒钟\n玛丽今年十八岁。\n0:09\n9秒钟\n她是学生。'
assert.deepEqual(readGrab(JSON.stringify({ id, zh: zh0, vi: '0:01\n1 giây\nNăm nay Mary 18 tuổi.' })), { id, zh: zh0, vi: '0:01\n1 giây\nNăm nay Mary 18 tuổi.' })
assert.equal(readGrab(JSON.stringify({ id, zh: zh0, vi: '0:01\nMary is a student.' })).vi, '')
// video không có phụ đề tiếng Trung: báo ngay, không mở trang nào
for (const [tracks, say] of [[undefined, /không có phụ đề\./], [[{ languageCode: 'en' }], /không có tiếng Trung/]]) {
  let told = ''
  const g = { location: { href: 'https://www.youtube.com/watch?v=' + id, hostname: 'www.youtube.com' }, alert: (t) => (told = t) }
  g.document = { getElementById: (x) => (x === 'movie_player' ? { getPlayerResponse: () => ({ videoDetails: { videoId: id }, captions: { playerCaptionsTracklistRenderer: { captionTracks: tracks } } }) } : null) }
  await new Function('location', 'alert', 'document', 'return ' + code)(g.location, g.alert, g.document)
  assert.match(told, say)
}
// gói có đường tiếng: mốc câu phải theo chỗ giọng nói bắt đầu
{
  const { align, readSound } = await import('../assets/canh-gio.js')
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  const talk = [[1.9, 4.4], [6.2, 8.3], [9.7, 12.6]]
  const line = Array.from({ length: 700 }, (_, i) => abc[talk.some(([a, b]) => i * 0.02 >= a && i * 0.02 < b) ? 50 : 3]).join('')
  const zh = '0:01\n我今天觉得很高兴。 他是大学生。\n0:09\n我们一起去公园玩儿吧。'
  assert.equal(readGrab(JSON.stringify({ id, zh, vi: '', tieng: line })).tieng, line)
  assert.equal(readGrab(JSON.stringify({ id, zh, vi: '', tieng: '<x>' })).tieng, undefined)
  const got = align(parseTranscript(zh), readSound(line))
  got.forEach((x, i) => assert.ok(Math.abs(x.s - talk[i][0]) < 0.2 && x.e > talk[i][1] && x.sure, JSON.stringify(got)))
  // nhạc to che giọng: không được nhận là chắc
  const loud = align(parseTranscript(zh), readSound(line.replaceAll('D', 'p')))
  assert.ok(!loud || loud.every((x) => !x.sure))
}
for (const bad of [null, '', '{', '{}', JSON.stringify({ id: '<img src=x>', zh: zh0 }), JSON.stringify({ id, zh: '0:01\nhello' })]) assert.equal(readGrab(bad), null)
// tiêu đề của video đọc giáo trình không thành câu học; "课文" trong lời nói thật thì giữ
{
  const x = parseTranscript('0:00\nHSK1 standard course text 课文\n0:08\nlesson 3, page 14\n0:15\ntext 1. 课文 1\n0:20\n你好！\n0:30\ntext 2 课文2 你是老师吗？\n0:40\n我是学生。\n0:45\n课文 3\n0:50\n我们读课文。\n0:55\n课文很难。\n1:00\n老师好。 text 3. 课文 3 你是中国人吗？')
  assert.deepEqual(x.map((l) => l.hz), ['你好！', '你是老师吗？', '我是学生。', '我们读课文。', '课文很难。', '老师好。', '你是中国人吗？'])
  assert.equal(x[2].e, 45)
  const hz = (t) => parseTranscript(t).map((l) => l.hz)
  assert.deepEqual(hz('0:01\ntext 1，课文 1\n0:05\ntext 3 ， 课文 3\n0:09\ntext 1，课文 1；在学校，in the school\n0:20\n老师好！'), ['在学校，', '老师好！'])
  assert.deepEqual(hz('0:01\nNI HAO 你好！\n0:05\nBu Xie 不谢 谢谢！'), ['你好！', '不谢', '谢谢！'])
  assert.deepEqual(hz('0:01\nVIP 你好！\n0:05\nLi Ming 是学生。'), ['VIP 你好！', 'Li Ming 是学生。'])
}
console.log('Bài thử video: đạt hết')
