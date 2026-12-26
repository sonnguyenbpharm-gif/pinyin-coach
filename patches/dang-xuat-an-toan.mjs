// Nút Đăng xuất: không gửi được dữ liệu thì cất trên máy và nói rõ (sync.js, hàm stash). node patches/dang-xuat-an-toan.mjs
import fs from 'node:fs'
const F = 'assets/Me-C7tkwfvT.js'
const s = fs.readFileSync(F, 'utf8')
const a = 'try{await window.PCSync.logout()}catch{}location.replace(`./`)'
const b =
  'try{let e=await window.PCSync.logout();e?.kept&&alert(`Chưa gửi được ${e.kept} mục lên máy chủ. Các mục này đã cất trên máy này; đăng nhập lại tài khoản ${u.user} trên máy này là app gửi nốt.`)}catch{alert(`Chưa đăng xuất được vì chưa cất được dữ liệu học. Kiểm tra mạng rồi thử lại.`),t.disabled=!1,t.lastChild.textContent=``;return}location.replace(`./`)'
if (s.includes(b)) console.log('Đã có sẵn, không đổi', F)
else {
  if (s.split(a).length !== 2) throw new Error('không thấy chuỗi neo')
  fs.writeFileSync(F, s.replace(a, () => b))
  console.log('Đã vá', F)
}
