// Dẫn từng bước cho máy chưa phát được tiếng Trung: thử loa, tải giọng có sẵn của máy, nghe thử từng giọng.
// Trang web không tự tải được giọng của Apple hay tự mở Cài đặt, nên app chỉ đường và tự nhận ra khi giọng đã có.
const G = () => window.__pcGiong
const STEP = 'pc-cai-giong' // đang làm dở bước nào, để mở lại app thì làm tiếp
const store = (k, v) => {
  try {
    return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)
  } catch {
    return null
  }
}
const ua = navigator.userAgent
const IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
const ANDROID = /Android/.test(ua)
// app đang mở trong trình duyệt nhỏ của Messenger, Facebook, Zalo...
const TRONG = (/Messenger|Instagram|Zalo|FB_IAB|FBAN|FBAV|\bLine\//.exec(ua) || [''])[0].replace(/^FB.*/, /MessengerForiOS|MESSENGER|Orca/i.test(ua) ? 'Messenger' : 'Facebook').replace('Line/', 'Line')
const PATH = IOS
  ? ['Mở **Cài đặt** → **Trợ năng** → **Nội dung được đọc**. iOS mới ghi là **Đọc & Nói**.', 'Chạm **Giọng nói** → **Tiếng Trung**.', 'Tải **Tingting** (phổ thông) hoặc **Meijia** (Đài Loan). Nên dùng Wi-Fi và chờ tải xong.', 'Quay lại đây. App tự nhận ra giọng mới.']
  : ANDROID
    ? ['Mở **Cài đặt** của máy, tìm **Chuyển văn bản thành giọng nói**.', 'Chọn công cụ của **Google**, vào phần cài dữ liệu giọng nói.', 'Tải **Tiếng Trung**.', 'Quay lại đây. App tự nhận ra giọng mới.']
    : ['Mở **Cài đặt** của máy, tìm phần **Giọng nói** hoặc **Nội dung được đọc**.', 'Thêm một giọng **Tiếng Trung**.', 'Quay lại đây. App tự nhận ra giọng mới.']

// tiếng bíp phát bằng trình phát âm thanh, không dùng giọng đọc: tách lỗi loa khỏi lỗi giọng
let beepUrl = ''
function beep() {
  if (!beepUrl) {
    const n = 8000 * 0.7
    const b = new DataView(new ArrayBuffer(44 + n * 2))
    const w = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)))
    w(0, 'RIFF'), b.setUint32(4, 36 + n * 2, true), w(8, 'WAVEfmt '), b.setUint32(16, 16, true), b.setUint16(20, 1, true), b.setUint16(22, 1, true)
    b.setUint32(24, 8000, true), b.setUint32(28, 16000, true), b.setUint16(32, 2, true), b.setUint16(34, 16, true), w(36, 'data'), b.setUint32(40, n * 2, true)
    for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.sin((i / 8000) * 2 * Math.PI * (i < n / 2 ? 660 : 880)) * 9000 * Math.min(1, i / 200, (n - i) / 400), true)
    beepUrl = URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }))
  }
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'
  } catch {}
  return new Audio(beepUrl).play()
}

const CSS = `
#pc-cg{position:fixed;inset:0;z-index:90;background:rgba(15,23,42,.5);display:flex;align-items:flex-end;justify-content:center}
#pc-cg .hop{width:100%;max-width:480px;max-height:88dvh;overflow:auto;background:#fff;color:#0f172a;border-radius:24px 24px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));font-size:16px;line-height:1.5}
.dark #pc-cg .hop{background:#0f172a;color:#f1f5f9}
#pc-cg .dau{display:flex;justify-content:space-between;align-items:center;gap:12px}
#pc-cg h2{font-size:20px;font-weight:700;margin:0}
#pc-cg .buoc{font-size:14px;color:#64748b}.dark #pc-cg .buoc{color:#94a3b8}
#pc-cg ol{margin:12px 0;padding-left:22px;list-style:decimal}#pc-cg li{margin:8px 0}
#pc-cg p{margin:10px 0}
#pc-cg button{min-height:48px;padding:10px 16px;border-radius:14px;font-size:16px;font-weight:600;touch-action:manipulation;background:#f0fdf4;color:#15803d}
.dark #pc-cg button{background:rgba(22,163,74,.18);color:#4ade80}
#pc-cg button.chinh,.dark #pc-cg button.chinh{background:#15803d;color:#fff}
#pc-cg button.dong{min-width:44px;min-height:44px;padding:0;background:none;color:inherit;font-size:22px}
#pc-cg .nut{display:flex;flex-direction:column;gap:10px;margin-top:14px}
#pc-cg .bao{padding:10px 12px;border-radius:12px;background:#fffbeb;color:#92400e}.dark #pc-cg .bao{background:rgba(245,158,11,.15);color:#fbbf24}
@media(min-width:640px){#pc-cg{align-items:center}#pc-cg .hop{border-radius:24px}}
`
// iPhone: giọng đọc chạy ở kênh âm thanh riêng của hệ thống nên công tắc Im lặng tắt được nó, trong khi tiếng bíp,
// nhạc và video vẫn kêu. Vì vậy nghe được tiếng bíp chưa có nghĩa là giọng đọc sẽ ra tiếng.
const IMLANG = [
  'Nhìn cạnh trái iPhone, phía trên hai nút âm lượng. Nút gạt đang **lộ vạch cam** là đang Im lặng: gạt về phía màn hình để **hết vạch cam**.',
  'Máy không có nút gạt: vuốt từ góc trên bên phải xuống, tắt biểu tượng **chuông gạch chéo**.',
  'Bấm **Nghe thử** ở dưới, trong lúc máy đọc thì bấm nút **tăng âm lượng**. Đang nối tai nghe hoặc loa Bluetooth thì tắt đi.',
]
const rich = (el, text) => {
  text.split('**').forEach((t, i) => el.append(i % 2 ? Object.assign(document.createElement('b'), { textContent: t }) : t))
  return el
}
const E = (tag, props, ...kids) => {
  const el = Object.assign(document.createElement(tag), props)
  for (const k of kids) k && el.append(k)
  return el
}
const P = (t, className = '') => rich(E('p', { className }), t)
const B = (t, onclick, className = '') => E('button', { type: 'button', textContent: t, onclick, className })

const isTW = (v) => /TW|Hant/i.test(v.lang)
const ten = (v) => v.name.replace(/ \(.*$/, '')
// ba giọng tốt nhất của mỗi miền, miền đang học đứng trước
const list = () => {
  const ds = G().ds()
  const cn = ds.filter((v) => !isTW(v)).slice(0, 3)
  const tw = ds.filter(isTW).slice(0, 3)
  return G().std === 'cn' ? [...cn, ...tw] : [...tw, ...cn]
}
const chep = () =>
  B('Chép thông tin máy', async (e) => {
    const t = `Pinyin Coach, giọng đọc: ${ua} | giọng Trung: ${G().ds().map((v) => v.name + ' ' + v.lang).join(', ') || 'không có'} | tổng ${window.speechSynthesis?.getVoices().length ?? 0}`
    const ok = await navigator.clipboard.writeText(t).then(() => 1, () => 0)
    e.target.textContent = ok ? 'Đã chép, dán gửi cho người hỗ trợ' : 'Không chép được trên máy này'
  })

export function open(start) {
  document.getElementById('pc-cg')?.remove()
  if (!document.getElementById('pc-cg-css')) document.head.append(E('style', { id: 'pc-cg-css', textContent: CSS }))
  const box = E('div', { className: 'hop', role: 'dialog' })
  box.setAttribute('aria-modal', 'true')
  box.setAttribute('aria-label', 'Bật tiếng Trung cho máy này')
  const back = E('div', { id: 'pc-cg' }, box)
  const before = document.activeElement
  const had = new Set(G().ds().map((v) => v.voiceURI))
  let step = 0
  // đã nghe được bằng giọng v: nhớ giọng và khép hướng dẫn
  const done = (v) => {
    G().chon(v)
    store(STEP, null)
    store('pc-nghe-ok', '1')
    box.replaceChildren(E('div', { className: 'dau' }, E('h2', { textContent: 'Xong rồi!' })), P(`App sẽ đọc bằng giọng **${ten(v)}**. Bạn đổi lại được trong Cài đặt của app.` + (IOS ? ' Lần sau tự nhiên không nghe thấy, hãy xem lại nút Im lặng trước.' : '')), E('div', { className: 'nut' }, B('Bắt đầu học', close, 'chinh')))
  }
  let timer = 0
  let loa = false // iPhone: đã soát nút Im lặng, sang thử loa
  const close = () => {
    store(STEP, null)
    clearInterval(timer)
    document.removeEventListener('visibilitychange', look)
    document.removeEventListener('keydown', key)
    back.remove()
    before?.focus?.()
  }
  const key = (e) => e.key === 'Escape' && close()
  back.onclick = (e) => e.target === back && close()
  // đang ở bước tải mà máy có thêm giọng Trung thì sang bước nghe thử
  const look = () => {
    if (step === 2 && document.visibilityState === 'visible' && G().ds().some((v) => !had.has(v.voiceURI))) go(3)
  }
  document.addEventListener('visibilitychange', look)
  document.addEventListener('keydown', key)
  timer = setInterval(look, 1500)
  const go = (n, note) => {
    step = n
    store(STEP, String(n))
    const X = E('button', { type: 'button', className: 'dong', textContent: '×', onclick: close })
    X.setAttribute('aria-label', 'Đóng')
    box.replaceChildren(E('div', { className: 'dau' }, E('h2', { textContent: ['Mở app bằng ' + (IOS ? 'Safari' : 'Chrome'), IOS && !loa && list().length ? 'Tắt chế độ Im lặng' : 'Thử loa', 'Tải giọng tiếng Trung', 'Nghe thử giọng'][n] }), X), n ? E('div', { className: 'buoc', textContent: `Bước ${n}/3` }) : '')
    if (note) box.append(P(note, 'bao'))
    const nut = E('div', { className: 'nut' })
    if (n === 0) {
      const tb = IOS ? 'Safari' : 'Chrome'
      box.append(
        P(`Bạn đang mở app bên trong **${TRONG}**, nên giọng đọc có thể không ra tiếng. Hãy mở app bằng **${tb}**:`),
        E('ol', {}, ...[`Chạm dấu **•••** ở góc màn hình, chọn mở bằng **${tb}** hoặc **trình duyệt**.`, `Không thấy mục đó thì bấm **Chép địa chỉ app** ở dưới, mở ${tb} rồi dán vào.`, 'Đăng nhập lại đúng tài khoản của bạn, rồi bấm **Nghe** để thử.'].map((t) => rich(E('li', {}), t))),
      )
      nut.append(
        B('Chép địa chỉ app', async (e) => {
          const dc = location.origin + location.pathname
          const ok = await navigator.clipboard.writeText(dc).then(() => 1, () => 0)
          e.target.textContent = ok ? `Đã chép, mở ${tb} rồi dán` : dc
        }, 'chinh'),
        B('Vẫn thử ở đây', () => go(1)),
      )
    } else if (n === 1 && IOS && !loa && list().length) {
      box.append(P('iPhone đang để **Im lặng** thì app không đọc ra tiếng, dù nhạc và video vẫn kêu.'), E('ol', {}, ...IMLANG.map((t) => rich(E('li', {}), t))))
      const v = list()[0]
      const say = B('Nghe thử', async () => {
        say.disabled = true
        await G().noi(v)
        say.disabled = false
        if (nut.childElementCount < 2) nut.append(B('Nghe được rồi', () => done(v)), B('Vẫn im', () => ((loa = true), go(1))))
      }, 'chinh')
      nut.append(say)
    } else if (n === 1) {
      box.append(P('Bấm nút dưới đây. Bạn sẽ nghe hai tiếng bíp.'))
      const hoi = [B('Có nghe tiếng bíp', () => go(G().ds().length ? 3 : 2)), B('Không nghe gì', () => go(1, IOS ? 'Loa đang bị tắt. Gạt công tắc **Im lặng** ở cạnh trái máy về phía màn hình (máy không có công tắc thì tắt Im lặng trong Trung tâm điều khiển), tắt Bluetooth, tăng âm lượng, rồi thử lại.' : 'Loa đang bị tắt. Tăng âm lượng, tắt Bluetooth rồi thử lại.'))]
      nut.append(B('Phát tiếng bíp', () => beep().then(() => nut.append(...hoi), () => go(1, 'Máy không cho phát âm thanh. Đóng hẳn app rồi mở lại.')), 'chinh'))
    } else if (n === 2) {
      if (!('speechSynthesis' in window)) box.append(P(IOS ? 'Trình duyệt này không có giọng đọc. Mở app bằng **Safari**. Nếu máy đang bật **Chế độ phong tỏa** thì tắt chế độ đó cho trang này.' : 'Trình duyệt này không có giọng đọc. Mở app bằng Chrome hoặc Safari.', 'bao'))
      const ds = G().ds()
      box.append(P(ds.length ? 'Máy đang có giọng: ' + list().map(ten).join(', ') + '. Nếu giọng này không ra tiếng, hãy tải giọng khác:' : 'Máy này chưa có giọng tiếng Trung. Tải một lần, miễn phí, dùng được khi không có mạng:'), E('ol', {}, ...PATH.map((t) => rich(E('li', {}), t))))
      nut.append(B('Tôi đã tải xong', () => (G().ds().length ? go(3) : go(2, 'App chưa thấy giọng mới. Đóng hẳn app rồi mở lại, app sẽ tiếp tục ở bước này.')), 'chinh'))
      if (note) nut.append(chep())
    } else {
      const ds = list()
      box.append(P('Bấm từng giọng để nghe câu “Nǐ hǎo”. Giọng nào nghe được thì chọn giọng đó.'))
      for (const v of ds) {
        const row = E('div', { className: 'nut' })
        const say = B(`Nghe ${ten(v)}${isTW(v) ? ' (Đài Loan)' : ' (phổ thông)'}`, async () => {
          say.disabled = true
          const ok = await G().noi(v)
          say.disabled = false
          if (!ok) row.replaceChildren(say, P('Giọng này không phát được.', 'bao'))
          else if (row.childElementCount < 2) row.append(B('Nghe được, dùng giọng này', () => done(v), 'chinh'))
        })
        row.append(say)
        box.append(row)
      }
      nut.append(
        B('Giọng nào cũng im', () => go(2, IOS ? 'Xem lại nút **Im lặng** một lần nữa (không còn vạch cam). Vẫn im thì tải thêm một giọng khác theo các bước dưới, khởi động lại iPhone rồi thử lại. Vẫn im thì bấm **Chép thông tin máy** và gửi cho người hỗ trợ.' : 'Khởi động lại máy rồi tải lại giọng khác.')),
        chep(),
      )
    }
    box.append(nut)
    box.scrollTop = 0
  }
  document.body.append(back)
  go(start || (TRONG ? 0 : 1))
  box.querySelector('button.chinh')?.focus?.()
}
/** Mở lại app khi đang tải giọng dở: làm tiếp */
export function resume() {
  const n = store(STEP)
  if (n === '2') open(G().ds().length ? 3 : 2)
}
