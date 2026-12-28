// Biểu tượng app = mặt gấu Pīn trên nền xanh bạc hà. Chạy từ gốc repo: node patches/bieu-tuong.mjs <bieu-tuong.svg> [thư mục nháp]
// Ghi icon.svg (bo góc) và bản vuông kín nền để xuất PNG: iPhone, Android tự bo góc nên PNG không được có góc trong suốt.
import fs from 'node:fs'
const [src, tmp = '.'] = process.argv.slice(2)
const face = fs.readFileSync(src, 'utf8').replace(/^[\s\S]*?<\/title>/, '').replace(/<\/svg>\s*$/, '')
const make = (rx, size, k) => {
  const m = (64 - 64 * k) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${size ? ` width="${size}" height="${size}"` : ''}><rect width="64" height="64"${rx ? ` rx="${rx}"` : ''} fill="#BFEBDD"/><g transform="translate(${m} ${+(m + 0.6).toFixed(2)}) scale(${k})">${face}</g></svg>\n`
}
fs.writeFileSync('icon.svg', make(14, 0, 0.84))
for (const s of [192, 512]) fs.writeFileSync(`${tmp}/vuong-${s}.svg`, make(0, s, 0.78))
