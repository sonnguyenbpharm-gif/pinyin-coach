// Pīn, linh vật của app: sáu hình trong ./linh-vat/. Chỉ trang trí: không chấm, không lưu gì, không chặn thao tác.
// Mỗi lúc chỉ một Pīn trên màn hình; chỗ nào hết chỗ trống (đè chữ, đè nút) thì Pīn không hiện ở đó.
// "Đúng" / "chưa đúng" chỉ đọc lại kết quả mà khung chấm (pron-check.js) đang hiện, không tự kết luận.
import { gn as interop, hn as reactMod, Wt as jsxRuntime } from './index-Ctw_Wxtz.js'

const React = interop(reactMod(), 1)
const J = jsxRuntime()
const { useState, useEffect, useLayoutEffect, useRef } = React

// đường dẫn viết đủ để sw.js nhận ra và giữ sẵn cho lúc mất mạng
const HINH = {
  'nghe-mau': './linh-vat/nghe-mau.svg',
  'luyen-noi': './linh-vat/luyen-noi.svg',
  dung: './linh-vat/dung.svg',
  'chua-dung': './linh-vat/chua-dung.svg',
  'hoan-thanh': './linh-vat/hoan-thanh.svg',
  'nhac-hoc': './linh-vat/nhac-hoc.svg',
}
const UU_TIEN = { 'luyen-noi': 5, 'nghe-mau': 4, dung: 3, 'chua-dung': 3, 'hoan-thanh': 2, 'nhac-hoc': 1 }

const CSS = `
.pin{display:block;pointer-events:none;user-select:none;-webkit-user-select:none}
.pin img{display:block;width:100%;height:100%;max-width:none;animation:pin-vao .22s ease-out}
.pin-mic{position:absolute;right:100%;bottom:-4px;margin-right:20px}
.pin-goc{position:absolute;right:0;bottom:0}
.pin-the{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px var(--color-slate-200,#e2e8f0)}
.dark .pin-the{background:var(--color-slate-900,#0f172a);box-shadow:0 0 0 1px var(--color-slate-700,#334155)}
.pin-the .pin{flex:none}
.pin-the b{display:block;font-size:16px;font-weight:600}
.pin-the small{display:block;margin-top:2px;font-size:14px;line-height:1.4;color:var(--color-slate-500,#64748b)}
.dark .pin-the small{color:var(--color-slate-400,#94a3b8)}
@keyframes pin-vao{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.pin img{animation:none}}
`
const style = document.createElement('style')
style.textContent = CSS
document.head.appendChild(style)

// ---- chỉ một Pīn mỗi lúc: chỗ nào có việc quan trọng nhất thì hiện
const cho = new Set()
function chon() {
  let best = null
  for (const c of cho) if (c.hinh && c.chan !== c.hinh && (!best || c.uu > best.uu)) best = c
  for (const c of cho) c.dat(c === best)
}

// ---- câu mẫu đang phát: bộ phát của app (usePlayer) báo +1 khi bắt đầu, -1 khi dừng
let phat = 0
let nghe = false
let hen = 0
const ngheDoi = new Set()
window.__pcPinNghe = (d) => {
  phat = Math.max(0, phat + d)
  clearTimeout(hen)
  // chờ một nhịp: không nháy khi giọng đọc báo lỗi ngay, không tắt bật giữa các lượt ×3
  hen = setTimeout(() => {
    if (nghe === phat > 0) return
    nghe = phat > 0
    ngheDoi.forEach((f) => f(nghe))
  }, phat ? 120 : 700)
}
function useNghe() {
  const [on, set] = useState(nghe)
  useEffect(() => {
    set(nghe)
    ngheDoi.add(set)
    return () => void ngheDoi.delete(set)
  }, [])
  return on
}

/** Pīn có đè lên chữ, nút hay hình nào quanh đó không */
function deLen(el) {
  const r = el.getBoundingClientRect()
  if (!r.width) return true
  if (r.left < 0 || r.right > document.documentElement.clientWidth) return true
  let box = el.parentElement
  const om = (b) => b.left <= r.left && b.right >= r.right && b.top <= r.top && b.bottom >= r.bottom
  while (box.parentElement && box !== document.body && !om(box.getBoundingClientRect())) box = box.parentElement
  const cham = (b) => b.width && b.height && b.left < r.right - 2 && b.right > r.left + 2 && b.top < r.bottom - 2 && b.bottom > r.top + 2
  const w = document.createTreeWalker(box, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (n) => (n === el ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT))
  const range = document.createRange()
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 3) {
      if (!n.data.trim()) continue
      range.selectNodeContents(n)
      if ([...range.getClientRects()].some(cham)) return true
    } else if (/^(BUTTON|INPUT|TEXTAREA|SELECT|IMG|svg|VIDEO|IFRAME)$/.test(n.tagName) && cham(n.getBoundingClientRect())) return true
  }
  return false
}

/** Một chỗ đứng của Pīn. noi: 'mic' | 'goc' (nằm trong khoảng trống, không chiếm chỗ) hoặc bỏ trống (giữ đúng chỗ của nó) */
function Hinh({ hinh, co, noi, them = 0, style: st }) {
  const [hien, dat] = useState(false)
  const [hong, setHong] = useState(false)
  const el = useRef(null)
  const c = useRef(null)
  c.current ||= { dat }
  useLayoutEffect(() => {
    const x = c.current
    cho.add(x)
    return () => {
      cho.delete(x)
      chon()
    }
  }, [])
  useLayoutEffect(() => {
    const x = c.current
    Object.assign(x, { hinh, uu: (UU_TIEN[hinh] || 0) + them, chan: null })
    chon()
  }, [hinh])
  useLayoutEffect(() => {
    if (!hien || !noi) return
    const soat = () => {
      if (!el.current || !deLen(el.current)) return
      c.current.chan = hinh
      chon()
    }
    soat()
    if (hinh === 'luyen-noi') return // đang thu âm: không làm gì thêm
    const t = setInterval(soat, 500) // người học mở thêm phần chữ trong lúc Pīn đang đứng đó
    return () => clearInterval(t)
  }, [hien, hinh, noi])
  const on = hien && hinh && !hong
  if (noi && !on) return null
  return J.jsx('span', {
    ref: el,
    className: 'pin' + (noi ? ' pin-' + noi : ''),
    'aria-hidden': true,
    style: { width: co, height: co, ...st },
    children: on ? J.jsx('img', { src: new URL(HINH[hinh], import.meta.url).href, alt: '', width: co, height: co, decoding: 'async', draggable: false, onError: () => setHong(true) }, hinh) : null,
  })
}

/** Đọc kết quả khung chấm đang hiện. Không chắc, lỗi, chưa nghe ra: trả null */
function ketQua(khung) {
  const dau = khung?.querySelector('.pcpr-head')
  if (!dau || khung.querySelector('.pcpr-err')) return null
  // vừa đọc lại riêng một từ: theo đúng dòng khung đang ghi cho từ đó
  if ([...khung.querySelectorAll('.pcpr-say')].some((x) => x.textContent.startsWith('Chưa được'))) return 'chua-dung'
  if (khung.querySelector('.pcpr-tip .pcpr-good')) return 'dung'
  if (dau.classList.contains('retry')) return 'chua-dung'
  if (!dau.classList.contains('easy') && !dau.classList.contains('near')) return null
  // app cho đạt mà AI còn đang nghe, hoặc nghe ra câu khác: chưa chắc, không khen
  if ([...khung.querySelectorAll('.pcpr-sub')].some((x) => /^AI (đang nghe|nghe thành)/.test(x.textContent))) return null
  return 'dung'
}

/** Cạnh nút micro: đang thu, đang nghe mẫu, rồi kết quả vừa hiện */
function Mic({ rec, nho }) {
  const moc = useRef(null)
  const cu = useRef(null) // khung kết quả của lần đọc trước, không dùng cho lần này
  const [kq, setKq] = useState(null)
  const dangNghe = useNghe()
  useEffect(() => {
    // Luyện câu: khung chấm nằm dưới micro; thẻ ghi nhớ và Luyện nghe: micro nằm trong khung chấm
    const vung = moc.current?.closest('.pcpr, .space-y-4')
    if (!vung) return
    if (rec) {
      cu.current = vung.querySelector('.pcpr-head')
      setKq(null)
      return
    }
    const xem = () => {
      const khung = vung.matches('.pcpr') ? vung : vung.querySelector('.pcpr')
      const dau = khung?.querySelector('.pcpr-head')
      if (dau !== cu.current) cu.current = null
      setKq(dau && dau === cu.current ? null : ketQua(khung))
    }
    const mo = new MutationObserver(xem)
    mo.observe(vung, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] })
    xem()
    return () => mo.disconnect()
  }, [rec])
  return J.jsxs(React.Fragment, {
    children: [J.jsx('span', { ref: moc, hidden: true }), J.jsx(Hinh, { noi: 'mic', co: nho ? 72 : 88, hinh: rec ? 'luyen-noi' : dangNghe ? 'nghe-mau' : kq })],
  })
}

/** Khoảng trống bên phải thẻ câu mẫu ở Luyện câu, ngay trên nút Nghe */
function NgheMau() {
  return J.jsx(Hinh, { noi: 'goc', co: 84, them: 0.5, hinh: useNghe() ? 'nghe-mau' : null })
}

/** Thẻ báo xong bài. moi: chỉ hiện khi vừa xong ngay lúc này, mở lại bài đã xong từ trước thì thôi */
function Xong({ xong, moi, text }) {
  const truoc = useRef(moi && xong)
  if (!xong) truoc.current = false
  if (!xong || truoc.current) return null
  return J.jsxs('div', {
    className: 'pin-the',
    role: 'status',
    children: [J.jsx(Hinh, { hinh: 'hoan-thanh', co: 88 }), J.jsxs('div', { children: [J.jsx('b', { children: text }), J.jsx('small', { children: 'Cùng Pīn nghe chuẩn, nói tự nhiên!' })] })],
  })
}

/** loai: 'mic' | 'nghe' | 'xong' | bỏ trống (đứng yên một hình) */
export default function Pin({ loai, ...p }) {
  return J.jsx(loai === 'mic' ? Mic : loai === 'nghe' ? NgheMau : loai === 'xong' ? Xong : Hinh, p)
}
window.__pcPin = Pin
