// Nghe tiếng Trung ngay trên máy (sherpa-onnx, mô hình Zipformer nhỏ). Giọng không rời khỏi máy.
// Nhận: {t:'mo'} tải và mở máy nghe · {t:'bat',sr} câu mới · {t:'pcm',x} âm thanh · {t:'het'} nói xong · {t:'huy'}
// Trả: {t:'tai',pt} · {t:'san'} · {t:'loi',tai} · {t:'chu',id,text} chữ tạm · {t:'xong',id,text}
// phần chạy của sherpa-onnx gọi module "path" của Node: bản nhỏ đủ dùng cho hệ tệp trong bộ nhớ
const chuan = (p) => {
  const o = []
  for (const x of p.split('/')) x === '..' ? o.pop() : x && x !== '.' && o.push(x)
  return (p[0] === '/' ? '/' : '') + o.join('/') || '.'
}
const duong = {
  isAbsolute: (p) => p[0] === '/',
  normalize: chuan,
  dirname: (p) => chuan(p).replace(/\/?[^/]*$/, '') || (p[0] === '/' ? '/' : '.'),
  basename: (p) => chuan(p).split('/').pop(),
  join: (...a) => chuan(a.filter(Boolean).join('/')),
  resolve: (...a) => chuan('/' + a.reduce((r, x) => (x[0] === '/' ? x : r + '/' + x), '')),
  relative: (a, b) => b.slice(a.length).replace(/^\//, ''),
}
duong.posix = duong
self.require = () => duong
importScripts('./vendor/sherpa/sherpa-onnx-wasm.js', './vendor/sherpa/sherpa-onnx-asr.js')

const KHO = 'nghe-trung-1'
const MAY = new URL('./vendor/sherpa/sherpa-onnx.wasm', self.location).href
const MO_HINH = 'https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01/resolve/763e4e5169ede1a08c65ee03b20ee6adb797ad0a/model.int8.onnx'
const TEP = [
  { url: MAY, n: 16553660, sha: '9c3a0caf3091c02b0027c5dfae4253bf9acecee3cd239008a46c0d6afe700b6a' },
  { url: MO_HINH, n: 26342340, sha: '68c9c943840f7d9cf3e8a4970ba50f404feb5277f611fa82b7e72267786fa84a' },
]
const TONG = TEP.reduce((a, x) => a + x.n, 0)
const DAU = 0.5 // giây im lặng đệm trước và sau câu: thiếu thì hụt chữ đầu hoặc chữ cuối
const CUOI = 1.4
const daTai = [0, 0]

async function lay(i) {
  const { url, n, sha } = TEP[i]
  const kho = await caches.open(KHO).catch(() => null)
  const co = await kho?.match(url).catch(() => null)
  if (co) {
    const b = new Uint8Array(await co.arrayBuffer())
    if (b.length === n) {
      daTai[i] = n
      return b
    }
    await kho.delete(url)
  }
  const r = await fetch(url)
  if (!r.ok || !r.body) throw new Error('tải ' + r.status)
  const b = new Uint8Array(n)
  let o = 0
  for (const rd = r.body.getReader(); ; ) {
    const { done, value } = await rd.read()
    if (done) break
    if (o + value.length > n) throw new Error('tệp dài hơn dự kiến')
    b.set(value, o)
    o += value.length
    daTai[i] = o
    postMessage({ t: 'tai', pt: Math.min(99, Math.floor(((daTai[0] + daTai[1]) / TONG) * 100)) })
  }
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('')
  if (o !== n || h !== sha) throw new Error('tệp tải về không đúng')
  await kho?.put(url, new Response(b)).catch(() => null) // máy hết chỗ: vẫn dùng được lần này
  return b
}

let may = null
let moP = null
async function mo() {
  const [wasm, moHinh, chu] = await Promise.all([lay(0), lay(1), fetch(new URL('./vendor/sherpa/tokens-zh.txt', self.location)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('tokens')))).catch(async () => (await (await caches.open(KHO)).match('tokens'))?.arrayBuffer())])
  if (!chu) throw new Error('thiếu bảng chữ')
  caches.open(KHO).then((c) => c.put('tokens', new Response(chu.slice(0)))).catch(() => null)
  const M = { wasmBinary: wasm, print() {}, printErr() {} }
  await Module(M)
  M.FS.writeFile('/m.onnx', moHinh)
  M.FS.writeFile('/t.txt', new Uint8Array(chu))
  may = createOnlineRecognizer(M, {
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: { zipformer2Ctc: { model: '/m.onnx' }, tokens: '/t.txt', numThreads: 1, provider: 'cpu', debug: 0 },
    decodingMethod: 'greedy_search',
    enableEndpoint: 0,
  })
  M.FS.unlink('/m.onnx')
  // chạy thử nửa giây im lặng để câu đầu không bị chậm
  const s = may.createStream()
  s.acceptWaveform(16000, new Float32Array(16000))
  while (may.isReady(s)) may.decode(s)
  s.free()
}

let cau = null // { id, sr, s, dinh, text }
const giai = () => {
  while (may.isReady(cau.s)) may.decode(cau.s)
  return may.getResult(cau.s).text.trim()
}
const viec = {
  mo() {
    moP ||= mo()
    moP.then(
      () => {
        postMessage({ t: 'san' })
        for (const d of doi.splice(0)) lam(d)
      },
      (e) => {
        moP = null
        doi.length = 0
        postMessage({ t: 'loi', loi: String(e?.message || e) })
      },
    )
  },
  bat({ id, sr }) {
    viec.huy()
    cau = { id, sr, s: may.createStream(), dinh: 0, text: '' }
    cau.s.acceptWaveform(sr, new Float32Array(Math.round(sr * DAU)))
  },
  pcm({ id, x }) {
    if (cau?.id !== id) return
    // nói nhỏ: tăng âm lượng theo chỗ to nhất từ đầu câu
    for (const v of x) cau.dinh = Math.max(cau.dinh, Math.abs(v))
    const g = cau.dinh > 0.0005 ? Math.min(30, Math.max(1, 0.3 / cau.dinh)) : 1
    if (g > 1) for (let i = 0; i < x.length; i++) x[i] *= g
    cau.s.acceptWaveform(cau.sr, x)
    const text = giai()
    if (text !== cau.text) postMessage({ t: 'chu', id, text: (cau.text = text) })
  },
  het({ id }) {
    if (cau?.id !== id) return
    cau.s.acceptWaveform(cau.sr, new Float32Array(Math.round(cau.sr * CUOI)))
    cau.s.inputFinished()
    const text = giai()
    viec.huy()
    postMessage({ t: 'xong', id, text })
  },
  huy() {
    cau?.s.free()
    cau = null
  },
}
const doi = [] // âm thanh tới trước khi máy nghe sẵn sàng: giữ lại, xử lý sau
const lam = (d) => {
  try {
    viec[d.t](d)
  } catch (e) {
    cau = null
    postMessage({ t: 'loi', id: d.id, loi: String(e?.message || e) })
  }
}
onmessage = ({ data }) => {
  if (data.t === 'mo' || may) return lam(data)
  if (data.t === 'huy' || data.t === 'bat') doi.length = 0
  doi.push(data)
}
