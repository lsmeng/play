// Field works shared by several chapters. Everything stands on the relief.
import { lerp, rng } from './lib.js'
import { groundY } from './world.js'
import { sides, tint } from './landforms.js'
const { PI, cos, sin, abs, hypot, min } = Math
const timber = [0.6, 0.48, 0.37],
  black = [0.32, 0.29, 0.25],
  straw = [1.32, 0.98, 0.46],
  cap = { cap: true }

// A sagging run of palisade: every stake is cut and set by hand.
export function palisade(M, r, x0, z0, x1, z1, h, gap = 0.62, sunk = 0.4) {
  const l = hypot(x1 - x0, z1 - z0),
    n = Math.ceil(l / gap)
  M.at()
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = lerp(x0, x1, t) + (r() - 0.5) * 0.12,
      z = lerp(z0, z1, t) + (r() - 0.5) * 0.12,
      y = groundY(x, z),
      k = h * (0.86 + 0.24 * r())
    M.set('wood', tint(timber, 0.68 + 0.5 * r()))
    M.rod([x, y - sunk, z], [x + (r() - 0.5) * 0.17, y + k, z + (r() - 0.5) * 0.17], 0.2, 0.17, 6)
    M.rod([x, y + k - 0.02, z], [x, y + k + 0.46, z], 0.17, 0.01, 6)
    if (i % 5 || i === n) continue
    const u = min(1, (i + 5) / n)
    const q = [lerp(x0, x1, u), 0, lerp(z0, z1, u)]
    for (const k of [0.32, 0.74])
      M.rod([x, y + h * k, z + 0.16], [q[0], groundY(q[0], q[2]) + h * k, q[2] + 0.16], 0.075, 0.075, 5)
  }
}

// A watch platform on splayed legs, with ladder, screens and a thatched hood.
export function lookout(M, x, z, h, turn, hood = straw, snowy = false) {
  const y = groundY(x, z)
  M.at(x, y, z, turn)
  M.set('wood', timber)
  for (const a of sides)
    for (const b of sides) {
      M.rod([a * 1.9, -0.6, b * 1.9], [a * 1.34, h + 2.5, b * 1.34], 0.2, 0.13, 7)
      for (let k = 0; k < 3; k++) {
        const u = 0.12 + k * 0.29,
          w = lerp(1.9, 1.4, u),
          v = lerp(1.9, 1.4, u + 0.27)
        M.rod([a * w, h * u, b * w], [-a * v, h * (u + 0.27), b * v], 0.075, 0.075, 5)
        M.rod([a * w, h * u, b * w], [a * v, h * (u + 0.27), -b * v], 0.075, 0.075, 5)
      }
    }
  M.box(0, h, 0, 3.6, 0.22, 3.6)
  for (let i = 0; i < 9; i++)
    for (const s of sides) {
      M.set('wood', tint(timber, 0.74 + 0.3 * abs(sin(i * 7 + s))))
      M.box(-1.6 + i * 0.4, h + 0.68, s * 1.72, 0.37, 1.2, 0.09)
      M.box(s * 1.72, h + 0.68, -1.6 + i * 0.4, 0.09, 1.2, 0.37)
    }
  M.set('wood', black)
  for (let i = 0; i < 11; i++) M.rod([-0.34, (i * h) / 11, 2.14 - i * 0.03], [0.34, (i * h) / 11, 2.14 - i * 0.03], 0.045, 0.045, 5)
  for (const s of sides) M.rod([s * 0.34, 0, 2.16], [s * 0.34, h, 1.84], 0.06, 0.06, 5)
  for (let k = 0; k < 4; k++) {
    M.set(snowy && k > 1 ? 'plaster' : 'cloth', snowy && k > 1 ? [1.5, 1.55, 1.59] : tint(hood, 1 - k * 0.09))
    const w = 2.65 - k * 0.68
    M.box(0, h + 2.68 + k * 0.42, 0, w * 2, 0.44, w * 2, { taper: [0.62, 0.62] })
  }
}

export function cart(M, r, x, z, turn, load = straw, tilt = 0) {
  const y = groundY(x, z)
  M.at(x, y, z, turn, 0, tilt)
  M.set('wood', timber)
  M.box(0, 1.02, 0, 3.1, 0.16, 1.7)
  for (const s of sides) {
    M.box(0, 1.32, s * 0.83, 3.1, 0.46, 0.09)
    M.rod([1.4, 1, s * 0.62], [3.7, 0.7, s * 0.5], 0.07, 0.06, 6)
    for (let k = 0; k < 12; k++) {
      const p = (a) => [-0.35 + 0.79 * cos(a), 0.79 + 0.79 * sin(a), s * 1.02]
      M.rod(p((k * PI) / 6), p(((k + 1) * PI) / 6), 0.068, 0.068, 5)
      if (k % 2 === 0) M.rod([-0.35, 0.79, s * 1.02], p((k * PI) / 6), 0.04, 0.04, 4)
    }
  }
  M.rod([-0.35, 0.79, -1.15], [-0.35, 0.79, 1.15], 0.1, 0.1, 7)
  for (let k = 0; k < 6; k++) {
    M.set('cloth', tint(load, 0.62 + r() * 0.5))
    M.rod([-1.1 + (k % 3) * 0.9, 1.4 + (k > 2 ? 0.42 : 0), -0.6], [-1.1 + (k % 3) * 0.9, 1.4 + (k > 2 ? 0.42 : 0), 0.6], 0.36, 0.33, 8, cap)
  }
  M.at()
}
export function reeds(L, x, z, count, tall, hue) {
  const { M, r } = L
  const y = groundY(x, z)
  M.at(x, y - 0.12, z, r() * 6.28)
  for (let j = 0; j < count; j++) {
    const a = r() * 6.28,
      R = r() * 0.95,
      u = R * cos(a),
      v = R * sin(a),
      h = tall * (0.62 + r() * 0.55),
      bend = 0.2 + r() * 0.5
    M.set('cloth', tint(hue, 0.55 + r() * 0.6))
    M.quad([u - 0.05, 0, v], [u + 0.05, 0, v], [u + bend + 0.012, h, v + bend * 0.3], [u + bend - 0.012, h, v + bend * 0.3])
    if (j % 3) continue
    M.set('cloth', [0.9, 0.62, 0.38])
    M.rod([u + bend * 0.86, h * 0.86, v + bend * 0.26], [u + bend * 1.06, h * 1.12, v + bend * 0.33], 0.055, 0.02, 5)
  }
  M.at()
}
// A watch fire: a ring of stones around leaning, half-burnt billets.
export function campfire(M, fires, x, z, k = 1) {
  const y = groundY(x, z),
    r = rng(Math.round(x * 31 + z * 7))
  M.at(x, y, z, r() * 6.28)
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698
    M.set('stone', tint([0.46, 0.42, 0.38], 0.7 + 0.5 * r()))
    M.rod([0.8 * k * cos(a), -0.12, 0.8 * k * sin(a)], [0.83 * k * cos(a), 0.17 + 0.1 * r(), 0.83 * k * sin(a)], 0.22 * k, 0.14 * k, 6, cap)
  }
  M.set('char')
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.3
    M.rod([0.63 * k * cos(a), 0.03, 0.63 * k * sin(a)], [-0.12 * k * cos(a), 0.74 * k, -0.12 * k * sin(a)], 0.09 * k, 0.06 * k, 6, cap)
  }
  M.at()
  fires.push([x, y + 0.2, z, 1.14 * k])
}
// Spent arrows and broken shafts, low enough to stay beneath the line of sight.
export function arrows(M, r, n, x0, x1, z0, z1, k = 1) {
  for (let i = 0; i < n; i++) {
    const cx = lerp(x0, x1, r()),
      cz = lerp(z0, z1, r()),
      wind = r() * 6.28
    for (let j = 0; j < 4; j++) {
      const x = cx + (r() - 0.5) * 2.4,
        z = cz + (r() - 0.5) * 2.4,
        l = (0.42 + r() * 0.3) * k
      M.at(x, groundY(x, z) - 0.05, z, wind + r() * 0.5, 0.95 + r() * 0.34)
      M.set('wood', [1.2, 0.95, 0.66]).rod([0, 0, 0], [0, l, 0], 0.011, 0.011, 4)
      M.set('cloth', r() < 0.5 ? [1.2, 1.12, 1] : [0.95, 0.2, 0.12])
      M.quad([-0.045, l * 0.72, 0], [0.045, l * 0.72, 0], [0.045, l, 0], [-0.045, l, 0])
      M.quad([0, l * 0.72, -0.045], [0, l * 0.72, 0.045], [0, l, 0.045], [0, l, -0.045])
    }
  }
  M.at()
}
// A counterweight engine, left aimed at the wall.
export function trebuchet(M, x, z, turn, k = 1, broken = false) {
  const y = groundY(x, z)
  M.at(x, y, z, turn)
  const q = (p) => p.map((v) => v * k)
  const bar = (a, b, w, v = w, n = 7) => M.rod(q(a), q(b), w * k, v * k, n, cap)
  M.set('wood', timber)
  for (const s of sides) {
    bar([s * 1.9, 0.2, -3.6], [s * 1.9, 0.2, 3.6], 0.24)
    bar([s * 1.9, 0.2, -3.1], [s * 1.35, 5.9, 0], 0.21, 0.17)
    bar([s * 1.9, 0.2, 3.1], [s * 1.35, 5.9, 0], 0.21, 0.17)
    bar([s * 1.78, 1.9, -2.05], [s * 1.78, 1.9, 2.05], 0.13)
    bar([s * 2.9, 0.2, 0], [s * 1.5, 3.9, 0], 0.13)
    for (let j = 0; j < 12; j++) {
      const p = (a) => [s * 2.35, 0.7 + 0.7 * sin(a), 2.6 + 0.7 * cos(a)]
      bar(p((j * PI) / 6), p(((j + 1) * PI) / 6), 0.08, 0.08, 5)
      if (j % 2 === 0) bar([s * 2.35, 0.7, 2.6], p((j * PI) / 6), 0.05, 0.05, 4)
    }
  }
  for (const v of [-3.2, -1.2, 1.2, 3.2]) bar([-2.1, 0.32, v], [2.1, 0.32, v], 0.17)
  bar([-1.7, 5.9, 0], [1.7, 5.9, 0], 0.24, 0.24, 9)
  const t = broken ? 0.34 : -0.72
  const arm = (d) => [0, 5.9 + d * sin(-t), d * cos(t)]
  M.set('wood', [0.78, 0.55, 0.38])
  bar(arm(-2.7), arm(broken ? 4.4 : 9.3), 0.31, 0.12, 9)
  M.set('char', [1.1, 1, 0.85])
  for (let j = -2; j < 5; j++) bar(arm(j * 0.9), arm(j * 0.9 + 0.12), 0.33 - 0.02 * (j + 2))
  const c = arm(-2.7)
  M.set('wood', black).box(0, (c[1] - 1.5) * k, c[2] * k, 2.1 * k, 2.1 * k, 1.9 * k, { taper: [-0.2 * k, -0.12 * k] })
  M.set('stone', [0.7, 0.64, 0.56])
  for (let j = 0; j < 5; j++) M.box((j * 0.38 - 0.76) * k, (c[1] - 0.36) * k, (c[2] + 0.4 * sin(j * 4)) * k, 0.5 * k, 0.42 * k, 0.54 * k)
  M.at()
}

// Dry thorn and straw, ankle high, thicker towards the verges.
export function tufts(M, r, count, hue, bare = () => false) {
  for (let i = 0; i < count; i++) {
    const wide = r() < 0.45,
      x = wide ? (r() < 0.5 ? -1 : 1) * (27 + r() * 15) : r() * 60 - 30,
      z = 13 + r() * 106,
      size = 0.55 + 0.45 * r(),
      blades = 9 + Math.floor(r() * 7)
    if (bare(x, z)) continue
    M.at(x, groundY(x, z) - 0.03, z, r() * 6.28)
    for (let k = 0; k < blades; k++) {
      const a = (k / blades) * 6.28 + r() * 0.5,
        c = Math.cos(a),
        s = Math.sin(a)
      const root = 0.02 + 0.07 * r(),
        lean = (0.1 + 0.2 * r()) * size,
        h = (0.17 + 0.21 * r()) * size,
        w = 0.011 + 0.008 * r()
      M.set('cloth', tint(hue, 0.6 + 0.6 * r()))
      M.quad(
        [c * root + s * w, 0, s * root - c * w],
        [c * root - s * w, 0, s * root + c * w],
        [c * (root + lean) - s * w * 0.25, h, s * (root + lean) + c * w * 0.25],
        [c * (root + lean) + s * w * 0.25, h, s * (root + lean) - c * w * 0.25],
      )
    }
  }
}
