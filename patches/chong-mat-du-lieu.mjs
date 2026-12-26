// Chống mất dữ liệu học khi máy tự dọn kho IndexedDB (node patches/chong-mat-du-lieu.mjs)
// Trước đây: kho mất nhưng localStorage vẫn nhớ "đã đồng bộ N bản ghi" → app hiểu là người học đã xóa hết
// và đẩy lệnh xóa lên máy chủ. Nay: kho vừa được tạo mới thì quên mốc đồng bộ và kéo lại toàn bộ.
import fs from 'fs'
const file = 'sync.js'
let s = fs.readFileSync(file, 'utf8')
const pairs = [
  ['      const db = r.result\n      db.createObjectStore(\'library\'',
   '      const db = r.result\n      for (const k of [LS.since, LS.hash, LS.map]) ls.del(k) // kho mới tinh: mốc cũ không còn đúng, kéo lại từ đầu\n      db.createObjectStore(\'library\''],
  ['  const first = !ls.get(LS.since)\n',
   '  try {\n    ;(await openDB()).close() // kho bị máy dọn mất → tạo lại và xóa mốc đồng bộ trước khi xét "lần đầu"\n  } catch {}\n  const first = !ls.get(LS.since)\n'],
]
if (s.includes('kho mới tinh')) console.log('Đã vá từ trước')
else {
  for (const [a, b] of pairs) {
    if (s.split(a).length !== 2) throw new Error('Neo không khớp đúng 1 lần: ' + a.slice(0, 50))
    s = s.replace(a, () => b)
  }
  fs.writeFileSync(file, s)
  console.log('Đã vá ' + file)
}
