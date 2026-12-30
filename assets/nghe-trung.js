// Micro tiếng Trung ở ô nhập Luyện câu: máy nghe chạy ngay trên máy người học, chữ ra dần khi đang nói.
// Tải một lần khoảng 43 MB rồi dùng mãi, không cần mạng, không gửi giọng đi đâu.
const CO = 'pc-nghe-trung' // đã tải xong ít nhất một lần
let w = null
let tt = 'chua' // chua | dang | san
let cho = null
let cb = null // { id, chu, xong, loi }
let so = 0
const nghe = new Set()
let pt = 0
let ranh = 0
// không dùng 3 phút thì tắt máy nghe cho nhẹ máy; lần sau mở lại từ bộ nhớ, không tải lại
const hen = () => {
  clearTimeout(ranh)
  ranh = setTimeout(() => {
    if (tt !== 'san' || cb) return hen()
    w?.terminate()
    w = null
    tt = 'chua'
    cho = null
  }, 180000)
}

function may() {
  if (w) return w
  w = new Worker(new URL('./nghe-trung-worker.js', import.meta.url))
  w.onmessage = ({ data: d }) => {
    if (d.t === 'tai') {
      pt = d.pt
      for (const f of nghe) f(pt)
    } else if (d.t === 'san') {
      tt = 'san'
      try {
        localStorage.setItem(CO, '1')
      } catch {}
      cho?.ok()
      hen()
    } else if (d.t === 'chu') d.id === cb?.id && cb.chu(d.text)
    else if (d.t === 'xong') {
      if (d.id !== cb?.id) return
      const v = cb
      cb = null
      hen()
      v.xong(d.text)
    }
    else if (d.t === 'loi') hong(d.loi)
  }
  w.onerror = (e) => hong(e.message)
  return w
}
function hong(loi) {
  w?.terminate()
  w = null
  tt = 'chua'
  cho?.hong(new Error(loi || 'lỗi máy nghe'))
  cho = null
  const v = cb
  cb = null
  v?.loi()
}
/** Tải (nếu chưa) và mở máy nghe. Gọi nhiều lần không sao. */
export function mo(tienDo) {
  hen()
  if (tienDo) nghe.add(tienDo)
  if (cho) return cho.p
  tt = 'dang'
  let ok, hg
  const p = new Promise((a, b) => ((ok = a), (hg = b)))
  p.catch(() => {})
  cho = { p, ok, hong: hg }
  try {
    may().postMessage({ t: 'mo' })
  } catch (e) {
    hong(String(e))
  }
  return p
}
export const dangTai = () => tt === 'dang'
export const san = () => tt === 'san'
export const daTai = () => {
  try {
    return localStorage.getItem(CO) === '1'
  } catch {
    return false
  }
}
export const phanTram = () => pt

/** Bắt đầu một câu từ nguồn âm thanh đang mở. Trả { het, huy }. */
export async function bat(nguon, { chu, xong, loi }) {
  const ctx = nguon.context
  const id = ++so
  const v = { id, chu, xong, loi }
  cb = v
  const gui = (x) => cb === v && w?.postMessage({ t: 'pcm', id, x }, [x.buffer])
  may().postMessage({ t: 'bat', id, sr: ctx.sampleRate })
  let nut
  try {
    ctx.__pcNghe ||= ctx.audioWorklet.addModule(new URL('./nghe-trung-loa.js', import.meta.url).href)
    await ctx.__pcNghe
    nut = new AudioWorkletNode(ctx, 'nghe-trung', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' })
    nut.port.onmessage = (e) => gui(e.data)
  } catch {
    ctx.__pcNghe = null
    nut = ctx.createScriptProcessor(4096, 1, 1) // trình duyệt cũ
    nut.onaudioprocess = (e) => gui(e.inputBuffer.getChannelData(0).slice())
  }
  if (cb !== v) return null
  const cam = ctx.createGain() // phải nối ra loa thì mới chạy; để tiếng bằng 0
  cam.gain.value = 0
  nguon.connect(nut)
  nut.connect(cam).connect(ctx.destination)
  const go = () => {
    try {
      nguon.disconnect(nut)
    } catch {}
    nut.disconnect()
    cam.disconnect()
  }
  return {
    het() {
      go()
      if (cb === v) w?.postMessage({ t: 'het', id })
    },
    huy() {
      go()
      if (cb === v) {
        cb = null
        w?.postMessage({ t: 'huy' })
      }
    },
  }
}
