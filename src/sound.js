// Tiny synthesized silly sounds — no audio files needed.
let ctx
const ac = () => (ctx ??= new (window.AudioContext || window.webkitAudioContext)())

export function boing() {
  const c = ac()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(180, c.currentTime)
  o.frequency.exponentialRampToValueAtTime(700, c.currentTime + 0.12)
  o.frequency.exponentialRampToValueAtTime(120, c.currentTime + 0.45)
  g.gain.setValueAtTime(0.3, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.5)
  o.connect(g).connect(c.destination)
  o.start()
  o.stop(c.currentTime + 0.5)
}

export function giggle() {
  const c = ac()
  for (let i = 0; i < 6; i++) {
    const t = c.currentTime + i * 0.11
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(620 - i * 30, t)
    o.frequency.exponentialRampToValueAtTime(380 - i * 20, t + 0.08)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
    o.connect(g).connect(c.destination)
    o.start(t)
    o.stop(t + 0.1)
  }
}
