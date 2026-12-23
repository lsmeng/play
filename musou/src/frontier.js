// Landmarks of the last four chapters: the burning depot at Wuchao, the loess
// gate of Tongguan, the snowbound fort at Qishan and the altar at Wuzhang.
import { lerp, sst } from './lib.js'
import { groundY, fbm } from './world.js'
import { altar, rings, dike, icePath } from './relief.js'
import { sides, tint } from './landforms.js'
import { standard, hall } from './landmarks.js'
import { palisade, lookout, cart, reeds } from './props.js'

const { PI, cos, sin, abs, min } = Math
const timber = [0.6, 0.48, 0.37],
  black = [0.32, 0.29, 0.25],
  vermilion = [1.38, 0.16, 0.085],
  straw = [1.32, 0.98, 0.46],
  cap = { cap: true }
const loess = [0.36, 0.232, 0.118],
  snow = [0.47, 0.485, 0.5],
  basalt = [0.09, 0.1, 0.112]

// ---------------------------------------------------------------- 6 Wuchao
// Grain stores: a woven drum, rope hoops, a thatched cone, sacks and a ramp.
function granary(L, x, z, w, h, burning) {
  const { M, r } = L
  const y = groundY(x, z),
    n = L.phone ? 11 : 18
  M.at(x, y, z, r() * 6)
  M.set('wood', timber)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI
    M.rod([cos(a) * w * 0.86, -0.5, sin(a) * w * 0.86], [cos(a) * w * 0.86, 0.72, sin(a) * w * 0.86], 0.19, 0.17, 6)
  }
  M.rod([0, 0.62, 0], [0, 0.82, 0], w * 1.07, w * 1.07, n, cap)
  const wall = (i, v) => {
    const a = (i / n) * 2 * PI,
      R = w * (0.97 + 0.055 * sin(v * PI) + 0.012 * sin(i * 5))
    return [R * sin(a), 0.8 + v * h, R * cos(a)]
  }
  for (let i = 0; i < n; i++) {
    const gutted = burning && (i % 7 === 2 || i % 7 === 3)
    for (let k = 0; k < 4; k++) {
      if (gutted && k > 1) continue
      M.set(burning && (k > 1 || gutted) ? 'char' : 'cloth', burning && (k > 1 || gutted) ? [1.4, 1, 0.8] : tint(straw, 0.55 + 0.17 * (k % 2) + 0.18 * r()))
      M.quad(wall(i, k / 4), wall(i + 1, k / 4), wall(i + 1, (k + 1) / 4), wall(i, (k + 1) / 4))
    }
  }
  for (const v of [0.06, 0.36, 0.67, 0.96])
    for (let i = 0; i < n; i++) {
      M.set('wood', black)
      M.rod(tint(wall(i, v), 1.012), tint(wall(i + 1, v), 1.012), 0.07, 0.07, 4)
    }
  const eave = 0.8 + h,
    rise = w * 0.86
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < n; i++) {
      if (burning && (i * 3 + k * 5) % 7 < 2 + k * 0.4) continue
      const f = (a, v, d = 0) => {
        const R = w * 1.3 * (1 - v) ** 0.94 + 0.05
        return [R * sin(a), eave - 0.32 + rise * v + d, R * cos(a)]
      }
      const a = (i / n) * 2 * PI,
        b = ((i + 1) / n) * 2 * PI
      const c = burning ? [0.9 - k * 0.16, 0.5 - k * 0.1, 0.24] : tint(straw, 0.6 + 0.32 * r())
      M.set(burning && k > 1 ? 'char' : 'cloth', c)
      M.quad(f(a, k / 4, 0.12), f(b, k / 4, 0.12), f(b, (k + 1) / 4), f(a, (k + 1) / 4))
    }
  if (burning) {
    M.set('char', [1.6, 1.1, 0.8])
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 2 * PI
      M.rod([w * 1.17 * sin(a), eave, w * 1.17 * cos(a)], [0.1, eave + rise + 0.4, 0], 0.085, 0.06, 5)
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28,
      R = w * 1.25 + r() * 1.4
    M.set('cloth', tint([1.12, 0.86, 0.52], 0.68 + r() * 0.42))
    const sx = R * cos(a),
      sz = R * sin(a)
    M.rod([sx - 0.36, 0.25, sz], [sx + 0.36, 0.27, sz + 0.1], 0.29, 0.25, 8, cap)
  }
  M.at()
}
export function wuchao(L, fires) {
  const { M, r } = L
  L.horizon([0.045, 0.055, 0.07], 25, 1.7, 330)
  // The nearest six blazes also mirror in the pools.
  const rows = [
    [-51, 26, 5, 5.4, 1], [52, 40, 5.4, 5.6, 1], [-52, 63, 4.7, 5.1, 1], [53, 84, 5.1, 5.6, 1],
    [-17, -8, 5.6, 6.1, 1], [21, -13, 5.9, 6.4, 1], [2, -25, 6.4, 7, 0], [-39, -17, 5.6, 6.2, 0],
    [43, -9, 5, 5.7, 0], [-58, 45, 5.2, 5.8, 0], [58, 62, 5, 5.7, 0], [-54, 96, 5, 5.7, 1],
    [55, 110, 5.2, 5.6, 0], [-60, 118, 5.7, 6.1, 0], [-62, 5, 5.6, 6.1, 0], [62, 14, 5.4, 6, 1],
    [-24, -38, 6.2, 6.8, 1], [31, -42, 6.4, 7, 1], [60, -33, 6, 6.7, 0], [-64, -34, 6, 6.5, 0],
  ]
  for (const [x, z, w, h, lit] of rows) {
    granary(L, x, z, w, h, lit)
    if (!lit) continue
    const y = groundY(x, z)
    fires.push([x, y + h * 0.82, z + w * 0.35, w * 0.86])
  }
  // Depot stockade: the breach faces the dike that Cao Cao rode in on.
  palisade(M, r, -47, -1, -16, 3.5, 4.3)
  palisade(M, r, 16, 3.5, 47, -1, 4.3)
  for (const s of sides) {
    palisade(M, r, s * 47, 1, s * 46, 52, 3.7, 0.74)
    palisade(M, r, s * 46.5, 61, s * 47, 128, 3.7, 0.74)
    lookout(M, s * 14.4, 1.4, 6.3, 0.05 * s)
    lookout(M, s * 47.4, 56, 5.8, s * 0.12)
    lookout(M, s * 48, 102, 5.6, s * 0.2)
    fires.push([s * 14.4, groundY(s * 14.4, 1.4) + 7.1, 1.4, 1.2], [s * 47.4, groundY(s * 47.4, 56) + 6.6, 56, 1.15])
    for (let i = 0; i < 4; i++) cart(M, r, s * (43.6 + r()), 21 + i * 26 + r() * 5, s * 1.4 + r() * 0.6, straw, i % 2 ? 0 : 0.11)
    for (let i = 0; i < 9; i++) {
      const z = 15 + i * 12.4,
        x = s * 42.7,
        y = groundY(x, z)
      M.at(x, y, z)
      M.set('wood', black).rod([0, -0.4, 0], [s * 0.14, 2.35, 0], 0.075, 0.06, 6)
      M.set('char').rod([s * 0.14, 2.28, 0], [s * 0.15, 2.72, 0], 0.13, 0.21, 7, cap)
      if (i % 2 === 0) fires.push([x + s * 0.15, y + 2.62, z, 0.5])
    }
    for (let i = 0; i < 26; i++) {
      const x = s * (41.8 + r() * 3.4),
        z = 12 + i * 4.6
      if (groundY(x, z) < 0.45) reeds(L, x, z, L.phone ? 9 : 17, 1.9 + r(), [0.62, 0.66, 0.42])
    }
    M.at(s * 9.4, groundY(s * 9.4, 4), 4)
    standard(M, 0, -0.3, 0, 8.8, 4.7, [0.72, 0.19, 0.12])
    M.at()
  }
  for (let i = 0; i < 40; i++) {
    const x = (r() - 0.5) * 150,
      z = 5.5 - r() * 7
    if (abs(x) > 12) reeds(L, x, z, L.phone ? 8 : 15, 2.1 + r() * 0.8, [0.55, 0.6, 0.4])
  }
  // A corduroy road over the dike: short billets, each bedded into the mud.
  for (let z = 17; z < 118; z += L.phone ? 2.2 : 1.15) {
    const x = dike(z) + (r() - 0.5) * 0.4,
      w = 0.56 + r() * 0.1,
      turn = (r() - 0.5) * 0.1 - 0.4 * cos(z * 0.047 + 0.4)
    const end = (d) => {
      const u = x + d * cos(turn),
        v = z - d * sin(turn)
      return [u, groundY(u, v) - 0.03, v]
    }
    M.set('wood', tint(timber, 0.5 + r() * 0.35))
    for (const k of [-1, 0, 1]) M.rod(end(k * 1.2 - w), end(k * 1.2 + w), 0.1, 0.088, 6, cap)
  }
  M.at()
}

// ---------------------------------------------------------------- 7 Tongguan
// Vertical loess: deep flutes, terraces and a crumbling skirt.
function loessWall(L, along, face, z0, z1, top, back = 34) {
  const cols = L.phone ? 62 : 118,
    rows = L.phone ? 15 : 27
  const seed = L.r() * 19
  const at = (t, v) => {
    const rib = fbm(t * 0.115 + seed, 2.1, 5, 4),
      gully = 1 - abs(fbm(t * 0.052 + seed, 7.7, 8, 3) * 2 - 1)
    const q = v * 4,
      f = q - Math.floor(q),
      ledge = (Math.floor(q) + sst(0.62, 1, f)) / 4
    const depth = back * ledge * 0.52 + 6.5 * (gully - 0.5) + 3.7 * (rib - 0.5) - 5 * (1 - v) ** 6 + fbm(t * 0.6, v * 9, 3, 2) * 1.1
    const h = (top * (0.76 + 0.5 * fbm(t * 0.026 + seed, 1.3, 6, 3)) + 2 * (rib - 0.5)) * min(1, v) - 1.2
    return { rib, gully, depth, h }
  }
  L.grid(cols, rows, (u, v) => {
    const t = lerp(z0, z1, u)
    const { rib, gully, depth, h } = at(t, v)
    const [x, z] = along ? [t, face - depth] : [face + Math.sign(face) * depth, t]
    const bed = 0.72 + 0.3 * sin(h * 2.1 + rib * 5) * 0.5 + 0.42 * (fbm(t * 0.21, h * 0.34, 9, 3) - 0.3)
    return [x, h, z, tint(loess, 0.94 + 0.16 * sin(h * 0.71)), bed * (0.56 + 0.5 * v) * (0.74 + 0.4 * gully)]
  })
  // Foremost point of the face around t, between two heights.
  return (t, y0, y1, w) => {
    let d = 99
    for (let a = -2; a <= 2; a++)
      for (let k = 1; k < 48; k++) {
        const p = at(t + (a * w) / 2, k / 48)
        if (p.h >= y0 && p.h <= y1) d = min(d, p.depth)
      }
    return face + Math.sign(face) * (d === 99 ? 0 : d)
  }
}
function cave(M, x, y, z, turn, w = 2) {
  M.at(x, y, z, turn)
  // The bank is dressed back to a plain face before the arch is cut.
  M.set('ground', [1.5, 1.1, 0.7]).box(0, 1.5, -2.02, w * 3.3, 4.6, 4, { taper: [0.36, 0.5] })
  M.set('char').box(0, 1.35, -0.42, w * 1.6, 2.9, 1)
  const n = 9
  for (let i = 0; i < n; i++) {
    const p = (a, R) => [-cos(a * PI) * R, 1.35 + sin(a * PI) * R, 0.17]
    M.set('brick', i % 2 ? [1.27, 0.98, 0.65] : [1.08, 0.82, 0.55])
    M.quad(p(i / n, w * 0.8), p((i + 1) / n, w * 0.8), p((i + 1) / n, w * 1.06), p(i / n, w * 1.06))
  }
  M.set('wood', timber)
  for (const s of sides) M.box(s * w * 0.84, 0.6, 0.12, 0.25, 1.9, 0.28)
  M.box(0, 1.42, 0.09, w * 1.6, 0.17, 0.2)
  for (let i = -2; i <= 2; i++) M.box(i * w * 0.27, 0.65, 0.02, 0.09, 1.6, 0.09)
  M.at()
}
export function tongguan(L, fires) {
  const { M, r } = L
  L.horizon([0.31, 0.205, 0.11], 40, 1.34, 300)
  for (const s of sides) {
    const bank = loessWall(L, false, s * 57, s > 0 ? -34 : 150, s > 0 ? 150 : -34, 25)
    for (let i = 0; i < 9; i++) {
      const z = 14 + i * 13.6 + r() * 3
      const w = 1.7 + r() * 0.7,
        y = groundY(s * 55, z) - 0.15 + (i % 3 === 1 ? 5.8 : 0)
      cave(M, bank(z, y - 0.5, y + 3.4, w * 1.7) - s * 0.35, y, z, -s * PI * 0.5, w)
    }
    for (let i = 0; i < 9; i++) {
      const x = s * (43 + r() * 7),
        z = 12 + i * 13 + r() * 6
      L.tree(x, groundY(x, z) - 0.2, z, 5 + r() * 5, null, false, false, true)
    }
    // Beacon towers of rammed earth, banded by the timber formwork.
    for (const [x, z, h] of [[62, 24, 27], [74, 82, 31], [48, -30, 13]]) {
      M.at(s * x, 0, z, r())
      M.set('ground', [1.5, 1.12, 0.72])
      for (let k = 0; k < 7; k++)
        M.box(0, h - 7 + k * 1.72, 0, 8.4 - k * 0.52, 1.7, 8.4 - k * 0.52, { taper: [0.2, 0.2] })
      M.set('brick', [1.28, 0.98, 0.66])
      for (let k = -2; k <= 2; k++)
        for (const t of sides) {
          M.box(k * 1.02, h + 5.5, t * 2.34, 0.62, 0.9, 0.42)
          M.box(t * 2.34, h + 5.5, k * 1.02, 0.42, 0.9, 0.62)
        }
      fires.push([s * x, h + 5.4, z, 2.4])
    }
  }
  // The pass itself: battered earth curtain, gatehouse, stair and flags.
  M.at()
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const x = s * (13.6 + i * 9.1),
        z = -13 - i * 0.9 - (i > 3 ? 3 : 0)
      M.at(x, 0, z, -s * 0.09)
      for (let k = 0; k < 6; k++) {
        const g = 0.92 + 0.14 * sin(k * 9 + i)
        M.set('ground', [1.62 * g, 1.2 * g, 0.78 * g], 0.95)
        M.box(0, 0.9 + k * 1.86, 0, 9.6, 1.88, 10.2 - k * 0.55, { taper: [0, 0.24] })
      }
      M.set('wood', timber)
      for (let k = 0; k < 4; k++)
        for (let j = -2; j <= 2; j++) M.rod([j * 1.95, 2.5 + k * 2.3, 4.4], [j * 1.95, 2.5 + k * 2.3, 5.4 - k * 0.38], 0.1, 0.09, 5, cap)
      M.set('brick', [1.24, 0.96, 0.65])
      for (let j = -3; j <= 3; j++) M.box(j * 1.35, 12.25, 3.15, 0.82, 1.28, 0.6)
      if (i % 2) standard(M, 0, 11.4, 1.6, 6.6, 4.8, [1.16, 0.5, 0.14])
    }
    M.at(s * 7.7, 0, -11.4)
    M.set('brick', [1.12, 0.9, 0.64])
    M.box(0, 6, 0, 5.2, 13.6, 12.2, { taper: [0.46, 0.72] })
    M.set('brick', [1.3, 1.02, 0.7]).box(0, 12.7, 0, 4.9, 0.42, 11.4)
    M.at(s * 7.7, 0, -4.4)
    M.set('cloth', [1.3, 0.46, 0.12])
    for (let j = 0; j < 6; j++) M.quad([j * 0.36 - 1.1, 3.6 + (j % 2) * 0.3, 0.14 * sin(j)], [j * 0.36 - 0.74, 3.6 + ((j + 1) % 2) * 0.3, 0.14 * sin(j + 1)], [j * 0.36 - 0.74, 11, 0.1], [j * 0.36 - 1.1, 11, 0.1])
    fires.push([s * 7.7, 13, -7, 2.1], [s * 40.6, 12, -13, 2])
    for (let i = 0; i < 3; i++) cart(M, r, s * (43 + r() * 2), 33 + i * 31 + r() * 6, s * 1.2 + r(), [1.2, 0.9, 0.58], 0.17 + 0.08 * r())
  }
  M.at(0, 0, -11.4)
  M.set('brick', [1.12, 0.9, 0.64]).box(0, 10.6, 0, 10.6, 4.6, 11.6)
  M.set('wood', [1.1, 0.42, 0.24])
  for (const s of sides)
    for (let i = 0; i < 6; i++) M.box(s * (0.45 + i * 0.84), 4.2, -2.2, 0.81, 8.4, 0.4)
  M.at(0, 12.8, -11.4)
  hall(M, 14.5, 7.4, 4.4, 2, true, [0.86, 0.66, 0.44])
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 18,
      z = -72 - r() * 26
    L.crag(x, z, 15 + r() * 9, 16, 26 + r() * 32, tint(loess, 0.82 + 0.3 * r()), -4, 0.8)
  }
  // Shields, spears and broken wheels drown in the sand along the verges.
  for (let i = 0; i < 46; i++) {
    const s = i % 2 ? 1 : -1,
      x = s * (41.4 + r() * 5),
      z = 12 + r() * 112,
      y = groundY(x, z)
    M.at(x, y, z, r() * 6.28, 0.2 + r() * 0.5, r() * 0.4)
    if (i % 3 === 0) {
      M.set('red', [0.9, 0.5, 0.34]).rod([0, 0.1, 0], [0, 0.18, 0], 0.62, 0.56, 12, cap)
      M.set('char', [1.4, 1.2, 0.8]).rod([0, 0.18, 0], [0, 0.3, 0], 0.2, 0.05, 8, cap)
    } else {
      M.set('wood', timber).rod([0, -0.4, 0], [0, 2.3 + r(), 0], 0.035, 0.03, 5)
      M.set('char', [1.5, 1.5, 1.4]).rod([0, 2.3, 0], [0, 2.75, 0], 0.07, 0.004, 4)
    }
  }
  M.at()
}

// ---------------------------------------------------------------- 8 Qishan
export function qishan(L, fires) {
  const { M, r } = L
  L.horizon([0.4, 0.42, 0.46], 58, 1.55, 280)
  const cloak = (x, z, w, d, h, grade = 0.9) => L.crag(x, z, w, d, h, tint(basalt, 0.8 + 0.5 * r()), -3, grade, snow)
  for (let i = 0; i < 27; i++) {
    const x = (i - 13) * 13
    cloak(x, -84 - r() * 82, 15 + r() * 15, 23, (30 + r() * 56) * (0.42 + 0.58 * sst(10, 62, abs(x - 14))))
  }
  for (const s of sides) {
    L.slope(s, 54, 17, [0.36, 0.37, 0.385], snow)
    for (let i = 0; i < 20; i++) {
      const x = s * (65 + 18 * r()),
        z = -20 + i * 9.4,
        h = 15 + r() * 36
      cloak(x, z, 10 + 6 * r(), 10 + r() * 11, h, 0.88)
      pine(L, x, h - 3.4, z, 6 + 7 * r())
    }
    for (let i = 0; i < 24; i++) {
      const x = s * (45 + r() * 8),
        z = 11 + i * 5.1
      if (i % 3 === 0) cloak(x + s * 2, z, 1.4 + 2.2 * r(), 1.4 + r() * 2.6, 0.9 + r() * 2.4 + groundY(x, z), 0.36)
      else pine(L, x, groundY(x, z) - 0.3, z, 6.5 + r() * 9, i % 4 === 1)
    }
    palisade(M, r, s * 42.6, 22, s * 42.2, 52, 2.5, 0.8)
    palisade(M, r, s * 42.4, 82, s * 42.8, 121, 2.5, 0.8)
  }
  // The rocky shelf under the fort, stepped back towards its keep.
  for (const [x, z, w, d, h] of [
    [-31, -20, 17, 13, 9], [-11, -26, 15, 13, 11], [10, -25, 14, 12, 10], [30, -22, 17, 13, 8.6],
    [-20, -46, 21, 17, 19], [15, -49, 24, 18, 21], [48, -30, 15, 15, 15], [-49, -28, 14, 14, 17],
  ]) cloak(x, z, w, d, h, 1.24)
  palisade(M, r, -45, 0, -8.5, 4, 4.7, 0.66)
  palisade(M, r, 8.5, 4, 45, 0, 4.7, 0.66)
  for (const s of sides) {
    lookout(M, s * 8.4, 1.8, 7.2, 0, [1.4, 1.38, 1.36], true)
    lookout(M, s * 45.5, -2, 6.4, s * 0.2, [1.4, 1.38, 1.36], true)
    M.at(s * 13.6, groundY(s * 13.6, 2), 2)
    standard(M, 0, -0.4, 1.5, 9.6, 5.4, [0.27, 0.4, 0.62])
    M.at()
    const y = groundY(s * 5.6, 2)
    M.at(s * 5.6, y, 2)
    M.set('char')
    for (let k = 0; k < 3; k++) M.rod([0.55 * cos(k * 2.09), 0, 0.55 * sin(k * 2.09)], [0, 1.5, 0], 0.07, 0.06, 6)
    M.rod([0, 1.34, 0], [0, 1.72, 0], 0.34, 0.66, 10, cap)
    fires.push([s * 5.6, y + 1.7, 2, 1.1], [s * 8.4, groundY(s * 8.4, 1.8) + 8, 1.8, 1.1])
  }
  M.at(0, 0, 0)
  for (const [x, z, y, w, d, n] of [[-20, -44, 18.4, 12, 7.5, 2], [14, -47, 20.4, 15, 8, 2], [-32, -20, 8.7, 9, 6, 1], [30, -21, 8.3, 9, 6, 1], [-1, -29, 9.8, 13, 7, 1]]) {
    M.at(x, y, z, (r() - 0.5) * 0.24)
    M.set('stone', [0.62, 0.66, 0.72]).box(0, -2, 0, w + 3, 4.2, d + 3, { taper: [0.4, 0.4] })
    M.at(x, y + 0.1, z, 0)
    hall(M, w, d, 3.9, n, false, [1.5, 1.55, 1.6])
    fires.push([x, y + 2.3, z + d * 0.62, 1.5])
  }
  // Stepped path climbs from the gate to the central hall.
  for (let i = 0; i < 22; i++) {
    const t = i / 21,
      z = 1 - 25 * t
    M.at(3 * sin(t * 4), groundY(0, 2) * (1 - t) + 9.6 * t, z)
    M.set('stone', tint([0.98, 1.02, 1.1], 0.8 + 0.3 * r())).box(0, -0.35, 0, 5, 0.86, 1.36)
  }
  // Ice heaves into plates beside the river, outside the lines of battle.
  for (const s of sides)
    for (let i = 0; i < 18; i++) {
      const x = s * (41.6 + r() * 14),
        z = icePath(x) + (r() - 0.5) * 11
      M.at(x, -0.05, z, r() * 6.28, 0.25 + r() * 0.5, (r() - 0.5) * 0.5)
      M.set('plaster', [0.72, 1.02, 1.2]).box(0, 0.12, 0, 1.2 + r() * 1.7, 0.26, 0.9 + r() * 1.3, { taper: [0.08, 0.1] })
    }
  M.at()
}
// A loaded conifer: drooping whorls carry a separate blanket of snow.
function pine(L, x, y, z, h, fine = false) {
  const { M, r } = L
  M.at(x, y, z, r() * 6.28)
  M.set('wood', [0.4, 0.31, 0.26]).rod([0, -0.4, 0], [0.02 * h, h * 0.94, 0], h * 0.026, h * 0.004, 6)
  const whorls = L.phone ? 4 : fine ? 8 : 6
  for (let k = 0; k < whorls; k++) {
    const t = k / whorls,
      R = h * 0.27 * (1 - t) ** 0.82 + 0.16,
      at = h * (0.17 + t * 0.77)
    L.tuft(x + (r() - 0.5) * 0.2, y + at, z + (r() - 0.5) * 0.2, R, h * 0.082, R, [0.034, 0.07, 0.062], fine)
    L.tuft(x + (r() - 0.5) * 0.3, y + at + h * 0.046, z + (r() - 0.5) * 0.3, R * 0.8, h * 0.05, R * 0.8, snow, fine)
  }
  M.at()
}

// ---------------------------------------------------------------- 9 Wuzhang
const dipper = [[-20.5, 4.6], [-13.6, 0.2], [-7, -1.5], [0.6, -3.4], [3.6, -9.8], [12.8, -8.6], [13.6, -1.2]]
function lamp(M, x, z, k, fires, lit = true) {
  const y = groundY(x, z)
  M.at(x, y, z, 0)
  M.set('stone', [0.86, 0.84, 0.9])
  M.rod([0, -0.2, 0], [0, 0.26 * k, 0], 0.86 * k, 0.78 * k, 8, cap)
  M.rod([0, 0.26 * k, 0], [0, 0.52 * k, 0], 0.58 * k, 0.46 * k, 8, cap)
  M.set('char', [2.4, 1.7, 0.9])
  M.rod([0, 0.5 * k, 0], [0, 1.75 * k, 0], 0.17 * k, 0.12 * k, 8)
  M.rod([0, 1.02 * k, 0], [0, 1.16 * k, 0], 0.25 * k, 0.25 * k, 8)
  M.rod([0, 1.72 * k, 0], [0, 2.05 * k, 0], 0.2 * k, 0.72 * k, 14)
  M.rod([0, 2.05 * k, 0], [0, 2.13 * k, 0], 0.76 * k, 0.76 * k, 14)
  M.set('cloth', [1.56, 0.85, 0.24]).rod([0, 1.86 * k, 0], [0, 1.99 * k, 0], 0.62 * k, 0.62 * k, 12, cap)
  if (lit) fires.push([x, y + 1.95 * k, z, 0.55 * k])
  M.at()
}
export function wuzhang(L, fires) {
  const { M, r } = L
  // Ridges across the Wei sit well below the altar and rise into the night.
  for (let k = 0; k < 3; k++) {
    const seed = r() * 17
    L.grid(L.phone ? 120 : 230, L.phone ? 7 : 13, (u, v) => {
      const a = lerp(-2.98, -0.16, u),
        f = fbm(cos(a) * 5 + seed, sin(a) * 5, 4 + k, 5),
        g = fbm(cos(a) * 17 + seed, sin(a) * 17 + v * 3, 9, 4)
      const R = 250 + k * 95 + 74 * v + g * 24
      return [R * cos(a), -27 + v ** 1.12 * (15 + 72 * f ** 1.5 + 13 * g) * (1 + k * 0.52), R * sin(a) * 0.94 + 30, [0.085, 0.082, 0.112], (0.5 + 0.5 * v) * (0.5 + g)]
    })
  }
  // Cliff faces drop away from the plateau on three sides.
  L.grid(L.phone ? 80 : 160, L.phone ? 10 : 18, (u, v) => {
    const x = lerp(-150, 150, u),
      f = fbm(x * 0.09, v * 3.1, 14, 4)
    const lip = -45 + 5 * sin(x * 0.06) - 9 * sst(40, 110, abs(x))
    return [x, 0.16 - 26 * v ** 1.2 + (f - 0.5) * 1.8 * (v > 0.02), lip - 5 - 30 * v ** 1.7 + (f - 0.5) * 7 * sst(0, 0.2, v), tint([0.19, 0.158, 0.142], 1 + 0.2 * sin(v * 19)), 0.42 + 0.8 * f]
  })
  // Curved kerbs and risers finish the three rings of the altar.
  M.at()
  for (const [R0, R1, base] of rings) {
    const n = L.phone ? 60 : 132
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI,
        b = ((i + 1) / n) * 2 * PI
      const at = (t, R) => [altar[0] + R * cos(t), 0, altar[1] + R * sin(t)]
      const p = at(a, R1),
        q = at(b, R1)
      if (abs(p[0]) > 46 || p[2] < -35) continue
      M.set('stone', tint([0.92, 0.88, 0.98], 0.78 + 0.34 * r()))
      const y0 = groundY(p[0], p[2]) + 0.03,
        y1 = groundY(q[0], q[2]) + 0.03,
        s = at(a, R1 + 0.72),
        t = at(b, R1 + 0.72)
      const w0 = groundY(s[0], s[2]) + 0.05,
        w1 = groundY(t[0], t[2]) + 0.05
      M.quad([p[0], y0, p[2]], [q[0], y1, q[2]], [t[0], w1, t[2]], [s[0], w0, s[2]])
      M.quad([s[0], w0, s[2]], [t[0], w1, t[2]], [q[0], y1, q[2]], [p[0], y0, p[2]])
    }
  }
  // Trigram bars are inlaid flush with the innermost pavement.
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    for (let k = 0; k < 3; k++) {
      const R = 9.2 + k * 0.86,
        x = altar[0] + R * sin(a),
        z = altar[1] + R * cos(a)
      M.at(x, groundY(x, z) + 0.012, z, a)
      M.set('char', [3.6, 2.6, 1.4])
      if ((i >> k) & 1) M.box(0, 0, 0, 3.7, 0.028, 0.42)
      else for (const s of sides) M.box(s * 1.07, 0, 0, 1.56, 0.028, 0.42)
    }
  }
  // Seven great lamps repeat the Dipper on the northern terrace.
  for (const [x, z] of dipper) lamp(M, x, z, 1.52, fires)
  M.set('char', [2.6, 1.8, 0.9])
  for (let i = 0; i < 6; i++) {
    const [a, b] = [dipper[i], dipper[i + 1]],
      n = 9
    for (let k = 0; k < n; k++) {
      const p = (t) => [lerp(a[0], b[0], t), groundY(lerp(a[0], b[0], t), lerp(a[1], b[1], t)) + 0.024, lerp(a[1], b[1], t)]
      M.rod(p(k / n), p((k + 0.72) / n), 0.045, 0.045, 4)
    }
  }
  // Forty-nine votive lamps mark the ring and the processional way.
  for (let i = 0; i < 49; i++) {
    const s = i % 2 ? 1 : -1
    const [x, z] = i < 21 ? [altar[0] + 27.5 * sin(PI + (i - 10) * 0.122), altar[1] + 27.5 * cos(PI + (i - 10) * 0.122)] : [s * (42 + 0.7 * sin(i)), 12 + (i - 21) * 4.1]
    lamp(M, x, z, 0.64, fires, i < 21 ? i % 3 === 1 : i % 5 === 1)
  }
  for (const s of sides) {
    // Command tents, crossed halberds and long blue standards at the verges.
    for (let i = 0; i < 6; i++) {
      const x = s * (53 + 3 * sin(i * 3)),
        z = 24 + i * 17,
        y = groundY(x, z)
      M.at(x, y - 0.2, z, -s * 1.4)
      tent(M, 5.6 + r(), 3.4, 3.6)
      M.at(s * 44.6, groundY(s * 44.6, z + 8), z + 8, -s * 1.1)
      standard(M, 0, -0.4, 0, 9 + sin(i), 5, i % 2 ? [0.22, 0.33, 0.56] : [0.94, 0.9, 0.82])
    }
    M.at()
    palisade(M, r, s * 47.5, 20, s * 47.5, 126, 2.7, 0.9)
    M.at(s * 25, groundY(s * 25, -9), -9)
    standard(M, 0, -0.3, 0, 11.5, 6, [0.94, 0.9, 0.82])
    for (let i = 0; i < 18; i++) {
      const x = s * (62 + r() * 32),
        z = -20 + r() * 158
      L.tree(x, groundY(x, z) - 0.3, z, 9 + r() * 9, [0.07, 0.085, 0.052], true, i % 3 === 0)
    }
  }
  // The four-wheeled chair waits empty beneath a feathered canopy.
  M.at(0, groundY(0, 1.5), 1.5)
  M.set('wood', black).box(0, 0.86, 0, 1.6, 0.14, 1.36)
  M.set('wood', [0.9, 0.5, 0.3]).box(0, 1.62, -0.6, 1.5, 1.5, 0.12)
  for (const s of sides) {
    M.box(s * 0.78, 1.28, 0, 0.1, 0.8, 1.3)
    for (let k = 0; k < 14; k++) {
      const p = (a) => [s * 0.98, 0.62 + 0.62 * sin(a), 0.62 * cos(a)]
      M.rod(p((k * PI) / 7), p(((k + 1) * PI) / 7), 0.055, 0.055, 5)
      if (k % 2) M.rod([s * 0.98, 0.62, 0], p((k * PI) / 7), 0.03, 0.03, 4)
    }
  }
  M.set('char', [2.2, 1.5, 0.8]).rod([0, 0.9, -0.62], [0, 4.1, -0.62], 0.05, 0.045, 6)
  for (let k = 0; k < 3; k++) {
    M.set('cloth', k === 1 ? [1.46, 0.9, 0.3] : [0.96, 0.94, 0.88])
    M.rod([0, 3.56 + k * 0.22, -0.4], [0, 3.78 + k * 0.22, -0.4], 1.5 - k * 0.34, 1.26 - k * 0.36, 16)
  }
  M.at()
}
function tent(M, w, eave, rise) {
  const n = 14
  const p = (i, v) => {
    const a = (i / n) * 2 * PI
    return v < 0 ? [w * sin(a), 0, w * cos(a)] : [w * (1 - v * 0.95) * sin(a), eave + rise * v ** 1.5, w * (1 - v * 0.95) * cos(a)]
  }
  for (let i = 0; i < n; i++) {
    M.set('cloth', i % 2 ? [0.62, 0.66, 0.72] : [0.79, 0.8, 0.82])
    M.quad(p(i, -1), p(i + 1, -1), p(i + 1, 0), p(i, 0))
    for (let k = 0; k < 3; k++) M.quad(p(i, k / 3), p(i + 1, k / 3), p(i + 1, (k + 1) / 3), p(i, (k + 1) / 3))
    M.set('wood', timber).rod(p(i, 0), p(i + 1, 0), 0.08, 0.08, 5)
  }
  M.set('char').box(0, eave * 0.42, w * 0.95, w * 0.42, eave * 0.84, 0.2)
}
