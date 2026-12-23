// Original score and battle sound. Every sample is computed here, no recordings.
// Interface: new Drums(book), start(), play(type, event), update(game, fighting).
// All timing reads c.currentTime, so an OfflineAudioContext proxy can drive it.
const TAU = Math.PI * 2,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  hz = (m) => 440 * 2 ** ((m - 69) / 12),
  up = (semi) => 2 ** (semi / 12)
let SR = 32000,
  seed = 7
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// ---- Synthesis primitives -------------------------------------------------
// Band-passed noise whose centre glides from f0 to f1.
function hiss(o, at, len, f0, f1, amp, q = 1, att = 0.002, k = 5) {
  const i0 = (at * SR) | 0,
    n = Math.min(o.length - i0, (len * SR) | 0)
  let lo = 0,
    bp = 0,
    f = 0,
    e = 0
  for (let i = 0; i < n; i++) {
    if (!(i & 15)) {
      const u = i / n,
        s = i / SR
      f = 2 * Math.sin(Math.PI * Math.min(0.18, (f0 * (f1 / f0) ** u) / SR))
      e = amp * Math.min(1, s / att) * Math.exp((-k * Math.max(0, s - att)) / len) * Math.sqrt(1 - u)
    }
    lo += f * bp
    bp += f * (rnd() * 2 - 1 - lo - bp / q)
    o[i0 + i] += bp * e
  }
}
// Decaying partial. A pitch drop makes a drum skin, a fixed pitch makes metal.
function ping(o, at, len, f0, f1, amp, bend = 0.04, att = 0) {
  const i0 = (at * SR) | 0,
    n = Math.min(o.length - i0, (len * SR) | 0),
    kd = Math.exp(-6 / (len * SR))
  if (f0 === f1) {
      const ka = att ? 1 / (att * SR) : 1,
        w = (TAU * f0) / SR,
      a = 2 * Math.cos(w) * kd,
      b = kd * kd
    let y1 = 0,
      y2 = (-amp * Math.sin(w)) / kd
    for (let i = 0; i < n; i++) {
      const y = a * y1 - b * y2
      y2 = y1
      y1 = y
      o[i0 + i] += y * Math.min(1, i * ka)
    }
    return
  }
  const kb = Math.exp(-1 / (bend * SR)),
    ka = 1 / ((att || 0.0015) * SR)
  let ph = 0,
    d = f0 - f1,
    e = amp
  for (let i = 0; i < n; i++) {
    ph += (TAU * (f1 + d)) / SR
    d *= kb
    e *= kd
    o[i0 + i] += Math.sin(ph) * e * Math.min(1, i * ka)
  }
}
const metal = (o, at, len, amp, fs) => fs.forEach((f, i) => ping(o, at, len / (1 + i * 0.32), f, f, amp / (1 + i * 0.4)))
const drive = (o, k) => {
  for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * k)
}
// Karplus-Strong string with a tuned all-pass and a plucking-point comb.
function pluck(f, len, bright, t60, pick, nail) {
  const o = new Float32Array((len * SR) | 0),
    s = 0.5 - 0.42 * bright,
    d = SR / f - s,
    L = Math.floor(d - 0.1),
    c = (1 - (d - L)) / (1 + (d - L)),
    r = 10 ** (-3 / (f * t60)),
    line = new Float32Array(L)
  let lp = 0,
    mean = 0
  for (let i = 0; i < L; i++) line[i] = lp += (rnd() * 2 - 1 - lp) * (0.2 + 0.72 * bright)
  const cut = Math.max(1, (L * pick) | 0)
  for (let i = L - 1; i >= cut; i--) line[i] -= line[i - cut] * 0.9
  for (const x of line) mean += x / L
  for (let i = 0; i < L; i++) line[i] -= mean
  let prev = 0,
    ax = 0,
    ay = 0
  for (let i = 0, j = 0; i < o.length; i++) {
    const x = line[j],
      y = r * ((1 - s) * x + s * prev)
    o[i] = x
    prev = x
    ay = c * y + ax - c * ay
    ax = y
    line[j] = ay
    j = j + 1 === L ? 0 : j + 1
  }
  hiss(o, 0, 0.02, 3400, 1300, nail, 0.9)
  ping(o, 0, 0.09, 230, 190, nail * 0.35)
  return { o }
}
// Harmonic weights shaped by fixed body resonances: [centre, width, gain].
const body = (tilt, base, ...p) => (k, f) =>
  k ** -tilt * p.reduce((s, [c, w, a]) => s + a / (1 + ((f - c) / w) ** 2), base)
// Sustained voice. The loop holds whole cycles of both pitch and vibrato.
function tone(f, { h, vib = 0.2, rate = 5.3, att = 0.06, air = 0, band = 2500, open = 0.08, scoop = 0, sing = [0], cyc = 5, stac = 0 }) {
  const cycles = Math.round((f * cyc) / rate),
    S = Math.round((cycles / f) * SR),
    pre = 0.42,
    a0 = (pre * SR) | 0,
    n = stac ? (stac * 4 * SR) | 0 : a0 + S,
    o = new Float32Array(n),
    T = new Float32Array(2049),
    base = (cycles * SR) / S,
    K = Math.min(34, Math.floor((SR * 0.45) / base))
  for (let k = 1; k <= K; k++) {
    const a = h(k, k * base)
    if (a > 0.002) for (let i = 0; i <= 2048; i++) T[i] += a * Math.sin(TAU * ((k * i) / 2048 + k * k * 0.13))
  }
  for (const s of sing) {
    const w = ((cycles + s) / S) * 2048
    let ph = rnd() * 2048,
      dw = w
    for (let i = 0; i < n; i++) {
      if (!(i & 15)) {
        const x = i / SR,
          dep = vib * 0.0578 * clamp((x - 0.13) / 0.24)
        dw = w * (1 + dep * Math.sin((TAU * cyc * (i + 8 - a0)) / S + s * 1.7) + scoop * Math.exp(-x / 0.035))
      }
      ph += dw
      while (ph >= 2048) ph -= 2048
      const j = ph | 0
      o[i] += T[j] + (T[j + 1] - T[j]) * (ph - j)
    }
  }
  const g = 2 * Math.sin(Math.PI * Math.min(0.18, band / SR))
  let y = 0,
    lo = 0,
    bp = 0
  for (let i = 0; i < n; i++) {
    const x = i / SR
    y += (o[i] / sing.length - y) * Math.min(1, 0.06 + x / open)
    lo += g * bp
    bp += g * (rnd() * 2 - 1 - lo - bp * 0.8)
    o[i] = (y + bp * air * (1 + 1.6 * Math.exp(-x / 0.06))) * (1 - Math.exp((-3 * x) / att)) * (stac ? Math.exp(-x / stac) : 1)
  }
  if (stac) return { o }
  const X = 1200
  for (let i = 0; i < X; i++) o[n - X + i] = o[n - X + i] * (1 - i / X) + (o[a0 - X + i] * i) / X
  return { o, loop: [a0, n] }
}
const voices = {
  pipa: (f) => pluck(f, 0.95, 0.9, 1.25, 0.12, 0.35),
  sanxian: (f) => pluck(f, 0.6, 0.68, 0.55, 0.2, 0.55),
  zheng: (f) => pluck(f, 1.7, 0.8, 3.2, 0.17, 0.18),
  guqin: (f) => pluck(f, 2.4, 0.4, 4.4, 0.28, 0.08),
  erhu: (f) => tone(f, { h: body(0.85, 0.2, [480, 170, 1], [1150, 300, 0.9], [2700, 700, 0.5]), vib: 0.34, att: 0.07, air: 0.04, scoop: -0.025 }),
  banhu: (f) => tone(f, { h: body(0.6, 0.16, [900, 260, 1], [1850, 420, 1], [3500, 700, 0.6]), vib: 0.27, rate: 5.9, att: 0.04, air: 0.05, scoop: -0.03 }),
  suona: (f) => tone(f, { h: body(0.5, 0.13, [1250, 460, 1], [2800, 700, 0.8], [4200, 800, 0.25]), vib: 0.17, rate: 5.6, att: 0.035, air: 0.025, open: 0.05, scoop: -0.035 }),
  dizi: (f) => tone(f, { h: (k, x) => [0, 1, 0.62, 0.36, 0.2, 0.17, 0.14, 0.1, 0.07][k] || 0.03 / (1 + x / 5000), vib: 0.16, rate: 5, att: 0.045, air: 0.09, band: 3200, scoop: 0.012 }),
  xiao: (f) => tone(f, { h: (k) => [0, 1, 0.24, 0.13, 0.04, 0.02][k] || 0, vib: 0.2, rate: 4.4, cyc: 4, att: 0.1, air: 0.13, band: f * 2.1, scoop: -0.012 }),
  choir: (f) => tone(f, { h: body(0.75, 0.03, [650, 120, 1], [1080, 140, 0.55], [2600, 300, 0.2]), vib: 0.16, rate: 4.8, cyc: 8, sing: [-1, 0, 1], att: 0.3, air: 0.02, band: 1900, open: 0.35 }),
  strings: (f) => tone(f, { h: body(0.95, 0.3, [320, 200, 0.6], [900, 500, 0.4]), vib: 0.14, rate: 5.1, cyc: 8, sing: [-1, 0, 1], att: 0.22, air: 0.015, open: 0.25 }),
  horn: (f) => tone(f, { h: body(0.75, 0.2, [420, 260, 1], [1050, 420, 0.6]), vib: 0.05, sing: [0, 1], att: 0.09, air: 0.015, open: 0.22, scoop: -0.05 }),
  cello: (f) => tone(f, { h: body(0.8, 0.3, [280, 180, 0.8], [900, 500, 0.6]), att: 0.012, air: 0.05, band: 1500, open: 0.012, sing: [0, 1], stac: 0.14 }),
  bell: (f) => {
    const o = new Float32Array((2.1 * SR) | 0)
    ;[1, 2, 2.41, 3.01, 4.52, 5.4].forEach((r, i) => ping(o, 0, 2.1 / (1 + i * 0.55), f * r, f * r, [1, 0.5, 0.3, 0.26, 0.16, 0.1][i]))
    hiss(o, 0, 0.02, 3800, 2600, 0.12)
    return { o }
  },
}

// ---- Percussion and battle sounds: [seconds, draw] ------------------------
const kit = {
  dagu: [1.1, (o) => { ping(o, 0, 1.05, 112, 52, 1, 0.045); ping(o, 0, 0.5, 150, 111, 0.36); ping(o, 0, 0.3, 190, 160, 0.24); hiss(o, 0, 0.05, 1500, 300, 0.7); hiss(o, 0, 0.5, 170, 70, 0.5, 0.9); drive(o, 1.5) }],
  tang: [0.5, (o) => { ping(o, 0, 0.45, 215, 132, 1, 0.03); ping(o, 0, 0.25, 330, 270, 0.4); hiss(o, 0, 0.04, 2300, 700, 0.6); drive(o, 1.3) }],
  yao: [0.26, (o) => { ping(o, 0, 0.22, 380, 246, 1, 0.02); ping(o, 0, 0.12, 610, 520, 0.4); hiss(o, 0, 0.035, 3200, 1100, 0.8) }],
  rim: [0.09, (o) => { metal(o, 0, 0.075, 0.8, [742, 1168, 1910]); hiss(o, 0, 0.03, 3600, 2200, 0.5) }],
  muyu: [0.16, (o) => { ping(o, 0, 0.14, 700, 625, 1, 0.01); ping(o, 0, 0.08, 1040, 985, 0.5, 0.01); hiss(o, 0, 0.012, 2400, 1500, 0.4) }],
  bang: [0.14, (o) => { metal(o, 0, 0.12, 1, [1252, 1893, 2610]); hiss(o, 0, 0.01, 4200, 3000, 0.7) }],
  bo: [1.3, (o) => { hiss(o, 0, 1.25, 5200, 4300, 1, 0.8, 0.003, 4.2); metal(o, 0, 1, 0.13, [2103, 2891, 3423, 4137, 4702, 5563, 6318, 7057]) }],
  luo: [2.6, (o) => { [92, 141, 187, 263, 349, 462, 583, 771, 1036].forEach((f, i) => ping(o, 0, 2.5 / (1 + i * 0.13), f, f, 0.7 / (1 + i * 0.2), 0.2, 0.004 + i * 0.022)); hiss(o, 0, 1.3, 1500, 3100, 0.28, 0.8, 0.12, 4) }],
  xluo: [0.6, (o) => { ping(o, 0, 0.55, 596, 688, 1, 0.09); ping(o, 0, 0.4, 1130, 1255, 0.5, 0.09); ping(o, 0, 0.25, 1990, 2150, 0.3, 0.06); hiss(o, 0, 0.03, 4000, 3000, 0.4) }],
  ling: [0.9, (o) => metal(o, 0, 0.9, 0.7, [2637, 3989, 5321, 6907])],
  armor: [0.2, (o) => { hiss(o, 0, 0.12, 5400, 3900, 0.8, 1.2); for (let i = 0; i < 7; i++) { const f = 2600 + rnd() * 5200; ping(o, rnd() * 0.07, 0.09, f, f, 0.22) } }],
  heart: [0.55, (o) => { ping(o, 0, 0.2, 76, 43, 1, 0.03); ping(o, 0.2, 0.24, 66, 39, 0.75, 0.03) }],
  boom: [1.7, (o) => { ping(o, 0, 1.6, 96, 31, 1, 0.09); hiss(o, 0, 1.1, 210, 55, 0.9, 0.8, 0.004, 4); drive(o, 1.4) }],
  air: [0.3, (o) => hiss(o, 0, 0.28, 520, 3100, 1, 1.5, 0.1, 4)],
  sweep: [0.46, (o) => { hiss(o, 0, 0.44, 230, 1900, 1, 1.3, 0.17, 4); hiss(o, 0.06, 0.3, 1500, 4600, 0.4, 2.2, 0.1, 4) }],
  dash: [0.36, (o) => { hiss(o, 0, 0.34, 1500, 330, 1, 0.9, 0.04, 3.5); for (let i = 0; i < o.length; i++) o[i] *= 0.65 + 0.35 * Math.sin((TAU * 27 * i) / SR) }],
  slash: [0.3, (o) => { hiss(o, 0, 0.1, 4600, 900, 1, 0.9, 0.001, 4); hiss(o, 0.012, 0.18, 1300 + 500 * rnd(), 240, 0.9, 0.9); ping(o, 0, 0.13, 190, 66, 0.55); metal(o, 0, 0.2, 0.13, [2300 + 260 * rnd(), 3190, 4510]) }],
  smash: [0.75, (o) => { ping(o, 0, 0.55, 168, 41, 1, 0.045); hiss(o, 0, 0.3, 2600, 190, 1.1, 0.8, 0.001, 4.5); hiss(o, 0.05, 0.5, 420, 90, 0.7, 0.8); metal(o, 0, 0.34, 0.1, [1730, 2570 + 200 * rnd(), 3820]); drive(o, 1.7) }],
  clang: [0.8, (o) => { hiss(o, 0, 0.03, 5000, 2600, 0.8); metal(o, 0, 0.75, 0.6, [1243, 1877, 2641, 3406, 4733]); ping(o, 0, 0.08, 240, 120, 0.4) }],
  steel: [0.7, (o) => { metal(o, 0, 0.7, 0.8, [880, 1764, 2650, 3702]); hiss(o, 0, 0.012, 5000, 3600, 0.3) }],
  thud: [0.26, (o) => { ping(o, 0, 0.17, 122, 49, 1, 0.025); hiss(o, 0, 0.14, 760, 170, 0.9, 0.8); hiss(o, 0.03, 0.12, 4200, 2600, 0.16) }],
  crack: [0.4, (o) => { for (const [t, f] of [[0, 470], [0.028, 820], [0.075, 610]]) { ping(o, t, 0.1, f * 1.15, f, 0.6, 0.012); hiss(o, t, 0.08, 2900, 620, 0.9) } ping(o, 0, 0.16, 170, 80, 0.6) }],
  crash: [1.9, (o) => { ping(o, 0, 1, 104, 36, 1, 0.07); hiss(o, 0, 1.4, 620, 80, 1, 0.8, 0.004, 4); for (let i = 0; i < 16; i++) { const t = 1.3 * rnd() ** 1.6, f = 280 + 700 * rnd(); ping(o, t, 0.1, f * 1.2, f, 0.34, 0.012); hiss(o, t, 0.07, 2600, 700, 0.42) } drive(o, 1.4) }],
  blast: [1.6, (o) => { ping(o, 0, 1.1, 126, 33, 1, 0.07); hiss(o, 0, 1.3, 1700, 95, 1.2, 0.7, 0.003, 4.6); for (let i = 0; i < 14; i++) hiss(o, 0.12 + 1.1 * rnd(), 0.03, 3800, 1800, 0.25, 1.5); drive(o, 1.6) }],
  arrows: [0.95, (o) => { for (let i = 0; i < 9; i++) hiss(o, 0.5 * rnd(), 0.4, 3600 + 900 * rnd(), 1500, 0.5, 9, 0.06, 3) }],
  hoof: [0.14, (o) => { ping(o, 0, 0.08, 250, 104, 1, 0.012); hiss(o, 0, 0.06, 1100, 380, 0.8) }],
  step: [0.12, (o) => { hiss(o, 0, 0.1, 620, 210, 1, 0.9, 0.008); ping(o, 0, 0.05, 110, 70, 0.4) }],
  crunch: [0.16, (o) => { for (let i = 0; i < 9; i++) hiss(o, i * 0.012, 0.03, 2700 - 130 * i, 1500, 0.6, 1.3) }],
  neigh: [1, (o) => { let ph = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, f = 640 + 520 * Math.sin(Math.min(1, t * 2.6) * 2.4) + 58 * Math.sin(TAU * 13 * t); ph += f / SR; o[i] = ((ph % 1) * 2 - 1) * Math.min(1, t * 22) * Math.exp(-3 * t) * (0.55 + 0.45 * Math.sin(TAU * 26 * t)) } let y = 0; for (let i = 0; i < o.length; i++) o[i] = y += (o[i] - y) * 0.42; hiss(o, 0.1, 0.8, 2300, 900, 0.3, 1, 0.1) }],
  tick: [0.07, (o) => { metal(o, 0, 0.05, 0.7, [1420, 2160]); hiss(o, 0, 0.02, 2600, 1600, 0.6) }],
  seal: [0.3, (o) => { ping(o, 0, 0.2, 180, 74, 1, 0.02); hiss(o, 0, 0.06, 1500, 380, 0.7) }],
  page: [0.42, (o) => { hiss(o, 0, 0.24, 2300, 4200, 0.8, 1, 0.07, 3); hiss(o, 0.17, 0.22, 3700, 1700, 0.6, 1, 0.05, 3) }],
  glint: [0.6, (o) => metal(o, 0, 0.55, 0.7, [2637, 3951, 5274, 7040])],
  riser: [0.86, (o) => { let ph = 0; for (let i = 0; i < o.length; i++) { const u = i / o.length; ph += (92 * 2.3 ** u) / SR; o[i] = u * u * 0.6 * Math.tanh(3 * Math.sin(TAU * ph)) } hiss(o, 0, 0.84, 260, 3300, 1, 1.6, 0.8, 1) }],
  splash: [1.2, (o) => { hiss(o, 0, 0.9, 2700, 480, 1.1, 0.8, 0.02, 4); hiss(o, 0.02, 0.6, 340, 130, 0.8); for (let i = 0; i < 12; i++) { const f = 480 + 900 * rnd(); ping(o, 0.15 + 0.8 * rnd(), 0.07, f, f * 1.7, 0.16, 0.03) } }],
  thunder: [2.4, (o) => { hiss(o, 0, 0.16, 5200, 1000, 1.3, 0.8, 0.001); for (let i = 0; i < 7; i++) hiss(o, 0.05 + i * 0.13, 1.1, 480 - 40 * i, 60, 0.8 * rnd() + 0.2, 0.8, 0.03, 4); ping(o, 0, 1.7, 88, 30, 0.8, 0.12); drive(o, 1.4) }],
  gust: [1.6, (o) => { hiss(o, 0, 1.5, 260, 1500, 1, 2.4, 0.5, 3.4); hiss(o, 0.1, 1.4, 2300, 700, 0.5, 1.2, 0.4, 3.4) }],
  fire: [1.6, (o) => { hiss(o, 0, 1.4, 170, 950, 1.2, 0.8, 0.16, 3.6); for (let i = 0; i < 32; i++) hiss(o, 1.45 * rnd(), 0.014, 4600, 2300, 0.2 + 0.5 * rnd(), 1.6) }],
  cheer: [1.9, (o) => crowd(o, 34, 1.3)],
}
// Shouts are short vowel tones at speaking pitch, laid over each other.
function crowd(o, count, spread) {
  for (let j = 0; j < count; j++) {
    const at = (rnd() * spread * SR) | 0,
      n = Math.min(o.length - at, ((0.25 + 0.3 * rnd()) * SR) | 0),
      f = 115 + 150 * rnd(),
      a = 500 + 330 * rnd(),
      g = 0.3 + 0.7 * rnd(),
      r = Math.exp((-Math.PI * 130) / SR),
      c1 = 2 * r * Math.cos((TAU * a) / SR),
      c2 = 2 * r * Math.cos((TAU * a * 1.9) / SR)
    let ph = rnd(), p1 = 0, p2 = 0, q1 = 0, q2 = 0
    for (let i = 0; i < n; i++) {
      const u = i / n
      ph += (f * (1 + 0.28 * Math.sin(Math.PI * Math.min(1, u * 1.4)))) / SR
      if (ph >= 1) ph -= 1
      const x = (ph * 2 - 1 + (rnd() - 0.5) * 0.7) * 0.03,
        y = c1 * p1 - r * r * p2 + x,
        z = c2 * q1 - r * r * q2 + x * 0.6
      p2 = p1; p1 = y; q2 = q1; q1 = z
      o[at + i] += (y + z) * g * Math.sin(Math.PI * u)
    }
  }
}
// Beds are seamless loops at half rate: wave(t) gives [centre, q, gain] per band.
const bed = (len, bands, extra) => [
  len + 0.3,
  (o) => {
    const n = (len * SR) | 0
    for (const wave of bands) {
      let lo = 0, bp = 0, f = 0, q = 1, a = 0
      for (let i = 0; i < o.length; i++) {
        if (!(i & 31)) {
          const [c, qq, g] = wave((TAU * i) / n)
          f = 2 * Math.sin(Math.PI * Math.min(0.18, c / SR)); q = qq; a = g
        }
        lo += f * bp
        bp += f * (rnd() * 2 - 1 - lo - bp / q)
        o[i] += bp * a
      }
    }
    extra?.(o)
    const X = o.length - n
    for (let i = 0; i < X; i++) o[i] = o[i] * Math.sqrt(i / X) + o[n + i] * Math.sqrt(1 - i / X)
    return { loop: [0, n] }
  },
]
const { sin } = Math,
  beds = {
    wind: bed(6, [(t) => [330 + 130 * sin(2 * t) + 70 * sin(5 * t), 1.7, 0.7 + 0.25 * sin(3 * t)], (t) => [1500, 1, 0.09 + 0.05 * sin(4 * t)]]),
    snow: bed(6, [(t) => [250 + 80 * sin(2 * t), 1.5, 0.5], (t) => [980 + 230 * sin(t) + 90 * sin(3 * t), 13, 0.26 + 0.16 * sin(2 * t)]]),
    sand: bed(5, [(t) => [1900 + 700 * sin(2 * t), 1, 0.5 + 0.25 * sin(3 * t)], (t) => [300 + 90 * sin(3 * t), 1.8, 0.6]]),
    water: bed(6, [(t) => [420, 1, 0.55 + 0.35 * sin(3 * t)], (t) => [1500 + 400 * sin(3 * t), 1.1, 0.2 + 0.17 * sin(3 * t - 0.8)]], (o) => { for (let i = 0; i < 22; i++) { const f = 360 + 620 * rnd(); ping(o, 5.7 * rnd(), 0.08, f, f * 1.5, 0.1, 0.03) } }),
    blaze: bed(4, [(t) => [160 + 40 * sin(3 * t), 1, 1 + 0.3 * sin(5 * t)]], (o) => { for (let i = 0; i < 120; i++) hiss(o, 4.2 * rnd(), 0.012, 2700, 1500, 0.2 + 1.1 * rnd() ** 3, 1.5) }),
    night: bed(5, [(t) => [260 + 60 * sin(2 * t), 1.4, 0.4]], (o) => { for (let j = 0; j < 9; j++) { const at = 5 * rnd(), f = 2500 + 240 * (j % 3); for (let k = 0; k < 7; k++) ping(o, at + k * 0.045, 0.04, f, f + 1, 0.12, 1, 0.006) } }),
    forest: bed(6, [(t) => [560 + 160 * sin(2 * t), 0.9, 0.4 + 0.2 * sin(3 * t)], () => [2500, 1, 0.08]], (o) => { for (let j = 0; j < 7; j++) { const at = 5.6 * rnd(), f = 1700 + 900 * rnd(); for (let k = 0; k < 3; k++) ping(o, at + k * 0.11, 0.1, f, f * 1.22, 0.1, 0.04, 0.01) } }),
    roar: [4.4, (o) => { crowd(o, 95, 4); const n = 4 * SR; for (let i = 0; i < o.length - n; i++) o[i] += o[n + i]; return { loop: [0, n] } }],
  }

// Bake one named sample. Pitched names carry a MIDI zone: 'erhu@72'.
export function bake(name) {
  const [full, zone] = name.split('@'),
    id = full.replace(/\d$/, '')
  seed = 11
  for (const ch of name) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) | 0
  SR = beds[id] ? 16000 : 32000
  let out
  if (zone) out = voices[id](hz(+zone))
  else {
    const [len, draw] = kit[id] || beds[id],
      o = new Float32Array((len * SR) | 0)
    out = { o, loop: draw(o)?.loop }
  }
  const { o, loop } = out
  let peak = 1e-6
  for (const x of o) peak = Math.max(peak, Math.abs(x))
  for (let i = 0; i < o.length; i++) o[i] *= 0.95 / peak
  if (!loop) for (let i = 0, n = Math.min(200, o.length); i < n; i++) o[o.length - 1 - i] *= i / n
  return { data: o, sr: SR, loop }
}

// ---- Score ----------------------------------------------------------------
// Numbered notation, 1 = key. ' and , shift octaves, :n is length in steps.
// kit rows hold calm / battle / duel patterns. X x o g are falling accents.
const letter = {
  bpm: 66, bar: 16, key: 65, lead: 'xiao', alt: 'guqin', altUp: -12, pad: 'strings', amb: 'night', wet: 0.5,
  fig: ['guqin', '0---2---3---2---'], ost: ['bell', '----------------'],
  A: "3:6 5:2 6:8 | 5:4 3:2 2:2 1:8 | 2:6 3:2 5:4 3:4 | 2:16 | 3:6 5:2 6:4 1':4 | 2':6 1':2 6:4 5:4 | 3:4 5:2 3:2 2:4 1:4 | 6,:16",
  a: '6 1 2 5 4 2 5 6',
  B: "1':8 2':4 3':4 | 2':4 1':4 6:8 | 5:6 6:2 1':4 6:4 | 5:16 | 3:6 5:2 6:4 1':4 | 6:4 5:4 3:8 | 2:4 3:2 2:2 1:4 6,:4 | 1:16",
  b: '4 6 1 5 4 1 2 1',
  kit: { dagu: 'g---------------//', ling: '------------g---//' },
}
export const scores = [
  { // Hulao Pass: suona march
    bpm: 128, bar: 16, key: 65, lead: 'suona', alt: 'pipa', altUp: 0, pad: 'choir', amb: 'wind', wet: 0.24,
    ost: ['cello', '0-00-00-0-00-010'], fig: ['pipa', '----2-42----2454'],
    A: "6:6 5:2 6:4 1':4 | 2':6 1':2 6:8 | 5:4 6:2 5:2 3:4 2:4 | 3:12 5:4 | 6:6 5:2 6:4 1':4 | 2':4 3':4 5':6 3':2 | 2':4 1':2 2':2 3':4 2':2 1':2 | 6:16",
    a: '6 6 1 3 6 2 5 6',
    B: "3':8 2':4 1':4 | 2':6 3':2 2':4 6:4 | 1':8 6:4 5:4 | 6:12 3:4 | 3':6 5':2 3':4 2':4 | 1':4 2':4 3':8 | 2':4 1':4 6:4 5:4 | 6:16",
    b: '4 5 1 6 4 1 5 6',
    kit: { dagu: 'X-----x-X---x---/X--x--x-X--xx-x-/X-xx--x-X-xxX-xx', tang: '/----X--o----X-oo/o-oxX-oxo-oxX-xx', rim: '--o---o---o---o-/--o-o-o---o-o-oo/--o-o-o---o-o-oo', bo: '/x---------------/X-------x-------' },
  },
  { // Changban: gallop in twelve-eight, erhu
    bpm: 138, bar: 12, div: 3, key: 67, lead: 'erhu', alt: 'pipa', altUp: 0, pad: 'strings', amb: 'wind', wet: 0.28,
    ost: ['cello', '0-00-00-00-1'], fig: ['pipa', '--2-24--2-42'],
    A: "6,:3 1:3 2:3 3:3 | 5:5 3:1 2:3 3:3 | 6:6 5:3 3:3 | 2:9 1:1 2:2 | 3:3 5:3 6:3 1':3 | 2':5 1':1 6:3 5:3 | 3:3 5:2 3:1 2:3 1:3 | 6,:12",
    a: '6 3 4 5 1 2 5 6',
    B: "3':9 2':3 | 1':3 6:3 1':6 | 2':6 1':3 6:3 | 5:9 3:3 | 6:6 1':3 6:3 | 5:3 3:3 2:6 | 3:4 2:2 1:3 2:3 | 6,:12",
    b: '4 6 2 5 4 1 5 6',
    kit: { dagu: 'X-----x-----/X--x-xX-----/X-xx--X-xx-x', tang: 'o-og-oo-og-o/x-oo-ox-oo-o/X-oxo-X-oxox', rim: '/---x-----x--/---x-x---x-x', bo: '/x-----------/x-----x-----' },
  },
  { // Red Cliffs: rolling zither under a broad flute, oar drums
    bpm: 96, bar: 16, key: 62, lead: 'dizi', alt: 'suona', altUp: 0, pad: 'choir', amb: 'water', wet: 0.36,
    ost: ['zheng', '0123454321234543'], fig: ['zheng', '----4-----5-----'],
    A: "5:8 6:4 1':4 | 2':10 1':2 2':4 | 3':6 2':2 1':4 6:4 | 5:16 | 6:6 1':2 2':4 3':4 | 5':10 3':2 2':4 | 1':4 2':2 1':2 6:4 1':4 | 5:16",
    a: '5 1 4 5 6 1 2 5',
    B: "5':8 6':4 5':4 | 3':10 2':2 3':4 | 2':6 1':2 6:4 1':4 | 2':16 | 3':8 2':4 1':4 | 6:6 1':2 2':8 | 3':4 2':4 1':4 6:4 | 5:16",
    b: '1 3 4 5 6 2 4 5',
    kit: { dagu: 'X-------x-------/X-----x-x-----x-/X---x-x-X---x-xx', tang: '/----o-o-----o-oo/o-oox-ooo-oox-oo', bang: '--------o-------/----x-------x---/----x-------x-x-', bo: '/o---------------/X---------x-----' },
  },
  { // Hefei ford: seven-eight, plucked lead
    bpm: 152, bar: 14, key: 58, lead: 'pipa', alt: 'dizi', altUp: 12, pad: 'strings', amb: 'water', wet: 0.2,
    ost: ['sanxian', '0-2-0-2-0-2-12'], fig: ['zheng', '----3-----4---'],
    A: "2:4 3:4 5:4 3:2 | 2:4 1:4 6,:6 | 2:4 3:4 5:2 6:2 5:2 | 6:8 5:6 | 1':4 6:4 5:4 6:2 | 5:4 3:4 2:6 | 3:2 5:2 3:2 2:2 1:4 6,:2 | 2:14",
    a: '2 5 2 4 6 5 1 2',
    B: "6:8 5:4 6:2 | 1':8 2':6 | 6:4 5:4 3:6 | 5:8 3:6 | 6:8 1':4 2':2 | 3':8 2':6 | 1':4 6:4 5:4 3:2 | 2:14",
    b: '4 1 6 5 4 1 5 2',
    kit: { dagu: 'X-------x-----/X---x---x---x-/X-x-x-x-X--x-x', rim: 'x-o-x-o-x-o-oo/x-o-x-o-x-ooxo/xoo-xoo-xoooxo', tang: '/--x---x---x--x/--xo--xo--x-xx', muyu: '----o-------o-/----x---o---x-/----x---o---x-' },
  },
  { // Dingjun: woodblocks and a stalking low zither
    bpm: 112, bar: 16, key: 48, swing: 0.16, lead: 'guqin', alt: 'xiao', altUp: 24, pad: 'strings', amb: 'forest', wet: 0.4,
    ost: ['sanxian', '0-----1---0--2--'], fig: ['pipa', '---4-----3----5-'],
    A: "3:3 5:3 3:2 0:4 2:4 | 3:6 0:10 | 3:3 5:3 6:2 0:4 5:4 | 3:2 2:2 3:4 0:8 | 6:3 1':3 6:2 0:4 5:4 | 6:2 5:2 3:4 0:8 | 2:3 3:3 5:2 3:4 2:4 | 3:8 0:8",
    a: '3 3 6 3 4 6 2 3',
    B: "1':4 6:4 5:6 3:2 | 6:8 0:8 | 5:4 3:4 2:6 1:2 | 3:8 0:8 | 3':4 2':4 1':6 6:2 | 2':8 0:8 | 1':4 6:4 5:4 3:4 | 3:16",
    b: '4 6 2 3 1 5 4 3',
    kit: { muyu: 'x--x--x---o-x---/x--xo-x-o-ox--x-/x-ox-ox-oxo-x-ox', rim: '----------o--o--/--o-------o--o--/--o--o----o--oo-', dagu: 'x---------------/X-----o--x------/X--x--x-X--x--x-', tang: '//--x--x---x-x-xx-' },
  },
  { // Yiling: slow burning triple time
    bpm: 108, bar: 12, key: 63, lead: 'suona', alt: 'erhu', altUp: 0, pad: 'choir', amb: 'blaze', wet: 0.34,
    ost: ['cello', '0-0-0-0-0-00'], fig: ['zheng', '--2-3-4-3-2-'],
    A: "3':8 2':4 | 1':4 2':2 1':2 6:4 | 5:8 6:4 | 3:12 | 6:8 1':4 | 2':4 3':2 2':2 1':4 | 6:4 5:4 3:4 | 6:12",
    a: '6 4 1 3 6 2 5 6',
    B: "6':8 5':4 | 3':8 2':4 | 3':4 5':2 3':2 2':4 | 1':8 6:4 | 4':8 3':4 | 2':4 1':4 6:4 | #5:8 7:4 | 6:12",
    b: '4 1 5 6 2 4 #3 6',
    kit: { dagu: 'X-----------/X-----x-x---/X---x-x-X-xx', tang: '/----x---x-oo/o-oox-oox-xx', luo: 'o-----------/x-----------/x-----------', bo: '//x-------x---' },
  },
  { // Wuchao: a night-watch clapper over a muted pulse
    bpm: 132, bar: 16, key: 68, lead: 'xiao', alt: 'erhu', altUp: 0, pad: 'strings', amb: 'night', wet: 0.42,
    ost: ['cello', '0-000-000-000-00'], fig: ['pipa', '------4-------3-'],
    A: '0:4 6,:4 1:4 2:4 | 3:12 2:4 | 1:6 2:2 6,:8 | 0:16 | 0:4 6,:4 1:4 3:4 | 5:12 3:4 | 2:6 3:2 2:4 1:4 | 6,:16',
    a: '6 6 4 6 6 1 2 6',
    B: "6:12 5:4 | 3:8 5:4 6:4 | 1':12 6:4 | 5:16 | 6:8 1':4 2':4 | 3':8 2':4 1':4 | 6:4 5:4 3:4 2:4 | 3:8 6,:8",
    b: '4 6 1 5 4 1 2 6',
    kit: { bang: 'x-------x---x---/x-------x---x---/x---x---x---x-x-', dagu: 'x---------x-----/X-----x---x-----/X--x--X---x--x--', armor: '--g---g---g---g-/o-oxo-oxo-oxo-ox/o-oxo-oxo-oxo-ox', tang: '/----X-------X---/x---X--x----X-xx' },
  },
  { // Tong Pass: northwestern bitter scale, waist drums and cymbals
    bpm: 144, bar: 16, key: 62, flat: 1, lead: 'banhu', alt: 'suona', altUp: 0, pad: 'strings', amb: 'sand', wet: 0.16,
    ost: ['sanxian', '0-0200020-020012'], fig: ['pipa', '--2---3---2---4-'],
    A: "5:4 1':4 2':6 4':2 | 5':8 4':4 2':4 | 1':2 2':2 1':2 b7:2 5:8 | 0:4 5:4 b7:4 1':4 | 2':6 4':2 2':4 1':4 | b7:4 1':2 b7:2 5:4 4:4 | 5:2 b7:2 1':4 b7:2 5:2 4:2 2:2 | 5:16",
    a: '5 5 1 5 1 b7 4 5',
    B: "5':12 4':4 | 5':4 b7':4 5':4 4':4 | 2':4 4':2 2':2 1':4 b7:4 | 1':16 | 2':8 4':4 5':4 | 4':4 2':4 1':4 b7:4 | 5:4 b7:2 1':2 2':2 1':2 b7:4 | 5:16",
    b: '1 5 b7 1 5 4 b7 5',
    kit: { yao: 'x-ooX-oox-oxX-x-/X-ooX-ooxoxoX-xx/XxooXxooXxxoXxxx', dagu: 'X-------X-------/X---X---X---X---/X-x-X-x-X-x-XxXx', bo: '----o-------o---/----x-------x---/x---x---x---x---', xluo: '/------------x---/----x-------x-x-' },
  },
  { // Qishan: bells, choir and long erhu lines
    bpm: 80, bar: 16, key: 66, lead: 'erhu', alt: 'xiao', altUp: 0, pad: 'choir', amb: 'snow', wet: 0.55,
    ost: ['bell', '0---2---4---3---'], fig: ['zheng', '--3---5---4---3-'],
    A: "6:8 5:4 3:4 | 5:12 6:4 | 1':8 2':4 1':4 | 6:16 | 3':8 2':4 1':4 | 2':6 1':2 6:8 | 5:4 6:4 3:4 2:4 | 3:16",
    a: '6 1 4 6 4 2 5 3',
    B: "2':8 3':4 5':4 | 3':12 2':4 | 1':4 2':4 6:8 | 5:12 3:4 | 6:8 1':4 2':4 | 3':6 2':2 1':4 6:4 | 5:4 3:4 5:4 7:4 | 6:16",
    b: '2 1 4 5 6 4 5 6',
    kit: { dagu: 'X---------x-----/X-----x---x-----/X--x--x-X--x--xx', ling: 'x---o---x---o---/x---o---x---o---/x---o---x---o---', rim: '/----o--o----o-oo/----o--o--o-o-oo', tang: '//----x-oo--x-x-oo' },
  },
  { // Wuzhang Plains: the letter returns at full strength
    bpm: 112, bar: 16, key: 65, lead: 'erhu', alt: 'suona', altUp: 0, pad: 'choir', amb: 'wind', wet: 0.38,
    ost: ['cello', '0-00-02-0-00-212'], fig: ['zheng', '0-2-3-4-5-4-3-2-'],
    A: "3:6 5:2 6:8 | 5:4 3:2 2:2 1:8 | 2:6 3:2 5:4 3:4 | 2:12 3:4 | 6:6 5:2 6:4 1':4 | 2':4 3':4 5':8 | 3':4 2':2 1':2 2':4 6:4 | 6:16",
    a: '6 1 2 5 4 1 5 6',
    B: "3':8 2':4 1':4 | 5':12 3':4 | 2':6 3':2 2':4 1':4 | 6:16 | 1':8 2':4 3':4 | 5':4 6':4 5':4 3':4 | 2':4 3':2 2':2 1':4 6:4 | 1':16",
    b: '4 1 5 6 4 1 5 1',
    kit: { dagu: 'X-------x---x---/X-x---x-X---x-x-/X-xxX-x-X-xxXxxx', tang: '/----x--x----x-oo/oxooXxoooxooXxxx', rim: '--o---o---o---o-/--o-o-o---o-o-oo/', luo: '/o---------------/x---------------', bo: '/x---------------/X-------x---x---' },
  },
]
const DEG = [0, 0, 2, 4, 5, 7, 9, 11],
  plucked = { pipa: 1, sanxian: 1, zheng: 1, guqin: 1, bell: 1, cello: 1 },
  gain = { suona: 0.2, erhu: 0.34, banhu: 0.24, dizi: 0.3, xiao: 0.42, pipa: 0.42, guqin: 0.55, zheng: 0.34, sanxian: 0.3, cello: 0.26, bell: 0.16, choir: 0.12, strings: 0.11, horn: 0.2 },
  loud = { dagu: 0.62, tang: 0.36, yao: 0.36, rim: 0.15, muyu: 0.24, bang: 0.18, bo: 0.14, luo: 0.24, xluo: 0.16, ling: 0.05, armor: 0.1 },
  accent = { X: 1, x: 0.72, o: 0.46, g: 0.3 },
  semi = (a, d, flat) => DEG[d] + (a === '#' ? 1 : a === 'b' ? -1 : 0) - (flat && +d === 7 && !a ? 1 : 0)
export function read(line, flat) {
  const out = []
  let at = 0
  for (const w of line.split(/[\s|]+/)) {
    const [, a, d, oct, n] = w.match(/^([b#]?)(\d)([',]*):(\d+)$/)
    if (+d) {
      let s = semi(a, d, flat)
      for (const o of oct) s += o === "'" ? 12 : -12
      out[at] = [s, +n]
    }
    at += +n
  }
  out.length = at
  return out
}
const chords = (line, flat) => line.split(' ').map((w) => {
  const d = +w.at(-1), s = semi(w.length > 1 ? w[0] : '', d, flat)
  // '#3' marks the raised third of the minor-key dominant, on the plain root.
  if (w === '#3') return [DEG[3], 4]
  return [s, flat || w.length > 1 ? 7 : (DEG[((d + 1) % 7) + 1] - DEG[d] + 12) % 12]
})
const fold = (m, low) => low + ((((m - low) % 12) + 12) % 12),
  forms = { menu: 'iABr', after: 'A', war: 'iAABrBA', duel: 'BArBA' },
  LIMIT = 14e6,
  SOUNDS = ['slash0', 'slash1', 'slash2', 'air', 'sweep', 'smash', 'boom', 'steel', 'thud', 'armor', 'dash', 'clang', 'riser', 'glint', 'tick', 'seal', 'crack', 'hoof', 'step', 'luo', 'cheer', 'crash', 'arrows', 'blast', 'neigh']

export class Drums {
  constructor(book) {
    this.book = book
    this.muted = new URLSearchParams(globalThis.location?.search || '').has('mute')
    this.samples = new Map()
    this.bytes = 0
    this.voices = { hits: [], notes: [] }
    this.last = {}
    this.held = {}
    this.decks = []
    this.beds = []
    this.queue = []
    this.spare = []
    this.at = this.heat = this.push = this.look = this.alt = 0
    this.level = 1
    this.scene = ''
  }
  get volume() {
    const v = this.book.sound === false ? 0 : (this.book.volume ?? 1)
    return clamp(Number.isFinite(+v) ? +v : 1)
  }
  start() {
    if (this.muted || !globalThis.window?.AudioContext) return
    if (this.c) {
      if (this.c.state === 'suspended') this.c.resume()
      return
    }
    const c = (this.c = new window.AudioContext()),
      node = (v = 1) => {
        const n = c.createGain()
        n.gain.value = v
        return n
      }
    this.bus = node()
    this.out = node(this.volume ** 2)
    this.music = node(0.42)
    this.sfx = node(0.55)
    this.duck = node()
    this.wet = node(0.3)
    this.tone = c.createBiquadFilter()
    this.tone.type = 'lowpass'
    this.tone.frequency.value = 15000
    const limit = c.createDynamicsCompressor(),
      set = { threshold: -13, knee: 10, ratio: 5, attack: 0.004, release: 0.18 }
    for (const k in set) limit[k].value = set[k]
    const shape = c.createWaveShaper(),
      curve = new Float32Array(1025)
    for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 1.25) / Math.tanh(1.25)
    shape.curve = curve
    // A short valley: early slap, then a tail that loses its treble.
    const room = c.createConvolver(),
      n = (c.sampleRate * 1.9) | 0,
      ir = c.createBuffer(2, n, c.sampleRate)
    seed = 99
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k)
      let y = 0
      for (let i = 0; i < n; i++) {
        const u = i / n
        y += (rnd() * 2 - 1 - y) * (0.75 - 0.6 * u)
        d[i] = y * Math.exp(-6.2 * u) * Math.min(1, i / 260)
      }
    }
    room.buffer = ir
    this.music.connect(this.tone).connect(this.duck).connect(this.bus)
    this.duck.connect(this.wet).connect(room).connect(this.bus)
    const send = node(0.13)
    this.sfx.connect(this.bus)
    this.sfx.connect(send).connect(room)
    this.bus.connect(limit).connect(shape).connect(this.out).connect(c.destination)
    this.spare = [...SOUNDS]
    if (!this.watch && globalThis.document?.addEventListener) {
      this.watch = () => {
        if (document.hidden && this.c.state === 'running') this.c.suspend()
        else if (!document.hidden && this.c.state === 'suspended') this.c.resume()
      }
      document.addEventListener('visibilitychange', this.watch)
    }
  }
  sample(name) {
    let s = this.samples.get(name)
    if (s) return s
    const { data, sr, loop } = bake(name),
      buffer = this.c.createBuffer(1, data.length, sr)
    buffer.getChannelData(0).set(data)
    s = { buffer, loop: loop && loop.map((i) => i / sr), bytes: data.length * 4 }
    this.bytes += s.bytes
    this.samples.set(name, s)
    return s
  }
  // One voice: sample -> gain (-> pan) -> destination. Returns false when full.
  fire(name, t, vol, { rate = 1, from = 1, pan = 0, len = 0, rel = 0.06, out = this.sfx, cap = 40 } = {}) {
    const c = this.c,
      now = c.currentTime
    if (!(vol > 0.002)) return false
    const kind = out === this.sfx ? 'hits' : 'notes',
      pool = (this.voices[kind] = this.voices[kind].filter((end) => end > now))
    if (pool.length >= cap) return false
    const s = this.sample(name),
      src = c.createBufferSource(),
      amp = c.createGain(),
      full = s.buffer.duration / rate,
      hold = s.loop ? len || full : len ? Math.min(len, full) : full,
      end = t + hold + (len ? rel : 0)
    src.buffer = s.buffer
    if (s.loop) {
      src.loop = true
      src.loopStart = s.loop[0]
      src.loopEnd = s.loop[1]
    }
    src.playbackRate.setValueAtTime(rate * from, t)
    if (from !== 1) src.playbackRate.exponentialRampToValueAtTime(rate, t + 0.075)
    amp.gain.setValueAtTime(vol, t)
    if (len) {
      amp.gain.setValueAtTime(vol, t + hold)
      amp.gain.linearRampToValueAtTime(0, end)
    }
    src.connect(amp)
    let tail = amp
    if (Math.abs(pan) > 0.04 && c.createStereoPanner) {
      tail = c.createStereoPanner()
      tail.pan.value = clamp(pan, -1, 1)
      amp.connect(tail)
    }
    tail.connect(out)
    src.onended = () => {
      src.disconnect()
      amp.disconnect()
      tail.disconnect()
    }
    src.start(t)
    src.stop(end + 0.01)
    pool.push(end)
    return true
  }
  // Glide a parameter only when its target has really moved.
  set(key, param, v, tc = 0.08) {
    if (Math.abs(v - (this.held[key] ?? -1)) <= Math.abs(v) * 0.03) return
    this.held[key] = v
    param.setTargetAtTime(v, this.c.currentTime, tc)
  }
  dip(depth, hold) {
    const t = this.c.currentTime,
      g = this.duck.gain
    if (t < (this.dipped || 0) && depth <= this.depth) return
    this.dipped = t + hold
    this.depth = depth
    g.cancelScheduledValues(t)
    g.setTargetAtTime(1 - depth, t, 0.018)
    g.setTargetAtTime(1, t + hold, 0.3)
  }
  // Pitched note from the nearest four-semitone zone.
  sing(inst, m, t, len, vel, opt = {}) {
    const zone = Math.round(m / 4) * 4,
      long = !plucked[inst]
    return this.fire(inst + '@' + zone, t, vel * gain[inst], { out: this.deck, rate: up(m - zone), len: long ? len : 0, rel: long ? 0.11 : 0.06, cap: 72, ...opt })
  }

  // ---- Conductor ----
  enter(scene, id, score, key, delay) {
    const c = this.c,
      now = c.currentTime
    if (this.deck) {
      this.deck.gain.cancelScheduledValues(now)
      this.deck.gain.setTargetAtTime(0, now, scene === 'war' ? 0.16 : 0.3)
      this.decks.push([this.deck, now + 3])
    }
    this.deck = c.createGain()
    this.deck.gain.value = this.held.deck = scene === 'war' ? 1 : 1.7
    this.deck.connect(this.music)
    const line = { A: read(score.A, score.flat), B: read(score.B, score.flat) },
      root = { A: chords(score.a, score.flat), B: chords(score.b, score.flat) },
      rows = Object.entries(score.kit).map(([k, v]) => [k, v.split('/')])
    this.score = { ...score, key, line, root, rows }
    this.scale = score.flat ? [0, 2, 5, 7, 10] : [0, 2, 4, 7, 9]
    this.form = scene === 'war' ? 'war' : scene
    this.part = this.n = this.turn = 0
    this.at = now + delay
    this.prev = null
    // Bake the parts in advance, a few per frame, so the first bar is smooth.
    const need = new Set(rows.map(([k]) => k)),
      zone = (inst, m) => need.add(inst + '@' + Math.round(m / 4) * 4)
    for (const s of 'AB') {
      for (const n of line[s]) if (n) {
        zone(this.leader(score), key + n[0])
        if (scene === 'war') zone(score.alt, key + n[0] + score.altUp)
      }
      for (const [r, third] of root[s]) for (const x of this.stack(r, third)) {
        zone(score.pad, fold(key + r, 48) + (x < 13 ? x : 0))
        zone(score.fig[0], fold(key + r, 55) + x - (scene === 'war' ? 0 : 12))
        if (scene === 'war') zone(score.ost[0], this.low(score.ost[0], key + r) + x)
      }
    }
    if (this.bytes > LIMIT)
      for (const [name, s] of this.samples)
        if (!need.has(name) && (name.includes('@') || beds[name]) && this.bytes > LIMIT * 0.6) {
          this.samples.delete(name)
          this.bytes -= s.bytes
        }
    this.queue = [...need].filter((k) => !this.samples.has(k))
    this.wash(scene, score.amb)
    this.set('wet', this.wet.gain, score.wet, 0.4)
  }
  wash(scene, amb) {
    const now = this.c.currentTime
    for (const b of this.beds) {
      b.amp.gain.setTargetAtTime(0, now, 0.4)
      b.src.stop(now + 2.5)
    }
    this.beds = []
    if (!amb) return
    for (const name of scene === 'war' ? [amb, 'roar'] : [amb]) {
      const s = this.sample(name),
        src = this.c.createBufferSource(),
        amp = this.c.createGain()
      src.buffer = s.buffer
      src.loop = true
      src.loopStart = s.loop[0]
      src.loopEnd = s.loop[1]
      amp.gain.value = 0
      src.connect(amp).connect(this.sfx)
      src.onended = () => {
        src.disconnect()
        amp.disconnect()
      }
      src.start(now)
      this.beds.push({ name, src, amp })
      delete this.held['bed' + name]
    }
  }
  // The muster screen lends each general a different solo instrument.
  leader(score) {
    return this.scene === 'menu' ? ['dizi', 'suona', 'pipa', 'banhu', 'xiao', 'erhu'][this.g?.hero] || 'xiao' : score.lead
  }
  low = (inst, m) => fold(m, { cello: 36, sanxian: 43, zheng: 50, bell: 67 }[inst] || 48)
  stack = (r, third) => [0, 7, 12, third === 7 ? 14 : 12 + third, 19, 24]
  sense(g, now) {
    if (now < this.look) return
    this.look = now + 0.2
    const p = g.p,
      b = g.boss
    let near = 0
    for (const m of g.men || []) if (!m.side && m.hp > 0 && (m.x - p.x) ** 2 + (m.z - p.z) ** 2 < 196) near++
    const hp = p.hp / p.max,
      duel = !!b?.live,
      want = 0.2 + Math.min(0.26, near / 260) + Math.min(0.2, (g.streak || 0) / 500) + (duel ? 0.36 : 0) + (duel && b.hp < b.max * 0.5 ? 0.2 : 0) + (1 - hp) * 0.12
    this.heat += (want - this.heat) * (want > this.heat ? 0.14 : 0.05)
    this.near = near
    this.duel = duel
    this.rage = duel && b.hp < b.max * 0.5
    this.danger = hp < 0.3 || g.morale < 22
    this.level = this.heat < 0.33 ? 1 : this.heat < 0.52 ? 2 : this.heat < 0.76 ? 3 : 4
    if (p.energy >= 100 && !this.ready) this.chime([0, 2, 4], 'bell', 0.09, 0.8)
    this.ready = p.energy >= 100
  }
  update(g, fight) {
    if (!this.c || !g) return
    const now = this.c.currentTime,
      vol = this.volume
    this.g = g
    this.set('out', this.out.gain, vol * vol, 0.04)
    this.decks = this.decks.filter(([d, end]) => end > now || d.disconnect())
    if (!vol) {
      if (this.scene) {
        this.wash('', '')
        this.deck?.gain.setTargetAtTime(0, now, 0.05)
        this.scene = this.track = ''
      }
      return
    }
    const state = globalThis.G?.state?.(),
      scene = !fight && (state === 'menu' || (!g.time && !g.end)) ? 'menu' : g.end ? 'after' : fight ? 'war' : 'pause',
      id = this.chapter(g)
    this.scene = scene
    if (scene === 'pause') {
      if (this.deck) this.set('deck', this.deck.gain, 0, 0.1)
      for (const b of this.beds) this.set('bed' + b.name, b.amp.gain, 0.03, 0.2)
      return
    }
    const track = scene === 'menu' ? 'menu' : scene + id
    if (track !== this.track) {
      this.track = track
      const score = scene === 'war' ? scores[id] : letter
      this.enter(scene, id, score, scene === 'after' ? fold(scores[id].key, 60) : score.key, scene === 'after' ? 3.4 : 0.15)
    }
    this.set('deck', this.deck.gain, scene === 'war' ? 1 : 1.7, 0.12)
    if (scene === 'war') this.sense(g, now)
    else this.danger = this.duel = this.rage = false
    this.set('tone', this.tone.frequency, this.danger ? 1500 : 15000, 0.3)
    for (const b of this.beds) {
      const v = b.name !== 'roar' ? (scene === 'war' ? 0.13 : 0.075) : this.duel ? 0.09 : clamp((this.near || 0) / 60) * 0.15 + 0.02
      this.set('bed' + b.name, b.amp.gain, Math.round(v * 50) / 50 + 0.004, 0.5)
    }
    const stop = (globalThis.performance?.now() || 0) + 4
    while (this.queue.length || this.spare.length) {
      this.sample((this.queue.length ? this.queue : this.spare).shift())
      if ((globalThis.performance?.now() || 0) > stop) break
    }
    if (this.queue.length) this.at = Math.max(this.at, now + 0.08)
    else {
      if (this.at < now - 0.12) this.at = now + 0.03
      while (this.at < now + 0.16) this.at += this.beat(this.at, scene)
    }
    if (scene === 'war') this.feet(g, now)
  }
  chapter = (g) => (((g.chapter ?? g.map ?? 0) % 10) + 10) % 10 | 0
  // Schedule one sixteenth and return its length.
  beat(t, scene) {
    const q = this.score,
      war = scene === 'war'
    if (war && this.n % q.bar === 0) {
      const form = this.duel ? 'duel' : 'war'
      if (form !== this.form) {
        this.form = form
        this.part = this.n = 0
      }
      this.lv = this.level
    }
    const form = forms[this.form],
      sec = form[this.part % form.length],
      tune = q.line[sec],
      bars = tune ? 8 : sec === 'i' ? 2 : 4,
      n = this.n % q.bar,
      bar = (this.n / q.bar) | 0,
      lv = war ? this.lv : 0,
      div = q.div || 4,
      dt = 60 / (q.bpm * div * (war && this.duel ? (this.rage ? 1.1 : 1.05) : 1)),
      shift = war && this.turn % 3 === 2 ? 2 : 0,
      [r, third] = (q.root[sec] || [q.root.A[0]])[bar % (tune ? 8 : 1)],
      tones = this.stack(r, third),
      key = q.key + shift,
      late = q.swing && n % 2 ? dt * q.swing : 0,
      at = t + late + Math.random() * 0.005,
      feel = 0.9 + Math.random() * 0.16
    // Percussion rows
    const pick = war ? (lv > 3 || this.duel ? 2 : lv > 1 ? 1 : 0) : 0,
      last = bar === bars - 1
    for (const [k, rows] of q.rows) {
      const a = accent[(rows[pick] || '')[n]]
      if (a && !((k === 'luo' || k === 'bo') && bar % 2 && !this.duel)) this.fire(k, at, a * loud[k] * feel * (war ? 0.8 + 0.06 * lv : 1), { out: this.deck, pan: { tang: -0.25, yao: 0.2, rim: 0.4, muyu: -0.4, bang: 0.35, armor: 0.3 }[k] || 0, cap: 72 })
    }
    if (war && last && lv > 1 && n >= q.bar - 6) this.fire('tang', at, 0.1 + 0.05 * (n - q.bar + 6), { out: this.deck, pan: n % 2 ? 0.3 : -0.3, cap: 72, rate: 0.94 + 0.03 * (n % 3) })
    if (war && !this.n && this.turn + this.part) this.fire('bo', at, 0.22, { out: this.deck, cap: 72 })
    // The drummers answer the player's own blows on the next beat.
    if (war && n % div === 0 && this.push > 5) {
      const v = clamp(this.push / 34, 0.25, 1)
      this.fire('dagu', at, 0.5 * v, { out: this.deck, rate: 1.12, cap: 72 })
      this.fire('tang', at + dt * 0.5, 0.36 * v, { out: this.deck, pan: 0.3, cap: 72 })
      if (v > 0.6) this.fire('xluo', at, 0.17 * v, { out: this.deck, pan: -0.3, cap: 72 })
      this.push = 0
    }
    if (this.danger && n % (div * 2) === 0) this.fire('heart', at, 0.6)
    // Accompaniment
    const cell = (inst, row, base, vel, pan) => {
      const d = row[n]
      if (d >= '0' && d <= '5') this.sing(inst, base + tones[d], at, dt, vel * feel * (n % div ? 0.78 : 1), { pan, len: dt * 5, rel: 0.25, cap: 44 })
    }
    if (war) {
      const [inst, row] = q.ost
      cell(inst, this.duel && inst === 'cello' ? row.replaceAll('-', '0') : row, this.low(inst, key + r), 0.62 + 0.1 * lv, -0.15)
      if (lv > 1 || !tune) cell(q.fig[0], q.fig[1], fold(key + r, 55), 0.5, 0.35)
    } else cell(q.fig[0], q.fig[1], fold(key + r, 55) - 12, 0.62, 0.2)
    if (n === 0) {
      const m = fold(key + r, 48),
        len = q.bar * dt * 0.98
      for (const x of [0, 7, third === 7 ? 12 : third + 12]) this.sing(q.pad, m + x, at, len, war ? 0.6 + 0.12 * lv : 0.62, { rel: 0.3, pan: x ? (x - 9) / 12 : 0 })
      if (war && lv > 2) for (const x of [0, 7]) this.sing('horn', fold(key + r, 41) + x, at, len * 0.6, 0.6, { rel: 0.25 })
    }
    // Melody, with the second player joining as the fight grows
    const note = tune?.[this.n]
    if (note) {
      const m = key + note[0],
        len = note[1] * dt
      this.phrase(this.leader(q), m, at, len, dt, war ? 0.72 + 0.09 * lv : 0.8, 0.08)
      if (war && (lv > 2 || (lv > 1 && this.turn % 2)) && note[1] >= 3) this.phrase(q.alt, m + q.altUp, at + 0.012, len, dt, 0.55, -0.3, true)
      this.prev = m
    }
    if (++this.n >= bars * q.bar) {
      this.n = 0
      if (++this.part % form.length === 0) this.turn++
      this.prev = null
    }
    return dt
  }
  // Reeds and bows slide between close notes. The pipa rolls its long ones.
  phrase(inst, m, t, len, dt, vel, pan, second) {
    if (inst === 'pipa' && len > 0.42) {
      const gap = dt > 0.13 ? dt / 2 : dt,
        n = Math.min(24, Math.floor((len * 0.92) / gap))
      for (let i = 0; i < n; i++) this.sing(inst, m, t + i * gap, 0, vel * (i ? 0.42 + 0.3 * Math.sin((Math.PI * i) / n) : 1), { pan })
      return
    }
    const d = this.prev === null || second ? 0 : this.prev - m,
      from = plucked[inst] ? (inst === 'guqin' && len > 0.5 ? up(-1.5) : 1) : d && Math.abs(d) < 6 ? up(d) : 1
    this.sing(inst, m, t, len * 0.96, vel, { pan, from })
  }

  // ---- Battle sounds ----
  // Short signal in the chapter's key. Steps index its five-note scale.
  chime(steps, inst, gap, vel, base = 72, hold = 0.9) {
    if (!this.score) return
    const t = this.c.currentTime + 0.01,
      key = fold(this.score.key, base - 6)
    steps.forEach((s, i) => {
      const end = i === steps.length - 1
      this.sing(inst, key + this.scale[s % 5] + 12 * Math.floor(s / 5), t + i * gap, end ? hold : gap * 0.95, vel, { out: this.sfx, cap: 60 })
    })
  }
  feet(g, now) {
    const p = g.p,
      id = this.chapter(g)
    if (p.ride && p.move > 2) {
      if (now < (this.last.hoof || 0)) return
      const beat = clamp(5.6 / p.move, 0.3, 0.6)
      this.last.hoof = now + beat
      for (const [d, v] of [[0, 0.2], [0.24, 0.15], [0.47, 0.25]]) this.fire('hoof', now + d * beat, v, { rate: 0.9 + Math.random() * 0.2, pan: d - 0.25 })
      return
    }
    const s = Math.floor((p.walk || 0) / Math.PI)
    if (s !== this.foot && p.move > 1 && !p.dodge) this.fire(id === 8 || id === 7 ? 'crunch' : 'step', now, 0.075, { rate: 0.9 + Math.random() * 0.25, pan: s % 2 ? 0.1 : -0.1 })
    this.foot = s
  }
  play(k, e = {}) {
    if (!this.c || !this.volume) return
    const now = this.c.currentTime,
      g = this.g,
      p = g?.p,
      gap = { dust: 0.045, wood: 0.05, bossHit: 0.05, ram: 0.09, hurt: 0.12, impact: 0.07, blood: 9, swing: 0.05 }[k] || 0.03
    if (k === 'blood' || now < (this.last[k] || 0)) return
    this.last[k] = now + gap
    let far = 1,
      pan = 0
    if (p && Number.isFinite(e.x) && Number.isFinite(e.z)) {
      const dx = e.x - p.x,
        dz = e.z - p.z,
        d = Math.hypot(dx, dz)
      far = 1 / (1 + (d / 18) ** 2)
      pan = ((dx * Math.cos(p.yaw || 0) + dz * Math.sin(p.yaw || 0)) / (d + 5)) * 0.8
    }
    const hit = (name, vol, rate = 1, delay = 0) => this.fire(name, now + delay, vol * far, { rate: rate * (0.96 + Math.random() * 0.08), pan, cap: vol > 0.5 ? 60 : 40 }),
      arm = g?.weapon ?? 1,
      weight = [1.15, 1, 0.84][arm] || 1,
      id = g ? this.chapter(g) : 0,
      lead = this.score && this.scene !== 'menu' ? scores[id].lead : 'suona'
    switch (k) {
      case 'swing':
        return hit(e.heavy ? 'sweep' : 'air', e.heavy ? 0.36 : 0.22, weight)
      case 'cut': {
        const n = e.count || 0,
          size = 1 - Math.exp(-n / 7),
          big = e.heavy || e.ult
        if (!n) return hit('air', 0.12, weight * 0.8)
        this.alt = (this.alt + 1) % 3
        hit('slash' + this.alt, 0.4 + 0.2 * size, weight)
        if (n > 2) hit('slash' + ((this.alt + 1) % 3), 0.3 * size, weight * 0.86, 0.034)
        if (n > 4) hit('armor', 0.34 * size, 0.9, 0.02)
        if (big) {
          hit('smash', 0.5 + 0.3 * size, weight)
          if (n > 5) hit('boom', 0.5 * size)
          this.dip(0.18 + 0.2 * size, 0.12)
        }
        // The blade climbs the chapter's scale as the streak grows.
        const s = Math.min(11, ((g?.streak || 0) / 6) | 0)
        if (this.scale) this.fire('steel', now, 0.07 + 0.08 * size, { rate: up(fold(this.score.key, 75) - 81 + this.scale[s % 5] + 12 * ((s / 5) | 0)), pan: 0.12 })
        this.push += n * (big ? 1.6 : 1)
        return
      }
      case 'bossHit':
        this.push += e.guard ? 1 : 4
        if (e.guard) return hit('clang', 0.42, weight)
        hit('smash', 0.5, 1.1 * weight)
        return hit('clang', 0.13, 0.8)
      case 'hurt':
        hit('thud', 0.7, 0.85)
        hit('clang', 0.2, 0.62)
        return this.dip(0.4, 0.2)
      case 'perfect':
        this.chime([2, 4, 7], 'bell', 0.05, 1.5, 78)
        hit('dash', 0.4, 0.7)
        return this.dip(0.6, 0.45)
      case 'dash':
        return hit('dash', 0.36, weight)
      case 'warn':
        // Ends on the 0.83 s strike, so the ear can time the dodge.
        hit('riser', 0.42)
        return hit('luo', 0.16, 1.5)
      case 'glint':
        return this.fire('glint', now, 0.34, { pan })
      case 'slam':
        hit('smash', 0.75, 0.78)
        hit('boom', 0.7)
        return this.dip(0.45, 0.2)
      case 'ult': {
        hit('boom', 0.9)
        hit(['thunder', 'crash', 'fire', 'gust', 'gust', 'splash'][g?.hero] || 'thunder', 0.75, g?.hero === 4 ? 0.8 : 1)
        hit('luo', 0.4, 0.9)
        this.chime([[0, 4, 7], [0, 1, 2], [2, 4, 5], [4, 5, 9], [0, 3, 5], [1, 3, 6]][g?.hero] || [0, 2, 4], lead, 0.1, 1.2, 72, 0.7)
        return this.dip(0.5, 0.9)
      }
      case 'milestone':
        for (let i = 0; i < 6; i++) this.fire('tang', now + i * 0.06, 0.14 + 0.05 * i, { pan: i % 2 ? 0.3 : -0.3 })
        hit('bo', 0.24, 1, 0.37)
        return hit('cheer', 0.3, 1, 0.2)
      case 'post':
        this.chime([0, 2, 3, 5], lead, 0.12, 1.15)
        hit('dagu', 0.7)
        hit('dagu', 0.8, 1, 0.36)
        hit('bo', 0.26, 1, 0.36)
        return this.scene === 'war' && hit('cheer', 0.4, 1, 0.3)
      case 'duel':
        hit('luo', 0.6, 0.8)
        this.chime([0, 3], 'horn', 0.42, 2.2, 54, 1.4)
        return this.dip(0.6, 1)
      case 'ambush':
      case 'runner':
        this.chime(k === 'ambush' ? [3, 3, 5] : [5, 4, 5], 'horn', 0.19, 1.8, 60, 0.6)
        return hit(k === 'ambush' ? 'arrows' : 'neigh', 0.24)
      case 'win':
        this.chime([0, 1, 2, 3, 4, 5], lead, 0.13, 1.4, 72, 1.8)
        this.chime([0, 0, 0, 0, 0, 0], 'horn', 0.13, 1.6, 54, 1.8)
        hit('luo', 0.5, 1, 0.65)
        hit('dagu', 0.9, 1, 0.65)
        return hit('cheer', 0.55, 1, 0.5)
      case 'lose':
        this.chime([5, 4, 2, 1, 0], 'xiao', 0.34, 1.3, 66, 1.7)
        hit('luo', 0.5, 0.62)
        return hit('boom', 0.5, 0.8)
      case 'break':
        this.push += 6
        if (e.kind === 'stakes') return hit('crack', 0.6)
        hit('crash', 0.9)
        return this.dip(0.4, 0.4)
      case 'wood':
        return hit('crack', 0.34, 1.15 * weight)
      case 'ram':
        this.push += 3
        hit('thud', 0.5)
        return hit('armor', 0.25)
      case 'horse':
        hit('neigh', 0.2)
        return hit('armor', 0.22)
      case 'dust':
        return hit('thud', clamp((e.impact || 6) / 26, 0.1, 0.4), 0.9 + Math.random() * 0.3)
      case 'volley':
        return hit('arrows', 0.4)
      case 'impact':
        hit('blast', 0.62, id === 2 || id === 5 || id === 6 ? 0.9 : 1.1)
        return (id === 2 || id === 3) && hit('splash', 0.34)
      case 'ui':
        return hit('tick', 0.3)
      case 'unlock':
      case 'achieve':
        this.chime([0, 2, 4, 5], 'bell', 0.08, 2, 72)
        return hit('seal', 0.4)
      case 'deny':
        return hit('muyu', 0.3, 0.6)
      case 'horn':
        return this.chime([0, 3], 'horn', 0.4, 2, 54, 1.3)
      default:
        // Any other sample can be requested by its own name.
        if (Object.hasOwn(kit, k)) hit(k, clamp(e.volume ?? 0.45, 0, 1), e.rate || 1)
    }
  }
}
