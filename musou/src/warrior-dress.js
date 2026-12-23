import { THREE as B, sst } from './lib.js'
import {
  sides,
  joint,
  ell,
  shell,
  band,
  tiles,
  line,
  stroke,
  patch,
  crest,
  black,
  gold,
  bronze,
  steel,
  skinMat,
} from './warrior-sculpt.js'
import { bell } from './warrior-crown.js'
const { sin, cos, abs, PI } = Math
const red = 0xa2251a,
  ivory = 0xf4edd9

// Costume, cuirass, binding, skin, hair; build, scale, yaw, stride, stance,
// shaft elevation, shaft sweep from forward, attack and length of back drape.
const patterns = [
  [
    'zhao',
    ivory,
    0xc6d8e9,
    0xffdc97,
    0xe8a67c,
    0x201b24,
    1,
    1.1,
    0.32,
    0.17,
    0.16,
    0.58,
    1.36,
    'pierce',
    1.18,
  ],
  [
    'fei',
    0x8e3016,
    0x493534,
    0xd69b50,
    0xc07a50,
    0x201618,
    1.24,
    1.13,
    -0.14,
    -0.14,
    0.27,
    0.25,
    1.27,
    'crush',
    0.66,
  ],
  [
    'ce',
    0xdc411c,
    0xa04a29,
    0xf6bf60,
    0xeb9a66,
    0x231619,
    0.97,
    1.09,
    0.54,
    0.25,
    0.17,
    0.86,
    1.44,
    'lift',
    0.94,
  ],
  [
    'ma',
    0x513885,
    0xe5d6af,
    0xe5aa4d,
    0xd8a077,
    0x35231f,
    1.06,
    1.1,
    0.18,
    0.21,
    0.21,
    0.06,
    0.84,
    'charge',
    1.25,
  ],
  [
    'guan',
    0x087153,
    0x315957,
    0xe9b04c,
    0xc56545,
    0x19171c,
    1.16,
    1.16,
    -0.23,
    -0.19,
    0.19,
    1.29,
    1.66,
    'reap',
    1.32,
  ],
  [
    'gan',
    0x105a95,
    0x856139,
    0xffc253,
    0xc88256,
    0x211720,
    1.03,
    1.08,
    0.43,
    0.13,
    0.24,
    -0.15,
    1.48,
    'hook',
    0.57,
  ],
  [
    'lu',
    0x9c1520,
    0x312936,
    0xf5b64b,
    0xdc9261,
    0x180f16,
    1.17,
    1.34,
    0.19,
    0.2,
    0.22,
    0.71,
    1.58,
    'reap',
    1.42,
  ],
  [
    'ren',
    0x98351d,
    0x414953,
    0xd19b62,
    0xbd7954,
    0x241d1e,
    1.27,
    1.23,
    -0.33,
    -0.15,
    0.22,
    0.33,
    1.12,
    'crush',
    0.85,
  ],
  [
    'mao',
    0x572d57,
    0x38626b,
    0xbca569,
    0xcb8d69,
    0x42373b,
    1.02,
    1.24,
    0.36,
    0.14,
    0.16,
    1.07,
    1.53,
    'pierce',
    1.05,
  ],
  [
    'liao',
    0x862214,
    0x2a414f,
    0xe0a052,
    0xcf8251,
    0x21181a,
    1.09,
    1.28,
    0.05,
    0.23,
    0.18,
    0.18,
    1.29,
    'hook',
    1.1,
  ],
  [
    'yuan',
    0x7e2530,
    0x6a513e,
    0xd49b67,
    0xb47149,
    0x554741,
    1.14,
    1.25,
    -0.18,
    -0.16,
    0.2,
    0.49,
    1.35,
    'charge',
    0.76,
  ],
  [
    'xun',
    0xa63021,
    0x863931,
    0xebc779,
    0xe3a87f,
    0x241a21,
    0.96,
    1.22,
    0.45,
    0.18,
    0.14,
    0.83,
    1.38,
    'lift',
    1.24,
  ],
]
export function design(id, enemy) {
  const key = enemy ? [6, 7, 11, 9, 10, 8, 6][id] : id
  const [name, dye, metal, trim, skin, hair, build, scale, yaw, stride, stance, pitch, sweep, move, length] =
    patterns[key]
  return {
    name,
    dye,
    metal,
    trim,
    skin,
    hair,
    build,
    scale,
    yaw,
    stride,
    stance,
    pitch,
    sweep,
    move,
    length,
    accent: name === 'zhao' ? 0x125678 : name === 'gan' ? 0xe32e15 : enemy ? 0xb82915 : dye,
  }
}

function seam(b, fn, r, c, m = 0.82, n = 13) {
  line(
    b,
    Array.from({ length: n }, (_, i) => fn(i / (n - 1))),
    r,
    c,
    m,
  )
}
function brocade(u, v) {
  const x = abs(((u * 9) % 1) - 0.5),
    y = abs(((v * 7) % 1) - 0.5)
  return new B.Color(x + y < 0.23 ? gold : x + y < 0.43 ? 0x007b90 : x + y < 0.56 ? 0xe94522 : 0x1a477b)
}

function drape(b, s, style) {
  const { name, dye, trim } = style
  const half = name === 'guan' || name === 'gan',
    wrap = half || name === 'xun' || name === 'mao'
  const left = s === -1
  const size = wrap ? (half && left ? 0.153 : 0.106) : 0.051
  const path = (u, v) => {
    const x = s * (0.094 + 0.29 * v + 0.037 * sin(v * PI) - u * size)
    const y = 0.626 - 0.51 * v - 0.057 * u
    const z = -0.174 + 0.108 * Math.min(1, abs(x / 0.276) ** 2) - 0.039 * sin(PI * v) - 0.018 * (left ? 1 : 0)
    return [
      x * (v < 0.44 ? 1 : 1 - (v - 0.44) * 1.31),
      y,
      z + 0.012 * cos(17 * u + 4 * v) + 0.008 * cos(v * 19 + u),
    ]
  }
  if (wrap || name === 'ce' || name === 'lu') {
    patch(b, 22, 29, path, name === 'gan' ? brocade : dye, 0.06, s < 0)
    seam(b, (v) => path(1, v), 0.008, trim)
    seam(b, (v) => path(0.84, v), 0.003, trim)
  }
  // Lapels cross the sternum. One fold passes underneath the other.
  if (wrap || name === 'zhao' || name === 'ce') {
    const cross = (u, v) => {
      const x = s * (0.091 + 0.046 * u - 0.302 * v ** 1.32)
      return [
        x,
        0.624 - 0.426 * v - 0.045 * u,
        -0.121 -
          0.083 * sin(v * PI * 0.86) -
          0.026 * v +
          0.009 * cos(12 * u + 7 * v) -
          0.019 * (left ? 1 : 0),
      ]
    }
    patch(b, 12, 30, cross, name === 'zhao' ? 0x165283 : name === 'xun' ? ivory : black, 0.17, s < 0)
    seam(b, (t) => cross(0.24, t), 0.005, trim)
  }
}
// The clavicles, sternum and pectorals meet on the same skin surface.
function bareChest(b, style) {
  const base = new B.Color(style.skin)
  const bell = (x, w) => Math.exp(-((x / w) ** 2))
  const anatomy = (u, v) => {
    const a = (u - 0.5) * 2 * PI,
      y = 0.175 + 0.477 * v
    const breadth = 0.184 + 0.076 * sst(0.135, 0.47, y) - 0.181 * sst(0.502, 0.652, y)
    const x = sin(a) * breadth,
      f = cos(a),
      l = abs(x)
    const rib = 0.143 + 0.027 * bell(y - 0.427, 0.16) - 0.055 * sst(0.49, 0.646, y)
    const clavicle = 0.537 + 0.025 * bell(l - 0.138, 0.062)
    const edge = 0.354 + 0.024 * bell(l - 0.2, 0.073) + 0.011 * bell(x, 0.043)
    const mass =
      sst(edge - 0.018, edge + 0.043, y) *
      (1 - sst(0.441, 0.548, y)) *
      (0.38 + 0.62 * sst(0.003, 0.052, l)) *
      (1 - sst(0.166, 0.239, l))
    const fold = bell(y - edge, 0.015) * bell(l - 0.11, 0.098)
    const hollow = bell(l, 0.013) * bell(y - 0.431, 0.087)
    const ridge = bell(y - clavicle, 0.009) * bell(l - 0.091, 0.078)
    const z = -f * rib - (0.028 * mass - 0.005 * hollow - 0.005 * fold + 0.007 * ridge) * sst(0.13, 0.72, f)
    const shade =
      1 -
      (0.22 * fold +
        0.17 * hollow +
        0.21 * bell(y - 0.564, 0.026) +
        0.17 * bell(y - 0.33, 0.022) +
        0.19 * bell(l - 0.21, 0.036) * bell(y - 0.421, 0.092) -
        0.072 * mass -
        0.08 * ridge) *
        sst(0, 0.63, f)
    return { p: [x, y, z], shade }
  }
  patch(
    b,
    88,
    45,
    (u, v) => anatomy(u, v).p,
    (u, v) => base.clone().multiplyScalar(anatomy(u, v).shade),
    skinMat,
    true,
  )
  if (style.name === 'fei') {
    // Worn leather baldric set diagonally beneath the prayer beads.
    const belt = (u, v) => {
      const x = 0.223 - 0.38 * v - 0.054 * u,
        y = 0.542 - 0.253 * v + 0.028 * u
      const z = -0.202 + 0.107 * (x / 0.245) ** 2 + 0.023 * sst(0.49, 0.557, y) - 0.009 * sin(PI * u)
      return [x, y, z]
    }
    patch(b, 10, 23, belt, 0x49291c, 0.27)
    for (const u of [0.07, 0.93]) seam(b, (v) => belt(u, v), 0.0035, bronze, 0.44)
    for (const v of [0.23, 0.35, 0.71, 0.82]) seam(b, (u) => belt(u, v), 0.005, bronze, 0.73, 5)
  }
}

function pelt(b, name) {
  const light = name === 'yuan'
  const fur = light ? [0x887462, 0xb19777, 0xd6bea3, 0x77604e] : [0x2e211f, 0x44312a, 0x5f4536, 0x302220]
  const at = (a, t, raise = 0) => {
    const front = Math.max(0, -cos(a))
    const h = 0.546 + 0.067 * sin(PI * (t + 0.1)) - 0.042 * t + 0.019 * cos(a * 3 + 0.72) + raise
    return [sin(a) * (0.106 + 0.177 * t), h, cos(a) * (0.102 + (0.098 + front * 0.029) * t)]
  }
  patch(b, 87, 16, (u, v) => at(u * PI * 2, v), fur[0], -2)
  for (let i = 0; i < 162; i++) {
    const a = i * 2.39996,
      curl = sin(i * 23.4),
      t = 0.26 + 0.55 * (0.5 + 0.5 * sin(i * 17.1))
    const len = 0.25 + 0.113 * cos(i * 3.7),
      h = 0.014 + 0.008 * sin(7.1 * i)
    const pts = [
      at(a, t - 0.21, -0.009),
      at(a + 0.035, t, h),
      at(a + 0.06 * curl, t + len * 0.62, h * 0.82),
      at(a + 0.133 * curl, t + len, -0.013 - 0.024 * sin(i * 4.17)),
    ]
    stroke(b, pts, [0.012, 0.018, 0.01, 0], fur[i % 4], -2, 0.56, 6, 8)
    for (let j = 0; j < 2; j++) {
      const hair = pts.map(([x, y, z], n) => [
        x + 0.009 * sin(i + j + n),
        y + 0.014 + sin(i * 5 + n) * 0.004,
        z + 0.01 * cos(j * 5 + i + n),
      ])
      stroke(b, hair, [0.001, 0.0038, 0.0021, 0.0001], fur[(i + 1 + j) % 4], -2, 0.66, 4, 6)
    }
  }
}
export function dress(body, chest, style) {
  const { name, dye, metal, trim, skin, build, accent } = style
  const bare = name === 'gan' || name === 'fei',
    robe = ['guan', 'xun', 'mao'].includes(name)
  const torso = joint(chest)
  torso.scale.set(build, 1, 1 + (build - 1) * 0.63)
  const belt = joint(body)
  belt.scale.copy(torso.scale)
  if (bare) bareChest(torso, style)
  else
    shell(
      torso,
      [
        [-0.058, 0.165, 0.138],
        [0.11, 0.188, 0.143],
        [0.24, 0.208, 0.149],
        [0.394, 0.25, 0.164],
        [0.49, 0.259, 0.152],
        [0.55, 0.227, 0.113],
        [0.607, 0.127, 0.092],
        [0.63, 0.072, 0.074],
      ],
      dye,
      0.09,
      0.042,
    )
  shell(
    torso,
    [
      [0.53, 0.125, 0.094],
      [0.638, 0.082, 0.08, -0.017],
      [0.723, 0.078, 0.08, -0.042],
      [0.768, 0.081, 0.077, -0.049],
    ],
    skin,
    skinMat,
  )
  const rows = bare ? 3 : robe ? 4 : 5
  for (let i = 0; i < rows; i++)
    tiles(
      torso,
      0.152 + i * 0.056,
      0.192 + 0.013 * i,
      0.153 + 0.005 * i,
      0.068,
      26,
      i % 2 ? metal : steel,
      0.014,
    )
  if (!bare && !robe) {
    const plate = (u, v) => {
      const a = u * PI * 2,
        f = cos(a)
      const r = 0.242 + 0.031 * sin(PI * v) - 0.055 * v ** 4
      return [
        sin(a) * r,
        0.334 + 0.233 * v + 0.061 * sin(a) ** 2 - 0.02 * cos(a * 4) * (1 - v),
        f * (0.171 + 0.03 * sin(PI * v) - 0.05 * v ** 4),
      ]
    }
    patch(torso, 64, 14, plate, metal, 0.82)
    for (let j = 0; j < 3; j++)
      seam(torso, (u) => plate(u, 0.052 * j), 0.006, j === 1 ? black : trim, 0.9, 44)
    for (const s of sides) {
      for (let i = 0; i < 5; i++) {
        const y = 0.428 + i * 0.018
        stroke(
          torso,
          [
            [s * 0.018, y - 0.039, -0.204],
            [s * 0.097, y, -0.194 + i * 0.005],
            [s * 0.178, y + 0.036, -0.153 + i * 0.006],
            [s * 0.243, y + 0.024 + i * 0.004, -0.072],
          ],
          [0.002, 0.009, 0.006, 0.0002],
          i % 2 ? trim : bronze,
          0.84,
        )
      }
    }
  }
  for (const s of sides) drape(torso, s, style)
  if (!bare) {
    for (let i = 0; i < 3; i++) {
      ell(
        torso,
        0,
        0.568 + i * 0.022,
        -0.007,
        0.18 - 0.021 * i,
        0.037,
        0.144 - 0.012 * i,
        i === 1 && robe ? black : accent,
        0.06,
        0.16,
        0,
        0.12 * cos(i * 2),
      )
    }
  }
  if (name === 'zhao' || name === 'lu' || name === 'ren' || name === 'liao')
    crest(torso, 0, 0.433, -0.218, 0.068)
  if (name === 'fei' || name === 'gan' || name === 'ce') {
    const chain = (i) => {
      const x = i * 0.022
      return [x, 0.378 + 0.00238 * i * i, -0.229 + x * x * 1.63]
    }
    seam(torso, (v) => chain(18 * v - 9), 0.004, bronze, 0.42, 19)
    for (let i = -9; i <= 9; i++) {
      const [x, y, z] = chain(i)
      if (name === 'gan' && i % 3 === 0) bell(torso, x, y - 0.024, z - 0.01, 0.021)
      else ell(torso, x, y, z, 0.012, 0.013, 0.012, name === 'fei' && i % 5 ? 0x331e15 : trim, 0.51)
    }
  }
  if (name === 'yuan' || name === 'fei' || name === 'ren') pelt(torso, name)
  if (name === 'yuan') {
    // Quiver and fletchings over the right shoulder.
    const q = joint(chest, 0.19, 0.431, 0.179)
    q.rotation.z = -0.47
    rodQuiver(q)
  }
  for (let i = 0; i < 4; i++) band(belt, 0.069 + i * 0.024, 0.229, 0.191, 0.028, i % 2 ? accent : red, 0.11)
  band(belt, 0.068, 0.239, 0.201, 0.089, black, 0.38)
  for (const h of [0.029, 0.106]) band(belt, h, 0.24, 0.202, 0.009, trim)
  for (let j = 0; j < 18; j++) {
    const a = (j * PI) / 9
    ell(belt, 0.239 * sin(a), 0.068, 0.203 * cos(a), 0.01, 0.01, 0.01, gold, 0.9)
  }
  crest(belt, 0, 0.065, -0.215, 0.066)
  if (name === 'gan')
    for (const s of sides)
      for (let j = 0; j < 4; j++) {
        const a = 0.52 + 0.29 * j,
          x = s * 0.254 * sin(a),
          z = -0.246 * cos(a)
        line(
          belt,
          [
            [x, 0.06, z],
            [x, 0, z - 0.012],
            [x, -0.065 + j * 0.013, z - 0.033],
          ],
          0.006,
          red,
        )
        bell(belt, x, -0.087 + j * 0.013, z - 0.033, 0.028)
      }
  const skirts = []
  for (const s of sides) {
    const flap = joint(belt, 0, 0.017)
    const length = robe ? 0.652 : name === 'ce' || name === 'gan' ? 0.357 : 0.446
    const fold = (u, v, h = 0) => {
      const a = s * (0.018 + 0.154 * v + u * (PI - 0.13))
      const r = 0.224 + 0.094 * v + 0.017 * sin(19 * a + v * 4) * v + h
      return [
        sin(a) * r,
        -v * length * (0.95 + 0.052 * sin(a * 3) + 0.036 * cos(a * 7)),
        -cos(a) * (r - 0.035),
      ]
    }
    patch(flap, 56, 22, (u, v) => fold(u, v), name === 'gan' ? brocade : dye, 0.09, s < 0)
    for (const v of [0.91, 0.974]) seam(flap, (u) => fold(u, v, 0.003), 0.005, trim, 0.69, 41)
    seam(flap, (v) => fold(0.01, v, 0.003), 0.007, trim)
    const panels = robe ? 2 : name === 'gan' ? 1 : 4
    for (let i = 0; i < panels; i++) {
      const point = (u, v) => {
        const a = s * (0.146 + i * 0.46 + u * 0.45 + v * 0.08)
        const r = 0.236 + 0.116 * v + 0.004 * sin(9 * v * PI) + 0.005 * sin(PI * u)
        return [sin(a) * r, -v * (0.387 - i * 0.021) + 0.018 * cos(PI * 2 * u) * v, -cos(a) * (r - 0.025)]
      }
      patch(
        flap,
        9,
        26,
        point,
        (u, v) => new B.Color(v > 0.92 ? trim : sin(v * PI * 12) < -0.51 ? black : metal),
        0.74,
        s < 0,
      )
      for (const u of [0.08, 0.92]) seam(flap, (v) => point(u, v), 0.005, i % 2 ? bronze : trim)
      for (let j = 1; j <= 5; j++) ell(flap, ...point(0.5, j / 6), 0.006, 0.006, 0.006, trim, 0.79)
    }
    skirts.push([flap, s])
  }
  return (walk, run, swing, ride) => {
    for (const [flap, s] of skirts) {
      flap.rotation.x = ride ? 0.87 : 0.07 + swing * 0.17 + Math.max(0, s * sin(walk) * run) * 0.62
      flap.rotation.z = s * (ride ? 0.32 : 0.06 + swing * 0.091)
    }
  }
}

function rodQuiver(q) {
  shell(
    q,
    [
      [-0.53, 0.051, 0.056],
      [0.097, 0.068, 0.073],
    ],
    black,
    0.34,
  )
  band(q, 0.077, 0.072, 0.078, 0.025, gold)
  for (let i = 0; i < 9; i++) {
    const x = 0.041 * sin(5 * i),
      z = 0.041 * cos(5 * i),
      h = 0.274 + 0.035 * sin(i)
    line(
      q,
      [
        [x, 0.052, z],
        [x * 1.3, h, z],
      ],
      0.005,
      bronze,
    )
    stroke(
      q,
      [
        [x, 0.16, z],
        [x * 1.2, h - 0.024, z],
        [x * 1.3, h, z],
      ],
      [0.006, 0.018, 0.003],
      ivory,
      0.12,
      0.22,
    )
  }
}

function pauldron(cap, s, style) {
  const { name, metal, trim, dye } = style
  const light = name === 'gan' || name === 'ce' || name === 'xun'
  const heavy = name === 'ren' || name === 'fei' || name === 'lu' || (name==='guan' && s===-1)
  const count = light ? 2 : heavy ? 5 : 3
  if (name === 'gan' && s === 1) return
  const radius = light ? 0.114 : heavy ? 0.151 : 0.131
  ell(cap, 0, 0.016, 0, radius, 0.092, radius + 0.014, metal, 0.81)
  for (let i = 0; i < count; i++) {
    const plate = (u, v) => {
      const a = (u - 0.5) * PI * 1.37
      const r = radius + 0.018 * (1 - v) + 0.007 * i
      return [
        s * (cos(a) * r + 0.006 * i),
        0.017 -
          0.043 * i +
          0.053 * v +
          0.028 * cos(a) -
          0.018 * sin(3 * a) ** 2 -
          0.012 * sin(v * PI) +
          0.007 * i * cos(a * 2),
        sin(a) * (r + 0.021),
      ]
    }
    patch(cap, 34, 5, plate, i % 2 && heavy ? steel : metal, 0.78, s < 0)
    seam(cap, (u) => plate(u, 0.02), 0.005, i === count - 1 ? trim : bronze, 0.88, 25)
    if (i === count - 1) {
      // A narrower second lip catches the rim light beneath the rivets.
      seam(cap, (u) => plate(u, 0.27), 0.0028, bronze, 0.86, 26)
    }
    for (let j = 1; j < 12; j += 2) {
      const [x, y, z] = plate(j / 12, 0.44)
      ell(cap, x * 1.065, y, z * 1.06, 0.006, 0.006, 0.006, trim, 0.87)
    }
  }
  if (['zhao', 'ma', 'lu', 'liao'].includes(name)) {
    const h = name === 'lu' ? 0.187 : name === 'ma' ? 0.105 : 0.066
    for (let i = 0; i < 5; i++) {
      stroke(
        cap,
        [
          [0, 0.064 - i * 0.023, -0.112],
          [s * 0.106, 0.09 - i * 0.022, -0.073],
          [s * (0.175 + i * 0.008), 0.098 - i * 0.027, 0.011],
          [s * (0.202 + 0.013 * i), 0.081 + h - i * 0.036, 0.136],
        ],
        [0.01, 0.022, 0.018, 0.0002],
        i % 2 ? trim : metal,
        0.89,
        0.44,
      )
    }
  } else if (name === 'guan' || name === 'fei' || name === 'ren') {
    crest(cap, s * 0.077, -0.017, -0.148, 0.066)
  } else if (name === 'gan') bell(cap, s * 0.099, -0.08, -0.128, 0.024)
  else seam(cap, (t) => [s * 0.081, 0.084 - t * 0.148, -0.127 - 0.059 * sin(PI * t)], 0.008, dye, 0.24)
}
export function armParts(chest, s, style) {
  const { dye, trim, metal, skin, name, build } = style
  const upper = joint(chest),
    fore = joint(chest),
    grip = joint(chest),
    cap = joint(chest)
  upper.name = 'upper' + s
  fore.name = 'forearm' + s
  grip.name = 'grip' + s
  const bare = name === 'gan' || name === 'fei'
  const r = bare ? 0.093 : 0.098
  const wide = name === 'guan' || name === 'xun'
  ell(upper, 0, -0.04, 0, 0.107, 0.124, 0.108, bare ? skin : dye, bare ? skinMat : 0.1)
  if (bare) {
    shell(
      upper,
      [
        [-0.361, 0.059, 0.059],
        [-0.294, 0.075, 0.076],
        [-0.23, 0.09, 0.083],
        [-0.171, 0.1, 0.094],
        [-0.07, 0.098, 0.089],
        [0, 0.088, 0.099],
      ],
      skin,
      skinMat,
    )
    ell(upper, 0, -0.177, -0.031, 0.076, 0.126, 0.075, skin, skinMat, 0.13)
    band(upper, -0.168, 0.102, 0.111, 0.036, black, 0.37, -0.006)
    for (const y of [-0.189, -0.151]) band(upper, y, 0.103, 0.111, 0.007, gold, 0.9, -0.006)
  } else {
    const sleeve = (u, v) => {
      const a = u * 2 * PI,
        w =
          r *
            (1 +
              0.094 * sin(9 * a + v * 6) +
              0.078 * sin(v * 24 + 2 * a + 1.8 * sin(4 * a + v * 7)) +
              0.037 * cos(v * 37 - a * 3)) +
          (wide ? 0.051 : 0.012) * v
      return [sin(a) * w, -0.337 * v + 0.01 * sin(a * 3), cos(a) * w]
    }
    // Brocade on the outside of the sleeve. Silk highlights pick out the
    // outline of a ruyi cloud, following the garment folds.
    patch(upper, 48, 32, sleeve, dye, 0.08, true)
    if (name === 'guan' || name === 'xun') {
      const thread = name === 'guan' ? 0x86aa70 : 0xd49962
      for (let j = 0; j < 3; j++) {
        const origin = 0.5 + s * (0.067 + 0.07 * j)
        const points = Array.from({ length: 24 }, (_, i) => {
          const t = i / 23,
            a = t * PI * 2.38,
            r = 0.006 + 0.034 * t
          const [x, y, z] = sleeve(origin + s * r * cos(a), 0.39 + j * 0.095 + r * 3.7 * sin(a) + 0.047 * t)
          return [x * 1.028, y, z * 1.028]
        })
        stroke(upper, points, [0.001, 0.0025, 0.002, 0.0002], thread, 0.39, 1, 5, 25)
      }
    }
    for (const v of [0.77, 0.89, 0.94])
      seam(upper, (u) => sleeve(u, v), 0.005, v === 0.89 ? black : trim, 0.75, 28)
  }
  ell(fore, 0, 0, 0, 0.081, 0.085, 0.082, bare ? skin : dye, bare ? skinMat : 0.1)
  shell(
    fore,
    [
      [-0.341, 0.046, 0.044],
      [-0.286, 0.054, 0.057],
      [-0.186, 0.067, 0.067],
      [-0.088, 0.083, 0.084],
      [-0.034, 0.086, 0.091],
      [0.018, 0.069, 0.074],
    ],
    black,
    0.32,
  )
  for (let i = 0; i < 5; i++) {
    const y = -0.066 - 0.047 * i,
      r = 0.091 - 0.007 * i
    band(fore, y, r, r, 0.045, i % 2 || name === 'guan' ? metal : steel, 0.74)
    band(fore, y - 0.019, r + 0.002, r + 0.002, 0.006, trim, 0.9)
  }
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.44
    stroke(
      fore,
      [
        [0.093 * sin(a), -0.041, -0.093 * cos(a)],
        [0.088 * sin(a * 0.78), -0.109, -0.088 * cos(a * 0.78)],
        [0.075 * sin(a * 0.61), -0.174, -0.075 * cos(a * 0.61)],
        [0.064 * sin(a * 0.32), -0.266, -0.064 * cos(a * 0.32)],
      ],
      [0.003, 0.009, 0.007, 0.001],
      j % 2 ? metal : trim,
      0.86,
    )
  }
  band(fore, -0.296, 0.055, 0.054, 0.031, style.accent, 0.29)
  // Local +Y follows the shaft. Generals who let go of it carry a second, open hand.
  const held = joint(grip)
  hand(held, s, style, false)
  let free
  if (s < 0 && ['guan', 'mao', 'ce'].includes(name)) {
    free = joint(grip)
    hand(free, s, style, true)
    free.visible = false
  }
  pauldron(cap, s, style)
  const hip = 0.252 * build
  upper.position.set(s * hip, 0.505, 0)
  upper.scale.x = upper.scale.z = Math.sqrt(build)
  cap.position.copy(upper.position)
  return { s, upper, fore, grip, cap, held, free }
}
export function legParts(body, s, style) {
  const { metal, trim, build } = style
  const thigh = joint(body, 0.119 * s * build, 0),
    shin = joint(body),
    boot = joint(body)
  ell(thigh, 0, -0.223, 0, 0.11, 0.282, 0.11, black, 0.08)
  shell(
    shin,
    [
      [-0.431, 0.066, 0.07],
      [-0.272, 0.073, 0.078],
      [-0.156, 0.09, 0.101],
      [-0.02, 0.098, 0.105],
      [0.046, 0.087, 0.09],
    ],
    0x43281f,
    0.24,
  )
  ell(shin, 0, -0.002, -0.044, 0.098, 0.102, 0.077, metal, 0.79)
  crest(shin, 0, -0.017, -0.115, 0.043)
  for (let i = 0; i < 5; i++)
    band(shin, -0.099 - i * 0.057, 0.094 - 0.006 * i, 0.104 - 0.006 * i, 0.042, i % 2 ? metal : black, 0.6)
  for (let i = -1; i <= 1; i++)
    line(
      shin,
      [
        [i * 0.043, -0.044, -0.109],
        [i * 0.04, -0.152, -0.101],
        [i * 0.035, -0.344, -0.071],
      ],
      0.006,
      trim,
      0.89,
    )
  ell(boot, 0, 0, -0.042, 0.083, 0.085, 0.147, black, 0.23)
  ell(boot, 0, -0.025, -0.136, 0.083, 0.054, 0.094, 0x372321, 0.31, 0.19)
  ell(boot, 0, -0.062, -0.06, 0.087, 0.027, 0.171, black, 0.38)
  band(boot, 0.041, 0.076, 0.084, 0.019, trim)
  return { s, thigh, shin, boot }
}

// Bones first: metacarpal block, three straight phalanges per finger, then a wrapped thumb.
function hand(b, s, { name, skin, metal, trim }, open) {
  const glove = !open && !['gan','fei'].includes(name)
  const tone = new B.Color(glove ? 0x543729 : name === 'guan' ? 0xc68c66 : skin),
    m = glove ? 0.19 : skinMat,
    leather = new B.Color(glove ? 0x39201c : 0x493025),
    dark = tone.clone().multiplyScalar(0.62),
    bell = (x) => Math.exp(-x * x),
    lerp = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t)
  const Y = [0.033, 0.0115, -0.0098, -0.0295],
    R = [0.0102, 0.0107, 0.0098, 0.0087],
    L = [1, 1.09, 1.02, 0.82]
  // Closed loft from the wrist to the knuckles. Tendons fan out over the back.
  patch(
    b,
    44,
    20,
    (u, v) => {
      const a = u * 2 * PI,
        back = cos(a),
        h = 0.024 + 0.0165 * sin(v * PI * 0.5),
        y = sin(a) * h,
        turn = 0.62 * (1 - v)
      const end = v > 0.9 ? Math.sqrt(Math.max(0, 1 - ((v - 0.9) / 0.1) ** 2 * 0.75)) : 1
      let d = (0.0185 - 0.0065 * v) * Math.abs(back) ** 0.72 * Math.sign(back) * end
      if (back > 0)
        for (const k of Y) d += 0.0021 * v * bell((y - k * (0.35 + 0.65 * v)) / 0.0042) + 0.0036 * bell((y - k) / 0.0068) * bell((v - 0.9) / 0.12)
      return [
        s * (0.032 * v ** 0.78 + d * cos(turn)),
        y - 0.002 + 0.002 * v,
        0.084 - 0.08 * v + d * sin(turn),
      ]
    },
    (u, v) => {
      const a = u * 2 * PI,
        y = sin(a) * 0.04
      if (v < 0.4) return leather.clone().multiplyScalar(0.8 + 0.3 * sin(v * 47) ** 2)
      let k = 0.8
      if (cos(a) > 0) for (const q of Y) k += 0.24 * bell((y - q) / 0.006)
      return tone.clone().multiplyScalar(k * (v < 0.45 ? 0.62 : 1))
    },
    m,
    s < 0,
  )
  for (const v of [0.4, 0.05])
    stroke(
      b,
      Array.from({ length: 13 }, (_, i) => {
        const a = (i * PI) / 6,
          h = 0.0255 + 0.0165 * sin(v * PI * 0.5),
          d = 0.0192 * cos(a)
        return [s * (0.032 * v ** 0.78 + d * 0.9), sin(a) * h - 0.002, 0.084 - 0.08 * v + d * 0.4]
      }),
      [0.0018, 0.0018],
      trim,
      0.8,
      1,
      6,
      30,
    )
  for (let j = 0; j < 4; j++) {
    const r = R[j],
      y = Y[j]
    let bones
    if (open) {
      // Loose curl: each joint bends a little further than the last.
      const bend = [0.16, 0.62 + 0.07 * j, 0.98 + 0.08 * j]
      bones = [[s * 0.041, y, 0.004]]
      ;[0.041, 0.026, 0.02].forEach((l, i) => {
        const [x, h, z] = bones[i]
        bones.push([x - s * l * L[j] * sin(bend[i]), h + (1.5 - j) * 0.0022 * (i ? 0.5 : 1), z - l * L[j] * cos(bend[i])])
      })
    } else
      bones = [
        [-4+2*j, 0.0405-j*.0015],
        [55 + 4 * j, 0.0398-j*.0014],
        [112 + 3 * j, 0.0354-j*.0012],
        [155 - 7 * (j === 3) + 4 * (j === 1), 0.0312],
      ].map(([deg, d], i) => {
        const a = (deg * PI) / 180
        return [s * cos(a) * d, y - i * 0.0011, -sin(a) * d]
      })
    const [A, C, D, E] = bones
    // Raised knuckle pads bridge the metacarpals to the curled fingers.
    ell(b,A[0]-s*.004,y,.005,.012,.0105,.017,tone,m,0,.3*s,0)
    if(glove){
      ell(b,A[0]+s*.007,y,.009,.006,.0095,.013,metal,.72,0,s*.12,0)
      ell(b,A[0]+s*.013,y,.014,.002,.0024,.0024,trim,.82)
    }
    const pts = [
      [A[0] - s * 0.004, y * 0.94, 0.019],
      A,
      lerp(A, C, 0.22),
      lerp(A, C, 0.52),
      lerp(A, C, 0.84),
      C,
      lerp(C, D, 0.2),
      lerp(C, D, 0.78),
      D,
      lerp(D, E, 0.3),
      lerp(D, E, 0.78),
      E,
      lerp(D, E, 1.16),
    ]
    stroke(b, pts, [1.1, 1.16, 1.02, 0.95, 1.0, 1.1, 0.95, 0.92, 1.0, 0.9, 0.9, 0.7, 0.06].map((k) => k * r), tone, m, 1, 12, 48)
    const frame = (p, q) => {
      const dx = q[0] - p[0],
        dz = q[2] - p[2],
        l = Math.hypot(dx, dz)
      return { d: [dx / l, dz / l], o: [(-s * dz) / l, (s * dx) / l] }
    }
    // Plates and nails share one curved lamella, bent around the digit.
    const lamella = (p, q, from, to, width, lift, color, mm) => {
      const { o } = frame(p, q)
      patch(
        b,
        10,
        6,
        (u, v) => {
          const a = (u - 0.5) * 2 * width,
            c = lerp(p, q, from + (to - from) * v),
            h = lift + 0.0006 * sin(v * PI)
          return [c[0] + o[0] * h * cos(a), c[1] + h * sin(a), c[2] + o[1] * h * cos(a)]
        },
        color,
        mm,
        s < 0,
      )
    }
    if (glove) {
      lamella(A, C, 0.1, 0.62, 1.25, r * 1.24, metal, 0.72)
      lamella(A, C, 0.55, 1.05, 1.2, r * 1.34, metal, 0.72)
      lamella(C, D, 0.12, 0.92, 1.15, r * 1.2, metal, 0.72)
      lamella(D, E, 0.15, 1.0, 1.05, r * 1.06, metal, 0.72)
    } else {
      const pale = tone.clone().lerp(new B.Color(0xf0cdb6), 0.5)
      lamella(D, E, 0.42, 1.08, 0.86, r * 0.95, (u, v) => pale.clone().multiplyScalar(v < 0.12 ? 0.6 : v > 0.86 ? 1.18 : 1), m)
      for (const [p, q, w] of [
        [A, C, 1],
        [C, D, 0.8],
      ]) {
        const { o, d } = frame(p, q)
        ell(b, q[0] + o[0] * r * 0.3, q[1], q[2] + o[1] * r * 0.3, r * 0.86, r * 0.9, r * 0.86, tone, m)
        for (const k of [-0.3, 0.12])
          stroke(
            b,
            [-0.6, 0, 0.6].map((h) => {
              const e = r * 1.17 * cos(h)
              return [q[0] + o[0] * e + d[0] * k * r, q[1] + r * sin(h), q[2] + o[1] * e + d[1] * k * r]
            }),
            [0.0001, 0.0007 * w, 0.0001],
            dark,
            m,
            1,
            4,
            6,
          )
      }
    }
  }
  // Thenar pad and the opposing thumb, locked over the index finger.
  ell(b, -s * 0.012, 0.014, 0.047, 0.019, 0.026, 0.027, tone, m, 0.3, 0, s * 0.3)
  const T = open
    ? [
        [s * 0.002, 0.02, 0.058],
        [-s * 0.016, 0.043, 0.03],
        [-s * 0.024, 0.056, -0.001],
        [-s * 0.025, 0.06, -0.026],
      ]
    : [
        [-s * 0.008, 0.016, 0.06],
        [-s * 0.036, 0.036, 0.031],
        [-s * 0.0395, 0.039, -0.004],
        [-s * 0.024, 0.032, -0.030],
      ]
  const [P, Q, W, Z] = T
  stroke(
    b,
    [P, lerp(P, Q, 0.6), Q, lerp(Q, W, 0.25), lerp(Q, W, 0.75), W, lerp(W, Z, 0.3), lerp(W, Z, 0.75), Z, lerp(W, Z, 1.14)],
    [0.016, 0.0145, 0.0128, 0.0106, 0.0104, 0.0116, 0.0108, 0.0106, 0.0082, 0.0006],
    tone,
    m,
    0.92,
    12,
    44,
  )
  if (!glove) {
    const c = lerp(W, Z, 0.72)
    ell(b, c[0] - s * 0.0058, c[1] + 0.0068, c[2] - 0.0028, 0.0052, 0.0034, 0.0078, tone.clone().lerp(new B.Color(0xf0cdb6), 0.5), m, 0, -s * 0.5, s * 0.75)
  }
}
