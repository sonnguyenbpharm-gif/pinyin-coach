// Nút Đăng xuất ngay trong trang Thêm (chạy sau tai-khoan.mjs, từ thư mục gốc repo)
import fs from 'fs'
const f = 'assets/Me-C7tkwfvT.js'
let s = fs.readFileSync(f, 'utf8')
const a = 'Admin: duyệt người dùng`})]})}),'
if (s.split(a).length !== 2) throw new Error('chuỗi neo không đúng 1 lần')
const btn = '(()=>{let u;try{u=JSON.parse(localStorage.getItem(`pc-cloud`)||`{}`)}catch{u={}}return u.user&&u.key?y.jsxs(`button`,{type:`button`,className:`flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800`,onClick:async e=>{if(!confirm(`Đăng xuất tài khoản ${u.user}?\\nDữ liệu học được lưu lên máy chủ rồi xóa khỏi máy này; đăng nhập lại là có lại.`))return;let t=e.currentTarget;t.disabled=!0,t.lastChild.textContent=`Đang lưu…`;try{await window.PCSync.logout()}catch{}location.replace(`./`)},children:[y.jsxs(`div`,{children:[y.jsx(`div`,{className:`font-medium text-red-600`,children:`Đăng xuất`}),y.jsx(`div`,{className:`text-sm text-slate-500`,children:`Đang đăng nhập: ${u.user}`})]}),y.jsx(`span`,{className:`text-sm text-slate-400`,children:``})]}):null})(),'
s = s.replace(a, () => a + btn)
fs.writeFileSync(f, s)
console.log('Đã thêm nút Đăng xuất vào', f)
