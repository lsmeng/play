// Walkable landforms, one per chapter. Metres, -Z is north. The same samples
// drive the rendered lattice, the grass and every pair of boots.
import { hash, lerp, sst } from './lib.js'
const { sin, cos, abs, exp, hypot, min, max, floor, PI } = Math
const vn = (x, y, s) => {
  const ix = floor(x),
    iy = floor(y)
  let u = x - ix,
    v = y - iy
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  return lerp(
    lerp(hash(ix + s * 57, iy), hash(ix + 1 + s * 57, iy), u),
    lerp(hash(ix + s * 57, iy + 1), hash(ix + 1 + s * 57, iy + 1), u),
    v,
  )
}
export const ridged = (x, y, s) => 1 - abs(vn(x, y, s) * 2 - 1)
export const fbm = (x, y, s = 0, o = 4) => {
  let f = 0,
    a = 0.5,
    q = 0
  for (let i = 0; i < o; i++) {
    f += a * vn(x, y, s + i)
    q += a
    a *= 0.5
    x *= 2.03
    y *= 2.03
  }
  return f / q
}
export const waterLevel = -0.28
const bell = (d, w) => exp(-((d / w) ** 2))
const roadX = (z) => 6 * sin(z * 0.012)
// Struck by a stone: a dished floor and a low rim of thrown soil.
const crater = (x, z, list) => {
  let h = 0
  for (const [a, b, r, d] of list) {
    const q = hypot(x - a, z - b) / r
    if (q < 2) h += d * (0.31 * bell(q - 1.14, 0.31) - (1 - sst(0, 1.08, q)))
  }
  return h
}
// Positive inside open water beyond the fighting ground.
export const shoreDistance = (x, z, reach) => {
  if (!reach) return -99
  const edge = abs(x) - 45.5 + sin(z * 0.18) * 1.25 + sin(z * 0.43) * 0.55
  const front = 7.8 - z + sin(x * 0.21) * 1.3
  const lateral = min(edge, min(154 - z, reach - 120))
  return min(max(front, lateral), min(z + reach, reach * 1.5 + 48 - abs(x)))
}

const pits = [
  [-19, 63, 4.1, 0.86],
  [23, 71, 3.5, 0.73],
  [13, 55, 4.6, 0.94],
  [-31, 47, 3.8, 0.81],
  [31, 38, 4.4, 0.83],
  [-11, 88, 3.1, 0.61],
  [28, 95, 3.9, 0.71],
  [-34, 81, 4.8, 0.89],
]
const burns = [
  [-22, 73, 4.6, 0.7],
  [17, 47, 5.1, 0.76],
  [30, 82, 3.9, 0.68],
  [-31, 33, 4.3, 0.66],
  [6, 104, 3.6, 0.45],
]

// Ten hulls, lashed beam to beam. Each floats at its own draught.
export const fleet = []
for (let j = 0; j < 2; j++)
  for (let i = -2; i <= 2; i++)
    fleet.push({
      x: i * 18.2,
      z: j ? 96.2 : 35.6,
      half: 8.05,
      long: 29,
      y: 1.18 + 0.3 * sin(i * 2.3 + j * 1.9),
      i,
      j,
    })
function deck(x, z) {
  const j = z > 65.9 ? 1 : 0,
    i = max(-2, min(2, Math.round(x / 18.2)))
  const top = (n, m) => {
    const s = fleet[m * 5 + n + 2],
      u = (x - s.x) / 9.1,
      v = (z - s.z) / 30.3
    return s.y + 0.21 * (1 - u * u) + 0.62 * abs(v) ** 5
  }
  const near = (m) => {
    // Planks laid across the gap sag towards the chain between the bulwarks.
    const u = x / 18.2 - i,
      n = max(-2, min(2, i + Math.sign(u)))
    const t = sst(0.42, 0.58, abs(u)),
      a = top(i, m)
    return lerp(a, top(n, m), t) - 0.17 * bell(abs(u) - 0.5, 0.055) * (n === i ? 0 : 1)
  }
  const t = sst(63.7, 68.1, z)
  const h = t <= 0 ? near(0) : t >= 1 ? near(1) : lerp(near(0), near(1), t)
  return h - 0.14 * bell(z - 65.9, 1.35)
}
const tread = (u) => {
  const n = floor(u)
  return n + sst(0.3, 0.72, u - n)
}
const braid = [
  (x) => 61 + 8 * sin(x * 0.055) + 2.6 * sin(x * 0.13 + 1),
  (x) => 94 + 6 * sin(x * 0.047 + 2),
  (x) => 30 + 4.4 * sin(x * 0.062 + 4),
]
const brook = (x) => 31.5 + 3.8 * sin(x * 0.071) + 1.5 * sin(x * 0.19 + 2)
export const dike = (z) => 11 * sin(z * 0.047 + 0.4)
export const icePath = (x) => 66 + 7 * sin(x * 0.047 + 0.5) + 2 * sin(x * 0.13)
export const altar = [0, 15]
const ramparts = [
  [94, -12],
  [62, 15],
  [33.5, -6],
]

// Height of each arena, with the reach of open water to the north of it.
export const terrain = [
  {
    // Approach saps, stone strikes and a dry ditch below the pass.
    reach: 0,
    h(x, z) {
      const lane = bell(x - roadX(z), 6.4),
        rough = (fbm(x * 0.062, z * 0.062, 71, 3) - 0.5) * 0.74
      const zig = z - 58 - 6.4 * (abs(((x * 0.052 + 40.3) % 2) - 1) * 2 - 1)
      const sap = (0.68 * bell(zig - 3.3, 2.3) - 0.82 * bell(zig, 2.05)) * (1 - 0.86 * lane)
      const ditch = 1.42 * bell(z - 28.4 - 1.3 * sin(x * 0.11), 4.4) * (1 - 0.9 * lane)
      const knoll = 2.9 * sst(77, 113, z) * (0.86 + 0.22 * sin(x * 0.055 + 1))
      return (rough + sap + crater(x, z, pits)) * sst(10, 25, z) + knoll - ditch
    },
    cover(x, z, h) {
      const zig = z - 58 - 6.4 * (abs(((x * 0.052 + 40.3) % 2) - 1) * 2 - 1)
      const cut = bell(zig, 3.6) + bell(z - 28.4, 6) + bell(x - roadX(z), 5)
      return [0.44 + 0.5 * min(1, cut), 0.1 + 0.35 * sst(-0.5, -1.2, h), 0.75 * sst(17, 11, z)]
    },
  },
  {
    // The long loess slope drops in cultivated steps towards the bridge.
    reach: 68,
    h(x, z) {
      const t = z + 5.4 * sin(x * 0.057) + 3 * sin(x * 0.021 + 1)
      const step = 1.17 * tread(max(0, (t - 23) / 17.2)),
        lane = 13.5 * sin(z * 0.044 + 0.6)
      const cut = 0.92 * bell(x - lane, 4.3) * sst(16, 32, z)
      return min(step, 6.5) - cut + (fbm(x * 0.071, z * 0.071, 73, 3) - 0.5) * 0.62 * sst(9, 24, z)
    },
    cover(x, z) {
      const t = (z + 5.4 * sin(x * 0.057) + 3 * sin(x * 0.021 + 1) - 23) / 17.2,
        f = t - floor(t)
      const lane = bell(x - 13.5 * sin(z * 0.044 + 0.6), 3.9)
      return [min(1, 0.31 + 0.72 * lane + 0.5 * bell(f - 0.51, 0.15)), 0, 0]
    },
  },
  {
    reach: 262,
    deck: true,
    h: (x, z) => deck(x, z),
    cover: () => [1, 1, 0],
  },
  {
    // Two braided channels cut across gravel bars at the ford.
    reach: 35,
    h(x, z) {
      const bar = 0.5 + (fbm(x * 0.047, z * 0.061, 75, 3) - 0.5) * 1.05
      const a = bell(z - braid[0](x), 7.6),
        b = bell(z - braid[1](x), 4.9),
        c = bell(z - braid[2](x), 4.6)
      return lerp(lerp(lerp(bar, -0.77, a), -0.63, b), -0.56, c) * sst(7, 15, z) + 0.3 * sst(17, 9, z)
    },
    cover(x, z, h) {
      const slab = bell(x - roadX(z), 2.7)
      return [0.4 + 0.6 * sst(0.55, -0.1, h), sst(0.1, -0.2, h), max(0.8 * sst(18, 13, z), slab * 0.78)]
    },
  },
  {
    // Ledges below the falls; a brook separates the foot of the mountain.
    reach: 36,
    h(x, z) {
      const wave = 10 * sin(x * 0.049 + 0.7)
      const crest = 3.35 * bell(z - 73 - wave, 24),
        lean = 1.25 * sin((x + 9) * 0.05) * sst(39, 61, z)
      const h = crest + lean + (fbm(x * 0.068, z * 0.068, 77, 3) - 0.5) * 0.98 * sst(9, 24, z)
      const ledge = lerp(h, tread(h / 0.93) * 0.93, 0.61 * sst(39, 51, z))
      return max(lerp(ledge, -0.68, bell(z - brook(x), 4.2)), -0.74)
    },
    cover(x, z, h) {
      const t = h / 0.93,
        f = t - floor(t)
      const wet = bell(z - brook(x), 4.4)
      return [0.29 + 0.32 * bell(x - roadX(z), 4.6) + 0.4 * wet, wet, 0.7 * bell(f - 0.51, 0.13) * sst(39, 51, z)]
    },
  },
  {
    // Three breached ramparts divide the linked camps.
    reach: 0,
    h(x, z) {
      let h = 0.62 + (fbm(x * 0.035, z * 0.035, 79, 3) - 0.5) * 2.1
      for (const [at, gap] of ramparts) {
        const d = z - at - 2.3 * sin(x * 0.067 + at)
        h += (1.27 * bell(d, 2.9) - 0.79 * bell(d - 5.6, 2.6)) * (1 - 0.94 * bell(x - gap, 5.4))
      }
      return (h + crater(x, z, burns)) * sst(6, 23, z) - 0.05
    },
    cover(x, z) {
      let m = 0
      for (const [at] of ramparts) m += bell(z - at - 2.3 * sin(x * 0.067 + at), 4.4)
      return [min(1, 0.5 + 0.5 * m), 0, 0]
    },
  },
  {
    // Raised dikes thread black marsh. Its pools never come above the shin.
    reach: 0,
    h(x, z) {
      const f = fbm(x * 0.052, z * 0.052, 81, 3)
      const marsh = lerp(-0.66, 0.63, sst(0.4, 0.6, f))
      const d = min(abs(x - dike(z)), abs(z - 77) + 1.3 * sin(x * 0.11), abs(z - 42) + 1.3 * sin(x * 0.13 + 1))
      const crown = 1.32 + 0.13 * sin(z * 0.21)
      const h = lerp(marsh, crown, sst(9.3, 2.5, d))
      return lerp(h, max(h, 1.02), sst(22, 13, z))
    },
    cover(x, z, h) {
      const d = min(abs(x - dike(z)), abs(z - 77), abs(z - 42))
      return [0.26 + 0.7 * sst(4.3, 1.5, d), sst(0.05, -0.2, h), 0.35 * sst(17, 11, z)]
    },
  },
  {
    // Barchans: long windward backs and short lee faces, cut by a wash.
    reach: 0,
    h(x, z) {
      const dune = (x) => {
        const u = (x * 0.4 + z * 0.916) / 27.4 + 1.13 * fbm(x * 0.021, z * 0.021, 83, 3),
          t = u - floor(u)
        return sst(0, 0.69, t) * (1 - sst(0.69, 1, t)) * (1.22 + 0.86 * fbm(x * 0.027 + 5, z * 0.027, 84, 2))
      }
      // Campaign gates close the track in this strip. Its crests run square
      // across, so both hinges of a gate stand at one height.
      const strip = sst(18, 25, z) * sst(56, 47, z) * sst(34, 23, abs(x))
      const wash = 1.18 * bell(x + 21 + 8 * sin(z * 0.053), 4.8)
      return (lerp(dune(x), dune(x * 0.1), strip) - wash + 0.22) * sst(8, 26, z)
    },
    cover(x, z) {
      return [
        0.8 * bell(x + 21 + 8 * sin(z * 0.053), 4) + 0.25 * bell(x - roadX(z), 4),
        0,
        0.55 * sst(16, 11, z),
      ]
    },
  },
  {
    // Wind-packed drifts either side of a frozen river, then the fort slope.
    reach: 0,
    h(x, z) {
      const f = fbm(x * 0.029 + z * 0.012, z * 0.061, 86, 3),
        drift = 0.25 + 2.05 * sst(0.28, 0.79, f)
      const climb = 3.1 * sst(56, 17, z) * (0.92 + 0.1 * sin(x * 0.06)),
        rise = 1.3 * sst(79, 112, z)
      return lerp(drift + climb + rise, -0.1, sst(13.2, 6.7, abs(z - icePath(x))))
    },
    cover(x, z) {
      const ice = sst(8.2, 5.9, abs(z - icePath(x)))
      return [0.5 * bell(x - roadX(z) - 2.4 * sin(z * 0.13), 3.4) * (1 - ice), ice, 0.3 * sst(15, 11, z)]
    },
  },
  {
    // Three broad rings climb from the plateau to the lamps.
    reach: 0,
    h(x, z) {
      const r = hypot(x - altar[0], z - altar[1])
      const field =
        (fbm(x * 0.041, z * 0.041, 89, 3) - 0.5) * 1.9 * sst(49, 64, r) - 0.62 * bell(x - roadX(z), 5.5) * sst(50, 63, r)
      return field + 0.96 * (sst(49, 45, r) + sst(33.5, 29.5, r) + sst(18.5, 14.5, r))
    },
    cover(x, z) {
      const r = hypot(x - altar[0], z - altar[1])
      return [0.33 + 0.6 * bell(x - roadX(z), 4.8), 0, sst(50.2, 48.6, r)]
    },
  },
]
export const rings = [
  [49, 45, 0],
  [33.5, 29.5, 0.96],
  [18.5, 14.5, 1.92],
]
