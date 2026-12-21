// Vá tài khoản người dùng + máy chủ mới cho Pinyin Coach (bản build).
// Chạy từ thư mục repo: node patches/tai-khoan.mjs
// - Đổi máy chủ sang tài khoản Cloudflare cá nhân (tự chuyển cả máy đã lưu địa chỉ cũ)
// - Đăng nhập lấy phiên (token) qua /auth/login thay vì gửi mật khẩu mỗi lần
// - Màn đăng nhập: link Đăng ký / Quên mật khẩu; trang Thêm: link Tài khoản & đồng bộ
import { readFileSync, writeFileSync } from 'node:fs'

const OLD = 'https://pinyin-coach.son-nguyen-a04.workers.dev'
const NEW = 'https://pinyin-coach.sonnguyen-bpharm.workers.dev'

function patch(file, edits) {
  let src = readFileSync(file, 'utf8')
  if (src.includes(NEW)) throw new Error('Đã vá rồi: ' + file)
  for (const [from, to] of edits) {
    const n = src.split(from).length - 1
    if (n !== 1) throw new Error(`${file}: chuỗi xuất hiện ${n} lần, cần đúng 1: ${from.slice(0, 90)}`)
    src = src.replace(from, () => to)
  }
  writeFileSync(file, src)
  console.log(`Đã vá ${edits.length} chỗ trong ${file}`)
}

patch('assets/index-Ctw_Wxtz.js', [
  // 1. địa chỉ máy chủ mới; máy đã lưu địa chỉ cũ cũng tự chuyển sang
  ['sc=`' + OLD + '`', 'sc=`' + NEW + '`'],
  ['url:e.url||`' + OLD + '`', 'url:e.url&&!/son-nguyen-a04/.test(e.url)?e.url:`' + NEW + '`'],
  // 2. đăng nhập: /auth/login trả token phiên
  [
    'try{i=(await fetch(r.url+`/interpret`,{method:`POST`,headers:{"Content-Type":`application/json`,"X-App-Key":n,"X-App-User":e.trim()},body:JSON.stringify({text:`xin chao`,std:`tw`})})).status}catch{i=-1}',
    'let PCt=null,PCm=``;try{let x=await fetch(r.url+`/auth/login`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({user:e.trim(),pass:n})});i=x.status;let j=await x.json().catch(()=>({}));PCt=j.token||null;PCm=j.error||``;i===200&&j.mustChange&&setTimeout(()=>location.href=`./account.html#password`,300)}catch{i=-1}',
  ],
  [
    'i===200||i===429||i>=500?(dc({...r,user:e.trim(),key:n}),a(!1))',
    'i===200&&PCt?(dc({...r,user:e.trim(),key:PCt}),a(!1)):i===423?(s(`Tài khoản đang chờ admin duyệt.`),a(!1)):i===410?(s(`Tài khoản đã bị khóa. Liên hệ admin.`),a(!1)):i===429||i>=500?(s(PCm||`Máy chủ đang bận (lỗi ${i}). Thử lại sau.`),a(!1))',
  ],
  // 3. màn đăng nhập: đăng ký + quên mật khẩu
  [
    'children:`Đăng nhập một lần trên mỗi thiết bị. Sau khi đăng nhập, AI dịch và đọc Pinyin tự bật.`',
    'children:[`Chưa có tài khoản? `,N.jsx(`a`,{href:`./account.html#register`,className:`font-medium text-brand-600 underline`,children:`Đăng ký`}),` · Quên mật khẩu: nhắn admin đặt lại. Dữ liệu học lưu theo tài khoản, đổi máy vẫn còn.`]',
  ],
])

patch('assets/Me-C7tkwfvT.js', [
  [
    'children:`Thêm`}),',
    'children:`Thêm`}),y.jsx(`a`,{href:`./account.html`,className:`block rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800`,children:y.jsxs(`div`,{children:[y.jsx(`div`,{className:`font-medium`,children:`Tài khoản & đồng bộ`}),y.jsx(`div`,{className:`text-sm text-slate-500`,children:`Đổi mật khẩu, đồng bộ dữ liệu, đăng xuất · Admin: duyệt người dùng`})]})}),',
  ],
])

patch('assets/Onboarding-OG-mPIhr.js', [
  ['`Dữ liệu và giọng nói của bạn chỉ lưu trên thiết bị này.`', '`Dữ liệu học lưu theo tài khoản, đổi máy vẫn còn. Bản ghi giọng nói chỉ lưu trên thiết bị này.`'],
])

// 4. index.html: chạy sync.js trước (kéo dữ liệu tài khoản về), sync.js tự mở app
let html = readFileSync('index.html', 'utf8')
const tag = '<script type="module" crossorigin src="./assets/index-Ctw_Wxtz.js"></script>'
if (!html.includes(tag)) throw new Error('index.html: không thấy thẻ script app')
html = html.replace(tag, '<link rel="modulepreload" crossorigin href="./assets/index-Ctw_Wxtz.js" />\n    <script type="module" src="./sync.js"></script>')
writeFileSync('index.html', html)
console.log('Đã vá index.html')
