// Static landmarks beyond the fighting ground. All timber, tiles, cloth and
// masonry use the same textured, shadowed material as the original gate.
import { lerp, sst } from './lib.js'
import { fbm, groundY } from './world.js'
import { sides, tint } from './landforms.js'
import { arrows, campfire, cart, lookout, palisade, reeds, trebuchet } from './props.js'

const { PI, cos, sin, abs } = Math
const timber = [0.6, 0.48, 0.37],
  black = [0.32, 0.29, 0.25],
  vermilion = [1.38, 0.16, 0.085]
const jade = [0.036, 0.108, 0.071],
  slate = [0.134, 0.16, 0.158],
  ochre = [0.35, 0.208, 0.098]
const cap = { cap: true }

// A wind-bent swallowtail on a crossbar. Folds are built into the cloth,
// so the edge and the reverse read correctly when circling the scene.
export function standard(M, x, y, z, h, w, color = vermilion) {
  const top = y + h
  M.set('wood', black)
  M.rod([x, y, z], [x, top + 0.53, z], 0.115, 0.08, 6)
  M.rod([x - 0.32, top, z], [x + 0.4, top, z], 0.095, 0.095, 5)
  M.set('cloth', [1.46, 0.91, 0.31])
  M.rod([x, top + 0.28, z], [x, top + 0.96, z], 0.18, 0.009, 6)
  const edge = (t, v) => {
    const u = t * (1 - 0.25 * (1 - abs(2 * v - 1)))
    return [
      x + u * w,
      top - 0.34 * v * w + w * (0.054 * sin(u * 7) - u * 0.14),
      z + w * 0.108 * sin(u * 9 + v * 0.7),
    ]
  }
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 2; j++) {
      M.set('cloth', i === 1 ? [1.47, 0.92, 0.31] : color)
      M.quad(
        edge(i / 9, (j + 1) / 2),
        edge((i + 1) / 9, (j + 1) / 2),
        edge((i + 1) / 9, j / 2),
        edge(i / 9, j / 2),
      )
    }
  }
}

// Curved hip roofs, raised corners and ridge caps. Local coordinates.
export function roof(M, y, w, d, rise, tile = [0.58, 0.69, 0.72], simple = false) {
  const X = w / 2,
    Z = d / 2,
    ridge = X * 0.49
  const panel = (s, t, side) => {
    const f = (u, v) => {
      const a = lerp(X, ridge, v),
        b = lerp(Z, 0.1, v)
      const lift = rise * 0.25 * (1 - v) * u ** 4
      return [s * a * (side ? 1 : u), y + lift + rise * (0.34 * v + 0.66 * v * v), t * b * (side ? u : 1)]
    }
    const n = simple ? 4 : 8,
      m = simple ? 2 : 4
    M.set('tile', tile)
    for (let j = 0; j < m; j++) {
      for (let i = 0; i < n; i++) {
        const u = (i * 2) / n - 1,
          v = j / m
        M.quad(f(u, v), f(u + 2 / n, v), f(u + 2 / n, (j + 1) / m), f(u, (j + 1) / m))
      }
      if (!side && !simple) for (const k of sides) M.rod(f(k, j / m), f(k, (j + 1) / m), 0.115, 0.115, 5)
    }
    M.set('wood', black)
    for (let i = 0; i < n; i++) M.rod(f((i * 2) / n - 1, 0), f(((i + 1) * 2) / n - 1, 0), 0.105, 0.105, 4)
  }
  for (const s of sides) {
    panel(s, s, false)
    panel(s, -s, true)
  }
  M.set('tile', tile)
  M.box(0, y + rise, 0, ridge * 2 + 0.61, 0.29, 0.32)
  for (const s of sides)
    M.rod([s * ridge, y + rise, 0], [s * (ridge + 0.52), y + rise + 0.62, 0], 0.23, 0.08, 6)
}

// Galleries on posts or solid whitewashed buildings set back from the eaves.
export function hall(M, w, d, h, levels, open = false, tile) {
  for (let j = 0; j < levels; j++) {
    const x = w * 0.5,
      z = d * 0.5,
      y = j * h,
      cols = Math.max(2, Math.round(w / 3))
    M.set('wood', black)
    M.box(0, y + 0.1, 0, w + 0.96, 0.37, d + 0.96)
    if (!open || j > 0) {
      M.set('plaster', [1.21, 1.17, 1.04], 0.83)
      M.box(0, y + h * 0.46, 0, w - 0.43, h * 0.9, d - 0.48)
      M.set('char')
      M.box(0, y + h * 0.55, 0, w - 0.35, h * 0.36, d - 0.3)
    }
    for (let i = 0; i <= cols; i++) {
      const u = (i * w) / cols - x
      M.set(open ? 'red' : 'wood', open ? [1.32, 0.76, 0.54] : timber)
      for (const s of sides) {
        M.rod([u, y, s * z], [u, y + h, s * z], 0.165, 0.14, 6)
        M.box(u, y + h - 0.52, s * z, 0.52, 0.23, 0.68)
      }
      if (i < cols && !open) {
        for (let k = 1; k < 4; k++)
          M.box(u + (k * w) / (cols * 4), y + h * 0.56, z - 0.11, 0.086, h * 0.41, 0.13)
      }
    }
    M.set('wood', timber)
    for (const s of sides) {
      M.box(0, y + h - 0.25, s * z, w + 0.89, 0.34, 0.41)
      M.box(0, y + 1.02, s * (z + 0.21), w + 0.41, 0.116, 0.15)
    }
    roof(M, y + h - 0.16, w + 3.3, d + 3.2, j === levels - 1 ? 2.3 : 1.27, tile, !open && levels === 1)
    w *= 0.85
    d *= 0.86
  }
}

export function pass(L, fires) {
  const { M, r } = L
  L.horizon([0.19, 0.126, 0.089], 34, 1.75)
  for (const s of sides) {
    const bank = L.slope(s, 58, 12, [0.25, 0.149, 0.084], [0.16, 0.135, 0.054])
    for (let i = 0; i < 15; i++) {
      const x = s * (74 + r() * 37),
        z = 27 + r() * 126
      L.crag(x, z, 12 + r() * 9, 11 + r() * 7, 15 + 26 * r(), tint(ochre, 0.59), -3, 0.69)
    }
    for (let i = 0; i < 8; i++) {
      const x = s * (48 + 22 * r()),
        z = 26 + i * 14
      L.tree(x, Math.max(groundY(x, z) - 0.27, bank(x, z)), z, 6 + 5 * r(), null, false, false, true)
    }
    // Red hanging silk marks the stone bastions on either side of the pass.
    for (const x of [55.9, 67.9, 120, 132]) {
      M.at(x * s, 12.12, 9)
      M.set('wood', timber).rod([-1.78, 0.33, 0], [1.78, 0.33, 0], 0.14, 0.14, 6)
      for (let i = 0; i < 10; i++) {
        const end = -7.6 - r() * 0.78
        const f = (j, h) => [j * 0.28 - 1.4, h, 0.34 + 0.15 * sin(j * 1.73 + h * 0.21) + 0.06 * h]
        M.set('cloth', i === 1 || i === 8 ? [1.48, 0.85, 0.26] : vermilion)
        M.quad(f(i, end), f(i + 1, end), f(i + 1, 0.34), f(i, 0.34))
      }
    }
    for (const x of [16, 35, 51, 77]) fires.push([s * x, x === 16 ? 14.6 : 12, x === 16 ? 5 : -1, 2.4])
    // The allied siege line: engines, shot, wicker mantlets and spare ladders.
    trebuchet(M, s * 47.5, 46, s * 0.3, 1.06, s > 0)
    trebuchet(M, s * 49, 71, s * 0.24, 1.15)
    trebuchet(M, s * 48, 98, s * 0.21, 1, s < 0)
    for (let i = 0; i < 7; i++) {
      const x = s * (42.4 + r() * 1.6),
        z = 24 + i * 14 + r() * 4,
        y = groundY(x, z)
      M.at(x, y, z, s * 0.5 + r() * 0.3, -0.2)
      M.set('wood', [0.86, 0.64, 0.42])
      for (let k = 0; k < 7; k++) M.rod([k * 0.31 - 0.93, 0, 0], [k * 0.31 - 0.93, 1.85 + 0.1 * sin(k * 5), 0], 0.13, 0.12, 6)
      M.set('wood', black)
      for (const h of [0.45, 1.35]) M.rod([-1.1, h, 0.12], [1.1, h, 0.12], 0.07, 0.07, 5)
      M.rod([0, 1.6, -0.1], [0, 0, -1.4], 0.08, 0.08, 5)
      if (i % 2) continue
      M.at(x + s * 2.6, groundY(x + s * 2.6, z), z, r() * 6)
      M.set('stone', [0.68, 0.62, 0.54])
      for (let k = 0; k < 10; k++) M.rod([(k % 4) * 0.62 - 0.9, 0.12 + (k > 6 ? 0.42 : 0), ((k / 4) | 0) * 0.6], [(k % 4) * 0.62 - 0.9, 0.52 + (k > 6 ? 0.42 : 0), ((k / 4) | 0) * 0.6], 0.29, 0.2, 7, cap)
    }
    M.at()
    palisade(M, r, s * 42.5, 104, s * 43, 126, 2.1, 0.8)
  }
  arrows(M, r, L.phone ? 24 : 52, -37, 37, 13, 74)
}

function timberBridge(M, r) {
  const deck = (x) => 10.1 - 0.0027 * x * x
  M.at(0, 0, -2, -0.09)
  // Open triangular timber trusses, braced in both directions.
  for (let x = -36; x <= 36; x += 12) {
    const y = deck(x)
    for (const s of sides) {
      M.set('stone', [0.49, 0.43, 0.38])
      M.box(x, -0.03, s * 2.64, 1.9, 3.6, 2.1, { taper: [0.34, 0.35] })
      M.set('wood', black)
      M.rod([x, 1.31, s * 2.64], [x, y, s * 2.24], 0.39, 0.29, 8)
      M.rod([x, 1.48, s * 2.64], [x, y - 0.75, -s * 2.22], 0.18, 0.17, 6)
      for (const t of sides)
        M.rod([x, 2.34, s * 2.51], [x + t * 5.92, deck(x + t * 6) - 0.51, s * 2.25], 0.28, 0.19, 7)
      M.box(x, y - 1.31, s * 2.22, 5.33, 0.46, 0.54)
      M.box(x, y - 0.84, s * 2.22, 8.2, 0.48, 0.47)
    }
    M.box(x, y - 0.63, 0, 0.65, 0.54, 6.8)
    if (abs(x) === 24) standard(M, x, y, 2.48, 6.8, 5, [0.31, 0.45, 0.51])
  }
  for (let i = 0; i < 120; i++) {
    const x = i * 0.6 - 36,
      y = deck(x)
    M.set('wood', tint(timber, 0.82 + r() * 0.36))
    M.box(x + 0.3, y + (r() - 0.5) * 0.09, 0, 0.594, 0.31, 5.72 + 0.34 * r())
    if (i % 4) continue
    M.set('wood', timber)
    for (const s of sides) {
      const z = s * 2.54
      M.rod([x, y - 0.74, z], [x, y + 1.46, z], 0.142, 0.109, 6, cap)
      for (const h of [-0.42, 0.55, 1.22])
        M.rod([x, y + h, z], [x + 2.4, deck(x + 2.4) + h, z], h < 0 ? 0.25 : 0.074, h < 0 ? 0.25 : 0.074, 6)
    }
  }
}

export function changban(L, fires) {
  const { M, r } = L
  const straw = [0.41, 0.307, 0.089],
    maple = [0.39, 0.112, 0.023]
  L.horizon([0.27, 0.2, 0.124], 31, 1.1)
  // Wind-scoured loess: broad ridges with lighter exposures on the cuts.
  const terrace = (x, z) => {
    const edge = 21 + 7 * sin(x * 0.073) + 5 * cos(x * 0.16)
    const d = -z - edge
    return (
      -2 +
      sst(-2, 26, d) * (9 + fbm(x * 0.027, z * 0.043, 21) * 11) +
      sst(39, 118, d) * (6 + 11 * cos(x * 0.036 + 1)) +
      0.43 * cos(d * 0.76)
    )
  }
  L.grid(L.phone ? 74 : 134, L.phone ? 46 : 75, (u, v) => {
    const x = (u - 0.5) * 259,
      z = -v * 160
    const y = terrace(x, z)
    return [x, y, z, y < 7 ? ochre : straw, 0.55 + fbm(x * 0.18, z * 0.043, 5)]
  })
  for (const s of sides) {
    L.slope(s, 52, 11, ochre, straw, true)
    // Bridge abutments project north from the road into the ravine.
    for (let i = 0; i < 13; i++) {
      const x = s * (36 + r() * 24),
        z = -6 - 25 * r()
      L.crag(x, z, 8 + 9 * r(), 8 + r() * 11, 7 + 4 * r(), ochre, -3, 0.67, straw)
    }
    M.at(s * 39, 0, -2 + s * 3.4, -0.09)
    M.set('stone', [0.74, 0.56, 0.37]).box(0, 2.7, 0, 10, 8.2, 10, { taper: [1.4, 1.51] })
    for (let i = 0; i < 20; i++) {
      const x = s * (49 + r() * 8),
        z = 4 + r() * 130
      L.tree(x, groundY(x, z) - 0.26, z, 5 + r() * 9, tint(i % 4 ? straw : maple, 0.5 + r() * 0.6), false, i < 6)
    }
  }
  // Overturned carts and bundles mark the road the refugees took.
  for (let i = 0; i < 9; i++) {
    const s = i % 2 ? 1 : -1,
      x = s * (43 + r() * 3),
      z = 18 + i * 11.6
    cart(M, r, x, z, r() * 6.28, i % 3 ? [1.05, 0.72, 0.42] : [0.54, 0.62, 0.7], i % 3 === 1 ? 0.24 : 0.04)
    // Field banks carry stooks of cut millet.
    for (let k = 0; k < 3; k++) {
      const u = s * (47 + r() * 9),
        w = z + 4 + r() * 6
      M.at(u, groundY(u, w) - 0.06, w, r() * 6)
      M.set('cloth', tint([1.4, 1.02, 0.42], 0.72 + r() * 0.4))
      M.rod([0, 0, 0], [0, 0.92, 0], 0.62, 0.2, 8)
      M.rod([0, 0.9, 0], [0.1, 1.52, 0], 0.2, 0.46, 8, cap)
    }
  }
  M.at()
  arrows(M, r, L.phone ? 14 : 30, -36, 36, 16, 92)
  // A pair of old trees on the west abutment frames the crossing.
  L.tree(-40, 6.45, -6, 16.3, maple, false, true)
  L.tree(-44, 6.27, -8, 12.8, straw, false, true)
  for (let i = -5; i <= 5; i++) {
    const x = i * 13,
      z = -54 - r() * 14
    M.at(x, terrace(x, z) - 1.8, z, r() * 0.57 - 0.26)
    hall(M, 7 + r() * 3, 5, 4.65, 1, false, i % 3 ? [1.32, 1.01, 0.62] : [0.74, 0.58, 0.42])
  }
  for (let i = 0; i < 28; i++) {
    const x = r() * 157 - 78,
      z = -39 - r() * 24
    L.tree(x, terrace(x, z) - 0.7, z, 4 + r() * 6, i % 3 ? maple : straw)
  }
  timberBridge(M, r)
  // Fires left behind on both verges of the refugees' road.
  for (let i = 0; i < 9; i++) campfire(M, fires, (i % 2 ? -1 : 1) * (42.4 + (i % 3) * 0.5), 18 + i * 11.6, 0.94 + (i % 4) * 0.09)
}

// The gallery climbs the east face, then turns away around the shoulder.
// Each bent is anchored independently in the rock, with a cantilever brace.
function gallery(M) {
  M.at()
  const path = (t) => [3 + 55 * t, 5.3 + 15 * t, -5 + 7 * sin(t * 4.6)]
  for (let i = 0; i < 28; i++) {
    const [x, y, z] = path(i / 28),
      [u, h, v] = path((i + 1) / 28)
    M.set('wood', timber)
    M.box(x, y - 0.26, z - 2, 0.27, 0.37, 6)
    M.rod([x, y - 4, z - 5.2], [x, y - 0.37, z + 0.32], 0.18, 0.14, 6)
    M.rod([x, y - 0.42, z], [u, h - 0.42, v], 0.18, 0.18, 6)
    for (const k of [0, 0.5]) {
      M.box(lerp(x, u, k) + 0.49, lerp(y, h, k), lerp(z, v, k) - 1.14, 1.02, 0.29, 3.66)
    }
    M.set('red', [1.4, 0.74, 0.42])
    M.box(x, y + 0.68, z + 0.3, 0.21, 1.6, 0.21)
    for (const k of [0.47, 1.23]) M.rod([x, y + k, z + 0.3], [u, h + k, v + 0.3], 0.084, 0.084, 6)
    if (i === 7 || i === 19) standard(M, x, y, z + 0.3, 5.4, 4.1)
  }
}

export function dingjun(L, fires) {
  const { M, r } = L
  L.horizon([0.087, 0.154, 0.15], 47, 1.94, 261)
  // Keep the saddle above the cascade low enough to reveal the far peaks.
  for (let i = 0; i < 25; i++) {
    const x = (i - 12) * 13,
      z = -74 - r() * 105
    const h = (28 + r() * 57) * (0.36 + 0.64 * sst(18, 64, abs(x + 10)))
    L.crag(x, z, 14 + r() * 15, 21, h, tint(slate, 0.6 + r() * 0.56), -4, 0.85, jade)
  }
  for (const s of sides) {
    L.slope(s, 54, 18, slate, jade)
    for (let i = 0; i < 23; i++) {
      const x = s * (63 + 19 * r()),
        z = -22 + i * 8.6
      const height = 16 + r() * 43
      L.crag(x, z, 10 + 5 * r(), 10 + r() * 13, height, slate, -2, 0.97, jade)
      L.tree(x, height - 3, z, 5 + 8 * r(), jade, true)
    }
    for (let i = 0; i < 27; i++) {
      const x = s * (48 + r() * 6),
        z = 14 + i * 5.3
      L.crag(x, z, 1.6 + 1.9 * r(), 2 + r() * 4, groundY(x, z) + 0.8 + r() * 2.6, slate, groundY(x, z) - 1.2, 0.35, jade)
      // The crowns of tall trees stay clear of the fighting ground.
      const tall = 7 + r() * 14,
        u = s * Math.max(abs(x), 43.5 + tall * 0.45)
      L.tree(u, groundY(u, z) - 0.18, z, tall, tint(jade, 0.72 + 0.71 * r()), true, i % 3 === 0)
    }
  }
  // The ambush: log chutes, piled boulders and a screened watch on each flank.
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const x = s * (43.4 + r() * 1.5),
        z = 24 + i * 20 + r() * 5
      M.at(x, groundY(x, z), z, s * 0.24)
      for (let k = 0; k < 6; k++) {
        const row = k < 3 ? 0 : k < 5 ? 1 : 2,
          u = k < 3 ? k - 1 : k < 5 ? k - 3.5 : 0
        M.set('wood', tint([0.72, 0.5, 0.34], 0.72 + 0.5 * r()))
        M.rod([u * 0.58, 0.29 + row * 0.5, -1.9], [u * 0.58, 0.31 + row * 0.5, 1.9], 0.29, 0.27, 9, cap)
      }
      M.set('wood', black)
      for (const k of sides) M.rod([k * 0.98, -0.4, 0.8], [k * 1.03, 1.2, 0.8], 0.1, 0.08, 6)
    }
    lookout(M, s * 47, 66, 5.6, s * 0.2, [0.62, 0.74, 0.4])
    palisade(M, r, s * 43.2, 70, s * 43, 88, 2.2, 0.8)
  }
  M.at()
  arrows(M, r, L.phone ? 12 : 26, -36, 36, 40, 104)
  for (const [x, z, w, h] of [
    [-51, -31, 21, 43],
    [-37, -33, 13, 22],
    [-23, -33, 7, 35],
    [-10, -37, 15, 19],
    [2, -34, 8, 19],
    [14, -41, 10, 37],
    [28, -38, 12, 21],
    [42, -45, 9, 52],
    [60, -21, 19, 48],
  ]) {
    L.crag(x, z, w, 14, h, slate, -4, 1.41, jade)
    for (let j = 0; j < 4; j++) L.tree(x + (r() - 0.5) * w, h - 3, z + r() * 5, 4 + r() * 7, jade, true)
  }
  // The shelf curls under the crest. Its lip meets the flow at y=21.3
  // and recedes behind the curtain of water on the way down.
  L.grid(38, 19, (u, v) => {
    const x = -11 + (u - 0.5) * 24,
      f = fbm(0.32 * x, v * 4, 6)
    const z = -26 + 2.3 * v - 25 * sst(0.82, 1, v) - (x + 11) ** 2 * 0.032 + (f - 0.5) * 2
    const y = -3 + 24.4 * sst(0, 0.83, v) + sst(3, 9, abs(x + 11)) * (f * 6 - 0.6)
    return [x, y, z, v > 0.86 ? jade : slate, 0.55 + f]
  })
  // Make an unbroken striated backing for the walkway and its timber pins.
  L.grid(85, 18, (u, v) => {
    const x = -1 + 66 * u,
      t = (x - 3) / 55
    const f = fbm(x * 0.23, v * 3.6, 12)
    const y = -3 + v * (12 + t * 17 + f * 9)
    const z = -5 + 7 * sin(t * 4.6) - 3.7 + 4 * (f - 0.5) - 13 * v ** 17
    return [x, y, z, v > 0.89 ? jade : slate, 0.54 + f]
  })
  for (let i = 0; i < 19; i++) {
    const x = r() * 57,
      t = (x - 3) / 55
    L.tree(x, 9 + t * 17, -12 + 7 * sin(t * 4.6), 4 + 5 * r(), jade, true, i % 4 === 1)
  }
  for (const s of sides) {
    for (let j = 0; j < 11; j++) {
      const x = -11 + s * (10 + 3.2 * j),
        z = -13 + sin(j * 2.1) * 6
      const h = s === -1 ? 8 + r() * 9 : 1 + r() * 4
      L.crag(x, z, 5.3, 7, h, slate, -2, 0.78, jade)
      if (s < 0 && abs(x + 34) > 6) L.tree(x, h - 2, z, 6 + r() * 5, jade, true, true)
    }
  }
  M.at(-34, 11.9, -12, 0.21)
  M.set('brick', [0.52, 0.57, 0.58]).box(0, -6.04, 0, 13.6, 15.61, 12.2, { taper: [1.6, 1.6] })
  M.at(-34, 13.68, -12, 0.21)
  hall(M, 9.5, 6.5, 4.15, 1, true)
  gallery(M)
  // Watch fires between the log chutes, and one on each platform.
  for (let i = 0; i < 10; i++) campfire(M, fires, (i % 2 ? 1 : -1) * 42.2, 17.5 + (i >> 1) * 19.6 + (i % 2) * 1.5, 0.92 + (i % 3) * 0.1)
  for (const s of sides) fires.push([s * 47, groundY(s * 47, 66) + 6.3, 66, 1.05])
}

// A light-coloured river town around the ford. Each span has a true arch
// soffit, voussoirs, spandrels and a gently cambered stone parapet.
function stoneBridge(M) {
  M.at(-18, 0, -8, -0.16)
  for (let j = -2; j <= 2; j++) {
    const x = j * 17,
      R = 7.36,
      H = 6.6 - abs(j) * 0.87
    const point = (t, d, s) => [x - cos(t * PI) * (R + d), 0.23 + sin(t * PI) * (H + d), s * 2.53]
    const top = ([u, , z]) => [u, 8.51 - 0.0019 * u * u, z]
    M.set('stone', [0.76, 0.84, 0.81])
    for (const s of sides) {
      const u = x + s * 8.5,
        y = 8.51 - 0.0019 * u * u
      M.box(u - s * 0.53, (y - 2) / 2, 0, 1.09, y + 2, 5.13)
      M.box(u - s * 0.72, -0.18, 0, 1.44, 2.74, 6.5, { taper: [0.12, 0.42] })
    }
    for (let i = 0; i < 16; i++) {
      const t = i / 16,
        v = (i + 1) / 16
      M.set('stone', [0.69, 0.71, 0.69], 0.53)
      M.quad(point(t, 0, -1), point(v, 0, -1), point(v, 0, 1), point(t, 0, 1))
      for (const s of sides) {
        const a = point(t, 0, s),
          b = point(v, 0, s),
          c = point(v, 0.77, s),
          d = point(t, 0.77, s)
        M.set('stone', tint([1.1, 1.03, 0.94], i % 2 ? 0.86 : 1.13))
        M.quad(a, b, c, d)
        M.set('brick', [0.72, 0.79, 0.85])
        M.quad(d, c, top(c), top(d))
      }
    }
    for (let i = 0; i < 8; i++) {
      const u = x - 8.5 + i * 2.125,
        y = 8.51 - 0.0019 * u * u
      M.set('stone', [1.12, 1.09, 0.96])
      M.box(u + 1.06, y, 0, 2.13, 0.52, 5.78)
      for (const s of sides) {
        M.box(u, y + 0.77, s * 2.57, 0.27, 1.58, 0.27)
        M.box(u + 1.06, y + 0.93, s * 2.57, 2.13, 0.16, 0.19)
      }
    }
  }
  M.at(-18, 8.74, -8, -0.16)
  hall(M, 8, 4.4, 3.93, 1, true)
}

export function hefei(L, fires) {
  const { M, r } = L
  L.horizon([0.12, 0.18, 0.16], 21, 1.84)
  // Low quay with two staggered rows of white houses.
  M.at(0, 0, -44)
  M.set('brick', [0.7, 0.84, 0.87]).box(0, -0.24, 0, 216, 4.68, 29)
  for (let i = -7; i <= 7; i++) {
    const x = i * 13.9
    M.at(x, 2, -41 - r() * 6, 0.14 * r() - 0.07)
    hall(M, 8 + 2 * r(), 6, 3.73, r() < 0.63 ? 1 : 2, false, tint([0.47, 0.65, 0.72], 0.7 + r() * 0.48))
    M.at(x + 6, 4.91, -64 - r() * 8)
    M.set('plaster', [0.87, 0.93, 0.97]).box(0, 0, 0, 11.6, 11, 8)
    roof(M, 5.35, 14, 9, 2.47, [0.45, 0.54, 0.64], true)
    L.tree(x - 6, 1.8, -33, 6 + r() * 9, tint([0.117, 0.184, 0.074], 0.7 + r() * 0.6))
  }
  // Wharf and tall, open-sided lookout at the eastern landing.
  M.at(34, 0, -7, 0.16)
  M.set('brick', [0.61, 0.79, 0.82])
  M.box(0, 0.67, 0, 23, 6, 18, { taper: [1.27, 1.38] })
  M.set('stone', [0.89, 0.98, 0.97])
  M.box(0, 3.61, 0, 21, 0.53, 16)
  M.at(34, 3.85, -7, 0.16)
  hall(M, 14, 10, 3.86, 4, true, [0.41, 0.58, 0.66])
  M.set('wood', black).rod([0, 16, 0], [0, 20, 0], 0.27, 0.06, 8)
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const x = s * (53 + r() * 4),
        z = 21 + i * 23
      M.at(x, groundY(x, z) - 0.42, z, -s * 1.49 + r() * 0.17)
      hall(M, 10 + r() * 5, 7, 4.5, i % 3 ? 1 : 2, false, [0.45, 0.6, 0.7])
      L.tree(x - s * 5, groundY(x - s * 5, z + 9) - 0.33, z + 9, 8 + r() * 7, [0.096, 0.19, 0.09], false, true)
    }
    for (let i = 0; i < 5; i++) {
      M.at(s * (64 + i * 9), -0.4, -9 - r() * 13, r() * 0.53)
      M.set('wood', black)
      M.box(0, 0.09, 0, 9, 1.53, 2.67, { taper: [-1.24, -0.57] })
      M.set('wood', timber).box(0, 1.2, 0, 5, 1.75, 3.1, { taper: [0.15, 0.49] })
      M.set('wood', black).rod([0, 0.7, 0], [0, 6 + r() * 7, 0], 0.14, 0.08, 6)
    }
  }
  stoneBridge(M)
  // Reed beds, mooring piles and drying nets edge the braided ford.
  for (let i = 0; i < (L.phone ? 34 : 76); i++) {
    const s = i % 2 ? 1 : -1,
      x = s * (41.6 + r() * 5),
      z = 11 + r() * 112
    if (groundY(x, z) < 0.24) reeds(L, x, z, L.phone ? 8 : 15, 1.5 + r() * 0.9, [0.66, 0.84, 0.36])
  }
  for (const s of sides)
    for (let i = 0; i < 7; i++) {
      const z = 20 + i * 15,
        x = s * 43.4,
        y = groundY(x, z)
      M.at(x, y, z, s * 0.2)
      M.set('wood', black)
      for (const k of [-1.7, 0, 1.7]) M.rod([0, -0.8, k], [0.1 * sin(k * 9 + i), 1.35 + 0.3 * sin(i + k), k], 0.15, 0.13, 7, cap)
      if (i % 2) continue
      M.set('cloth', [0.72, 0.66, 0.5])
      for (let k = 0; k < 12; k++) M.rod([0, 1.2, -1.7 + k * 0.29], [0.24, 0.2 + 0.2 * sin(k), -1.6 + k * 0.29], 0.013, 0.013, 3)
      for (let k = 0; k < 4; k++) M.rod([0.05 * k, 1.16 - k * 0.27, -1.7], [0.05 * k, 1.16 - k * 0.27, 1.7], 0.014, 0.014, 3)
    }
  M.at()
  arrows(M, r, L.phone ? 10 : 22, -36, 36, 16, 100)
  for (const x of [-78, 79]) fires.push([x, 2.3, -35, 2.1])
}

function pavilion(M, w, eave, rise, color, big) {
  const n = big ? 24 : 12,
    b = big ? 1.24 : 1
  M.set('cloth', color)
  M.rod([0, 0, 0], [0, eave, 0], w, w * 0.88, n)
  M.set('cloth', vermilion)
  M.rod([0, eave * 0.77, 0], [0, eave, 0], w * 0.922, w * 0.91, n)
  const point = (i, v) => {
    const a = (i / n) * 2 * PI,
      d = w * (1 - v * 0.96)
    return [d * sin(a), eave + rise * v ** 1.67 + (i % 2) * 0.085 * (1 - v), d * cos(a)]
  }
  for (let i = 0; i < n; i++) {
    M.set('cloth', big && i % 2 ? [0.87, 0.18, 0.067] : tint(color, i % 2 ? 0.81 : 1))
    for (let k = 0; k < 4; k++)
      M.quad(point(i, k / 4), point(i + 1, k / 4), point(i + 1, (k + 1) / 4), point(i, (k + 1) / 4))
    const [x, , z] = point(i, 0)
    M.set('wood', timber)
    M.rod([x * b, 0, z * b], point(i, 0), 0.058, 0.049, 4)
    if (big || i % 2 === 0) M.rod(point(i, 0), point(i + 1, 0), 0.087, 0.086, 5)
  }
  M.set('char')
  M.box(0, eave * 0.36, w * 0.933, w * 0.52, eave * 0.73, w * 0.19)
  M.set('wood', black)
  M.rod([0, eave + rise - 0.36, 0], [0, eave + rise + 0.91, 0], 0.36, 0.11, 8)
  if (big) standard(M, 0, eave + rise, 0, 4.1, 6)
}

export function yiling(L, fires) {
  const { M, r } = L
  const canvas = [1.12, 0.87, 0.57],
    ashes = [0.097, 0.064, 0.045],
    rusty = [0.19, 0.092, 0.026]
  L.horizon(ashes, 29, 1.54)
  // A high command pavilion and long lines of canvas receding up the slope.
  const yAt = (x, z) => -1 + sst(0, 68, -z) * (12 + 6 * sin(x * 0.049)) + 0.64 * sin(x * 0.17)
  L.grid(93, 45, (u, v) => {
    const x = (u - 0.5) * 262,
      z = 4 - v * 123
    return [x, yAt(x, z), z, ashes, 0.66 + 0.6 * r()]
  })
  for (let j = 0; j < 5; j++) {
    for (let i = -7; i <= 7; i++) {
      if (abs(i) < 2 && j < 2) continue
      const x = i * 13 + 3 * sin(j * 3.1) + r() * 3,
        z = -4 - j * 14 + r() * 2
      const y = Math.max(-0.39, yAt(x, z)) - 0.77
      M.at(x, y, z, 0.26 * sin(i))
      pavilion(M, 4.5 + r(), 4.9, 2.6 + r(), r() > 0.36 ? canvas : [0.81, 0.27, 0.13], false)
      if ((i + 2 * j) % 5 === 0) fires.push([x, y + 3.7, z + 4.3, 2.8 + r() * 2.6])
    }
  }
  M.at(0, -0.21, -9)
  pavilion(M, 14, 7.26, 8.45, canvas, true)
  // Standards and hanging swags along the camp avenue.
  for (const s of sides) {
    L.slope(s, 60, 19, ashes, rusty)
    for (let i = 0; i < 10; i++) {
      const x = s * (53 + 2 * sin(i)),
        z = 17 + i * 12.8
      M.at(x, groundY(x, z) - 0.62, z, -s * 1.49)
      pavilion(M, 5.26, 5.42, 3.65, canvas, false)
      if (i % 3 === 0) fires.push([x - s * 4.68, groundY(x, z) + 1.7, z, 3.8 + r() * 2.2])
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (43 + 0.36 * i),
        z = 18 + i * 22
      M.at(x, groundY(x, z) - 0.24, z, -s * 1.14)
      standard(M, 0, 0, 0, 10 + 2 * sin(i), 6)
    }
    for (let j = 0; j < 36; j++) {
      const x = s * (59 + r() * 25),
        z = r() * 186 - 42
      L.tree(x, groundY(x, z) - 0.3, z, 13 + r() * 21, tint(rusty, 0.42 + 0.52 * r()), false, j % 6 === 0, j % 3 !== 0)
    }
    // Scorched breastworks extend the three broken ramparts to the verges.
    for (const z of [94, 62, 33.5]) palisade(M, r, s * 41.6, z, s * 52, z + 1.5, 2.6, 0.7)
    for (let i = 0; i < 6; i++) cart(M, r, s * (43 + r() * 2), 24 + i * 16.4, r() * 6.28, [0.32, 0.25, 0.2], 0.12 + r() * 0.2)
    const x = s * 16
    M.at()
    standard(M, x, 0, 2, 15, 6.7)
    for (let j = 0; j < 16; j++) {
      const a = (t) => [s * (16 + t * 24), 14 - 6 * sin(PI * t) - t * 2, 2.5 + 0.67 * sin(t * 6)]
      const p = a(j / 16),
        q = a((j + 1) / 16)
      M.set('wood').rod(p, q, 0.07, 0.07, 4)
      M.set('cloth', j % 2 ? canvas : vermilion)
      M.quad([p[0], p[1] - 2.55, p[2] + 0.48], [q[0], q[1] - 1.47, q[2] + 0.37], q, p)
    }
    standard(M, 40 * s, 0, 2, 12, 5)
    fires.push([s * 11.43, 3.7, 0.6, 3.52])
  }
  for (let i = 0; i < 48; i++) {
    const x = (r() - 0.5) * 204,
      z = -54 - r() * 34
    L.tree(x, yAt(x, z) - 1, z, 6 + 12 * r(), rusty, false, false, i % 3 === 0)
  }
}
