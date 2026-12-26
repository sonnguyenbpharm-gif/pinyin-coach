// Nghĩa từng từ khớp với bản dịch cả câu. Không gọi mạng, không đoán bừa:
// 1) từ hay gặp: bảng dưới; 2) nghĩa trong từ điển có mặt trong bản dịch; 3) không thấy thì nghĩa thông dụng nhất.

// chữ: các cách nói tiếng Việt, cách đầu là mặc định; "dấu hiệu>nghĩa hiện ra" khi hai thứ khác nhau
const TABLE = `
我:tôi|mình|em|anh|chị|con|tớ|cháu
你:bạn|anh chị>anh/chị|anh|chị|em|cậu|con|cháu|mày
您:ông/bà (lịch sự)|ông bà>ông/bà|anh chị>anh/chị|ngài|ông|bà|anh|chị|quý khách|bạn>bạn (lịch sự)|cô|chú|thầy
他:anh ấy|ông ấy|cậu ấy|em ấy|bạn ấy|chú ấy|anh ta|nó|họ
她:cô ấy|chị ấy|bà ấy|em ấy|bạn ấy|cô ta|nó
它:nó
我们:chúng ta|chúng tôi|chúng mình|mình|bọn mình|tụi mình
咱们:chúng ta|chúng mình|mình
你们:các bạn|các anh chị>các anh/chị|các anh chị|các anh|các chị|các em|các ông|quý công ty>quý công ty|bên bạn|bên anh|mọi người|bạn
他们:họ|bọn họ|các anh ấy
她们:họ|các cô ấy
大家:mọi người|các bạn|cả nhà
人:người|ai
这:này|đây|cái này
那:đó|kia|vậy thì|vậy|thế thì|ấy
这个:cái này|này|đây
那个:cái đó|cái kia|đó|kia
这里:ở đây|đây|nơi này
那里:ở đó|ở kia|đó|kia
这儿:ở đây|đây
那儿:ở đó|đó|kia
这边:bên này|ở đây|phía này|đây
哪里:ở đâu|đâu
哪儿:ở đâu|đâu
哪:nào|đâu
谁:ai
什么:gì|nào|cái gì
怎么:thế nào|làm sao|như thế nào|sao|cách nào|tại sao
怎么样:thế nào|như thế nào|ra sao
多少:bao nhiêu|mấy
几:mấy|bao nhiêu|vài
是:là|phải|đúng
是的:đúng vậy|vâng|đúng|phải
有:có
没有:không có|chưa|không|chẳng có|hết
没:không|chưa
不:không|chưa|chẳng|đừng
不是:không phải|chẳng phải
不想:không muốn
不要:đừng|không muốn|không cần|không lấy
不会:không biết|sẽ không|không thể
不能:không thể|không được
不用:không cần|khỏi
不客气:không có gì|đừng khách sáo
对不起:xin lỗi
你好:xin chào|chào|bạn khỏe>xin chào
您好:xin chào|chào
再见:tạm biệt|hẹn gặp lại
东西:đồ|thứ|điều|món|vật
早饭:bữa sáng|ăn sáng>bữa sáng|đồ ăn sáng
午饭:bữa trưa|ăn trưa>bữa trưa
晚饭:bữa tối|ăn tối>bữa tối
早上:buổi sáng|sáng
上午:buổi sáng|sáng
中午:buổi trưa|trưa
下午:buổi chiều|chiều
晚上:buổi tối|tối|đêm
今天:hôm nay|nay
明天:ngày mai|mai
昨天:hôm qua|qua
下次:lần sau|lần tới
上次:lần trước
下雨:mưa|trời mưa
下雪:tuyết rơi|có tuyết
伞:ô|dù|cái ô
牛奶:sữa|sữa bò
苹果:táo|quả táo
水果:trái cây|hoa quả
中文:tiếng Trung|chữ Trung
汉语:tiếng Trung|tiếng Hán
上海:Thượng Hải
北京:Bắc Kinh
台湾:Đài Loan
台北:Đài Bắc
绿:xanh|màu xanh lá
红:đỏ
分:phút|điểm|xu
分钟:phút
半:nửa|rưỡi|một nửa
看书:đọc sách|xem sách
先生:anh|ông|chồng|ngài
小姐:cô|chị
老师:giáo viên|thầy|cô giáo|cô
孩子:con|trẻ em|đứa trẻ|bé
告诉:nói cho biết|nói|bảo|cho biết|kể
明白:hiểu|rõ
懂:hiểu
听不懂:nghe không hiểu|không hiểu>nghe không hiểu
找:tìm|thối lại>thối (tiền)|trả lại
穿:mặc|đi>đi (giày)
教:dạy
别:đừng|khác
像:giống|như
好像:hình như|giống như|dường như|có vẻ
最:nhất|tối đa|tối thiểu
低:thấp
快:nhanh|sắp|mau
慢:chậm
远:xa
近:gần
热:nóng
冷:lạnh
信:thư|tin
一样:giống nhau|giống|như nhau
一直:suốt|luôn|liên tục|mãi|thẳng>thẳng (hướng)
一定:nhất định|chắc chắn|phải
可能:có thể|có lẽ|chắc
准备:chuẩn bị|định
特别:đặc biệt|rất
比较:khá|tương đối|so sánh|hơn
不过:nhưng|có điều|tuy nhiên
第一:thứ nhất|đầu tiên|nhất
这样:như vậy|như thế|thế này|vậy
那样:như thế|như vậy
这么:như vậy|thế này|đến thế|vậy|thế
那么:vậy thì|như vậy|thế thì|vậy
这些:những … này|này|đây
那些:những … đó|đó|kia
有些:một số|có vài
一种:một loại|một thứ|một kiểu
一个:một cái|một>một (cái)
两个:hai cái|hai>hai (cái)
很多:nhiều|rất nhiều
最大:lớn nhất|to nhất
起来:dậy|đứng dậy|lên
前:trước|phía trước
后:sau|phía sau
以上:trở lên|trên
月:tháng|trăng
日:ngày
时:lúc|khi|giờ
元:tệ|đồng|đô
万:vạn (10.000)|chục nghìn|vạn
米:mét|gạo|cơm
门:cửa|cổng
门口:cửa|cổng
话:lời nói|lời|chuyện|điều
字:chữ
国:nước|quốc gia
头:đầu
电:điện|pin
等:đợi|chờ
出:ra
进:vào
接:đón|nhận|nghe máy
发:gửi|phát
放:để|đặt|thả
些:một ít|những|vài
自己:tự|tự mình|bản thân|một mình>tự (mình)
省:tỉnh|tiết kiệm
市:thành phố|chợ
约:hẹn|khoảng
生活:cuộc sống|sống
告:báo|nói
面:mặt|mì|phía
碗:bát|tô|chén
箱:thùng|hộp|kiện
站:ga|bến|trạm|đứng
期:kỳ|hạn|thời hạn
棵:cây|(lượng từ cho cây)
只要:chỉ cần
为什么:tại sao|vì sao|sao
买单:tính tiền|thanh toán
刷卡:quẹt thẻ|trả bằng thẻ
订单:đơn hàng|đơn đặt hàng
出货:xuất hàng|giao hàng
海运:đường biển|vận chuyển đường biển
空运:đường hàng không|vận chuyển hàng không
有效期:hạn sử dụng|thời hạn hiệu lực
说明书:tờ hướng dẫn|hướng dẫn sử dụng
保健食品:thực phẩm chức năng
医疗:y tế
认证:chứng nhận
感冒:cảm|bị cảm
发烧:sốt|bị sốt
问题:vấn đề|câu hỏi|sao>vấn đề
啦:(cảm thán)|rồi|đấy
哦:(cảm thán)|à|nhé
湿:ướt|ẩm ướt|ẩm
牡丹花:hoa mẫu đơn
不敢:không dám
祝:chúc
病:ốm|bệnh
是不是:có phải … không|phải không>phải không?|có phải>có phải … không
很:rất|lắm|quá|khá|thật|nhiều>rất
非常:rất|vô cùng|cực kỳ|lắm
真:thật|thật sự|thực sự|quá|rất
真的:thật sự|thực sự|thật|thực
太:quá|lắm|rất
好:tốt|được rồi|được|ngon|khỏe|đẹp|hay|rồi|vâng|chào|xong|rất|quá|thật|dễ|giỏi
好的:được rồi|vâng|được|dạ
都:đều|cũng|tất cả
也:cũng
还:còn|vẫn|vẫn còn|cũng|nữa>còn (nữa)|chưa>vẫn (chưa)
还有:còn có|còn|và còn|ngoài ra
还是:vẫn|hay là|hay|hoặc|nên
再:lại|nữa>(thêm) nữa|thêm|rồi hãy|mới
又:lại|vừa
几号:ngày mấy|mùng mấy|ngày bao nhiêu|số mấy|số bao nhiêu
几月:tháng mấy
几点:mấy giờ
差一点:suýt nữa|suýt|chút nữa|gần
一边:vừa|một bên
口:(lượng từ cho người trong nhà)|miệng|ngụm|miếng
份:(lượng từ)|phần|suất|bản
辆:(lượng từ)|chiếc
双:đôi
国人:người nước
把门:cửa>(đưa “cửa” lên trước động từ)|gác cửa
长:dài|lớn lên|trông|mọc
越南:Việt Nam
中国:Trung Quốc
老挝:Lào
寮国:Lào
泰国:Thái Lan
韩国:Hàn Quốc
日本:Nhật Bản|Nhật
超市:siêu thị
就:thì|ngay|chính là|liền|chỉ|là
就是:chính là|là|tức là
才:mới
只:chỉ|con
想:muốn|nghĩ|nhớ|suy nghĩ|định
要:muốn|cần|phải|sẽ|sắp|cho tôi>muốn (gọi, lấy)|lấy|mất>cần, mất (thời gian)
会:sẽ|biết|có thể|biết cách
能:có thể|được
可以:có thể|được
应该:nên|chắc|phải|cần
该:nên|đến lúc|đến giờ>đến lúc|phải|tới giờ>đến lúc
需要:cần|cần phải|phải
觉得:thấy|cảm thấy|nghĩ|cho rằng
知道:biết
认识:quen biết|quen|gặp>quen biết, gặp|biết
喜欢:thích|yêu thích
给:cho|đưa|gửi|với
跟:với|cùng|và|theo
和:và|với|cùng
对:đúng|đối với|với|đúng rồi|cho
从:từ
到:đến|tới|được>được (kết quả)
往:về phía|đi|về
向:về phía|hướng về|với|rẽ
把:(đưa đối tượng lên trước)
被:bị|được
让:để|cho|khiến|bảo|làm>khiến
用:dùng|bằng|sử dụng
为:vì|cho
因为:vì|bởi vì|do
所以:nên|lý do tại sao>nên|vì vậy|vì thế|cho nên|vậy nên|do đó
但是:nhưng|tuy nhiên
但:nhưng
可是:nhưng
如果:nếu
的话:nếu|thì
虽然:tuy|mặc dù|dù
然后:sau đó|rồi|hơn nữa|tiếp theo
或者:hoặc|hay|hay là
已经:đã|rồi
正在:đang
现在:bây giờ|hiện tại|hiện giờ|giờ|lúc này|hiện nay
时候:lúc|khi
以前:trước|trước đây|trước kia
以后:sau|sau này|sau đó
来:đến|tới|lại|cho tôi>cho (gọi món)|lên|để
去:đi|đến|tới
走:đi|đi bộ|về
回:về|quay lại|trở về|trả lời
看:xem|nhìn|đọc|thấy|ngắm|thăm|khám
看看:xem|xem thử|ngắm|đọc|nhìn
看到:thấy|nhìn thấy
看见:thấy|nhìn thấy
听:nghe|lắng nghe
说:nói|nói chuyện|kể|bảo
叫:tên là|gọi là|gọi|tên|kêu|đặt tên
做:làm|nấu
打:đánh|gọi|chơi|mở|bấm
打算:định|dự định
开:mở|lái|nở|bật|họp|sôi|chạy
吃:ăn|uống>uống (thuốc)
喝:uống
买:mua
卖:bán
带:mang|dẫn|đưa|đem|đeo
拿:cầm|lấy|mang
坐:ngồi|đi>đi (xe)|đáp|lên
住:ở|sống|sinh sống
学:học
玩:chơi
下:xuống|dưới|sau|tới|mưa>rơi (mưa)|rơi
上:trên|lên|trước|đi
里:trong|ở trong
外面:bên ngoài|ngoài|ra ngoài
多:nhiều|hơn|bao nhiêu|bao lâu>bao (lâu)|đông
少:ít|bớt|thiếu
大:to|lớn|rộng|tuổi>lớn (tuổi)
小:nhỏ|bé
一点:một chút|một ít|hơn>(hơn) một chút|chút
一点儿:một chút|một ít|chút
有点:hơi|có chút|có hơi
有点儿:hơi|có chút
一下:một chút|một lát|chút|thử|tí
一些:một ít|một số|vài|một vài
一起:cùng|cùng nhau|cùng với
点:giờ|một chút|chút|điểm|gọi>gọi (món)
块:(lượng từ)|tệ>tệ (tiền)|đồng>đồng (tiền)|miếng|cục
个:(lượng từ)|cái|quả|người|con
本:cuốn|quyển|(lượng từ)
杯:cốc|ly|tách|chén
瓶:chai|lọ|bình
条:(lượng từ)|con|chiếc|cái
张:(lượng từ)|tờ|tấm|cái
件:(lượng từ)|cái|chiếc|bộ|kiện
位:vị|người|(lượng từ, lịch sự)
家:nhà|gia đình|công ty>(lượng từ cho công ty)|quán>(lượng từ cho quán)
次:lần
天:ngày|hôm|trời
年:năm|tuổi
岁:tuổi
号:ngày|số|mùng
钱:tiền|bao nhiêu>tiền
高兴:vui|vui mừng|hân hạnh|vui vẻ
开心:vui|vui vẻ|hạnh phúc
好吃:ngon
好喝:ngon
好看:đẹp|đẹp mắt|hay
好听:hay|êm tai|nghe hay
好玩:vui|thú vị|hay
漂亮:đẹp|xinh|xinh đẹp
谢谢:cảm ơn|cám ơn
请:mời|xin|vui lòng|làm ơn|hãy|nhờ
请问:xin hỏi|cho hỏi|cho tôi hỏi
不好意思:xin lỗi|ngại quá
没关系:không sao|không có gì
没问题:không sao|không vấn đề gì|không có vấn đề
帮:giúp|giùm|hộ
比:hơn|so với
最:nhất
更:hơn|càng
每:mỗi|mọi|hàng
每天:mỗi ngày|hàng ngày|hằng ngày|ngày nào
两:hai
过:từng|đã|qua|rồi|(đã từng)
着:(đang tiếp diễn)|đang
得:(nối động từ với kết quả)|phải|được
地:(đứng sau từ chỉ cách làm)
吗:không>không? (câu hỏi)|chưa>chưa? (câu hỏi)|à>à? (câu hỏi)|(câu hỏi có/không)
吧:nhé|thôi|chứ|nhỉ|đi|(gợi ý, phỏng đoán)
呢:(nhấn câu)|thì sao|còn>còn … thì sao|vậy|thế|đây|nhỉ
啊:à|nhé|vậy|đấy|ạ|(cảm thán)
呀:à|nhé|vậy|(cảm thán)
嗯:ừ|vâng
`
const T = new Map()
for (const row of TABLE.trim().split('\n')) {
  const i = row.indexOf(':')
  T.set(
    row.slice(0, i),
    row
      .slice(i + 1)
      .split('|')
      .map((x) => {
        const [cue, show] = x.split('>')
        return { cue: norm(cue), show: show || cue }
      }),
  )
}
function norm(s) {
  return ' ' + String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' '
}
const has = (sent, phrase) => phrase.trim() !== '' && sent.includes(phrase)
const PLACE = /[里家国店校站园室司海京哪这那儿边院馆场外]|上$|中$|楼$/
const PERSON = /^(我|你|您|他|她|它|我们|你们|他们|她们|咱们|谁)$|[妈爸哥姐弟妹师生友国人]$/
const DEGREE = /^(很|太|真|真的|非常|特别|最|更|比较|挺|多|这么|那么)$/
// tiếng Việt xưng hô theo vai: "anh" có thể là người nói hoặc người nghe
const KIN = new Set(['em', 'anh', 'chị', 'con', 'cháu', 'cậu', 'mình', 'ông', 'bà', 'cô', 'chú'].map(norm))
const NUM = /^[一二三四五六七八九十百千零〇两0-9]+$/

/** Các nghĩa trong từ điển, đã bỏ phần chú thích. */
export function senses(vi) {
  return String(vi || '')
    .replace(/\((?:LT|CL)[^)]*\)/g, '')
    .split(/[;；]/)
    .map((x) =>
      x
        .replace(/\([^)]*viết tắt[^)]*\)?/g, '')
        .replace(/[,\s]*viết tắt .*$/, '')
        .trim(),
    )
    .filter((x) => x && !/…$/.test(x) && !/^xem [a-zü:]+\d|tiếng lóng|\(lóng/i.test(x))
}
const SURNAME = /^[王李张刘陈杨赵黄周吴徐孙胡朱高林何郭马罗梁宋郑谢韩唐冯于董萧程曹袁邓许傅沈曾彭吕苏卢蒋蔡贾丁魏薛叶阮范]$/
const bareSense = (x) => x.replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/\s*\.{2,}.*$/, '').replace(/[?!~]/g, '').replace(/\s+/g, ' ').trim()
// "quả táo", "cái ô", "sự chuẩn bị": bản dịch câu thường bỏ chữ đầu
const HEAD = /^(cái|quả|trái|con|chiếc|cây|màu|sự|việc|bị|người|bông|tiền|thành phố|tỉnh)\s+/i

/**
 * Nghĩa của từ thứ k trong câu, chọn theo bản dịch cả câu.
 * words: [{ hz, vi }] cả câu (vi = chuỗi nghĩa từ điển). Trả { text, hit }: hit = nghĩa có mặt trong bản dịch.
 */
export function gloss(words, k, sentence) {
  const { hz, vi: dict } = words[k]
  const [prev, next, after] = [words[k - 1]?.hz || '', words[k + 1]?.hz || '', words[k + 2]?.hz || '']
  const s = norm(sentence)
  const say = (text, hit = true) => ({ text, hit })
  if (hz === '在') {
    const place = PLACE.test(next) || PLACE.test(after)
    if (has(s, ' đang ') && !place) return say('đang')
    for (const c of ['ở', 'tại', 'trong', 'trên', 'vào']) if (has(s, ` ${c} `)) return say(c)
    if (has(s, ' đang ')) return say('đang')
    return say(next && !place ? 'đang' : 'ở', false)
  }
  // 要不要, 会不会: vế sau chỉ để hỏi
  if (hz[0] === '不' && hz.length > 1 && prev === hz.slice(1)) return say('hay không')
  if (/^阿.$/.test(hz) || (prev === '姓' && hz.length === 1 && !/什|啥/.test(hz)) || (SURNAME.test(hz) && /^(先生|小姐|太太|女士|老师|医生|经理|老板|总)$/.test(next))) return say('(tên riêng)')
  if (hz === '的话' && !has(s, ' nếu ') && !has(s, ' thì ')) return say('lời (của)')
  if (hz === '得' && /^(được|nhận|giành)/.test(dict || '')) {
    for (const c of ['bị', 'mắc', 'đạt', 'giành', 'nhận', 'được']) if (has(s, ` ${c} `)) return say(c)
    return say('được, nhận', false)
  }
  if (hz === '长' && next === '得') return say('trông')
  if (hz === '呢' && words.length <= 2) return say('thì sao')
  if (hz === '点' && !NUM.test(prev) && !/^(几|几十|两|半)$/.test(prev)) {
    for (const c of ['một chút', 'chút', 'gọi', 'điểm', 'một ít']) if (has(s, ` ${c} `)) return say(c === 'gọi' ? 'gọi (món)' : c)
    return say('(một) chút', false)
  }
  if (hz === '的') {
    if (!next) return say(has(s, ' của ') && PERSON.test(prev) ? 'của' : '(nhấn mạnh, không dịch)')
    return has(s, ' của ') && PERSON.test(prev) ? say('của') : say('(nối với danh từ, không dịch)')
  }
  if (hz === '了') return has(s, ' rồi ') && !next ? say('rồi') : has(s, ' đã ') ? say('đã') : has(s, ' rồi ') ? say('rồi') : say('(đã xong hoặc vừa thay đổi)')
  let row = T.get(hz)
  if (row) {
    let cues = row
    if (hz === '好' && DEGREE.test(prev)) cues = row.filter((r) => !/^ (rất|quá|thật|rồi|vâng|chào|được rồi) $/.test(r.cue))
    if (hz === '好' && T.has(next) && /^(漂亮|吃|喝|看|多|高兴|热|冷|远)$/.test(next)) cues = [{ cue: ' rất ', show: 'rất' }, { cue: ' quá ', show: 'quá' }, { cue: ' thật ', show: 'thật' }]
    // câu có cả người nói lẫn người nghe mà bản dịch xưng "anh – em": không biết ai là ai thì để nghĩa chung
    if (/^[我你您]$/.test(hz) && words.some((w) => w.hz !== hz && /^[我你您]$/.test(w.hz)) && [...KIN].filter((x) => has(s, x)).length > 1) cues = row.filter((r) => !KIN.has(r.cue))
    // cụm dài hơn khớp trước ("cảm thấy" trước "thấy"), bằng nhau thì theo thứ tự bảng
    let best = null
    for (const r of cues) if (has(s, r.cue) && (!best || r.cue.trim().split(' ').length > best.cue.trim().split(' ').length)) best = r
    if (best) return say(best.show)
    row = cues
  }
  const list = senses(dict)
  if (NUM.test(hz)) return say(bareSense(list[0] || ''))
  let pick = null
  let size = 0
  for (const x of list)
    for (const part of [bareSense(x), ...bareSense(x).split(/[,/]/)]) {
      const p = part.trim().replace(/\s+(rằng|là)$/, '')
      for (const q of [p, p.replace(HEAD, '')]) {
        const n = q ? q.split(' ').length : 0
        if (n > size && has(s, norm(q))) (pick = q), (size = n)
      }
    }
  if (pick) return say(pick)
  if (row) return say(row[0].show, false)
  let first = list.map(bareSense).find(Boolean) || list[0]?.replace(/[()]/g, '') || ''
  if (first.split(' ').length > 5) first = first.split(',')[0].trim()
  return say(first, false)
}

/** Dịch vụ đôi khi trả tiếng Anh: từ ba chữ trở lên mà không có dấu nào thì không coi là tiếng Việt. */
export const isVi = (t) => !/^[\x00-\x7F]*$/.test(t) || String(t).trim().split(/\s+/).length < 3

/** Dọn rác của dịch vụ dịch: thẻ <x id=…/>, ngoặc kép bọc cả câu. */
export const cleanVi = (t) =>
  String(t || '')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .trim()
    .replace(/^["“”]([^"“”]*)["“”]$/, '$1')
    .trim()
