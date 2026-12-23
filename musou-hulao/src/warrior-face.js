// Portrait sculptor. Millimetres around the line of the eyes, depth is towards the viewer.
// One continuous skin carries nose, lips and mouth cavity. Lids are separate shells that
// slide over the eye. Every expression is sculpted, then blended against the resting mood.
import { THREE as B, sst } from './lib.js'
import { sides, joint, patch, ell, stroke, skinMat, eyeMat, hairMat } from './warrior-sculpt.js'
const { abs, sin, cos, PI, sqrt, pow, exp, min, max, hypot } = Math
const blend = (a, b, t) => a + (b - a) * t
const one = (x) => min(1, max(0, x))
const bell = (x, y = 0) => exp(-x * x - y * y)
const mm = (p) => p.map((x) => x * 0.001)
const ink = 0x211719,
  black = 0x130f14,
  MOUTH = -83
const calm = {
  lid: 0,
  low: 0,
  brow: 0,
  worry: 0,
  raise: 0,
  jaw: 0,
  snarl: 0,
  grin: 0,
  smirk: 0,
  frown: 0,
  grit: 0,
}
// Bones first, then the face each man wears at rest.
const plain = {
  width: 1,
  jaw: 1,
  cheek: 1,
  hollow: 1,
  chin: 1,
  cleft: 0,
  bridge: 1,
  hump: 0,
  ala: 1,
  ridge: 1,
  open: 1,
  tilt: 4,
  hood: 0.4,
  thick: 1,
  arch: 6,
  lip: 1,
  mouth: 35,
  age: 0.2,
  iris: 0x6b4229,
}
const faces = {
  zhao: [
    { width: 0.95, jaw: 0.92, cheek: 0.86, hollow: 0.7, bridge: 1.05, ala: 0.9, ridge: 0.8, open: 1.08 },
    { tilt: 4.5, hood: 0.2, thick: 0.84, arch: 5, lip: 1.04, mouth: 32, age: 0.03 },
    { brow: 0.34, low: 0.1, grin: 0.07 },
  ],
  fei: [
    { width: 1.13, jaw: 1.2, cheek: 1.32, hollow: 0.5, bridge: 0.92, ala: 1.26, ridge: 1.5, open: 1.42 },
    { tilt: 2.5, hood: 0.1, thick: 1.9, arch: 9, lip: 1.16, mouth: 38, age: 0.55, iris: 0x7b4a22 },
    { brow: 0.95, snarl: 0.42, grit: 0.55, jaw: 0.12, frown: 0.25 },
  ],
  ce: [
    { width: 0.985, jaw: 0.9, cheek: 1, hollow: 0.85, bridge: 1, ala: 0.93, ridge: 0.9, cleft: 0.7 },
    { open: 1.1, tilt: 6, hood: 0.25, thick: 0.98, arch: 7, lip: 1.1, mouth: 34, age: 0 },
    { smirk: 0.85, raise: 0.72, brow: 0.3, low: 0.22, grit: 0.1 },
  ],
  ma: [
    { width: 1, jaw: 1.1, cheek: 1.34, hollow: 1.55, bridge: 1.24, hump: 1, ala: 0.96, ridge: 1.35 },
    { open: 0.94, tilt: 5, hood: 0.7, thick: 1.22, arch: 4, lip: 0.8, mouth: 34, age: 0.38, iris: 0x8d5f2b },
    { brow: 0.86, lid: 0.12, frown: 0.55, snarl: 0.16, low: 0.18 },
  ],
  guan: [
    { width: 1.0, jaw: 1.02, cheek: 1.2, hollow: 1.2, bridge: 1.18, hump: 0.55, ala: 1.02, ridge: 1.15 },
    { open: 0.9, tilt: 9.5, hood: 0.55, thick: 1.5, arch: 8, lip: 0.98, mouth: 33, age: 0.5, iris: 0x553016 },
    { lid: 0.27, brow: 0.5, frown: 0.3, low: 0.22 },
  ],
  gan: [
    { width: 1.01, jaw: 1.05, cheek: 1.14, hollow: 1.1, bridge: 1, ala: 1.14, ridge: 1.12, cleft: 0.5 },
    { open: 1.03, tilt: 4, hood: 0.35, thick: 1.2, arch: 8, lip: 1.06, mouth: 38, age: 0.3, iris: 0x75502c },
    { grin: 0.66, smirk: 0.32, grit: 0.72, brow: 0.55, raise: 0.4, low: 0.4 },
  ],
  lu: [
    { width: 1.05, jaw: 1.18, cheek: 1.3, hollow: 1.45, bridge: 1.2, hump: 0.7, ala: 1.05, ridge: 1.45 },
    { open: 1, tilt: 8, hood: 0.5, thick: 1.65, arch: 7, lip: 0.92, mouth: 36, age: 0.46, iris: 0x8a3a1c },
    { brow: 1, lid: 0.12, frown: 0.45, snarl: 0.36, smirk: 0.24 },
  ],
  ren: [
    { width: 1.08, jaw: 1.26, cheek: 1.05, hollow: 0.6, bridge: 0.94, ala: 1.2, ridge: 1.3, cleft: 0.4 },
    { open: 0.92, tilt: 1, hood: 0.8, thick: 1.4, arch: 4, lip: 0.9, mouth: 37, age: 0.7 },
    { brow: 0.6, frown: 0.85, lid: 0.1, low: 0.12 },
  ],
  mao: [
    { width: 0.96, jaw: 0.95, cheek: 1.24, hollow: 1.85, bridge: 1.16, hump: 0.8, ala: 0.92, ridge: 1 },
    { open: 0.85, tilt: 3, hood: 0.75, thick: 0.86, arch: 9, lip: 0.74, mouth: 34, age: 0.95 },
    { smirk: 0.55, lid: 0.2, low: 0.3, brow: 0.12, raise: 0.4 },
  ],
  liao: [
    { width: 1, jaw: 1.04, cheek: 1.12, hollow: 1.15, bridge: 1.06, ala: 1, ridge: 1.2, tilt: 6 },
    { open: 1, hood: 0.45, thick: 1.25, arch: 5, lip: 0.94, mouth: 35, age: 0.4, iris: 0x5b3b25 },
    { brow: 0.72, lid: 0.07, frown: 0.22 },
  ],
  yuan: [
    { width: 1.05, jaw: 1.12, cheek: 1.1, hollow: 1.3, bridge: 1.04, ala: 1.16, ridge: 1.38, tilt: 0.5 },
    { open: 0.9, hood: 0.95, thick: 1.3, arch: 6, lip: 0.86, mouth: 36, age: 1 },
    { brow: 0.66, worry: 0.34, frown: 0.6, snarl: 0.2 },
  ],
  xun: [
    { width: 0.945, jaw: 0.9, cheek: 0.84, hollow: 0.8, bridge: 1.02, ala: 0.88, ridge: 0.72, open: 1.02 },
    { tilt: 5.5, hood: 0.3, thick: 0.84, arch: 7, lip: 1, mouth: 31, age: 0.05, iris: 0x59402f },
    { grin: 0.2, lid: 0.06, brow: 0.08 },
  ],
}
// Targets are absolute additions to the resting mood.
const poses = {
  blink: { lid: 1, low: 0.4 },
  roar: { jaw: 1, grit: 0.85, snarl: 0.95, brow: 0.75, low: 0.35, lid: -0.1, frown: 0.2 },
  pain: { lid: 0.62, low: 1, grit: 1, snarl: 0.6, worry: 0.7, frown: 0.7, brow: 0.35, jaw: 0.16 },
  focus: { brow: 0.55, lid: 0.16, low: 0.42, snarl: 0.35, frown: 0.25, grit: 0.12 },
}
function table(rows) {
  // Hermite spline sampled per millimetre. Straight interpolation leaves visible facets.
  const n = rows[0].length - 1,
    out = []
  for (let y = -142; y <= 151; y++) {
    let i = 1
    while (i < rows.length - 1 && y > rows[i][0]) i++
    const a = rows[i - 1],
      b = rows[i],
      h = b[0] - a[0],
      t = (y - a[0]) / h
    const p = rows[max(0, i - 2)],
      q = rows[min(rows.length - 1, i + 1)]
    out.push(
      Array.from({ length: n }, (_, k) => {
        const m0 = ((b[k + 1] - p[k + 1]) / (b[0] - p[0])) * h,
          m1 = ((q[k + 1] - a[k + 1]) / (q[0] - a[0])) * h
        const t2 = t * t,
          t3 = t2 * t
        return (
          (2 * t3 - 3 * t2 + 1) * a[k + 1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[k + 1] + (t3 - t2) * m1
        )
      }),
    )
  }
  return (y) => {
    const f = min(292.999, max(0, y + 142)),
      i = f | 0,
      t = f - i
    return out[i].map((v, k) => v + (out[i + 1][k] - v) * t)
  }
}
// Height, half width, front, back of the skull.
const skull = table([
  [-142, 2, 88, -80],
  [-139, 19, 99, -62],
  [-133, 33, 106, -34],
  [-123, 47, 109, -2],
  [-110, 60, 108, 30],
  [-96, 71, 106, 57],
  [-78, 81, 106, 78],
  [-53, 90, 106, 100],
  [-28, 97, 106, 117],
  [0, 98, 107, 125],
  [26, 97, 109, 128],
  [61, 99, 105, 124],
  [91, 93, 95, 114],
  [116, 78, 77, 100],
  [137, 51, 48, 74],
  [149, 20, 15, 36],
  [151, 1, -10, 12],
])
const dorsum = table([
  [-142, 0],
  [-63, 0],
  [-58, 4],
  [-52, 16],
  [-46, 22.5],
  [-38, 21.5],
  [-24, 14.5],
  [-8, 7.5],
  [8, 2.6],
  [30, 0.6],
  [46, 0],
  [151, 0],
])
// Rows crowd around the lips, nostrils and orbit. Second value marks the mouth cavity.
const rows = []
for (const [a, b, n] of [
  [-142, -98, 15],
  [-98, -83.4, 11],
])
  for (let i = 0; i < n; i++) rows.push([a + ((b - a) * i) / n, 0])
rows.push([-83.4, 0])
for (const k of [0.03, 0.25, 0.5, 0.75, 0.97]) rows.push([MOUTH, k])
for (const [a, b, n] of [
  [-82.6, -60, 17],
  [-60, -36, 15],
  [-36, -14, 9],
  [-14, 18, 13],
  [18, 42, 10],
  [42, 100, 12],
  [100, 151, 8],
])
  for (let i = 0; i < n; i++) rows.push([a + ((b - a) * i) / n, 0])
rows.push([151, 0])

function sculptor(F) {
  const h = F.mouth
  const base = (y) => {
    const a = skull(y)
    a[0] *= F.width * (1 + (F.jaw - 1) * (1 - sst(-112, -32, y)))
    return a
  }
  const bow = (x) => -0.9 * cos((2 * PI * min(abs(x), h)) / h)
  const line = (x) => MOUTH + bow(x)
  const rim = (x) => sqrt(max(0, 1 - (x / h) ** 2))
  function relief(x, y, e) {
    const a = abs(x)
    let r = 0
    if (y < 52) {
      const w = 11.8 + 6.6 * sst(3, -44, y)
      r += F.bridge * dorsum(y)[0] * exp(-pow(a / w, 2.3)) + F.hump * 4.2 * bell(x / 9, (y + 13) / 12)
      r += 4.6 * F.bridge * bell(x / 9.4, (y + 42) / 8.8)
      r += F.ala * 12.5 * bell((a - 17.5 * F.ala) / 6.5, (y + 48) / 8.2)
      r -= 3.8 * bell((a - 26.8 * F.ala) / 3.6, (y + 46) / 10)
      r -= 7.5 * bell((a - 8.6) / 4.4, (y + 55) / 3)
    }
    r += F.ridge * (6.5 * bell((a - 39) / 30, (y - 21 - 0.05 * a) / 9.6) + 2.8 * bell(x / 17, (y - 20) / 12))
    r -= 5 * bell((a - 25) / 10, (y - 6) / 12) + 5 * bell((a - 92) / 15, (y - 34) / 26)
    r += F.cheek * 6.7 * bell((a - 60) / 20, (y + 25) / 16) - F.hollow * 3.2 * bell((a - 62) / 18, (y + 66) / 22)
    // Smooth the lower orbit into the cheek. The outer canthus sits a
    // little higher on one side; the masseter tightens when biting.
    r += 2.85*bell((a-46)/22,(y+12+x*.036)/9)
    r += (1.9+3.2*e.grit)*bell((a-72)/18,(y+80)/25)
    r -= 1.55*bell((x+12)/9,(y-35)/22)
    r += 2.2*bell((x-4)/16,(y+116)/12)
    if (F.jaw > 1) r += (F.jaw - 1) * 32 * bell((a - 66) / 14, (y + 92) / 19)
    r -= (1.7 + F.age * 1.9) * bell((a - 30 + 0.55 * (y + 14)) / 7, (y + 21) / 9)
    r += F.age * 2.3 * bell((a - 42) / 17, (y + 16) / 4.2)
    r += 4.6 * bell(x / 34, (y + 79) / 19) - 1.6 * bell(x / 3.2, (y + 67) / 6) + 1.2 * bell((a - 6) / 2.6, (y + 67) / 7)
    r += F.chin * 6.4 * bell(x / 21, (y + 119) / 13) - 5.2 * bell(x / 27, (y + 102) / 6.5)
    r -= F.cleft * 2.6 * bell(x / 3, (y + 121) / 9)
    // Nasolabial fold runs from the wing of the nose past the corner of the mouth.
    const g = e.grin + (x > 0 ? e.smirk : 0)
    const fold = 0.32 + F.age * 1.15 + 1.1 * e.snarl + 1.05 * g + 0.8 * e.jaw
    const range = sst(-103, -88, y) * (1 - sst(-51, -40, y))
    const track = a - 26 - 0.37 * (-44 - y)
    r += fold * range * (2.5 * bell((track - 10) / 9) - 2.7 * bell(track / 3.3))
    // Lips roll out of the skin and meet in a creased seam.
    const m = rim(x),
      d = y - line(x)
    r += F.lip * m * (6.3 * bell((d - 4.4) / 4.5) + 7.6 * bell((d + 5.3) / 4.9))
    r -= (3.3 * m + 2.6 * bell((a - h) / 4.5)) * bell(d / 1.8) + 2.6 * bell((a - h - 1) / 5, d / 5)
    // Muscles of expression.
    const b = max(0, e.brow)
    r += b * (2.8 * bell((a - 15) / 7, (y - 16) / 9) - 3 * bell((a - 7.4) / 2.7, (y - 20) / 11))
    r += (e.worry + (x > 0 ? e.raise : 0) * 0.7 + F.age * 0.5) * 1.5 * sin((y - 43) * 0.61) * bell(x / 47, (y - 60) / 14)
    r += e.snarl * 1.6 * sin(y * 0.82 + a * 0.32) * bell((a - 9) / 9, (y + 7) / 13)
    r += (g * 5.4 + e.snarl * 2.4 + e.low * 2) * bell((a - 49) / 18, (y + 30) / 13)
    return r
  }
  function depth(x, y, e, sec) {
    const [w, d] = sec || base(y),
      c = sqrt(max(0, 1 - (x / w) ** 2)),
      j = 82 * (1 - sst(-143, -85, y))
    return j + (d - j) * pow(c, 0.8) + (c > 0.1 ? relief(x, y, e) * sst(0.1, 0.55, c) : 0)
  }
  // Skin travels with the muscles, colour and hair roots travel with the skin.
  function place(x, y, e, off = 0, sec, lower = y < line(x)) {
    const a = abs(x),
      s = x < 0 ? -1 : 1,
      t = min(1, a / h),
      l = line(x)
    let D = depth(x, y, e, sec),
      X = x,
      Y = y
    if (y < 58) {
      const g = e.grin + (s > 0 ? e.smirk : -0.12 * e.smirk),
        corner = bell((a - h) / 17, (y - l) / 15)
      X += s * corner * (6.2 * g + 1.7 * e.grit)
      Y += corner * (7.4 * g - 6 * e.frown) + 4.4 * g * bell((a - 50) / 20, (y + 42) / 19)
      const lips = bell((y - l) / 13) * sqrt(max(0, 1 - t * t))
      Y += lower ? -5.6 * e.grit * lips : (4.7 * e.grit + 3.6 * e.snarl * bell((a - 16) / 13)) * lips
      Y += e.snarl * 3.8 * bell((a - 20) / 9, (y + 47) / 10)
      X += s * e.snarl * 2.4 * bell((a - 20) / 8, (y + 48) / 9)
      Y -= e.brow * (8.4 - 0.085 * a) * bell((a - 38) / 38, (y - 20) / 16)
      X -= s * e.brow * 3.5 * bell((a - 17) / 12, (y - 18) / 13)
      Y += e.worry * (9.5 * bell((a - 18) / 15, (y - 19) / 17) - 3.4 * bell((a - 70) / 20, (y - 20) / 17))
      if (s > 0) Y += e.raise * 8.6 * bell((a - 44) / 32, (y - 22) / 16)
      const hang = sst(-38, -104, y),
        w = lower ? hang + (1 - hang) * (1 - t ** 6) : hang * t ** 4,
        swing = 0.2 * e.jaw * w
      Y -= swing * (D - 5)
      D -= swing * 0.8 * max(0, -25 - y)
    }
    return [X, Y, -(D + off)]
  }
  return { base, depth, place, line, rim, h }
}

export function portrait(head, style) {
  const { name, skin, hair } = style
  const [bones, features, mood] = faces[name]
  const F = { ...plain, ...bones, ...features },
    rest = { ...calm, ...mood }
  const { base, depth, place, line, rim, h } = sculptor(F)
  const { width, age, thick } = F
  const tint = new B.Color(skin)
  const paint = (r, g, b) => new B.Color(tint.r * r, tint.g * g, tint.b * b)
  const EX = 41.5 * width
  // Corneal plane sits behind the brow and level with the cheekbone.
  const CORE = depth(EX, 0, calm) - relieved(EX) - 14.6
  function relieved(x) {
    const [w, d] = base(0)
    return depth(x, 0, calm) - d * pow(sqrt(1 - (x / w) ** 2), 0.8)
  }
  function pigment(x, y) {
    const a = abs(x),
      d = y - line(x),
      m = rim(x)
    const top = F.lip * 7.4 * pow(m, 1.1) * (1 - 0.26 * bell(x / 3.8)),
      low = F.lip * 9.6 * pow(m, 1.15)
    const lip = d > 0 ? sst(1.16, 0.84, d / max(top, 0.01)) : sst(1.14, 0.8, -d / max(low, 0.01))
    const flush =
      0.15 * bell((a - 57) / 30, (y + 30) / 22) + 0.15 * bell(x / 19, (y + 44) / 11) + 0.07 * bell(x / 30, (y + 118) / 14)
    const ao =
      0.23 * bell((a - 26) / 10, (y - 5) / 12) +
      0.14 * bell((a - 42) / 27, (y + 4) / 16) +
      0.24 * bell((a - 26.5) / 4, (y + 46) / 10) +
      0.78 * bell((a - 8.7) / 4.4, (y + 55.5) / 2.9) +
      0.24 * bell(x / 21, (y + 59) / 5) +
      0.26 * bell(x / 25, (y + 102) / 6) +
      0.3 * bell((a - h - 1) / 5, d / 4.5) +
      (0.07 + age * 0.13) * bell((a - 26 - 0.37 * (-44 - y)) / 3.4) * sst(-103, -88, y) * (1 - sst(-51, -40, y)) +
      0.12 * F.hollow * bell((a - 62) / 18, (y + 66) / 22) +
      (0.06 + age * 0.1) * bell((a - 7.4) / 2.6, (y - 20) / 10)
    const light =
      1.03 -
      ao -
      0.34 * sst(104, 140, -y) -
      0.12 * sst(74, 102, a) +
      0.08 * bell(x / 9, (y + 24) / 22) +
      0.07 * bell((a - 55) / 18, (y + 20) / 11)
    // Blood under the skin gathers in islands. Sun freckles sit above them.
    const mottled =
      0.045 * sin(x * 0.31 + 2.1 * sin(y * 0.17)) * sin(y * 0.27 + 1.7 * sin(x * 0.13)) +
      0.022 * sin(x * 1.7 + y * 0.9) * sin(y * 1.3 - x * 0.6)
    const shaved = name === 'xun' ? 0.02 : 0.1 + age * 0.09
    const beard =
      shaved * max(sst(-88, -112, y) * (1 - sst(78, 96, a)), bell((d - 13) / 6) * sst(44, 30, a), 0.8 * sst(56, 82, a) * sst(-20, -70, y))
    const sun = sst(-22,35,y) * .103
    const scar = (name==='ma'||name==='gan'||name==='lu')?bell((x-53-.24*y)/1.36,(y+24)/26):0
    const tone = light + mottled - sun - scar*.26
    const skinned = [tone + 0.24 * flush - beard, tone - 0.64 * flush - beard * 0.76, tone - 0.52 * flush - beard * 0.5]
    const shine = d > 0 ? 0.72 : 0.92 + 0.12 * bell((d + 5) / 3)
    const lips = [0.93 * shine, 0.55 * shine, 0.57 * shine].map((v) => v * (1 - 0.1 * sin(x * 1.9) ** 2) * (1 - 0.34 * bell(d / 1.6)))
    return paint(...skinned.map((v, i) => max(0.03, blend(v, lips[i], lip * 0.86))))
  }
  const thread = (b, pts, r, c, m = skinMat, n = 6, steps) =>
    stroke(b, pts, r.map((x) => x * 0.001), c, m, 1, n, steps)
  const seq = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))

  function lids(j, e, s) {
    const closing = one(e.lid + 0.13 * max(0, e.brow)),
      lifting = one(e.low * 0.62 + e.lid * 0.35)
    const eye = (u) => {
      const xl = blend(-26, 28, u),
        q = one((xl + 21) / 42),
        rise = 8.5 * F.open * pow(max(0, sin(PI * pow(q, 0.88))), 0.72),
        fall = 5 * sqrt(F.open) * pow(max(0, sin(PI * pow(q, 1.12))), 0.8),
        y0 = -1.4 + F.tilt * (q - 0.35),
        shut = y0 - 0.6 * fall
      return { xl, y0, open: y0 + rise, hi: blend(y0 + rise, shut + 0.2, closing), lo: blend(y0 - fall, shut - 0.2, lifting), arch: pow(max(0, sin(PI * u)), 0.62) }
    }
    const ball = (x, y) => CORE + 16 * sqrt(max(0, 1 - (x / 25.5) ** 2 - (y / 18) ** 2))
    const shell = (up) => (u, v) => {
      const { xl, y0, open, hi, lo, arch } = eye(u)
      const edge = up ? hi : lo,
        crease = up ? open + (5.4 - 3.7 * F.hood) * arch - closing * 1.6 : y0 - 9.5 * arch,
        end = y0 + (up ? 19 : -17) * arch,
        lip = edge + (up ? 1 : -0.9) * min(1, arch * 1.5)
      const y = v < 0.1 ? blend(edge, lip, v * 10) : v < 0.5 ? blend(lip, crease, (v - 0.1) / 0.4) : blend(crease, end, (v - 0.5) * 2)
      const x = EX + xl,
        w = 1 - (1 - sst(0.4, 1, v)) * pow(max(0, sin(PI * u)), 0.38)
      const thickness = 0.4 + 2.2 * sst(0, 0.1, v)
      const puff = up
        ? arch * ((2.1 + 2.2 * F.hood) * bell((v - 0.74) / 0.15) - 2.5 * (1 - 0.6 * closing) * bell((v - 0.5) / 0.06))
        : arch * ((1.3 + e.low * 2 + F.age) * bell((v - 0.27) / 0.12) - (1 + F.age) * bell((v - 0.53) / 0.08))
      const outer = place(s * x, y, e, 0.45),
        inner = [s * x, y, -(ball(xl, y) + thickness)]
      const p = inner.map((q, i) => blend(q, outer[i], w))
      p[2] -= puff
      return p
    }
    for (const up of [true, false]) {
      const f = shell(up)
      patch(
        j,
        38,
        20,
        (u, v) => mm(f(u, v)),
        (u, v) => {
          const { xl, y0, open, arch } = eye(u),
            y = v < 0.5 ? open : blend(open, y0 + (up ? 19 : -17) * arch, v * 2 - 1)
          const c = pigment(s * (EX + xl), up ? y : y0 - 17 * arch * v)
          const k = up
            ? blend(0.5, 1, sst(0.02, 0.16, v)) * (1 - 0.42 * arch * bell((v - 0.5) / 0.075)) * blend(0.86, 1, sst(0.5, 0.8, v))
            : blend(0.84, 1, sst(0.05, 0.2, v)) * (1 - 0.17 * arch * bell((v - 0.53) / 0.1))
          const pink = (1 - sst(0.03, up ? 0.3 : 0.2, v)) * 0.24
          return c.multiply(new B.Color(k, k * (1 - pink), k * (1 - pink)))
        },
        skinMat,
        up ? s > 0 : s < 0,
      )
      // Lash line thickens towards the outer corner and carries on past it.
      const a = seq(14, (t) => f(0.1 + t * 0.81, 0.085)).map(([x, y, z]) => mm([x, y, z - 0.35]))
      if (up) {
        const [x, y, z] = a[14]
        a.push([x + s * 0.0034, y + 0.0011, z + 0.0022])
      }
      thread(j, a, up ? [0.3, 0.95, 1.25, 1.5, 0.15] : [0.1, 0.4, 0.55, 0.62, 0.1], up ? 0x1a0f0e : paint(0.4, 0.23, 0.2), up ? hairMat : skinMat, 6, 24)
      if (up)
        for (let i = 0; i < 9; i++) {
          const u = 0.34 + i * 0.062,
            [x, y, z] = f(u, 0.09),
            k = 2.2 + 2.4 * u
          thread(j, [mm([x, y, z - 0.3]), mm([x + s * k * (u - 0.4), y - 0.4, z - k * 0.8]), mm([x + s * k * 1.4 * (u - 0.36), y + 1.5, z - k * 1.35])], [0.42, 0.3, 0.05], 0x150c0c, hairMat, 3, 4)
        }
    }
  }
  function brows(j, e, s) {
    const arc = (u) => 12.5 + F.arch * sin(PI * pow(u, 0.86) * 0.86) + 6.5 * u + F.tilt * 0.55 * u
    const at = (u, d, off) => mm(place(s * (13 + 69 * u) * width, arc(u) + d, e, off))
    const body = (u) => thick * 4.6 * pow(one(u * 7 + 0.35), 0.7) * (1 - 0.72 * u)
    patch(
      j,
      18,
      3,
      (u, v) => at(u, (v - 0.45) * 1.75 * body(u), 0.35 + 1.1 * sin(PI * v)),
      new B.Color(hair).lerp(tint, 0.13),
      hairMat,
      s > 0,
    )
    for (let i = 0; i < 40; i++) {
      const u = (i / 40) * 0.93,
        k = sin(i * 12.9) * 0.5,
        b = body(u),
        d = (((i * 7) % 5) / 4 - 0.55) * b,
        lift = blend(4.4, 0.6, one(u * 2.4)) * thick
      thread(j, [at(u, d, 0.5), at(u + 0.05, d + lift * 0.6 + k, 1.9), at(u + 0.115 + 0.02 * k, d * 0.55 + lift + k, 0.7)], [0.75, 0.72 * sqrt(thick), 0.05], i % 4 ? hair : ink, hairMat, 4, 5)
    }
  }
  function build(j, e) {
    const full = rows.length - 1
    // Denser columns over nose and lips, wider towards the ear.
    const turn = (u) => {
      const t = u * 2 - 1
      return (PI / 2) * (0.6 * t + 0.4 * t ** 3)
    }
    const orbit = (x, y) => {
      const xl = abs(x) - EX,
        u = (xl + 26) / 54
      if (u <= 0.04 || u >= 0.96) return 0
      const q = one((xl + 21) / 42),
        y0 = -1.4 + F.tilt * (q - 0.35),
        k = (y - y0) / ((y > y0 ? 19 : 17) * pow(sin(PI * u), 0.62))
      return sst(0.95, 0.68, abs(k)) * sst(0.04, 0.16, u) * sst(0.96, 0.84, u)
    }
    const spot = (u, v) => {
      const [y0, cave] = rows[Math.round(v * full)],
        sec = base(y0),
        a = turn(u),
        x = sec[0] * sin(a),
        y = y0 + (line(x) - MOUTH) * bell((y0 - MOUTH) / 11)
      return { x, y, cave, sec, a }
    }
    patch(
      j,
      124,
      full,
      (u, v) => {
        const { x, y, cave, sec, a } = spot(u, v)
        if (cave) {
          const up = place(x, line(x) + 0.4, e, 0, undefined, false),
            low = place(x, line(x) - 0.4, e, 0, undefined, true)
          const p = up.map((q, i) => blend(low[i], q, cave)),
            m = rim(x)
          p[2] += sin(PI * cave) ** 0.5 * m * (1.5 + 44 * one(hypot(up[1] - low[1]) / 24))
          return mm(p)
        }
        if (cos(a) < 0.02) return mm([x, y, -82 * (1 - sst(-143, -85, y0of(v)))])
        const p = place(x, y, e, 0, sec)
        p[2] += 24 * orbit(x, y)
        return mm(p)
      },
      (u, v) => {
        const { x, y, cave } = spot(u, v)
        return cave && abs(x) < h - 1 ? new B.Color(0x2b0b0a).multiplyScalar(0.35 + abs(cave - 0.5)) : pigment(x, y)
      },
      skinMat,
      true,
    )
    for (const s of sides) {
      lids(j, e, s)
      brows(j, e, s)
    }
    // Teeth and tongue only show once the lips part.
    const drop = 0.2 * e.jaw
    for (const up of [true, false])
      patch(
        j,
        48,
        4,
        (u, v) => {
          const x = (u * 2 - 1) * 26,
            y = up ? -84.4 + 12 * v : -85.6 - 11 * v,
            d = (up ? 104 : 101.6) - 0.0155 * x * x - 0.9 * abs(sin((x * PI) / (up ? 8.4 : 6.6))) ** 9 - (v < 0.1 ? 1.4 : 0)
          return mm(up ? [x, y, -d] : [x, y - drop * 98, -(d - drop * 48)])
        },
        (u, v) => {
          const x = (u * 2 - 1) * 26,
            gap = abs(cos((x * PI) / (up ? 8.4 : 6.6) + PI / 2)) ** 14
          return new B.Color(0xe0d2b8).multiplyScalar((0.96 - 0.5 * gap) * (1 - 0.55 * abs(u * 2 - 1) ** 2) * (1 - 0.3 * v))
        },
        eyeMat,
        !up,
      )
    patch(
      j,
      12,
      8,
      (u, v) => mm([(u * 2 - 1) * 17, -98 - drop * 88 + 6 * sin(PI * u) - 5 * (v - 0.5) ** 2, -(66 + 32 * v - drop * 42)]),
      0x7d2f2b,
      eyeMat,
    )
    const on = (x, y, d = 0) => mm(place(x, y, e, d))
    if (age > 0.28)
      for (const s of sides) {
        for (let i = 0; i < 3; i++)
          thread(j, seq(4, (u) => on(s * (69 * width + u * 15), 3 - i * 6.5 + (3.4 - i * 4.4) * u, 0.12)), [0.1, 0.55 + age * 0.35, 0.05], paint(0.55, 0.4, 0.36), skinMat, 5, 8)
      }
    if (['lu', 'gan', 'yuan', 'fei', 'ma', 'ren'].includes(name)) {
      const s = name === 'gan' || name === 'ren' ? 1 : -1,
        long = name === 'ma' ? 0.5 : 1
      for (const [w, d, c] of [
        [2, 0.1, paint(0.78, 0.5, 0.47)],
        [0.95, 0.9, paint(1.2, 0.93, 0.9)],
      ])
        thread(j, seq(9, (u) => on(s * (78 - 30 * u + 1.6 * sin(u * 7)), 2 - 50 * u * long, d)), [0.1, w, w * 0.7, w, 0.1], c, skinMat, 6, 18)
    }
    whiskers(j, style, on, base)
  }
  function y0of(v) {
    return rows[Math.round(v * (rows.length - 1))][0]
  }

  const face = joint(head)
  face.name = 'face'
  let study = studies.get(name)
  if (!study) {
    const sculpt = (e) => {
      const j = joint()
      build(j, e)
      return j
    }
    const { v, n, c, idx } = sculpt(rest)
    study = { v, n, c, idx }
    study.targets = Object.values(poses).map((p) => {
      const e = { ...rest }
      for (const k in p) e[k] = blend(e[k] + p[k], max(e[k], p[k]), 0.5)
      e.lid = p.lid >= 1 ? 1 : max(0, e.lid)
      const t = sculpt(e)
      return { v: t.v, n: t.n }
    })
    studies.set(name, study)
  }
  Object.assign(face, study)

  // Back of the skull, whites of the eyes and ears never deform.
  const surface = (a, y) => {
    const sec = base(y),
      j = 82 * (1 - sst(-143, -85, y))
    return [sec[0] * sin(a), y, cos(a) > 0 ? -depth(sec[0] * sin(a), y, rest, sec) : -j - (sec[2] + j) * cos(a)]
  }
  patch(head, 32, 46, (u, v) => mm(surface((u + 0.5) * PI, 293 * v - 142)), paint(0.76, 0.68, 0.66), skinMat, true)
  const irises = sides.map((s) => {
    patch(
      head,
      24,
      14,
      (u, v) => {
        const x = blend(-23.4, 23.4, u),
          y = blend(-13, 13, v) * sqrt(1 - (x / 24) ** 2)
        return mm([s * (EX + x), y, -(CORE + 16 * sqrt(max(0, 1 - (x / 24) ** 2 - (y / 17) ** 2)))])
      },
      (u, v) => {
        const k = (0.4 + 0.6 * pow(max(0, sin(PI * u)), 0.6)) * (1 - 0.52 * sst(0.48, 0.86, v)),
          red = 0.17 * abs(u * 2 - 1) ** 2
        return new B.Color(0xe3d9d0).multiply(new B.Color(k, k * (1 - red), k * (1 - red)))
      },
      eyeMat,
      s > 0,
    )
    ell(head, ...mm([s * (EX - 18.6), -1.9 - F.tilt * 0.3, -(CORE + 9.8)]), 0.0038, 0.003, 0.0044, paint(0.95, 0.52, 0.5), eyeMat)
    const j = joint(head, s * EX * 0.001, 0.0002, -CORE * 0.001)
    j.name = 'iris' + s
    disc(j, F.iris, s)
    ear(head, s, width, paint)
    return { j, x: j.position.x, y: j.position.y, z: j.position.z }
  })

  // Combed hairline and waves follow the curvature of the cranium.
  const ma = name === 'ma',
    zhao = name === 'zhao'
  const cap = (a, t, bump = 0) => {
    const rimline = 76 - 37 * (1 - cos(a)) - 41 * sst(0.76, 1.43, abs(a)) - 8 * bell(a * 5.4) + 1.6 * sin(a * 23)
    const y = rimline + (150 - rimline) * t
    const [x, , z] = surface(a, y)
    const g = 4.4 + 2 * sin(32 * a + t * 7) + bump
    return mm([x + g * sin(a), y + t * 6, z - g * cos(a)])
  }
  patch(head, 96, 24, (u, v) => cap((2 * u - 1) * PI, v), hair, hairMat, true)
  for (let i = -44; i < 44; i++) {
    const a = (i * PI) / 44 + 0.012 * sin(i * 7)
    thread(head, seq(6, (t) => cap(a + 0.17 * sin(t * 3.3), t, 1.2 + 0.7 * sin(i * 3))), [0.16, 2.6, 3.4, 1.8, 0.2], i % 4 ? hair : 0x3a2a2e, hairMat, 5, 15)
    // Down along the hairline breaks the hard edge against the brow.
    if (abs(a) < 1.35)
      thread(head, [cap(a, 0.1, 0.4), cap(a + 0.02, 0.015, 0.2), cap(a + 0.03 * sin(i * 5), -0.045 - 0.03 * abs(sin(i * 3.1)), -3.2)], [0.9, 0.75, 0.05], hair, hairMat, 4, 5)
  }
  for (const s of sides)
    for (let i = 0; i < 11; i++) {
      const a = 1.1 + i * 0.034,
        w = sin(i * 2.7)
      const end = (name === 'ce' || name === 'gan' ? 112 : ma ? 80 : zhao ? 66 : 58) + 14 * w
      thread(
        head,
        [
          cap(a * s, 0.24),
          cap(a * s, 0.07),
          mm([s * (97 * width + i * 0.6), -18, -44 + i]),
          mm([s * (95 * width + i * 0.4 + 2 * w), -end * 0.68, -50 + i * 2.2]),
          mm([s * (86 * width + i + 5 * w), -end, -43 + i * 3.6]),
        ],
        [1.6, 3.6, 2.5, 1.5, 0],
        i % 3 ? hair : ink,
        hairMat,
        5,
      )
    }
  const beard = beards(head, style)
  const w = { blink: 0, roar: 0, pain: 0, focus: 0 },
    order = Object.keys(poses),
    out = new Float32Array(order.length),
    gaze = [0, 0]
  let prev,
    frame = 0
  // mood: hit, stun, roar, focus, preview, look [yaw, pitch] in head space.
  return (t, run, swing, turn, o = {}) => {
    const dt = prev === undefined || t < prev ? 1 : min(0.12, t - prev)
    prev = t
    const ease = (k, to, up, down) => (w[k] += (to - w[k]) * (1 - exp(-dt * (to > w[k] ? up : down))))
    const beat = (t + width * 11 + sin(t * 0.37) * 1.3) % 3.9,
      twin = (t * 0.231 + width * 3) % 1 < 0.2 ? 0.27 : 9
    const shut = (x) => (x < 0 || x > 0.2 ? 0 : x < 0.07 ? sst(0, 0.07, x) : 1 - sst(0.085, 0.2, x))
    w.blink = max(shut(beat), shut(beat - twin), o.fall ? sst(0.45, 0.9, o.fall) : 0)
    ease('roar', o.roar || 0, 22, 6)
    ease('pain', one((o.hit || 0) * 3.6 + (o.stun || 0) * 0.85 + (o.fall || 0)), 28, 5)
    const idle = o.preview ? 0.2 + 0.24 * sin(t * 0.61) * sin(t * 0.23 + 1) : 0.3
    ease('focus', one(idle + 0.8 * swing + 0.25 * run), 12, 3)
    w.focus *= 1 - 0.75 * max(w.roar, w.pain)
    // Out in the melee the head is a few pixels tall. Refresh it every third frame.
    if (face.blend && (o.preview || frame++ % 3 === 0 || w.blink > 0.05)) {
      order.forEach((k, i) => (out[i] = w[k]))
      out[0] *= 1 - 0.55 * w.pain
      face.blend(out)
    }
    // Hold a fixation, then jump. Eyes lead the head through a turn.
    const n = Math.floor(t * 0.83 + width * 7),
      dart = o.preview ? (n % 4 === 1 ? 1 : 0.16) : 0.3
    const look = o.look || [0, 0]
    const yaw = max(-0.5, min(0.5, look[0] + dart * 0.2 * sin(n * 12.98) - 0.12 * turn)),
      pitch = max(-0.24, min(0.24, look[1] + dart * 0.09 * sin(n * 78.2)))
    const jump = 1 - exp(-dt * 34)
    gaze[0] += (yaw - gaze[0]) * jump
    gaze[1] += (pitch - gaze[1]) * jump
    for (const { j, x, y, z } of irises) {
      j.position.set(x - sin(gaze[0]) * 0.0105, y + sin(gaze[1]) * 0.0095, z + 0.0036 * gaze[0] ** 2)
      j.rotation.set(gaze[1] * 0.42, gaze[0] * 0.42, 0)
    }
    if (beard) {
      const open = w.roar
      beard.position.y = -0.105 - 0.019 * open
      beard.position.z = -0.105 + 0.015 * open
      beard.rotation.x = 0.07 * run + 0.047 * sin(t * 3.1) + swing * 0.116 + 0.12 * open
      beard.rotation.z = 0.054 * sin(t * 2.4) - turn * 0.29
    }
  }
}
const studies = new Map()

// Iris dome. Steeper normals than the shell itself, as a cornea bends light.
function disc(j, tone, s) {
  const rings = [0, 1.5, 2.85, 3.25, 4.4, 5.9, 7.1, 7.8, 8.5, 9.5],
    n = 40,
    white = new B.Color(0xcfc3ba)
  rings.forEach((r, i) => {
    for (let k = 0; k < n; k++) {
      const a = (k * 2 * PI) / n,
        q = min(0.86, r / 11.5),
        x = r * cos(a),
        y = r * sin(a)
      j.v.push(x * 0.001, y * 0.001, -(16.9 - (r * r) / 50) * 0.001)
      j.n.push(q * cos(a), q * sin(a), -sqrt(1 - q * q))
      const fibre = 0.8 + 0.34 * sin(k * 2.7 + i) * sin(k * 5.1 + s)
      const c =
        i < 3
          ? new B.Color(0x050304)
          : i < 8
            ? new B.Color(tone).multiplyScalar([0.5, 1.75 * fibre, 1.35 * fibre, 0.7, 0.16][i - 3])
            : white.clone().multiplyScalar(i === 8 ? 0.4 : 0.8)
      c.multiplyScalar(1 - 0.42 * sst(0.5, 8, y))
      j.c.push(c.r, c.g, c.b, eyeMat)
      if (i) {
        const u = i * n + k,
          v = i * n + ((k + 1) % n)
        j.idx.push(u - n, v - n, u, u, v - n, v)
      }
    }
  })
}
function ear(b, s, width, paint) {
  // Helix, scapha, antihelix, concha and lobe on one folded sheet.
  const X = 95 * width
  patch(
    b,
    30,
    14,
    (u, v) => {
      const a = u * 2 * PI,
        c = cos(a),
        q = sin(a),
        lobe = q < -0.45 ? 0.8 : 1
      const back = v * c * 20 * (1 + 0.14 * q) * lobe,
        y = v * q * 37
      const h =
        6 * bell((v - 0.93) / 0.1) * (c > -0.75 ? 1 : 0.3) * lobe -
        3 * bell((v - 0.74) / 0.12) +
        4.4 * bell((v - 0.54) / 0.13) * sst(-0.5, 0.35, c + 0.2 * q) -
        9 * bell((hypot(back + 5, y + 7) - 1) / 10) +
        4 * bell((back + 15) / 5, (y + 6) / 7)
      const out = 7 + (back + 18) * 0.36 + h * 0.86
      return mm([s * (X - 4 + out), y - 20 + back * 0.12, 8 + back * 0.94 - h * 0.3])
    },
    (u, v) => {
      const a = u * 2 * PI,
        deep = bell((hypot(v * cos(a) * 20 + 5, v * sin(a) * 37 + 7) - 1) / 11),
        k = 1.02 - 0.62 * deep - 0.22 * bell((v - 0.74) / 0.12)
      return paint(k * 1.04, k * 0.82, k * 0.78)
    },
    skinMat,
    s < 0,
  )
}

const lengths = { guan: 465, fei: 186, gan: 61, lu: 49, ren: 104, liao: 228, mao: 174, yuan: 132 }
const lock = (parent, pts, w, c) =>
  stroke(parent, pts, [0.16 * w, w, 0.86 * w, 0.55 * w, 0.0001], c, hairMat, 0.76, 6, 14)
const shades = (name) => (name === 'yuan' || name === 'mao' ? 0xada497 : name === 'guan' ? 0x423439 : 0x513e37)
// Everything rooted in moving skin: moustache, sideburns and jaw line.
function whiskers(face, { name, hair }, on, base) {
  const len = lengths[name]
  if (!len) return
  const curl = name === 'fei',
    light = shades(name)
  for (const s of sides) {
    if (name !== 'gan')
      for (let i = 0; i < 34; i++) {
        const u = i / 33,
          n = sin(i * 5.63 + s * 3),
          jaw = (y, f, z) => on(s * f * base(y)[0], y, z)
        const root = -31 - 61 * u + n * 7,
          mid = root * 0.5 - 55
        stroke(
          face,
          [
            jaw(root, 0.955 - 0.26 * u + n * 0.021, 0.6),
            jaw(mid, 0.945 - 0.241 * u, 2.6),
            jaw(-108, 0.88 - 0.165 * u, 4.5),
            jaw(-131, 0.9 - 0.2 * u + 0.05 * n, 10),
            jaw(-139, 0.9 - 0.3 * u, 16 + 5 * n),
          ],
          [0.00012, 0.0021, 0.0042, 0.0046, 0.0001],
          i % 7 ? hair : light,
          hairMat,
          0.72,
          5,
          11,
        )
        // Short wisps climb the cheek so the beard grows in instead of starting at an edge.
        const f = 0.93 - 0.262 * u + 0.03 * n
        stroke(
          face,
          [jaw(root + 5, f, 0.3), jaw(root - 4, f - 0.012, 1.5), jaw(root - 14, f - 0.03, 0.9)],
          [0.0001, 0.0009, 0.0001],
          i % 3 ? hair : ink,
          hairMat,
          1,
          4,
          5,
        )
      }
    for (let i = 0; i < 22; i++) {
      const u = i / 21,
        w = sin(i * 9.1) * 1.6,
        reach = curl ? 26 : 12
      const end = on(s * (47 + 12 * u), -96 - 8 * u, 10)
      stroke(
        face,
        [
          on(s * (0.8 + u * 7), -62 - u * 9, 1),
          on(s * (17 + 3 * u), -65 - u * 9 + w, 4.4),
          on(s * (34 + 2 * u), -73 - u * 8 + w * 0.6, 7),
          end,
          [
            end[0] + s * (reach + 9 * u) * 0.001,
            end[1] + (curl ? 24 - 24 * u : -8 - len * 0.17 - 16 * u) * 0.001,
            end[2] - 0.006 - 0.007 * u,
          ],
        ],
        [0.0004, 0.003, 0.0031, 0.002, 0.0001],
        i % 6 ? hair : light,
        hairMat,
        0.76,
        5,
        12,
      )
    }
  }
  // Tuft beneath the lower lip.
  for (let i = -6; i <= 6; i++)
    stroke(
      face,
      [on(i * 1.5, -98, 0.6), on(i * 1.8, -107, 4), on(i * 1.5 + sin(i * 3), -119, 5)],
      [0.0006, 0.002, 0.0002],
      i % 4 ? hair : light,
      hairMat,
      0.8,
      4,
      6,
    )
}
function beards(head, { name, hair }) {
  const len = lengths[name]
  if (!len) return
  const long = name === 'guan',
    curl = name === 'fei',
    light = shades(name)
  const tuft = joint(head, 0, -0.105, -0.105)
  const spread = long ? 90 : curl ? 116 : name === 'lu' ? 44 : name === 'gan' ? 32 : 76
  for (let i = -30; i <= 30; i++) {
    const u = i / 30,
      a = abs(u),
      g = len * (1 - (curl ? 0.25 : 0.42) * a * a + 0.09 * sin(i * 4) + 0.05 * cos(i * 1.3))
    const x = u * spread
    const point = (t, j = 0) =>
      mm([
        x * (0.68 + 0.22 * sin(t * PI) - (curl ? 0.29 : 0.47) * t ** 3) + sin(t * 6 + i * 0.21) * t * (long ? 16 : 7) + j,
        2 - g * t + 10 * a * a + 5 * sin(i * 3.1),
        -10 - 19 * sin(t * PI) - t * (long ? 161 : 80) + 42 * a * a + sin(i * 2) * 7,
      ])
    lock(tuft, [0, 0.17, 0.4, 0.68, 1].map((t) => point(t)), (long ? 0.0105 : 0.0092) * (1 - 0.5 * a), i % 3 ? hair : black)
    const strands = [0, 0.19, 0.42, 0.7, 1.04].map((t, j) => {
      const p = point(t, 2)
      p[2] -= 0.01 + 0.004 * sin(i * 2.67 + j)
      if (long) p[0] += 0.008 * sin(j * 1.77 + i * 0.49)
      if (curl) {
        p[0] += 0.016 * sin(i + j * 2)
        p[2] += 0.017 * cos(i + j * 2)
      }
      return p
    })
    // Flyaway strands leave the major locks and thin out towards the tip.
    for (let k = 0; k < 5; k++) {
      const w = i * 22.42 + k * 5.79
      stroke(
        tuft,
        strands.map(([X, y, z], j) => [
          X + 0.009 * sin(w * 3 + j) + 0.005 * j * sin(w + j),
          y * (0.95 + 0.11 * sin(w)),
          z - 0.01 + 0.006 * cos(j + w),
        ]),
        [0.0002, 0.0014, 0.0011, 0.0007, 0.00004],
        k === 0 ? light : k % 2 ? hair : 0x251b19,
        hairMat,
        0.73,
        4,
        10,
      )
    }
    lock(tuft, strands, curl ? 0.0036 : 0.0021, i % 5 ? hair : light)
  }
  if (curl)
    for (let i = 0; i < 48; i++) {
      const u = i / 24 - 1
      lock(
        tuft,
        Array.from({ length: 9 }, (_, k) =>
          mm([
            96 * u + 14 * sin(k * 0.98 + i),
            12 - 51 * (i % 3) - k * 10 + u * u * 22,
            -29 - 18 * (i % 3) + 12 * cos(k * 0.98 + i) + 23 * u * u,
          ]),
        ),
        0.0066,
        i % 5 ? hair : 0x372326,
      )
    }
  return tuft
}
