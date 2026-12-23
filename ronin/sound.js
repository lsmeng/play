// Picked strings, bamboo flute, skin drum and filtered transients.
import { store } from './journal.js'
export function volume() {
  if (out) out.gain.value = mute ? 0 : store.volume / 100
}
let ctx,
  out,
  hiss,
  timer,
  beat = 0
export let mute = new URLSearchParams(location.search).has('mute')
export function toggle() {
  mute = !mute
  unlock()
  volume()
}
export function unlock() {
  if (ctx) {
    ctx.resume()
    return
  }
  if (mute || !window.AudioContext) return
  ctx = new AudioContext()
  out = ctx.createGain()
  volume()
  const limit = ctx.createDynamicsCompressor()
  out.connect(limit)
  limit.connect(ctx.destination)
  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  let n = hiss.getChannelData(0)
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
  setInterval(music, 247)
  music()
}
function note(f, end, len, gain, wave = 'sine', delay = 0, attack = 0.005) {
  let a = (stamp ?? ctx.currentTime) + delay,
    b = a + len,
    g = ctx.createGain(),
    o
  if (wave === 'noise') {
    o = ctx.createBufferSource()
    o.buffer = hiss
    let filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(f, a)
    filter.frequency.exponentialRampToValueAtTime(end, b)
    o.connect(filter)
    filter.connect(g)
  } else {
    o = ctx.createOscillator()
    o.type = wave
    o.frequency.setValueAtTime(f, a)
    o.frequency.exponentialRampToValueAtTime(end, b)
    o.connect(g)
  }
  g.gain.setValueAtTime(0.0001, a)
  g.gain.linearRampToValueAtTime(gain, a + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, b)
  g.connect(out)
  o.start(a)
  o.stop(b)
}
function pluck(f, d = 0, v = 0.12) {
  for (let k of [1, 2.004, 3.02, 5.05]) note(f * k * 1.02, f * k, 1.8 / k ** 0.43, v / k, 'sine', d)
  note(2800, 500, 0.12, 0.04, 'noise', d)
}
function drum(v = 1) {
  note(143, 42, 0.48, 0.32 * v)
  note(650, 100, 0.2, 0.17 * v, 'noise')
}
// Jianpu degrees of twelve original eight-bar themes. A dot leaves the strings ringing.
const score = [
  [146.83, 8, '1.35.6325.61.3.2356a.8653.2.1...', '10001000'],
  [164.81, 8, '1356.5321.351.23563a8653.2512.3.', '10010100'],
  [130.81, 6, '6.51.23.565.3.26.532.1.3', '100010'],
  [196, 8, '5.5.68a8.5368565313.565.8a86.53.', '10100100'],
  [123.47, 8, '8..6.5.3.2.3.1..5.3.2.1..6.5.3..', '10000010'],
  [174.61, 7, '113.532356.853.5.65a8.6535.3', '1010100'],
  [146.83, 8, '3.63.25.1.68a.865.2.13652.31.2..', '10001010'],
  [155.56, 6, '5.321.3.12.3658.636.531.', '100100'],
  [116.54, 8, '6.35.32.1.2..3..8.63.52.1.36.5..', '10000001'],
  [220, 7, '13.56.8.65a86533.21.65.312.1', '1100100'],
  [130.81, 8, '1..356.8a.8.56.3.256.3.2.1......', '10010000'],
  [164.81, 8, '11331356558653652353235688a86531', '10110101'],
]
let scene = 0
export function musicScene(n) {
  if (scene !== n) {
    scene = n
    beat = 0
  }
}
function music() {
  if (mute) return
  let [base, meter, melody, rhythm] = score[scene]
  const j = beat++ % melody.length,
    k = melody[j],
    bar = Math.floor(j / meter)
  let root = base * [1, 0.75, 0.833, 1][bar % 4]
  if (rhythm[j % meter] === '1')
    drum((j % meter ? 0.33 : 0.66) * (scene === 11 ? 1.45 : scene === 0 ? 0.6 : 1))
  if (j % meter === 0) {
    note(root / 2, root / 2, meter * 0.247, 0.09, 'triangle', 0, 0.12)
    pluck(root, 0.03, 0.045)
  }
  if (k !== '.') {
    const f = base * 2 ** ({ 1: 0, 2: 2, 3: 4, 5: 7, 6: 9, 8: 12, a: 16 }[k] / 12)
    pluck(f, 0, 0.073)
    if ((j + scene) % 5 === 1) note(f * 1.98, f * 2, 2.2, 0.043, 'sine', 0.08, 0.25)
  }
}
export function sound(k, w = 0) {
  if (window.cues && Array.isArray(window.cues)) window.cues.push([window.cueTime, k, w])
  if (!ctx || mute) return
  switch (k) {
    case 'art':
    case 'finish':
    case 'crash':
    case 'ouch':
      drum(1.6)
      note(960, 60, 0.62, 0.33, 'noise')
      if (k === 'finish') pluck(1174)
      break
    case 'hit':
      note(185, 44, 0.18, 0.23)
      note(3000, 211, 0.11, 0.26, 'noise')
      note(1410, 1270, 0.18, 0.052)
      break
    case 'strike':
      note(w === 2 ? 3400 : 1650, w === 3 ? 63 : 233, 0.26, 0.26, 'noise')
      if (w === 2) note(580, 172, 0.2, 0.09, 'triangle')
      break
    case 'perfect':
    case 'gift':
    case 'won':
      for (let i of [0, 1, 2]) pluck([587, 880, 1318][i], i * 0.075)
      break
    case 'dash':
      note(450, 3900, 0.26, 0.21, 'noise')
      break
    case 'bolt':
    case 'thunder':
    case 'flame':
      note(5400, 62, 0.35, 0.23, 'noise')
      break
    case 'choose':
      pluck(440)
      break
    case 'lost':
      note(220, 55, 2, 0.23, 'triangle')
      break
  }
}
let stamp
export function offline(duration) {
  ctx = new OfflineAudioContext(1, duration * 32000, 32000)
  out = ctx.createGain()
  out.gain.value = 0.62
  out.connect(ctx.destination)
  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  let n = hiss.getChannelData(0)
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
  mute = false
  for (stamp = 0; stamp < duration; stamp += 0.247) music()
}
export function sync(t) {
  stamp = t
}
export async function finishMix() {
  let data = (await ctx.startRendering()).getChannelData(0),
    raw = new Uint8Array(Int16Array.from(data, (x) => Math.tanh(x * 1.45) * 32500).buffer)
  let str = ''
  for (let i = 0; i < raw.length; i += 16384) str += String.fromCharCode(...raw.subarray(i, i + 16384))
  return btoa(str)
}
