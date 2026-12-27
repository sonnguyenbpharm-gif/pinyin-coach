// Cài đặt: không còn ô đổi tài khoản; tách nút xóa trên máy và xóa hẳn khỏi tài khoản.
// Đồng bộ: chỉ đổi chủ dữ liệu trên máy khi máy chủ xác nhận đúng tài khoản. Chạy lại không đổi gì thêm.
import { readFileSync, writeFileSync } from 'node:fs'
const at = (f) => new URL('../' + f, import.meta.url)
const patch = (file, mark, edits) => {
  let s = readFileSync(at(file), 'utf8')
  if (s.includes(mark)) return console.log('Đã vá sẵn', file)
  for (const [a, b] of edits) {
    const n = s.split(a).length - 1
    if (n !== 1) throw new Error(`${file}: tìm thấy ${n} chỗ: ${a.slice(0, 80)}`)
    s = s.replace(a, () => b)
  }
  writeFileSync(at(file), s)
  console.log('Đã vá', file)
}
const cut = (file, from, to) => {
  const s = readFileSync(at(file), 'utf8'), i = s.indexOf(from), j = s.indexOf(to, i)
  if (i < 0 || j < 0) return '\0'
  return s.slice(i, j)
}
const S = 'assets/Settings-C_nGa-SE.js'
const fields = cut(S, 'O.jsxs(`label`,{className:`block space-y-1`,children:[O.jsx(`span`,{className:`text-slate-600 dark:text-slate-300`,children:`Tài khoản quản trị`', 'O.jsxs(`details`')
patch(S, 'PCxoaMay', [
  [fields, 'O.jsxs(`div`,{className:`flex flex-wrap items-center justify-between gap-2`,children:[O.jsxs(`div`,{children:[`Đang đăng nhập: `,O.jsx(`b`,{children:e.user})]}),O.jsx(`a`,{className:`text-brand-700 underline dark:text-brand-100`,href:`./account.html`,children:`Tài khoản & đồng bộ`})]}),'],
  ['children:`Dịch bằng AI — đăng nhập quản trị`', 'children:`Dịch bằng AI`'],
  [' Đăng nhập mật khẩu quản trị một lần trên mỗi thiết bị.', ' Dùng chung tài khoản học, không cần đăng nhập thêm.'],
  // gõ dở địa chỉ thì chưa lưu: mỗi phím gõ từng làm app gửi mã đăng nhập tới địa chỉ chưa gõ xong
  ['value:e.url,onChange:e=>l({url:e.target.value}),', 'defaultValue:e.url,onBlur:t=>{let n=t.target.value.trim();/^https?:\\/\\/[^\\s/]+/.test(n)?n!==e.url&&l({url:n}):t.target.value=e.url},'],
  ['O.jsx(s,{size:`sm`,variant:`ghost`,onClick:()=>l({key:``}),children:`Đăng xuất`}),', ''],
  ['Sai mật khẩu quản trị.', 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.'],
  ['Chưa đăng nhập thì app không gửi gì tới máy chủ AI và dùng dịch miễn phí MyMemory. Mật khẩu chỉ lưu trên thiết bị này.', 'Muốn đổi tài khoản: vào Thêm, bấm Đăng xuất rồi đăng nhập lại.'],
  ['function M(){', 'async function PCxoaMay(){if(!confirm(`Xóa dữ liệu học và bản ghi âm trên máy này, rồi đăng xuất?\\n\\nCâu đã lưu và tiến độ vẫn còn trong tài khoản, đăng nhập lại là có lại. Bản ghi âm chỉ nằm trên máy này nên sẽ mất hẳn.`))return;try{let e=await window.PCSync.logout();e?.kept&&alert(`Chưa gửi được ${e.kept} mục lên máy chủ. Các mục này đã cất trên máy này; đăng nhập lại đúng tài khoản trên máy này là app gửi nốt.`)}catch{alert(`Chưa xóa vì chưa cất được dữ liệu học. Kiểm tra mạng rồi thử lại.`);return}location.replace(`./`)}function M(){'],
  ['O.jsx(s,{variant:`danger`,icon:O.jsx(w,{size:16}),onClick:async()=>{confirm(`Xóa TOÀN BỘ dữ liệu học (thư viện, lịch ôn, kết quả, bản ghi âm, cài đặt) trên thiết bị này? Không thể hoàn tác.`)&&prompt(`Gõ XOA để xác nhận`)===`XOA`&&(await r(),location.reload())},children:`Xóa toàn bộ dữ liệu`}),O.jsx(`p`,{className:`mt-1 text-xs text-slate-500`,children:`Nên sao lưu trước. Có thể xóa từng bản ghi trong “Lịch sử”.`})',
   'O.jsx(s,{icon:O.jsx(w,{size:16}),onClick:PCxoaMay,children:`Xóa trên máy này và đăng xuất`}),O.jsx(`p`,{className:`mt-1 text-xs text-slate-500`,children:`Câu đã lưu và tiến độ vẫn còn trong tài khoản. Bản ghi âm chỉ có trên máy này nên sẽ mất.`}),O.jsx(`div`,{style:{height:24}}),O.jsx(s,{variant:`danger`,icon:O.jsx(w,{size:16}),onClick:async()=>{confirm(`Xóa vĩnh viễn dữ liệu học của tài khoản này?\\n\\nCâu đã lưu, lịch ôn, tiến độ và cài đặt sẽ mất trên máy chủ và trên MỌI máy dùng tài khoản này. Bản ghi âm trên máy này cũng mất. Không lấy lại được.`)&&(prompt(`Gõ XOA để xóa vĩnh viễn trên mọi máy`)||``).trim().toUpperCase()===`XOA`&&(await r(),location.reload())},children:`Xóa vĩnh viễn khỏi tài khoản`}),O.jsx(`p`,{className:`mt-1 text-xs text-slate-500`,children:`Mất trên mọi máy, không lấy lại được. Nên sao lưu trước. Có thể xóa từng bản ghi trong “Lịch sử”.`})'],
])
patch('sync.js', "api('/auth/me')", [
  [`      if (owner && owner !== c.user) {
        await stash(db, owner)
        await wipeLocal(db)
      }
`, `      if (owner !== c.user) {
        await api('/auth/me') // máy chủ xác nhận đúng tài khoản rồi mới đổi chủ dữ liệu trên máy; sai thì dừng, giữ nguyên
        if (owner) {
          await stash(db, owner)
          await wipeLocal(db)
        }
      }
`],
])
// máy dùng chung: người sau phải tự đồng ý gửi giọng, không thấy câu người trước vừa nói
patch('sync.js', "'pc-pron-hear'", [
  ["'pc-mt-cache-v1']\n", "'pc-mt-cache-v1', 'pc-mic-ok2', 'pc-pron-hear']\nconst PERSONAL_TAB = ['pc-vi-said', 'pc-hz-hints', 'pc-mic-zh-ai']\n"],
  ['...PERSONAL]) ls.del(k)\n', `...PERSONAL]) ls.del(k)
  for (const k of PERSONAL_TAB) sessionStorage.removeItem(k)
  const c = ls.get(LS.cloud)
  if (c?.voice) ls.set(LS.cloud, { ...c, voice: false })
`],
])
