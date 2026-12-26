// "Nghĩa từng từ" ở Luyện câu lấy nghĩa khớp với bản dịch cả câu (assets/nghia-tu.js), và dọn thẻ rác trong bản dịch.
// Chạy từ gốc repo: node patches/nghia-tu.mjs. Chạy lại không sao.
import fs from 'node:fs'
const F = 'assets/index-Ctw_Wxtz.js'
const old = fs.readFileSync(F, 'utf8')
let s = old
for (const [a, b] of [
  ['var e=Object.create,', 'import{gloss as __pcGloss,cleanVi as __pcCleanVi,isVi as __pcViOk}from"./nghia-tu.js";var e=Object.create,'],
  ['function bC({a:e,voice:t}){', 'function bC({a:e,voice:t,tr:__tr}){let __ws=e.words.map(e=>{let t=e.candidates[e.chosen];return{hz:t?.hz?C9(t.hz):``,vi:t?.vi??``}});'],
  ['N.jsx(xC,{w:e,voice:t},n)', 'N.jsx(xC,{w:e,voice:t,g:(t=>{if(!__ws[t]?.hz)return``;let{text:e,hit:n}=__pcGloss(__ws,t,__tr);return n||!__tr||!e||e[0]===`(`?e:e+` (nghĩa thường gặp)`})(__all.indexOf(e))},n)'],
  ['function xC({w:e,voice:t}){', 'function xC({w:e,voice:t,g:__g}){'],
  ['o.length?o[0]:`Chưa có trong từ điển`', '__g||(o.length?o[0]:`Chưa có trong từ điển`)'],
  ['a?`text-orange-700 dark:text-orange-300`:o.length?', 'a?`text-orange-700 dark:text-orange-300`:__g||o.length?'],
  ['N.jsx(bC,{a:s,voice:f})', 'N.jsx(bC,{a:s,voice:f,tr:D})'],
  ['tS(o.responseData?.translatedText??``).trim()', '__pcCleanVi(tS(o.responseData?.translatedText??``))'],
  ['if(o[k]!==void 0)return PCq.set', 'if(o[k]?.text)o[k].text=__pcCleanVi(o[k].text);if(o[k]!==void 0)return PCq.set'],
  ['if(m.text&&!/[\\u3400-\\u9fff]/.test(m.text))return{text:m.text', 'if(m.text&&__pcViOk(m.text)&&!/[\\u3400-\\u9fff]/.test(m.text))return{text:m.text'],
  ['if(m&&m.text)return{text:m.text,via:m.via};throw err||Error(`Không dịch được nghĩa.`)', 'if(m&&m.text&&__pcViOk(m.text))return{text:m.text,via:m.via};throw err||Error(`Không dịch được nghĩa.`)'],
]) {
  const bb = b
  if (s.includes(bb) || (b.startsWith('function bC') && s.includes('tr:__tr})'))) continue
  if (s.split(a).length !== 2) throw new Error('không thấy chuỗi neo: ' + a.slice(0, 60) + ' ' + s.split(a).length)
  s = s.replace(a, () => bb)
}
// câu mẫu viết chữ phồn thể: cần bảng phồn → giản trước khi tra
s = s.replace('tr:__tr}){let __ws=', 'tr:__tr}){let[,__up]=v.useState(0);v.useEffect(()=>{y9||S9().then(()=>__up(1))},[]);let __all=e.words,__ws=')
if (s !== old) fs.writeFileSync(F, s)
console.log(s !== old ? 'Đã vá' : 'Đã có sẵn, không đổi', F)
