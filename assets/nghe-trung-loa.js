// Lấy âm thanh từ micro theo từng khúc khoảng 0,1 giây (AudioWorklet).
registerProcessor(
  'nghe-trung',
  class extends AudioWorkletProcessor {
    constructor() {
      super()
      this.b = new Float32Array(4096)
      this.o = 0
    }
    process([vao]) {
      const x = vao[0]
      if (x) {
        if (this.o + x.length > this.b.length) {
          const g = this.b.slice(0, this.o)
          this.port.postMessage(g, [g.buffer])
          this.o = 0
        }
        this.b.set(x, this.o)
        this.o += x.length
      }
      return true
    }
  },
)
