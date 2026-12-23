import { THREE as B } from './lib.js'
import {
  add,
  vec,
  sides,
  patch,
  stroke,
  ell,
  band,
  rod,
  line,
  black,
  bronze,
  steel,
  gold,
} from './warrior-sculpt.js'
import { bell } from './warrior-crown.js'
const { sin, cos, PI } = Math
// Profiles are [height, centreline, half-width]. Each bevel has its own
// normals. Keep the glint on a real cutting edge even for curved heads.
function blade(b, rows, trim, dark = false) {
  const depth = 0.023
  const point = (j, u, s) => {
    const [y, x, r] = rows[j]
    return [
      x + r * u,
      y,
      s *
        depth *
        Math.min(1, r / 0.043) *
        (1 - 0.54 * Math.abs(u) - 0.45 * Math.max(0, (Math.abs(u) - 0.76) / 0.24)),
    ]
  }
  for (const s of sides) {
    const grooves = [-1, -0.76, -0.39, -0.21, 0, 0.76, 1]
    const shades = [
      0xfaffff,
      0x8c9fac,
      dark ? bronze : 0x637581,
      0xadb9c6,
      dark ? 0x616673 : 0xc4d5e1,
      0xffffff,
    ]
    for (let i = 0; i < 6; i++) {
      patch(
        b,
        1,
        rows.length - 1,
        (u, v) => point(Math.round(v * (rows.length - 1)), grooves[i] + u * (grooves[i + 1] - grooves[i]), s),
        shades[i],
        0.95,
        s < 0,
      )
    }
    line(
      b,
      rows.slice(0, -1).map((_, j) => point(j, -0.36, s)),
      0.0037,
      trim,
      0.89,
    )
    for (let i = 1; i < Math.min(5, rows.length - 1); i++) {
      const p = point(i, 0.22, s)
      ell(b, ...p, 0.006, 0.011, 0.003, trim, 0.81)
    }
  }
  return vec(...point(rows.length - 3, 1, -1))
}

export function weapon(b, w, { name, trim, accent, metal }) {
  const shaft = name === 'zhao' ? 0x163956 : name === 'guan' ? 0x16483e : name === 'lu' ? 0x311f27 : 0x552822
  rod(b, [0, -0.905, 0], [0, 1.11, 0], 0.025, 0.026, shaft, 0.37, 18)
  for (const s of sides) {
    const y = s * 0.26
    band(b, y, 0.028, 0.028, 0.391, black, 0.26)
    for (let i = 0; i < 14; i++) {
      const h = y - 0.184 + i * 0.028
      const wrap = (t) => [0.028 * sin(t * 2 * PI), h + t * 0.028, 0.028 * cos(t * 2 * PI)]
      line(
        b,
        Array.from({ length: 10 }, (_, i) => wrap(i / 9)),
        0.002,
        i % 7 === 0 ? trim : 0x694636,
        0.4,
      )
    }
  }
  for (const y of [-0.864, -0.682, -0.47, 0.481, 0.764, 0.864, 0.988, 1.064]) {
    band(b, y, 0.034, 0.034, 0.036, bronze)
    for (const d of sides) band(b, y + 0.017 * d, 0.035, 0.035, 0.007, trim)
  }
  rod(b, [0, -0.872, 0], [0, -1.067, 0], 0.039, 0.001, steel, 0.92)
  for (let i = 0; i < 25; i++) {
    const a = (i * PI * 2) / 25,
      x = sin(a),
      z = cos(a)
    stroke(
      b,
      [
        [x * 0.021, 1.043, z * 0.021],
        [x * 0.063, 0.977, z * 0.058],
        [x * 0.069, 0.892, z * 0.059],
        [x * 0.087 + 0.078, 0.761 + 0.081 * sin(i * 4), z * 0.087],
      ],
      [0.006, 0.014, 0.01, 0.0002],
      i % 5 ? (name === 'ma' ? accent : 0xc31c13) : trim,
      0.11,
      0.6,
      5,
      10,
    )
  }
  // Hooked sockets, one on each face of the blade.
  for (const s of sides) {
    for (const d of sides)
      stroke(
        b,
        [
          [0, 0.911, 0.029 * d],
          [s * 0.036, 1.03, 0.048 * d],
          [s * 0.073, 1.091, 0.037 * d],
          [s * 0.087, 1.147, 0.023 * d],
        ],
        [0.004, 0.016, 0.024, 0.0001],
        trim,
        0.84,
      )
    ell(b, 0, 1.063, 0.043 * s, 0.037, 0.056, 0.022, metal, 0.88)
    ell(b, 0, 1.063, 0.062 * s, 0.019, 0.028, 0.008, name === 'guan' ? 0x2aab8a : 0xb23118, 0.61)
  }
  if (w === 0) {
    if (name === 'ma' || name === 'yuan')
      for (const s of sides)
        blade(
          b,
          [
            [1.02, 0, 0.017],
            [1.106, 0.082 * s, 0.055],
            [1.18, 0.127 * s, 0.032],
            [1.32, 0.155 * s, 0.001],
          ],
          trim,
        )
    const r = name === 'ma' ? 0.107 : name === 'mao' ? 0.058 : 0.082
    return blade(
      b,
      [
        [1.026, 0, 0.025],
        [1.104, 0, 0.036],
        [1.19, 0, r],
        [1.31, 0, r * 0.92],
        [1.446, 0, r * 0.61],
        [1.69, 0, 0.028],
        [name === 'zhao' ? 2.084 : 1.94, 0, 0.0003],
      ],
      trim,
    )
  }
  if (w === 1) {
    const width = name === 'guan' ? 1.26 : name === 'ce' ? 0.84 : 1
    const rows = [
      [1.021, 0, 0.018],
      [1.135, 0, 0.069],
      [1.203, -0.014, 0.126],
      [1.303, 0.009, 0.148],
      [1.494, 0.033, 0.138],
      [1.651, 0.065, 0.109],
      [1.805, 0.128, 0.061],
      [1.982, 0.249, 0.0003],
    ]
    if (name === 'ce' || name === 'xun') for (const p of rows) p[1] *= -1
    const edge = blade(
      b,
      rows.map(([y, x, r]) => [y, x, r * width]),
      trim,
    )
    if (name === 'guan' || name === 'ren') {
      blade(
        b,
        [
          [1.154, -0.074, 0.024],
          [1.206, -0.161, 0.05],
          [1.287, -0.21, 0.046],
          [1.388, -0.185, 0.001],
        ],
        trim,
        true,
      )
      for (let j = 0; j < 3; j++) {
        const ring = new B.TorusGeometry(0.036, 0.006, 6, 20)
        const x = -0.17 + j * 0.017,
          y = 1.373 + j * 0.092
        add(b, ring, gold, 0.9, x, y, 0, 0, 0.7)
      }
    }
    return edge
  }
  const wave = name === 'fei' ? 0.049 : 0
  const edge = blade(
    b,
    [
      [1.011, 0, 0.039],
      [1.183, 0, 0.078],
      [1.335, wave, 0.082],
      [1.481, -wave, 0.067],
      [1.669, wave, 0.059],
      [1.854, -wave * 0.57, 0.032],
      [2.01, 0, 0.001],
    ],
    trim,
    name === 'lu',
  )
  for (const s of sides) {
    const length = name === 'lu' ? 1.76 : name === 'gan' ? 1.46 : 1.57
    const span = name === 'lu' ? 0.304 : name === 'fei' ? 0.197 : 0.245
    blade(
      b,
      [
        [1.062, 0.032 * s, 0.018],
        [1.157, span * 0.48 * s, 0.074],
        [1.24, span * 0.82 * s, 0.061],
        [1.35, span * s, 0.046],
        [length, span * 0.84 * s, 0.001],
      ],
      trim,
      true,
    )
    if (name === 'lu')
      stroke(
        b,
        [
          [0, 1.374, 0],
          [s * 0.161, 1.424, 0],
          [s * 0.291, 1.389, 0],
        ],
        [0.021, 0.014, 0.024],
        gold,
        0.91,
      )
    if (name === 'gan') bell(b, s * 0.13, 1.079, 0, 0.033)
  }
  return edge
}
