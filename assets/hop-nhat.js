// Gộp hai bản của cùng một bản ghi khi hai máy cùng học (sync.js và video-hoc.js dùng chung).
// Quy tắc: tiến độ chỉ cộng thêm, không mất; kết quả không phụ thuộc máy nào gộp trước, nên hai máy luôn về một bản.
const time = (d) => (d ? +new Date(d) || 0 : 0)
const union = (a = [], b = []) => {
  const extra = b.filter((x) => !a.includes(x))
  return extra.length ? [...a, ...extra].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)) : a
}

/** Tiến độ từng chế độ của một bài. vong: số lần "Ôn lại từ đầu" của phần Nhớ; vòng mới hơn thắng, cùng vòng thì gộp. */
export function mergeDone(a = {}, b = {}) {
  const out = { ...a }
  for (const k of ['nghe', 'viet', 'noi']) if (a[k] || b[k]) out[k] = union(a[k], b[k])
  const va = a.vong || 0
  const vb = b.vong || 0
  if (a.nho || b.nho) out.nho = va === vb ? union(a.nho, b.nho) : (va > vb ? a.nho : b.nho) || []
  if (va || vb) out.vong = Math.max(va, vb)
  return out
}

// ed: lúc người học sửa tay câu đó; sửa sau thắng. Cùng lúc hoặc chưa sửa: giữ bản đã có nghĩa.
function mergeLine(a, b) {
  if (!b || a.hz !== b.hz) return a
  const ea = a.ed || 0
  const eb = b.ed || 0
  if (ea !== eb) {
    const [hi, lo] = ea > eb ? [a, b] : [b, a]
    return hi.vi || !lo.vi ? hi : { ...hi, vi: lo.vi }
  }
  if (a.vi === b.vi || !b.vi) return a
  return !a.vi || b.vi < a.vi ? { ...a, vi: b.vi } : a
}

export function mergeLesson(a, b) {
  // thêm lại bài sau khi xóa, với phụ đề khác: bản tạo sau là bản đúng
  if (a.lines?.length !== b.lines?.length || a.lines.some((l, i) => l.hz !== b.lines[i].hz)) return (b.at || 0) > (a.at || 0) ? b : a
  const recent = (b.openedAt || 0) > (a.openedAt || 0) ? b : a
  const shift = (b.offsetAt || 0) > (a.offsetAt || 0) ? b : a
  const out = { ...a, lines: a.lines.map((l, i) => mergeLine(l, b.lines[i])), done: mergeDone(a.done, b.done), last: recent.last || 0, openedAt: recent.openedAt, offset: shift.offset || 0 }
  if (shift.offsetAt) out.offsetAt = shift.offsetAt
  if (a.autoTitle && !b.autoTitle) (out.title = b.title), (out.autoTitle = false)
  if (a.days || b.days) out.days = union(a.days, b.days)
  return out
}

/**
 * remote: bản vừa kéo về, local: bản trên máy. edited: máy này đã sửa mà chưa gửi.
 * Trả bản cần lưu; trả đúng `remote` khi không có gì phải thêm.
 */
export function merge(store, key, remote, local, edited, known) {
  if (local === undefined) return remote
  if (store === 'kv' && String(key).startsWith('video:') && remote?.lines && local?.lines) return mergeLesson(remote, local)
  // câu đã tìm: giữ lần tìm sau
  if (store === 'kv' && String(key).startsWith('tim:')) return (local?.at || 0) > (remote?.at || 0) ? local : remote
  // lịch ôn: giữ lần ôn gần nhất
  if (store === 'cards') return time(local.card?.last_review) > time(remote.card?.last_review) ? local : remote
  // số giây học trong ngày: giữ số lớn hơn (không cộng, để không đếm trùng)
  if (store === 'study') return (local.seconds || 0) > (remote.seconds || 0) ? local : remote
  // còn lại (câu đã lưu, cài đặt): giữ phần máy này vừa sửa chưa gửi; máy mới đăng nhập thì lấy của tài khoản
  return edited && known ? local : remote
}
