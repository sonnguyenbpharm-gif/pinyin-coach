// Luyện câu: bỏ khung "Đường cao độ mẫu" (app không có audio mẫu dạng sóng nên khung luôn trống).
// Đường cao độ của chính người học vẫn hiện sau khi thu âm.
// Chạy từ thư mục gốc repo: node patches/gon-luyen-cau.mjs. Chạy lại nhiều lần không sao.
import fs from 'node:fs'
const F = 'assets/index-Ctw_Wxtz.js'
const EDITS = [
  ['return b&&oe(E,`#94a3b8`,`Lần trước`),oe(T,`#ea580c`,`Lần này`),N.jsxs(`div`,{className:`space-y-4`,children:[N.jsxs(gs,{children:[', 'return b&&oe(E,`#94a3b8`,`Lần trước`),oe(T,`#ea580c`,`Lần này`),N.jsxs(`div`,{className:`space-y-4`,children:[D.length>0&&N.jsxs(gs,{children:['],
  ['children:[N.jsx(wg,{color:`#2563eb`,dashed:!0,label:`Đường cao độ mẫu`}),', 'children:[d?.result?.fit&&N.jsx(wg,{color:`#2563eb`,dashed:!0,label:`Đường cao độ mẫu`}),'],
  ['p===`loading`&&N.jsxs(`div`,{className:`flex h-40 items-center justify-center text-sm text-slate-400`,children:[N.jsx(at,{className:`mr-2 animate-spin`,size:16}),`Đang phân tích audio mẫu…`]}),p===`none`&&!T&&N.jsx(Ts,{children:`Chưa có audio mẫu dạng sóng cho câu này nên chưa vẽ được đường cao độ mẫu. Bạn vẫn có thể thu âm và xem đường cao độ của chính mình.`}),', ''],
  ['D.length>0&&N.jsx(`p`,{className:`mt-1 text-xs text-slate-500`,children:`Chạm vào một ô âm tiết', 'd?.result?.fit&&N.jsx(`p`,{className:`mt-1 text-xs text-slate-500`,children:`Chạm vào một ô âm tiết'],
  // hai nút cần audio mẫu: chỉ hiện khi có mẫu, trước đây luôn mờ và không bấm được
  ['N.jsx(hs,{onClick:ie,disabled:!d,', 'd&&N.jsx(hs,{onClick:ie,'],
  ['N.jsx(hs,{onClick:()=>d&&lp(d.url,s.rate),disabled:!d,', 'd&&N.jsx(hs,{onClick:()=>lp(d.url,s.rate),'],
  // ghi chú biến điệu, cùng khuôn "điều kiện, cách đọc". Đối chiếu: CLI (studycli.org/vi/learn-chinese/tone-changes-in-mandarin),
  // Standard Chinese phonology (Wikipedia, dẫn Duanmu, Chao 1968)
  // ba thanh 3 trở lên: nguồn đều nói tùy cách ngắt cụm, nên ghi rõ thay vì khẳng định một cách đọc
  ['i.spoken===2&&(n[e],n[e+1])', 'i.spoken===2&&r.rules.push(`third-run`)'],
  ['eh={"third-third":', 'eh={"third-run":`ba thanh 3 liền nhau, cách đọc có thể đổi theo cách ngắt cụm.`,"third-third":'],
  ['Hai thanh 3 đứng liền nhau: thanh 3 phía trước đọc thành thanh 2. Khi nói nhanh, cách nhóm nhịp có thể làm kết quả khác đi.', 'thanh 3 trước thanh 3, đọc thành thanh 2.'],
  ['Biến điệu của "yī" (một): trước thanh 4 đọc yí; trước thanh 1, 2, 3 đọc yì; đứng cuối hoặc chỉ số thứ tự giữ yī.', 'yī trước thanh 4 đọc yí, trước thanh 1, 2, 3 đọc yì.'],
  ['Biến điệu của "bù" (không): trước thanh 4 đọc bú.', 'bù trước thanh 4 đọc bú.'],
  ['Nửa thanh 3: khi không đứng cuối câu, thanh 3 chỉ xuống thấp rồi giữ thấp, không cần vút lên.', 'nửa thanh 3, đọc thấp, không lên giọng.'],
  ['Thanh nhẹ: đọc ngắn, nhẹ; cao độ phụ thuộc thanh đứng trước.', 'thanh nhẹ, đọc ngắn và nhẹ, cao thấp theo âm trước.'],
  ['Thu âm, nghe lại, so A/B với mẫu.', 'Thu âm, nghe lại rồi so với giọng mẫu.'],
  // bỏ thẻ "App chấm được gì?" ở cả bố cục máy tính và điện thoại
  ['children:[fe,N.jsx(ew,{mode:t}),N.jsx(nw,{})]', 'children:[fe,N.jsx(ew,{mode:t})]'],
  ['className:`space-y-4 lg:hidden`,children:[N.jsx(ew,{mode:t}),N.jsx(nw,{})]', 'className:`space-y-4 lg:hidden`,children:[N.jsx(ew,{mode:t})]'],
]
const old = fs.readFileSync(F, 'utf8')
let s = old
for (const [a, b] of EDITS) {
  if (!s.includes(a) && (!b || s.includes(b))) continue // đã vá
  const n = s.split(a).length - 1
  if (n !== 1) throw new Error(`chuỗi neo xuất hiện ${n} lần: ${a.slice(0, 80)}`)
  s = s.replace(a, () => b)
}
if (s !== old) fs.writeFileSync(F, s)
console.log(s !== old ? 'Đã vá' : 'Đã có sẵn, không đổi', F)
