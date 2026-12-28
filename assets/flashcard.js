// Chế độ Thẻ ghi nhớ (Flashcard) cho màn Ôn tập — kiểu Anki/Quizlet.
// Dùng lại dữ liệu và thuật toán FSRS sẵn có của app (không đổi cấu trúc IndexedDB):
//   mỗi câu đã lưu có 2 thẻ: `listen` (tiếng Trung → nghĩa) và `recall` (nghĩa → tiếng Trung).
//   Chiều "Pinyin → Việt" ôn thẻ listen, "Việt → Pinyin" ôn thẻ recall, "Cả hai" ôn cả hai.
//   Thẻ chỉ hiện pinyin và nghĩa (người học không học chữ Hán); nút Nghe vẫn đọc câu gốc.
// Chấm điểm bằng hàm FSRS của app (wt), xem trước hạn ôn bằng xt, đọc bằng hook W.
import {
  gn as interop,
  hn as reactMod,
  Wt as jsxRuntime,
  wt as rateCard,
  xt as previewCard,
  Dt as Rating,
  Ot as State,
  dt as getAllCards,
  _t as getLibrary,
  W as usePlayer,
  Ft as Card,
  Gt as Link,
  Kt as useNavigate,
  Jt as useSearchParams,
  c as TOPIC_SETS,
  g as SENTENCES,
  m as WORDS,
  Zt as IconVolume,
  fn as IconDone,
} from './index-Ctw_Wxtz.js'
import PronCheck from './pron-check.js'
import Pin from './linh-vat.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useRef, useCallback, useMemo } = React

// h(type, props, ...children) — gọn hơn viết jsx() tay
function h(type, props, ...children) {
  const p = { ...(props || {}) }
  const key = p.key
  delete p.key
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false && c !== '')
  if (kids.length === 1) p.children = kids[0]
  else if (kids.length > 1) p.children = kids
  return kids.length > 1 ? J.jsxs(type, p, key) : J.jsx(type, p, key)
}

const CSS = `
.pcfc-seg{display:inline-flex;gap:2px;padding:3px;border-radius:14px;background:var(--color-slate-100,#f1f5f9)}
.dark .pcfc-seg{background:var(--color-slate-800,#1e293b)}
.pcfc-seg button{padding:6px 10px;border-radius:11px;font-size:13px;line-height:1.2;color:var(--color-slate-500,#64748b);white-space:nowrap;-webkit-tap-highlight-color:transparent}
.pcfc-seg button[aria-pressed=true]{background:#fff;color:var(--color-slate-900,#0f172a);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.dark .pcfc-seg button[aria-pressed=true]{background:var(--color-slate-700,#334155);color:#fff}
.pcfc-counts{display:flex;gap:12px;font-size:13px;font-variant-numeric:tabular-nums}
.pcfc-counts b{font-weight:600}
.pcfc-new{color:#2563eb}.pcfc-lrn{color:#dc2626}.pcfc-rev{color:var(--color-brand-600,#15803d)}
.dark .pcfc-new{color:#60a5fa}.dark .pcfc-lrn{color:#f87171}.dark .pcfc-rev{color:#4ade80}
.pcfc-bar{height:4px;border-radius:4px;background:var(--color-slate-200,#e2e8f0);overflow:hidden}
.dark .pcfc-bar{background:var(--color-slate-800,#1e293b)}
.pcfc-bar>div{height:100%;background:var(--color-brand-500,#16a34a);transition:width .3s}
.pcfc-stage{touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.pcfc-card{display:grid;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .45s cubic-bezier(.2,.7,.2,1);cursor:pointer;-webkit-tap-highlight-color:transparent}
.pcfc-card.flipped{transform:rotateY(180deg)}
.pcfc-card.dragging{transition:none}
.pcfc-face{grid-area:1/1;min-height:16rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:28px 20px;text-align:center;border-radius:24px;background:#fff;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0),0 6px 20px -8px rgba(15,23,42,.15);backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow-wrap:anywhere}
.dark .pcfc-face{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.pcfc-back{transform:rotateY(180deg)}
.pcfc-card:not(.flipped) .pcfc-back,.pcfc-card.flipped .pcfc-face:not(.pcfc-back){pointer-events:none}
.pcfc-hz{font-size:2.1rem;line-height:1.3;font-weight:600}
.pcfc-hz.long{font-size:1.75rem}
.pcfc-vi{font-size:1.35rem;line-height:1.45;font-weight:500}
.pcfc-py{font-size:1.5rem;line-height:1.4;font-weight:600;color:var(--color-brand-600,#15803d)}
.pcfc-py.big{font-size:1.9rem}
.dark .pcfc-py{color:#4ade80}
.pcfc-sub{font-size:1.05rem;color:var(--color-slate-600,#475569)}
.dark .pcfc-sub{color:var(--color-slate-300,#cbd5e1)}
.pcfc-hint{font-size:12px;color:var(--color-slate-400,#94a3b8)}
.pcfc-tag{font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--color-slate-400,#94a3b8)}
.pcfc-speak{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;font-size:14px;background:var(--color-brand-50,#f0fdf4);color:var(--color-brand-700,#15803d);-webkit-tap-highlight-color:transparent}
.dark .pcfc-speak{background:rgba(22,163,74,.15);color:#4ade80}
.pcfc-speak:active{transform:scale(.96)}
.pcfc-learn{background:var(--color-slate-100,#f1f5f9);color:var(--color-slate-700,#334155)}
.dark .pcfc-learn{background:var(--color-slate-800,#1e293b);color:var(--color-slate-200,#e2e8f0)}
.pcfc-stamp{position:absolute;top:14px;padding:4px 10px;border-radius:10px;font-weight:700;font-size:14px;border:2px solid;opacity:0;pointer-events:none;transition:opacity .1s}
.pcfc-stamp.l{right:14px;color:#dc2626;border-color:#dc2626}
.pcfc-stamp.r{left:14px;color:#16a34a;border-color:#16a34a}
.pcfc-rates{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.pcfc-rate{border-radius:16px;padding:10px 4px;text-align:center;font-size:15px;font-weight:600;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0);background:#fff;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.pcfc-rate:active{transform:scale(.95)}
.pcfc-rate small{display:block;font-size:11px;font-weight:400;color:var(--color-slate-500,#64748b);margin-top:2px}
.pcfc-rate.again{background:#fef2f2;color:#b91c1c;box-shadow:0 0 0 1px #fecaca}
.pcfc-rate.hard{background:#fff7ed;color:#c2410c;box-shadow:0 0 0 1px #fed7aa}
.pcfc-rate.good{background:#f0fdf4;color:#15803d;box-shadow:0 0 0 1px #bbf7d0}
.pcfc-rate.easy{background:#eff6ff;color:#1d4ed8;box-shadow:0 0 0 1px #bfdbfe}
.dark .pcfc-rate{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.dark .pcfc-rate.again{color:#f87171}.dark .pcfc-rate.hard{color:#fb923c}.dark .pcfc-rate.good{color:#4ade80}.dark .pcfc-rate.easy{color:#60a5fa}
.pcfc-show{width:100%;padding:14px;border-radius:16px;font-size:16px;font-weight:600;color:#fff;background:var(--color-brand-600,#15803d);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pcfc-show:active{transform:scale(.98)}
.pcfc-keys{display:none}
.pcfc-decks{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr))}
.pcfc-deck{display:block;padding:14px 16px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pcfc-deck:active{transform:scale(.98)}
.dark .pcfc-deck{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.pcfc-deck b{font-weight:600}
.pcfc-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pcfc-row b{min-width:0;overflow-wrap:anywhere}
.pcfc-pill{flex:none;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#eff6ff;color:#1d4ed8}
.pcfc-pill.ok{background:#f0fdf4;color:#15803d}
.dark .pcfc-pill{background:rgba(37,99,235,.2);color:#93c5fd}
.dark .pcfc-pill.ok{background:rgba(22,163,74,.2);color:#4ade80}
.pcfc-topic{display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;color:var(--color-slate-500,#64748b)}
.pcfc-topic select{min-width:0;max-width:100%;text-overflow:ellipsis;font-size:16px;padding:6px 10px;border-radius:12px;color:inherit;background:var(--color-slate-100,#f1f5f9)}
.dark .pcfc-topic select{background:var(--color-slate-800,#1e293b)}
.pcfc-peek{margin:4px 0 10px;font-size:13px;color:var(--color-slate-500,#64748b);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (hover:hover) and (pointer:fine){.pcfc-keys{display:block}.pcfc-touch{display:none}}
`
function useStyle() {
  useEffect(() => {
    if (document.getElementById('pcfc-style')) return
    const s = document.createElement('style')
    s.id = 'pcfc-style'
    s.textContent = CSS
    document.head.appendChild(s)
  }, [])
}

const DIRS = [
  ['zh', 'Pinyin → Việt'],
  ['vi', 'Việt → Pinyin'],
  ['both', 'Cả hai'],
]
const SKILLS = { zh: ['listen'], vi: ['recall'], both: ['listen', 'recall'] }
const LABEL = { [Rating.Again]: 'Quên', [Rating.Hard]: 'Khó', [Rating.Good]: 'Nhớ', [Rating.Easy]: 'Dễ' }
const CLS = { [Rating.Again]: 'again', [Rating.Hard]: 'hard', [Rating.Good]: 'good', [Rating.Easy]: 'easy' }
const KEYS = { 1: Rating.Again, 2: Rating.Hard, 3: Rating.Good, 4: Rating.Easy }

function fmtDue(d) {
  const m = Math.round((+d - Date.now()) / 6e4)
  if (m < 60) return `${Math.max(1, m)} phút`
  const hr = Math.round(m / 60)
  if (hr < 24) return `${hr} giờ`
  const day = Math.round(hr / 24)
  return day < 31 ? `${day} ngày` : `${Math.round(day / 30)} tháng`
}
const isNew = (c) => c.card.state === State.New
const isLearning = (c) => c.card.state === State.Learning || c.card.state === State.Relearning
const byDue = (a, b) => +new Date(a.card.due) - +new Date(b.card.due)

// ---------------------------------------------------------------- chia bộ
const DECK_SIZE = 10
const byCreated = (a, b) => (a.createdAt || 0) - (b.createdAt || 0) || (a.id < b.id ? -1 : 1)
const isDue = (c, now) => new Date(c.card.due) <= now
const isHard = (c) => c.lapses > 0 && (c.lastRating === Rating.Again || c.lastRating === Rating.Hard)
const norm = (t) => (t || '').normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu, '')

// Chủ đề, xếp từ dễ đến khó. [tên, nhãn sẵn có trong app, từ khóa chắc (2 điểm), từ khóa phụ (1 điểm)]
// Từ khóa tiếng Việt khớp nguyên từ trong nghĩa; chữ Hán (giản | phồn) khớp trong câu gốc.
const TOPIC_RULES = [
  ['Chào hỏi', 'chao-hoi|Chào hỏi',
    'xin chào|chào|rất vui được|chúc mừng|năm mới|认识你|認識你|见到你|見到你|新年快乐|新年快樂|tạm biệt|hẹn gặp lại|gặp lại|xin lỗi|không có gì|không sao|chúc ngủ ngon|chào mừng|你好|您好|再见|再見|对不起|對不起|没关系|沒關係|不客气|不客氣|欢迎|歡迎|晚安|早安',
    'cảm ơn|khỏe không|đã lâu không gặp|chúc|谢谢|謝謝|好久不见|好久不見'],
  ['Giới thiệu bản thân', 'gioi-thieu|Giới thiệu bản thân',
    'tên là|tên tôi|tên gì|tên bạn|họ gì|quý danh|bao nhiêu tuổi|mấy tuổi|tuổi|今年|là người|người nước nào|quốc tịch|đến từ|quê|sinh ra|hoa kiều|tự giới thiệu|名字|贵姓|貴姓|几岁|幾歲|哪国|哪國|来自|來自|自我介绍|自我介紹',
    'sống ở|người việt nam|người lào|người trung quốc|người đài loan|住在|越南人|台湾人|台灣人|中国人|中國人'],
  ['Gia đình, bạn bè', 'gia-dinh|Gia đình',
    'gia đình|anh chị em|nhà bạn|nhà tôi|兄弟|姐妹|女儿|女兒|儿子|兒子|bố|mẹ|ba mẹ|bố mẹ|cha|má|anh trai|chị gái|em trai|em gái|vợ|chồng|con trai|con gái|con cái|ông nội|bà nội|ông ngoại|bà ngoại|cháu|kết hôn|bạn thân|bạn bè|bạn trai|bạn gái|người yêu|爸爸|妈妈|媽媽|哥哥|姐姐|弟弟|妹妹|太太|老公|老婆|孩子|朋友|家人|结婚|結婚',
    'có con|là bạn của|bạn tôi|bạn của tôi|家里|家裡'],
  ['Ăn uống', 'an-uong|Ăn uống',
    'ăn|uống|cơm|món|món ăn|đói|khát|no rồi|nhà hàng|quán ăn|thực đơn|gọi món|cà phê|trà|bia|rượu|thịt|cá|rau|trái cây|hoa quả|bánh|phở|mì|sữa|đường|muối|cay|ngọt|ngon|bữa sáng|bữa trưa|bữa tối|nước ép|mang đi|tại chỗ|táo|gọi thêm|外带|外帶|内用|內用|đồ uống|吃|喝|饭|飯|菜|咖啡|茶|饿|餓|渴|好吃|好喝|餐厅|餐廳|啤酒|牛肉|鸡肉|雞肉|水果',
    'nấu|cốc|ly|bát|đũa|cho đá|糖|杯'],
  ['Mua sắm, giá cả', 'mua-sam|hoi-gia|dam-phan|Mua sắm',
    'bao nhiêu tiền|giá bao nhiêu|mua|đắt|rẻ|giảm giá|bớt|mặc cả|tính tiền|quẹt thẻ|trả giá|quần áo|áo|giày|mặc thử|cửa hàng|siêu thị|chợ|giá|多少钱|多少錢|买|買|贵|貴|便宜|打折|衣服|鞋|超市|价格|價格',
    'tiền|tiền mặt|màu|cỡ|size|钱|錢|东西|東西'],
  ['Thời gian, số đếm', 'so-dem|Thời gian, ngày tháng|Bài thời gian',
    'mấy giờ|giờ rồi|bây giờ là|thứ mấy|ngày mấy|ngày bao nhiêu|tháng mấy|năm nay|năm ngoái|sang năm|tuần này|tuần sau|tuần trước|tháng này|tháng sau|chủ nhật|thứ hai|thứ ba|thứ tư|thứ năm|thứ sáu|thứ bảy|sinh nhật|几点|幾點|几号|幾號|星期|生日',
    'khi nào|bao lâu|什么时候|什麼時候|多久|giờ|phút|giây|tiếng|hôm nay|ngày mai|hôm qua|ngày kia|tuần|tháng|năm|ngày|sáng|trưa|chiều|tối|点|點|月|明天|昨天'],
  ['Đi lại, du lịch', 'du-lich|Đi lại',
    'đi đâu|về nhà|bên trái|bên phải|ở đâu|左边|左邊|右边|右邊|đi bằng|taxi|xe buýt|xe máy|ô tô|đi xe|lái xe|tàu|tàu điện|tàu điện ngầm|tàu hỏa|máy bay|sân bay|vé|khách sạn|nhà nghỉ|đặt phòng|nhận phòng|rẽ trái|rẽ phải|đi thẳng|du lịch|bản đồ|nhà vệ sinh|hộ chiếu|ga|bến xe|đường nào|lạc đường|计程车|計程車|出租车|公车|公車|火车|火車|高铁|高鐵|飞机|飛機|机场|機場|酒店|饭店|飯店|旅游|旅遊|捷运|捷運|护照|護照|洗手间|洗手間|去哪|哪里|哪裡|在哪',
    'đi|đến|xa|gần|phòng|về|去|坐|到了'],
  ['Sinh hoạt, sở thích', 'Sinh hoạt hằng ngày|Sở thích',
    'thích gì|sở thích|xem phim|nghe nhạc|đọc sách|thể thao|bơi|đá bóng|chạy bộ|chơi|hát|nhảy|chụp ảnh|chơi game|xem tivi|thức dậy|dậy|ngủ|tắm|giặt|dọn dẹp|đánh răng|nghỉ ngơi|cuối tuần|mỗi ngày|ở nhà|电影|電影|音乐|音樂|看书|看書|运动|運動|游泳|唱歌|起床|睡觉|睡覺|洗澡|每天|休息',
    'thích|sách|nhạc|phim|喜欢|喜歡'],
  ['Thời tiết, cảm xúc', 'Thời tiết, cảm xúc',
    'thời tiết|trời|mưa|nắng|gió|tuyết|nóng|lạnh|mát|vui|buồn|giận|tức|lo lắng|sợ|mệt|căng thẳng|hạnh phúc|nhớ bạn|nhớ em|nhớ anh|yêu|天气|天氣|下雨|热|熱|冷|开心|開心|高兴|高興|难过|難過|生气|生氣|累|担心|擔心|爱|愛',
    'đẹp|cảm thấy|bận'],
  ['Học tập', 'Trường học',
    'học|học tiếng|tiếng trung|tiếng hán|tiếng anh|tiếng việt|trường|lớp|bài tập|thầy|cô giáo|giáo viên|học sinh|sinh viên|thi|từ mới|phát âm|dịch|nghĩa là gì|nói chậm|viết|ngữ pháp|学|學|老师|老師|中文|汉语|漢語|英文|英语|作业|作業|考试|考試|发音|發音|什么意思|什麼意思',
    'hiểu|nghe không hiểu|nói lại|đọc|听不懂|聽不懂|懂'],
  ['Công việc', 'cong-viec|Công việc',
    'làm việc|công việc|đi làm|tan làm|đồng nghiệp|công ty|sếp|ông chủ|họp|cuộc họp|văn phòng|lương|tăng ca|xin nghỉ|nghề|nghề nghiệp|giám đốc|quản lý|dự án|báo cáo|工作|上班|下班|同事|公司|老板|老闆|经理|經理|开会|開會|加班|工资|工資|报告|報告',
    'nhân viên|bận|việc|忙'],
  ['Buôn bán, đặt hàng', 'thuong-mai|hoi-cho|moq|dat-hang|thanh-toan|van-chuyen',
    'đặt hàng|xuất hàng|hạn sử dụng|đường biển|đường hàng không|đơn hàng|giao hàng|báo giá|hàng mẫu|mẫu|số lượng tối thiểu|chiết khấu|hợp đồng|hóa đơn|chuyển khoản|đặt cọc|thanh toán|nhà máy|nhà cung cấp|nhà sản xuất|xuất khẩu|nhập khẩu|vận chuyển|container|hải quan|đại lý|phân phối|danh thiếp|hợp tác|gian hàng|hội chợ|triển lãm|khách hàng|catalog|sản phẩm|kho|thùng|lô hàng|订单|訂單|下单|下單|报价|報價|样品|樣品|合同|合約|发票|發票|付款|定金|訂金|工厂|工廠|出口|进口|進口|运费|運費|海关|海關|代理|合作|名片|客户|客戶|产品|產品|交货|交貨|发货|出貨|起订|起訂|最小',
    'giá|hàng|số lượng|bán|货|貨|箱'],
  ['Y tế, dược phẩm', 'duoc-pham|thiet-bi-y-te|y-te',
    'thuốc|uống thuốc|吃药|吃藥|bác sĩ|bệnh viện|bệnh|ốm|đau|sốt|ho|cảm cúm|cảm lạnh|dị ứng|nhà thuốc|dược|dược sĩ|dược phẩm|thực phẩm chức năng|vitamin|thiết bị y tế|khám|tiêm|huyết áp|khẩu trang|viên|liều|giấy phép lưu hành|药|藥|医生|醫生|医院|醫院|生病|感冒|发烧|發燒|头痛|頭痛|疼|痛|咳嗽|过敏|過敏|维生素|維生素|维他命|維他命|保健|医疗|醫療|血压|血壓|口罩',
    'sức khỏe|khó chịu|不舒服'],
  ['Điện thoại, liên lạc', 'Điện thoại, nghe nói',
    'điện thoại|gọi điện|số điện thoại|nhắn tin|tin nhắn|wechat|zalo|line|email|gửi ảnh|wifi|mật khẩu|kết bạn|alo|电话|電話|手机|手機|短信|簡訊|微信|邮件|郵件|密码|密碼|网络|網路',
    'gọi|gửi|nghe máy|liên lạc|联系|聯絡'],
]
const OTHER = 'Câu thông dụng'
const TOPIC_ORDER = TOPIC_RULES.map((t) => t[0])
const RULES = TOPIC_RULES.map(([name, tags, strong, weak]) => ({ name, tags: tags.split('|'), strong: strong.split('|'), weak: weak.split('|') }))
const HAN = /[\u3400-\u9fff]/
const viText = (t) => ' ' + (t || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' '
// Đoán chủ đề: cụm từ dài đáng tin hơn từ ngắn; mỗi ngôn ngữ chỉ tính một lần cho cùng một ý
function guessTopic(vi, hz) {
  const v = viText(vi)
  let best = null
  let top = 0
  for (const r of RULES) {
    let zh = 0
    let viScore = 0
    const hit = (list, w) => {
      for (const k of list) {
        if (HAN.test(k)) {
          if ((hz || '').includes(k)) zh += w + (k.length - 1) * 0.5
        } else if (v.includes(' ' + k + ' ')) viScore += w + (k.split(' ').length - 1) * 0.5
      }
    }
    hit(r.strong, 2)
    hit(r.weak, 0.6)
    const score = zh + viScore
    if (score > top + 0.01) {
      top = score
      best = r.name
    }
  }
  return top >= 1.2 ? best : OTHER
}
// Chủ đề của câu: người học tự chọn / nhãn lưu kèm câu → câu trùng pinyin trong bài học của app → đoán theo nghĩa
const ruleOf = (label) => RULES.find((r) => r.name === label || r.tags.includes(label))
let topicByPy = null
// Câu lưu từ bài video: nhãn "Video: <tên bài>" là một chủ đề riêng
const isVideo = (t) => typeof t === 'string' && t.startsWith('Video: ')
function topicOf(it) {
  const video = (it.tags || []).find(isVideo)
  if (video) return video
  const tag = (it.tags || []).find((x) => x && x !== 'ai')
  if (tag === OTHER) return OTHER
  const own = tag && ruleOf(tag)
  if (own) return own.name
  if (!topicByPy) {
    topicByPy = new Map()
    const add = (py, label) => {
      const r = ruleOf(label)
      if (r && !topicByPy.has(norm(py))) topicByPy.set(norm(py), r.name)
    }
    for (const x of TOPIC_SETS) for (const [py] of x.items) add(py, x.label)
    for (const x of SENTENCES) add(x.py, x.topic)
    for (const w of WORDS) add(w.py, (w.tags || []).find(ruleOf))
  }
  return topicByPy.get(norm(it.py)) || guessTopic(it.vi, it.hz)
}
// Đổi chủ đề của một câu: ghi vào nhãn `tags` sẵn có của câu (không đổi cấu trúc, đồng bộ như thường)
async function saveTopic(id, topic) {
  const db = await openAppDb()
  try {
    return await new Promise((res, rej) => {
      const tx = db.transaction('library', 'readwrite')
      const os = tx.objectStore('library')
      let out = null
      os.get(id).onsuccess = (e) => {
        if (!e.target.result) return
        out = { ...e.target.result, tags: [topic] }
        os.put(out)
      }
      tx.oncomplete = () => res(out)
      tx.onerror = tx.onabort = () => rej(tx.error)
    })
  } finally {
    db.close()
  }
}
const openAppDb = () =>
  new Promise((res, rej) => {
    const r = indexedDB.open('pinyin-coach')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
const chunk = (list) => {
  const out = []
  for (let i = 0; i < list.length; i += DECK_SIZE) out.push(list.slice(i, i + DECK_SIZE))
  return out
}
// Theo ngày lưu (giờ trên máy), ngày mới nhất trước. Ngày lưu trên 5 câu có bộ riêng;
// các ngày ít câu hơn gộp chung vào "Các ngày lưu ít câu" ở cuối, để không câu nào bị sót
const DAY_MIN = 5
const pad = (n) => String(n).padStart(2, '0')
function dayDecks(list) {
  const days = new Map()
  for (const it of list) {
    const d = new Date(it.createdAt || 0)
    const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    days.has(k) ? days.get(k).push(it) : days.set(k, [it])
  }
  const few = []
  const big = []
  for (const [k, items] of days) items.length > DAY_MIN ? big.push([k, items]) : few.push(...items)
  const label = (k) => {
    const [y, m, d] = k.split('-')
    return `Ngày ${d}/${m}` + (+y === new Date().getFullYear() ? '' : '/' + y)
  }
  const make = (k, name, items) => {
    const parts = chunk(items)
    return parts.map((p, i) => ({ key: 'd:' + k + ':' + (i + 1), name: parts.length > 1 ? `${name} (${i + 1}/${parts.length})` : name, items: p }))
  }
  return [...big.reverse().flatMap(([k, items]) => make(k, label(k), items)), ...make('it', 'Các ngày lưu ít câu', few)]
}
// Trả về [{key, name, items}]; khóa bộ nằm trên địa chỉ (?deck=…) nên bấm Quay lại vẫn về đúng bộ
function buildDecks(lib, group) {
  const list = [...lib].sort(byCreated)
  if (group === 'day') return dayDecks(list)
  const topics = new Map()
  for (const it of list) {
    const t = topicOf(it)
    topics.has(t) ? topics.get(t).push(it) : topics.set(t, [it])
  }
  const rank = (t) => (isVideo(t) ? -1 : t === OTHER ? 99 : TOPIC_ORDER.indexOf(t))
  return [...topics]
    .sort((a, b) => rank(a[0]) - rank(b[0]))
    .flatMap(([t, items]) => {
      const parts = chunk(items)
      return parts.map((p, i) => ({ key: 't:' + t + ':' + (i + 1), name: parts.length > 1 ? `${t} ${i + 1}` : t, items: p }))
    })
}
const groupOf = (key) => (key.startsWith('d:') ? 'day' : 'topic')
const findDeck = (lib, key) => buildDecks(lib, groupOf(key)).find((d) => d.key === key)

// Câu có trong kho nhưng thiếu thẻ (ví dụ đồng bộ dở) → tạo thẻ mới đúng cấu trúc của app, không đụng thẻ đã có
async function addMissingCards(lib, cards) {
  const have = new Set(cards.map((c) => c.id))
  const add = []
  for (const it of lib)
    for (const skill of ['listen', 'recall']) {
      const id = `${it.id}:${skill}`
      if (have.has(id)) continue
      const card = { due: new Date(), stability: 0, difficulty: 0, elapsed_days: 0, scheduled_days: 0, reps: 0, lapses: 0, learning_steps: 0, state: State.New, last_review: undefined }
      add.push({ id, itemId: it.id, skill, card, reps: 0, lapses: 0 })
    }
  if (!add.length) return cards
  const db = await openAppDb()
  try {
    await new Promise((res, rej) => {
      const tx = db.transaction('cards', 'readwrite')
      for (const c of add) tx.objectStore('cards').add(c)
      tx.oncomplete = res
      tx.onerror = tx.onabort = () => rej(tx.error)
    })
  } finally {
    db.close()
  }
  return getAllCards()
}
async function loadAll() {
  const [lib, cards] = await Promise.all([getLibrary(), getAllCards()])
  const ids = new Set(lib.map((x) => x.id))
  let full = cards
  try {
    full = await addMissingCards(lib, cards)
  } catch {} // không ghi được thì vẫn ôn các thẻ đang có
  return { lib, cards: full.filter((c) => ids.has(c.itemId)) }
}

// Thứ tự: thẻ đến hạn đã học → thẻ mới (theo thứ tự lưu) → thẻ chưa đến hạn.
// "Cả hai": hỏi hết một chiều rồi mới tới chiều kia, để hai mặt của cùng một câu không nằm sát nhau.
function sortQueue(list, map, now) {
  const rank = (c) => (isNew(c) ? 1 : isDue(c, now) ? 0 : 2)
  const side = (c) => (c.skill === 'recall' ? 1 : 0)
  return [...list].sort(
    (a, b) => rank(a) - rank(b) || side(a) - side(b) || (isNew(a) ? byCreated(map[a.itemId], map[b.itemId]) : byDue(a, b)),
  )
}
function buildQueue({ lib, cards }, { dir, item, all, deck, whole }) {
  const now = new Date()
  const map = Object.fromEntries(lib.map((x) => [x.id, x]))
  let list = cards.filter((c) => (SKILLS[dir] || SKILLS.zh).includes(c.skill))
  let name = 'Tất cả câu đã lưu'
  let partial = false // bộ còn thẻ chưa đến hạn không nằm trong lượt này
  if (item) {
    list = list.filter((c) => c.itemId === item)
    name = 'Ôn một câu'
  } else if (deck === 'due') {
    list = list.filter((c) => isDue(c, now))
    name = 'Thẻ đến hạn'
  } else if (deck === 'hard') {
    list = list.filter(isHard)
    name = 'Câu hay quên'
  } else if (!all) {
    const d = findDeck(lib, deck)
    const ids = new Set(d ? d.items.map((x) => x.id) : [])
    list = list.filter((c) => ids.has(c.itemId))
    name = d ? d.name : 'Bộ này không còn'
    const due = list.filter((c) => isDue(c, now))
    // còn thẻ đến hạn thì ôn thẻ đến hạn trước; hết rồi (hoặc chọn "Cả bộ") thì ôn cả bộ
    if (due.length && !whole) {
      partial = due.length < list.length
      list = due
    }
  }
  return { map, name, partial, queue: sortQueue(list, map, now) }
}
const reviewedToday = (cards) => {
  const t = new Date().toDateString()
  return cards.filter((c) => c.card.last_review && new Date(c.card.last_review).toDateString() === t).length
}

function ModeSwitch({ mode, onMode }) {
  return h(
    'div',
    { className: 'pcfc-seg', role: 'group', 'aria-label': 'Kiểu ôn' },
    h('button', { type: 'button', 'aria-pressed': mode === 'flash', onClick: () => onMode('flash') }, 'Thẻ ghi nhớ'),
    h('button', { type: 'button', 'aria-pressed': mode === 'classic', onClick: () => onMode('classic') }, 'Luyện nói'),
  )
}
export { ModeSwitch }

// ---------------------------------------------------------------- nhớ chỗ đang học
// Lưu trên máy (localStorage) để quay lại từ Luyện câu, tải lại trang hay mở lại app vẫn đúng thẻ, đúng mặt
const SESSION = 'pc-fc-session'
const SESSION_MS = 12 * 3600e3
function readSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION))
    return s && Date.now() - s.at < SESSION_MS && s.ids.length ? s : null
  } catch {
    return null
  }
}
function writeSession(s) {
  try {
    s ? localStorage.setItem(SESSION, JSON.stringify({ ...s, at: Date.now() })) : localStorage.removeItem(SESSION)
  } catch {}
}
const resumeUrl = (s) => s.url + '&resume=1'

// Nút nổi ở màn Luyện câu (app mở từ Màn hình chính iPhone không có nút Back của trình duyệt)
// label/to: nơi khác (Luyện nghe) dùng lại cùng thanh này để quay về đúng chỗ của nó
export function showBackBar(label = '‹ Quay lại thẻ đang học', to = '') {
  const old = document.getElementById('pcfc-back')
  if (old) old.remove()
  const from = window.history.state && window.history.state.idx
  const b = document.createElement('button')
  b.id = 'pcfc-back'
  b.type = 'button'
  b.textContent = label
  b.style.cssText =
    // góc trái, để không che nút micro ở giữa màn Luyện câu
    'position:fixed;left:12px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:9998;padding:11px 14px;border-radius:999px;background:#15803d;color:#fff;font:600 14px system-ui;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.2);touch-action:manipulation'
  const onLearn = () => location.hash.startsWith('#/learn')
  const born = Date.now()
  const timer = setInterval(() => {
    if (onLearn() || (Date.now() - born < 1500 && !b.isConnected)) {
      if (!b.isConnected) document.body.appendChild(b)
      return
    }
    clearInterval(timer)
    b.remove()
  }, 150)
  b.onclick = () => {
    const s = readSession()
    const idx = window.history.state && window.history.state.idx
    // chỉ mới đi một bước thì lùi lại, khỏi dồn thêm lịch sử; đã đi xa hơn thì mở thẳng thẻ đang học
    if (typeof from === 'number' && idx === from + 1) window.history.back()
    else location.hash = '#' + (to || (s ? resumeUrl(s) : '/review'))
  }
}

const Seg = ({ label, options, value, onChange }) =>
  h(
    'div',
    { className: 'pcfc-seg', role: 'group', 'aria-label': label },
    options.map(([k, text]) => h('button', { key: k, type: 'button', 'aria-pressed': value === k, onClick: () => onChange(k) }, text)),
  )

export default function Flashcards(props) {
  useStyle()
  const [params] = useSearchParams()
  const deck = params.get('deck')
  const [dir, setDirState] = useState(() => localStorage.getItem('pc-fc-dir') || 'zh')
  const setDir = (d) => {
    localStorage.setItem('pc-fc-dir', d)
    setDirState(d)
  }
  const top = useRef(null)
  // Mỗi lần bấm một liên kết, router đổi khóa này, kể cả khi địa chỉ giữ nguyên → bấm "Ôn tất cả ngay" lần nữa vẫn chạy lại
  const nav = (window.history.state && window.history.state.key) || ''
  const studying = props.item || props.all || deck
  // Bấm "Ôn" ở cuối kho câu: đưa màn hình về thẻ
  useEffect(() => {
    if (studying && top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' })
  }, [nav, studying])
  return h(
    'div',
    { ref: top, style: { scrollMarginTop: '5rem' } },
    studying ? h(Study, { ...props, key: [props.item, props.all, deck, nav].join('|'), deck, nav, resume: params.get('resume') === '1', dir, setDir }) : h(DeckList, { ...props, dir, setDir }),
  )
}

// ---------------------------------------------------------------- danh sách bộ
function DeckList({ onMode, dir, setDir }) {
  const [data, setData] = useState(null)
  const [group, setGroup] = useState(() => (localStorage.getItem('pc-fc-by') === 'day' ? 'day' : 'topic'))
  useEffect(() => {
    let live = true
    loadAll().then((d) => live && setData(d))
    return () => {
      live = false
    }
  }, [])
  const view = useMemo(() => {
    if (!data) return null
    const now = new Date()
    const cards = data.cards.filter((c) => SKILLS[dir].includes(c.skill))
    const by = new Map()
    for (const c of cards) by.has(c.itemId) ? by.get(c.itemId).push(c) : by.set(c.itemId, [c])
    const decks = buildDecks(data.lib, group).map((d) => {
      const own = d.items.map((x) => by.get(x.id) || [])
      return {
        ...d,
        due: own.filter((cs) => cs.some((c) => isDue(c, now))).length,
        known: own.filter((cs) => cs.length && cs.every((c) => c.card.state === State.Review)).length,
      }
    })
    return { decks, due: cards.filter((c) => isDue(c, now)).length, hard: cards.filter(isHard).length, today: reviewedToday(data.cards) }
  }, [data, group, dir])

  const chooseGroup = (g) => {
    localStorage.setItem('pc-fc-by', g)
    setGroup(g)
  }
  const head = h(
    'div',
    { className: 'flex flex-wrap items-end justify-between gap-2' },
    h(
      'div',
      null,
      h('h1', { className: 'text-2xl font-semibold tracking-tight' }, 'Ôn tập'),
      h('p', { className: 'text-sm text-slate-500' }, view ? `${data.lib.length} câu và từ đã lưu · hôm nay đã ôn ${view.today} thẻ` : 'Đang tải…'),
    ),
    h(ModeSwitch, { mode: 'flash', onMode }),
  )
  if (!view) return h('div', { className: 'space-y-4' }, head)
  if (!data.lib.length)
    return h(
      'div',
      { className: 'space-y-4' },
      head,
      h(
        Card,
        { className: 'p-8 text-center text-sm text-slate-500' },
        'Chưa có câu nào. Vào Luyện câu, bấm nút dấu trang cạnh câu để lưu; câu sẽ tự vào bộ thẻ ở đây.',
      ),
    )
  // thẻ đã xóa (ở máy này hoặc máy khác) thì không mời học tiếp
  const have = new Set(data.cards.map((c) => c.id))
  const kept = readSession()
  const ids = kept ? kept.ids.filter((id) => have.has(id)) : []
  const last = ids.length ? { ...kept, ids } : null
  const go = (key) => '/review?deck=' + encodeURIComponent(key)
  return h(
    'div',
    { className: 'space-y-4' },
    head,
    h(Seg, { label: 'Chiều thẻ', options: DIRS, value: dir, onChange: setDir }),
    last &&
      h(
        Link,
        { to: resumeUrl(last), className: 'pcfc-deck', onClick: () => setDir(last.dir) },
        h('div', { className: 'pcfc-row' }, h('b', null, 'Học tiếp: ' + last.name), h('span', { className: 'pcfc-pill' }, 'còn ', last.ids.length, ' thẻ')),
      ),
    view.due > 0
      ? h(Link, { to: go('due'), className: 'pcfc-show block text-center' }, `Ôn ${view.due} thẻ đến hạn`)
      : h('p', { className: 'text-sm text-slate-500' }, 'Hôm nay không còn thẻ đến hạn. Bạn vẫn mở được từng bộ để ôn thêm.'),
    view.hard > 0 &&
      h(
        Link,
        { to: go('hard'), className: 'pcfc-deck' },
        h('div', { className: 'pcfc-row' }, h('b', null, 'Câu hay quên'), h('span', { className: 'pcfc-pill' }, view.hard, ' thẻ')),
      ),
    h(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2' },
      h('h2', { className: 'font-semibold' }, 'Các bộ thẻ'),
      h(Seg, {
        label: 'Cách chia bộ',
        options: [
          ['topic', 'Theo chủ đề'],
          ['day', 'Theo ngày lưu'],
        ],
        value: group,
        onChange: chooseGroup,
      }),
    ),
    h(
      'div',
      { className: 'pcfc-decks' },
      view.decks.map((d) =>
        h(
          Link,
          { key: d.key, to: go(d.key), className: 'pcfc-deck' },
          h(
            'div',
            { className: 'pcfc-row' },
            h('b', null, d.name),
            d.due ? h('span', { className: 'pcfc-pill' }, d.due, ' cần ôn') : h('span', { className: 'pcfc-pill ok' }, 'Xong hôm nay'),
          ),
          h('div', { className: 'pinyin pcfc-peek' }, d.items.slice(0, 3).map((x) => x.py || x.hz).join(' · ')),
          h('div', { className: 'pcfc-bar' }, h('div', { style: { width: (d.known / d.items.length) * 100 + '%' } })),
          h('div', { className: 'pcfc-hint', style: { marginTop: '6px' } }, `Đã nhớ ${d.known}/${d.items.length}`),
        ),
      ),
    ),
  )
}

// ---------------------------------------------------------------- ôn một bộ
function Study({ item, all, deck, nav, resume, onMode, dir, setDir }) {
  const url = '/review?' + (item ? 'item=' + encodeURIComponent(item) : all ? 'all=1' : 'deck=' + encodeURIComponent(deck))
  // Phiên dở của đúng bộ này: quay lại (cùng mục lịch sử) hoặc bấm "Học tiếp"
  const saved = useRef(undefined)
  if (saved.current === undefined) {
    const s = readSession()
    saved.current = s && s.url === url && s.dir === dir && (resume || (nav && s.nav === nav)) ? s : null
  }
  const [whole, setWhole] = useState(() => !!(saved.current && saved.current.whole))
  const [round, setRound] = useState(0)
  const [name, setName] = useState('')
  const [next, setNext] = useState(null)
  const [partial, setPartial] = useState(false)
  const [items, setItems] = useState(null)
  const [queue, setQueue] = useState(null)
  const [total, setTotal] = useState(0)
  const [done, setDone] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [seen, setSeen] = useState(false) // đã xem mặt sau ít nhất một lần → được chấm
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(0)
  const player = usePlayer()
  const navigate = useNavigate()
  const learnRef = useRef(null)
  const touch = useRef(null)
  const swiped = useRef(false)

  useEffect(() => {
    let live = true
    loadAll().then((data) => {
      if (!live) return
      const q = buildQueue(data, { dir, item, all, deck, whole })
      if (deck && deck !== 'due' && deck !== 'hard') {
        const decks = buildDecks(data.lib, groupOf(deck))
        const i = decks.findIndex((d) => d.key === deck)
        setNext(i >= 0 ? decks[i + 1] || null : null)
      }
      setItems(q.map)
      setPartial(q.partial)
      const s = saved.current
      saved.current = null
      const byId = s && new Map(data.cards.map((c) => [c.id, c]))
      const rest = s ? s.ids.map((id) => byId.get(id)).filter(Boolean) : []
      const back = rest.length > 0
      const same = back && rest[0].id === s.ids[0]
      setName(back ? s.name : q.name)
      setQueue(back ? rest : q.queue)
      setTotal(back ? s.total : q.queue.length)
      setDone(back ? s.done : 0)
      setFlipped(!!(same && s.flipped))
      setSeen(!!(same && s.seen))
    })
    return () => {
      live = false
    }
  }, [dir, item, all, deck, whole, round])

  useEffect(() => {
    if (!queue) return
    if (queue.length) writeSession({ url, nav, dir, whole, name, total, done, flipped, seen, ids: queue.map((c) => c.id) })
    else if (done) writeSession(null)
  }, [queue, done, flipped, seen, name])

  const cur = queue && queue[0]
  const it = cur && items[cur.itemId]
  const front = cur ? (cur.skill === 'recall' ? 'vi' : 'zh') : 'zh'
  const py = it ? it.py || it.hz : ''

  learnRef.current = it ? () => (showBackBar(), navigate('/learn?q=' + encodeURIComponent(it.py))) : null

  const speak = useCallback(() => {
    if (it) player.play(it.hz || it.py)
  }, [it, player])

  // Lật qua lại bao nhiêu lần cũng được; thẻ chỉ chuyển khi chấm điểm
  const flip = useCallback(() => {
    if (!cur) return
    if (flipped) return setFlipped(false)
    setFlipped(true)
    setSeen(true)
    speak() // trong cú chạm/phím: iPhone mới cho đọc
  }, [cur, flipped, speak])

  const rate = useCallback(
    async (r) => {
      if (!cur || !seen || busy) return
      setBusy(true)
      let next
      try {
        next = await rateCard(cur.id, r)
      } finally {
        setBusy(false)
      }
      setDone((n) => n + 1)
      setFlipped(false)
      setSeen(false)
      setDrag(0)
      // Quên: đưa thẻ lùi lại vài thẻ (như Anki học lại trong phiên); còn lại: bỏ khỏi hàng đợi
      setQueue((q) => {
        if (!q) return q
        const [head, ...rest] = q
        if (r !== Rating.Again) return rest
        const at = Math.min(rest.length, 3)
        return [...rest.slice(0, at), next ? { ...head, card: next } : head, ...rest.slice(at)]
      })
    },
    [cur, seen, busy],
  )

  // Phím tắt: Space/Enter lật qua lại, 1–4 chấm (sau khi đã xem mặt sau), R nghe lại
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.key === ' ' || e.key === 'Enter') {
        if (t && t.tagName === 'BUTTON') {
          if (e.key === 'Enter') return
          t.blur()
        }
        e.preventDefault()
        flip()
      } else if (KEYS[e.key] && seen) {
        e.preventDefault()
        rate(KEYS[e.key])
      } else if (e.key === 'r' || e.key === 'R') {
        speak()
      } else if ((e.key === 'l' || e.key === 'L') && flipped && learnRef.current) {
        learnRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipped, seen, flip, rate, speak])

  // Vuốt (sau khi lật): trái = Quên, phải = Nhớ
  const onTouchStart = (e) => {
    const p = e.touches[0]
    touch.current = { x: p.clientX, y: p.clientY, lock: null }
    swiped.current = false
  }
  const onTouchMove = (e) => {
    const s = touch.current
    if (!s || !seen) return
    const p = e.touches[0]
    const dx = p.clientX - s.x
    const dy = p.clientY - s.y
    if (s.lock === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) s.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    if (s.lock === 'x') setDrag(dx)
  }
  const onTouchEnd = () => {
    const s = touch.current
    touch.current = null
    if (!s || s.lock !== 'x') return setDrag(0)
    swiped.current = true
    if (drag < -80) rate(Rating.Again)
    else if (drag > 80) rate(Rating.Good)
    else setDrag(0)
  }
  const onCardClick = () => {
    if (swiped.current) {
      swiped.current = false
      return
    }
    flip()
  }

  const changeTopic = async (e) => {
    const x = await saveTopic(it.id, e.target.value).catch(() => null)
    if (x) setItems((m) => ({ ...m, [x.id]: x }))
  }
  const restart = () => {
    setQueue(null)
    setWhole(true)
    setRound((n) => n + 1)
  }
  const chooseDir = (d) => {
    if (d === dir) return
    setQueue(null)
    setDir(d)
  }

  const header = h(
    'div',
    { className: 'space-y-3' },
    h(
      'div',
      { className: 'flex flex-wrap items-end justify-between gap-2' },
      h(
        'div',
        null,
        h(Link, { to: '/review', className: 'text-sm font-medium text-brand-600' }, '‹ Tất cả bộ thẻ'),
        h('h1', { className: 'text-2xl font-semibold tracking-tight' }, name || 'Ôn tập'),
      ),
      h(ModeSwitch, { mode: 'flash', onMode }),
    ),
    h(
      'div',
      { className: 'flex flex-wrap items-center justify-between gap-2' },
      h(Seg, { label: 'Chiều thẻ', options: DIRS, value: dir, onChange: chooseDir }),
      queue && queue.length > 0 && h(Counts, { queue }),
      queue && queue.length > 0 && partial && h('button', { type: 'button', className: 'text-sm font-medium text-brand-600', onClick: restart }, 'Ôn cả bộ'),
    ),
  )

  if (!queue) return h('div', { className: 'space-y-4' }, header, h('div', { className: 'p-8 text-slate-400' }, 'Đang tải…'))

  if (!cur) {
    return h(
      'div',
      { className: 'space-y-4' },
      header,
      h(
        Card,
        { className: 'flex flex-col items-center gap-4 p-8 text-center' },
        done ? h(Pin, { hinh: 'hoan-thanh', co: 112 }) : h(IconDone, { size: 32, className: 'text-brand-600' }),
        h('div', { className: 'text-lg font-semibold' }, done ? 'Xong bộ này' : 'Không có thẻ nào ở đây'),
        done > 0 && h('p', { className: 'text-sm text-slate-500' }, `Bạn vừa chấm ${done} lượt. Lịch ôn lại đã được tự xếp.`),
        next && h(Link, { to: '/review?deck=' + encodeURIComponent(next.key), className: 'pcfc-show block' }, 'Học tiếp: ' + next.name),
        done > 0 && deck !== 'due' && deck !== 'hard' && h('button', { type: 'button', className: 'pcfc-speak pcfc-learn', onClick: restart }, 'Ôn lại từ đầu'),
        h(Link, { to: '/review', className: 'text-sm font-medium text-brand-600' }, 'Về danh sách bộ'),
      ),
    )
  }

  const previews = seen ? previewCard(cur) : []
  const pct = total ? Math.min(100, Math.round((done / Math.max(total, done + queue.length)) * 100)) : 0
  const tilt = seen && drag ? `translateX(${drag}px) rotate(${drag / 20}deg)` : ''
  const longPy = py.length > 24

  const speakBtn = h(
    'button',
    { type: 'button', className: 'pcfc-speak', onClick: (e) => (e.stopPropagation(), speak()), 'aria-label': 'Nghe' },
    h(IconVolume, { size: 16 }),
    'Nghe',
  )

  return h(
    'div',
    { className: 'space-y-4' },
    header,
    h('div', { className: 'pcfc-bar', 'aria-hidden': true }, h('div', { style: { width: pct + '%' } })),
    h(
      'div',
      { className: 'pcfc-stage', onTouchStart, onTouchMove, onTouchEnd, onTouchCancel: onTouchEnd },
      h(
        'div',
        { style: { transform: tilt, transition: drag ? 'none' : 'transform .2s', position: 'relative', perspective: '1200px', WebkitPerspective: '1200px' } },
        h(
          'div',
          {
            key: cur.id + ':' + done,
            className: 'pcfc-card' + (flipped ? ' flipped' : ''),
            onClick: onCardClick,
            role: 'button',
            tabIndex: 0,
            'aria-label': flipped ? 'Mặt sau thẻ, chạm để lật lại' : 'Chạm để lật thẻ',
          },
          // Mặt trước
          h(
            'div',
            { className: 'pcfc-face', 'aria-hidden': flipped },
            h('div', { className: 'pcfc-tag' }, front === 'zh' ? 'Câu này nghĩa là gì?' : 'Nói bằng tiếng Trung'),
            front === 'zh'
              ? h('div', { className: 'pinyin pcfc-hz' + (longPy ? ' long' : '') }, py)
              : h('div', { className: 'pcfc-vi' }, it.vi),
            h(
              'button',
              { type: 'button', className: 'pcfc-speak', onClick: (e) => (e.stopPropagation(), speak()), 'aria-label': 'Nghe gợi ý' },
              h(IconVolume, { size: 16 }),
              'Nghe gợi ý',
            ),
            h('div', { className: 'pcfc-hint' }, seen ? 'Chạm để xem lại mặt sau' : 'Chạm vào thẻ để lật'),
          ),
          // Mặt sau
          h(
            'div',
            { className: 'pcfc-face pcfc-back', 'aria-hidden': !flipped },
            front === 'zh'
              ? h(React.Fragment, null, h('div', { className: 'pcfc-vi' }, it.vi), h('div', { className: 'pinyin pcfc-py' }, py))
              : h(React.Fragment, null, h('div', { className: 'pinyin pcfc-py big' }, py), h('div', { className: 'pcfc-sub' }, it.vi)),
            h(
              'div',
              { className: 'flex flex-wrap justify-center gap-2' },
              speakBtn,
              h(
                Link,
                {
                  to: '/learn?q=' + encodeURIComponent(it.py),
                  className: 'pcfc-speak pcfc-learn',
                  onClick: (e) => (e.stopPropagation(), showBackBar()),
                  tabIndex: flipped ? 0 : -1,
                },
                'Luyện câu này',
              ),
            ),
          ),
        ),
        h('div', { className: 'pcfc-stamp l', style: { opacity: Math.min(1, Math.max(0, -drag - 20) / 60) } }, 'QUÊN'),
        h('div', { className: 'pcfc-stamp r', style: { opacity: Math.min(1, Math.max(0, drag - 20) / 60) } }, 'NHỚ'),
      ),
    ),
    seen
      ? h(
          'div',
          { className: 'space-y-2' },
          h(
            'div',
            { className: 'pcfc-rates' },
            previews.map(({ rating, due }) =>
              h(
                'button',
                { key: rating, type: 'button', disabled: busy, className: 'pcfc-rate ' + CLS[rating], onClick: () => rate(rating) },
                LABEL[rating],
                h('small', null, fmtDue(due)),
              ),
            ),
          ),
          h(
            'label',
            { className: 'pcfc-topic' },
            'Chủ đề',
            h('select', { value: topicOf(it), onChange: changeTopic, 'aria-label': 'Đổi chủ đề của câu này' }, [...[topicOf(it)].filter(isVideo), ...TOPIC_ORDER, OTHER].map((t) => h('option', { key: t, value: t }, t))),
          ),
          h('p', { className: 'pcfc-hint text-center pcfc-touch' }, 'Chạm thẻ để lật qua lại · chấm điểm mới sang thẻ mới · vuốt trái = Quên, phải = Nhớ'),
          h('p', { className: 'pcfc-hint text-center pcfc-keys' }, 'Space lật qua lại · 1 Quên · 2 Khó · 3 Nhớ · 4 Dễ · R nghe · L luyện câu'),
          it.py && h(PronCheck, { key: cur.id + ':' + done, py: it.py, hz: it.hz, title: 'Đọc thử thẻ này' }),
        )
      : h(
          'div',
          { className: 'space-y-2' },
          h('button', { type: 'button', className: 'pcfc-show', onClick: flip }, 'Lật thẻ'),
          h('p', { className: 'pcfc-hint text-center pcfc-keys' }, 'Phím Space để lật'),
        ),
  )
}

function Counts({ queue }) {
  let n = 0,
    l = 0,
    r = 0
  for (const c of queue) isNew(c) ? n++ : isLearning(c) ? l++ : r++
  return h(
    'div',
    { className: 'pcfc-counts', title: 'Mới · Đang học · Đến hạn ôn' },
    h('span', { className: 'pcfc-new' }, h('b', null, n), ' mới'),
    h('span', { className: 'pcfc-lrn' }, h('b', null, l), ' đang học'),
    h('span', { className: 'pcfc-rev' }, h('b', null, r), ' đến hạn'),
  )
}
