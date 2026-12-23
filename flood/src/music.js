// Each suite has its own metre, root, tempo and call.
const scores = [
  [57, 76, 0, 2, 7, 9, 12, 9, 7, 4, 2, 4, 7, -1, 4, 2, 0, -1],
  [55, 91, 7, 9, 12, 14, 12, 9, 7, 2, 4, 7, 9, 4, 2, 4, 0, -1],
  [50, 110, 0, 3, 5, 7, -1, 10, 7, 5, 3, 7, 3, -1],
  [60, 82, 4, 7, 9, 12, 16, -1, 14, 12, 9, 7, 4, 7],
  [62, 65, 12, 14, 17, -1, 14, 12, 7, -1, 5, 7, 10, 5, 2, -1, 0, -1],
  [55, 115, 0, 4, 7, 4, 9, 7, 12, 14, 9, 12, 9, 7, 2, 7, 4, 2],
  [53, 85, 7, 8, 12, 15, 12, -1, 7, 5, 3, 0, 3, -1],
  [48, 128, 0, 0, 5, 0, 7, 10, 12, -1, 10, 7, 3, 0, 5, 3, 2, -1],
  [57, 106, 3, 7, 10, 7, 12, 15, 14, 10, 7, 5, 3, 7, 0, 3, 2, -1],
  [55, 72, 7, 5, 0, 2, 5, -1, 2, 5, 7, 10, 12, -1],
  [53, 95, 0, 5, 7, 12, 14, 17, 14, 12, 7, 12, 7, 5],
  [52, 104, 0, 4, 7, 11, 12, 16, 11, 7, 4, 7, 4, 2],
  [55, 118, 0, 7, 9, 12, 14, 16, 19, 16, 14, 12, 9, 7, 9, 4, 7, 0],
]
const rate = 24000,
  tau = 6.283185307
export function song(id) {
  let [root, bpm, ...notes] = scores[id],
    beat = 30 / bpm,
    n = notes.length,
    buf = new Float32Array(Math.round(rate * beat * n * 4))
  function note(at, key, duration, vol, type) {
    let w = 440 * 2 ** ((key - 69) / 12) * tau
    for (let j = 0; j < duration * rate; j++) {
      let t = j / rate,
        v = w * t + 0.18 * Math.sin(29 * t),
        u = t / duration
      let y =
        type === 0
          ? (Math.sin(v) + 0.38 * Math.sin(2.005 * v) + 0.16 * Math.sin(3.01 * v)) *
            Math.exp(-5 * u) *
            Math.min(t * 120, 1)
          : type === 1
            ? (Math.sin(v) + 0.22 * Math.sin(2 * v)) * Math.sin(Math.PI * u) ** 1.5
            : Math.sin(v + 11 * (1 - Math.exp(-35 * t))) * Math.exp(-6 * u)
      buf[(Math.round(at * rate) + j) % buf.length] += vol * y
    }
  }
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < n; i++) {
      let a = notes[k === 2 ? n - 1 - i : i],
        t = (k * n + i) * beat
      if (a >= 0 && !(k === 1 && i % 3 === 2)) {
        note(t, root + a + (k === 3 && i % 3 === 2 ? 12 : 0), beat * 4, i % 4 ? 0.19 : 0.28, 0)
        note(t + beat * 1.51, root + a, beat * 4, 0.048, 0)
        if (i % 4 === 0) note(t, root + a + 12, beat * 3, 0.106, 1)
      }
      if (i % 4 === 0) {
        let key = root - 12 + [0, 5, 7, -5][(k + (i >> 2)) % 4]
        note(t, key, beat * 6, 0.22, 1)
        note(t, key + 7, beat * 4, 0.084, 1)
      }
      if (i % 4 === 0 || (k > 1 && i % 4 === 3)) note(t, 35, 0.37, 0.235, 2)
    }
  return buf
}
let ac, master, bgm, noise
export function volume(v) {
  if (master) master.gain.setTargetAtTime(v, ac.currentTime, 0.075)
}
export function music(id, v) {
  if (!v && !ac) return
  if (!ac) {
    ac = new AudioContext()
    master = ac.createGain()
    master.connect(ac.destination)
    let b = ac.createBuffer(1, rate * 4, rate),
      a = b.getChannelData(0),
      q = 0
    for (let i = 0; i < a.length; i++) {
      q = q * 0.945 + 0.055 * (Math.random() - 0.5)
      a[i] = q
    }
    noise = ac.createGain()
    noise.connect(master)
    noise.gain.value = 0.36
    let src = ac.createBufferSource()
    src.buffer = b
    src.loop = true
    src.connect(noise)
    src.start()
  }
  ac.resume()
  volume(v)
  bgm?.stop()
  let notes = song(id),
    b = ac.createBuffer(1, notes.length, rate)
  b.copyToChannel(notes, 0)
  bgm = ac.createBufferSource()
  bgm.buffer = b
  bgm.loop = true
  bgm.connect(master)
  bgm.start()
}
export function rain(v) {
  if (noise) noise.gain.setTargetAtTime(0.3 + v, ac.currentTime, 0.4)
}
export function fx(k) {
  if (!ac) return
  let t = ac.currentTime
  for (let j = 0; j < 3; j++) {
    let o = ac.createOscillator(),
      g = ac.createGain(),
      a = t + (k === 5 ? 0.135 : 0.026) * j,
      d = k === 5 ? 0.95 : 0.23
    o.type = j === 0 ? 'sine' : 'triangle'
    o.frequency.value = [134, 110, 285, 550, 73, 392, 780][k] * [1, 1.5, 2][j]
    o.frequency.exponentialRampToValueAtTime(o.frequency.value * (k === 5 ? 1 : k > 3 ? 0.55 : 0.32), a + d)
    g.gain.setValueAtTime(0.155 / (1 + j), a)
    g.gain.exponentialRampToValueAtTime(0.001, a + d)
    o.connect(g)
    g.connect(master)
    o.start(a)
    o.stop(a + d)
  }
}
