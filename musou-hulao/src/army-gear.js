// The army's wardrobe, gaits and muster roll. Plain data in, typed arrays out:
// no renderer here, everything is built once at load and never per frame.
//
// A vertex carries a gear id. 0 is always worn; 1..63 is slot * 8 + choice, one
// choice per slot; 64 + n tests bit n, for layers that combine. A soldier's
// 24-bit kit therefore dresses him from eight racks with a single draw per type.
const SLOT = { head: 0, crest: 1, lower: 2, shoulder: 3, back: 4, weapon: 5, off: 6, chest: 7 }
const wear = (slot, choice) => SLOT[slot] * 8 + choice
const ROBE = 64 + 6,
  TASSET = 64 + 7,
  BAGGY = 64 + 8
export const kit = (o) => {
  let k = 0
  for (const s in SLOT) if (s !== 'lower') k += (o[s] || 0) * 2 ** (SLOT[s] * 3)
  return k + (o.robe ? 64 : 0) + (o.tasset ? 128 : 0) + (o.baggy ? 256 : 0)
}
export const worn = (id, k) =>
  id === 0 || (id < 64 ? ((k >> ((id >> 3) * 3)) & 7) === (id & 7) : ((k >> (id - 64)) & 1) === 1)

export const M = {
  skin: 0,
  cloth: 1,
  lamellar: 2,
  iron: 3,
  hide: 4,
  wood: 5,
  edge: 6,
  silk: 7,
  paint: 8,
  hair: 9,
  straw: 10,
  trouser: 11,
}
const { cloth, lamellar, iron, hide, wood, edge, silk, paint, hair, straw, trouser } = M
const SHIELD = 1,
  SPEAR = 2,
  ARCHER = 4,
  ALL = 7
const { PI, cos, sin, hypot, min, max, round, sign, atan2, acos } = Math

export function equipArmy(s, lod) {
  const near = lod === 0,
    far = lod === 2,
    pick = (n, m, f) => (near ? n : far ? f : m)
  const pos = [...s.pos],
    nor = [...s.nor],
    a = [...s.a],
    b = [...s.b],
    uv = [...s.uv],
    idx = [],
    only = new Array(s.n).fill(ALL)

  // ---- sort the scanned body into the racks. The robe and the lamellar
  // tassets are the only pieces that hang on both thighs.
  const root = [...only.keys()],
    find = (x) => (root[x] === x ? x : (root[x] = find(root[x])))
  for (let i = 0; i < s.idx.length; i += 3) {
    root[find(s.idx[i])] = find(s.idx[i + 1])
    root[find(s.idx[i + 1])] = find(s.idx[i + 2])
  }
  const thighs = {}
  for (let i = 0; i < s.n; i++)
    for (const q of b[i * 4] ? [0, 1] : [0]) {
      const bone = a[i * 4 + q]
      if (bone === 10 || bone === 13) thighs[find(i)] = (thighs[find(i)] || 0) | (bone === 10 ? 1 : 2)
    }
  for (let i = 0; i < s.n; i++) {
    const k = i * 3,
      q = i * 4,
      mat = a[q + 2],
      old = a[q + 3]
    let id = 0,
      who = ALL
    if (old === 0 && thighs[find(i)] === 3) id = mat === cloth ? ROBE : TASSET
    else if (old === 0 && mat === cloth && a[q] >= 10) a[q + 2] = trouser
    else if (old === 1) id = mat === silk ? wear('crest', 1) : wear('head', 1)
    else if (old === 2) id = wear('head', 2)
    else if (old === 3) {
      id = wear('off', 1)
      who = SHIELD
      uv[i * 2] = pos[k] - 0.6
      uv[i * 2 + 1] = pos[k + 2] + 0.06
    } else if (old === 5) {
      id = wear('weapon', 1)
      who = SHIELD
    } else if (old === 6) {
      who = SPEAR
      const wide = mat === silk ? 1.5 : mat === edge ? 1.42 : 1.18
      pos[k] *= wide
      pos[k + 2] *= wide
      if (mat === silk || mat === edge) id = wear('weapon', 1)
    } else if (old === 7) who = ARCHER
    else if (old === 8) id = wear('shoulder', 1)
    else if (old === 9) id = wear('back', 1)
    a[q + 3] = id
    only[i] = who
    b[q + 1] =
      id === ROBE || id === TASSET || (id === 0 && a[q] < 3)
        ? 1
        : id || a[q] === 3 || a[q] > 15
          ? 0
          : a[q] > 9
            ? 2
            : 3
  }
  // The scanned round shield is inside out; a turned one replaces it below.
  for (let i = 0; i < s.idx.length; i += 3)
    if (s.a[4 * s.idx[i] + 3] !== 4) idx.push(s.idx[i], s.idx[i + 1], s.idx[i + 2])

  // ---- builders. Vertices are [x, y, z, bone?, second bone?, weight?].
  let id = 0,
    who = ALL,
    bone = 0
  const on = (slot, choice, b0, w = ALL) => {
    id = typeof slot === 'string' ? wear(slot, choice) : slot
    if (typeof slot !== 'string') [b0, w] = [choice, b0 ?? ALL]
    bone = b0
    who = w
  }
  // How a piece follows the wearer's build: 1 trunk, 2 leg, 3 arm, 0 rigid.
  const build = (at) =>
    id === ROBE || id === TASSET
      ? 1
      : id > 63 || (id === 0 && at > 9)
        ? 2
        : id === 0 || [2, 3, 7].includes(id >> 3)
          ? 1
          : 0
  function add(mat, V, faces, { ao = 118, map, back } = {}) {
    const n = V.map(() => [0, 0, 0])
    for (const [i, j, k] of faces) {
      const p = V[i],
        q = V[j],
        r = V[k],
        u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
        v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]],
        c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      for (const t of [i, j, k]) for (let e = 0; e < 3; e++) n[t][e] += c[e]
    }
    for (const face of back && near ? [1, -1] : [1]) {
      const start = pos.length / 3
      V.forEach((p, i) => {
        const l = (127 * face) / (hypot(...n[i]) || 1)
        pos.push(p[0], p[1], p[2])
        nor.push(round(n[i][0] * l), round(n[i][1] * l), round(n[i][2] * l), face > 0 ? ao : ao * 0.6)
        a.push(p[3] ?? bone, p[4] ?? p[3] ?? bone, mat, id)
        b.push(round(255 * (p[5] ?? 0)), build(p[3] ?? bone), 0, 0)
        uv.push(...(map ? map(p) : [p[0] + p[2] * 0.3, p[1] + p[2] * 0.45]))
        only.push(who)
      })
      for (const [i, j, k] of faces)
        idx.push(start + i, start + (face > 0 ? j : k), start + (face > 0 ? k : j))
    }
  }
  // Rings of equal length, bottom to top, each running x towards z.
  function loft(mat, rings, o = {}) {
    const n = rings[0].length,
      F = [],
      m = o.open ? n - 1 : n
    for (let i = 1; i < rings.length; i++)
      for (let j = 0; j < m; j++) {
        const p = (i - 1) * n + j,
          q = (i - 1) * n + ((j + 1) % n)
        F.push([p, p + n, q], [q, p + n, q + n])
      }
    add(mat, rings.flat(), F, o)
  }
  // [height, radius, centre x, centre z, depth ratio, bone, second, weight]
  const hoop = (n, [y, r, x = 0, z = 0, k = 1, ...w], from = 0, arc = 2 * PI) =>
    Array.from({ length: n }, (_, j) => {
      const t = from + (arc * j) / (arc < 6.28 ? n - 1 : n)
      return [x + cos(t) * r, y, z + sin(t) * r * k, ...w]
    })
  const turn = (mat, n, rings, o) =>
    loft(
      mat,
      rings.map((r) => hoop(n, r)),
      o,
    )
  // The same turned form along the forearm (x) or a hand weapon (z).
  const alongX = (mat, n, rings, y, z, o) =>
    loft(
      mat,
      rings.map(([x, r]) =>
        Array.from({ length: n }, (_, j) => [
          x,
          y + r * cos((2 * PI * j) / n),
          z + r * sin((2 * PI * j) / n),
        ]),
      ),
      o,
    )
  const alongZ = (mat, n, rings, x, y) =>
    loft(
      mat,
      rings.map(([z, r]) =>
        Array.from({ length: n }, (_, j) => [x + r * cos((2 * PI * j) / n), y + r * sin((2 * PI * j) / n), z]),
      ),
    )
  // Two edges make a ribbon. Only the near level needs both of its faces:
  // the others are drawn double-sided.
  const ribbon = (mat, left, right, o = {}) =>
    add(
      mat,
      left.flatMap((p, i) => [p, right[i]]),
      left.slice(1).flatMap((_, i) => [
        [2 * i, 2 * i + 1, 2 * i + 2],
        [2 * i + 1, 2 * i + 3, 2 * i + 2],
      ]),
      { back: true, ...o },
    )
  // A forged blade: an outline with a raised ridge on either face.
  const forge = (mat, outline, centre, thick, place, o) => {
    const n = outline.length
    for (const f of near ? [1, -1] : [1]) {
      const V = [...outline.map(([u, v]) => place(u, v, 0)), place(centre[0], centre[1], thick * f)]
      const F = outline.map((_, i) => (f > 0 ? [i, (i + 1) % n, n] : [(i + 1) % n, i, n]))
      // Orient by the ridge, whatever way the outline was drawn.
      const [p, q, r] = F[0].map((i) => V[i]),
        u = [0, 1, 2].map((e) => q[e] - p[e]),
        v = [0, 1, 2].map((e) => r[e] - p[e]),
        base = place(centre[0], centre[1], 0),
        dot =
          (u[1] * v[2] - u[2] * v[1]) * (V[n][0] - base[0]) +
          (u[2] * v[0] - u[0] * v[2]) * (V[n][1] - base[1]) +
          (u[0] * v[1] - u[1] * v[0]) * (V[n][2] - base[2])
      add(mat, V, dot < 0 ? F.map(([i, j, k]) => [i, k, j]) : F, o)
    }
  }
  // Beyond fifty paces only the rings that make the outline are kept.
  const trim = (rings, ...keep) => (far ? keep.map((i) => rings[i]) : rings)
  const jag = (i, k) => (((sin(i * 12.99 + k * 78.2) * 4375.5) % 1) + 1) % 1

  // ---- under everything: a short tunic hem and full thighs, so the robe can go
  const round16 = pick(15, 8, 5)
  on(0, 0)
  loft(
    cloth,
    [
      [far ? 0.63 : 0.72, 0.208, 0, 0.004, 0.84],
      [0.88, 0.184, 0, 0.002, 0.83],
      [1.05, 0.158, 0, -0.002, 0.82],
    ].map((r, i) =>
      hoop(round16, r).map((p, j) =>
        i ? p : [p[0], p[1] + (near ? 0.035 * jag(j, 1) : 0), p[2], 0, p[0] > 0 ? 10 : 13, 0.42],
      ),
    ),
    { back: near },
  )
  // ... closed from below: a fallen man is not hollow.
  if (!far)
    turn(
      trouser,
      pick(10, 7),
      [
        [0.945, 0.004, 0, 0.002, 1],
        [0.872, 0.181, 0, 0.002, 0.83],
      ],
      { ao: 50 },
    )
  if (!near)
    for (const [side, thigh] of [
      [1, 10],
      [-1, 13],
    ]) {
      on(0, thigh)
      turn(trouser, far ? 3 : 6, [
        [0.55, 0.066, side * 0.089],
        [0.86, 0.088, side * 0.089],
      ])
    }
  for (const [side, thigh, shin] of [
    [1, 10, 11],
    [-1, 13, 14],
  ]) {
    on(BAGGY, thigh)
    turn(trouser, pick(10, 6, 3), [
      [0.36, 0.062, side * 0.09, -0.015, 1, shin],
      [0.45, 0.118, side * 0.094, -0.01, 1, shin, thigh, 0.3],
      [0.64, 0.127, side * 0.098, 0, 1, thigh],
      [0.87, 0.094, side * 0.089, 0, 1, thigh],
    ])
  }

  // ---- headgear: seven outlines that read against the sky
  const H = 3
  on('head', 2, H)
  if (!far) turn(silk, round16, [
    [1.735, 0.104, 0, 0.004, 1.08],
    [1.768, 0.107, 0, 0.004, 1.08],
  ])
  for (const k of far ? [1] : [1, -1])
    ribbon(
      cloth,
      [
        [k * 0.01, 1.77, -0.1],
        [k * 0.05, 1.68, -0.2],
        [k * 0.095, 1.55, -0.27],
      ],
      [
        [k * 0.03, 1.735, -0.095],
        [k * 0.1, 1.635, -0.185],
        [k * 0.145, 1.5, -0.25],
      ],
    )
  on('head', 3, H)
  turn(iron, round16, trim([
    [1.722, 0.108],
    [1.684, 0.222],
    [1.698, 0.227],
    [1.758, 0.128],
    [1.842, 0.104],
    [1.892, 0.052],
    [1.93, 0.008],
  ], 0, 2, 3, 6))
  if (!far)
    loft(
      hide,
      [
        hoop(8, [1.54, 0.142, 0, -0.012, 1], 2.75, 3.93),
        hoop(8, [1.73, 0.104, 0, -0.002, 1.05], 2.75, 3.93),
      ],
      { open: true, back: true },
    )
  on('head', 4, H)
  turn(straw, round16, trim([
    [1.79, 0.082],
    [1.724, 0.288],
    [1.744, 0.291],
    [1.83, 0.15],
    [1.92, 0.02],
  ], 2, 3, 4))
  if (!far) turn(hide, round16, [
    [1.796, 0.2],
    [1.812, 0.19],
  ])
  on('head', 5, H)
  loft(
    hair,
    trim([
      [1.678, 0.108],
      [1.7, 0.158],
      [1.762, 0.168],
      [1.798, 0.112],
    ], 1, 2, 3).map((r, i) => hoop(round16, [r[0], r[1] + 0.014 * jag(i, 3), 0, 0.005, 1.04])),
  )
  turn(hide, pick(12, 7, 4), trim([
    [1.775, 0.13],
    [1.858, 0.104],
    [1.905, 0.03],
  ], 0, 2))
  if (!far)
    for (const k of [1, -1])
      turn(hair, 5, [
        [1.55, 0.02, k * 0.108, 0.018, 1.6],
        [1.6, 0.036, k * 0.112, 0.014, 1.6],
        [1.72, 0.04, k * 0.116, 0.008, 1.6],
      ])
  on('head', 6, H)
  loft(
    hair,
    [0, 1, 2, 3].map((i) =>
      hoop(round16, [0, [0.088, 0.093, 0.07, 0.012][i], 0, [0.005, 0.004, -0.004, -0.012][i], 1.12]).map(
        ([x, , z]) => [
          x,
          i ? [0, 1.806, 1.852, 1.868][i] : 1.6 + 0.182 * min(1, max(0, z * 12 + 0.55)),
          z,
        ],
      ),
    ),
  )
  turn(hair, pick(8, 6, 4), trim([
    [1.85, 0.021, 0, -0.022],
    [1.878, 0.044, 0, -0.024],
    [1.918, 0.041, 0, -0.028],
    [1.945, 0.006, 0, -0.03],
  ], 1, 2, 3))
  if (!far) turn(silk, round16, [
    [1.764, 0.097, 0, 0.006, 1.12],
    [1.79, 0.097, 0, 0.006, 1.12],
  ])
  on('head', 7, H)
  turn(hide, pick(12, 7, 4), trim([
    [1.7, 0.097, 0, 0.006, 1.1],
    [1.79, 0.103, 0, 0.004, 1.08],
    [1.94, 0.088, 0, -0.03, 0.95],
    [2.015, 0.05, 0, -0.056, 1.1],
    [2.026, 0.006, 0, -0.06],
  ], 0, 2, 4))
  if (!far) {
    turn(silk, round16, [
      [1.722, 0.106, 0, 0.006, 1.09],
      [1.752, 0.109, 0, 0.006, 1.09],
    ])
    forge(
      iron,
      [
        [0, 1.72],
        [0.04, 1.77],
        [0, 1.83],
        [-0.04, 1.77],
      ],
      [0, 1.77],
      0.022,
      (u, v, t) => [u, v, 0.118 - (v - 1.72) * 0.18 + t],
    )
  }

  // ---- crests, beards and neck cloths
  on('crest', 2, H)
  turn(silk, pick(8, 5, 4), [
    [1.92, 0.022],
    [2.046, 0.062, 0, -0.044, 1.55],
    [2.096, 0.033, 0, -0.168, 2.1],
    [2.02, 0.005, 0, -0.33],
  ])
  on('crest', 3, H)
  for (const k of [1, -1]) {
    const line = (w) =>
      [0, 0.25, 0.5, 0.75, 1]
        .filter((_, i) => !far || i % 2 === 0)
        .map((u) => [
          k * (0.05 + 0.2 * u) + w * (1 - 0.7 * u),
          1.88 + 0.72 * u - 0.27 * u ** 3,
          -0.02 - 0.56 * u * u,
        ])
    ribbon(silk, line(-0.02), line(0.02))
  }
  on('crest', 4, H)
  for (const k of [1, -1])
    forge(
      edge,
      [
        [0.09, 1.76],
        [0.17, 1.79],
        [0.235, 1.88],
        [0.25, 2.03],
        [0.19, 1.93],
        [0.1, 1.84],
      ],
      [0.165, 1.845],
      0.014,
      (u, v, t) => [k * u, v, 0.02 + t],
    )
  if (!far) {
    on('crest', 5, H)
    turn(hair, near ? 9 : 5, [
      [1.44, 0.008, 0, 0.128],
      [1.52, 0.046, 0, 0.108, 0.7],
      [1.605, 0.069, 0, 0.066, 0.95],
      [1.668, 0.079, 0, 0.044, 1.02],
    ])
    on('crest', 6, H)
    turn(hair, 5, [
      [1.52, 0.004, 0, 0.122],
      [1.575, 0.022, 0, 0.106, 0.7],
      [1.605, 0.026, 0, 0.09],
    ])
    for (const k of [1, -1])
      forge(
        hair,
        [
          [0, 1.668],
          [0.05, 1.642],
          [0.062, 1.606],
          [0.03, 1.636],
          [0, 1.65],
        ],
        [0.03, 1.65],
        0.01,
        (u, v, t) => [k * u, v, 0.118 - u * 0.62 + t],
      )
  }
  on('crest', 7, 2)
  turn(silk, pick(12, 7, 4), [
    [1.488, 0.14, 0, -0.018, 0.92],
    [1.535, 0.15, 0, -0.014, 0.92],
    [1.592, 0.108, 0, -0.004, 1],
  ])
  ribbon(
    silk,
    [
      [0.02, 1.57, -0.13],
      [0.07, 1.5, -0.33],
      [0.13, 1.42, -0.53],
      [0.1, 1.3, -0.68],
    ],
    [
      [0.05, 1.48, -0.13],
      [0.12, 1.39, -0.31],
      [0.2, 1.31, -0.5],
      [0.17, 1.21, -0.63],
    ],
  )

  // ---- shoulders: domes, furs, straw rain-cape, dyed mantle
  on('shoulder', 2, 4)
  for (const [k, arm] of [
    [1, 4],
    [-1, 7],
  ]) {
    // Three splinted hoops lapping down the upper arm, open underneath.
    bone = arm
    const n = pick(9, 6, 4)
    loft(
      iron,
      (far
        ? [
            [0.13, 0.1],
            [0.41, 0.115],
          ]
        : [
            [0.12, 0.092],
            [0.225, 0.13],
            [0.222, 0.104],
            [0.32, 0.12],
            [0.317, 0.094],
            [0.405, 0.106],
          ]
      ).map(([x, r]) =>
        Array.from({ length: n }, (_, i) => {
          const t = k * (2.05 - (4.1 * i) / (n - 1))
          return [k * x, 1.448 + r * cos(t), -0.06 + r * 1.08 * sin(t)]
        }),
      ),
      { open: true, back: true },
    )
  }
  on('shoulder', 3, 2)
  loft(
    hair,
    [
      [1.41, 0.262],
      [1.475, 0.285],
      [1.545, 0.222],
      [1.592, 0.118],
    ].map(([y, r], i) =>
      hoop(pick(18, 10, 5), [y, r, 0, -0.03, 0.74]).map(([x, h, z], j) => {
        const f = 1 + (i < 3 && !far ? 0.13 * (jag(j, i) - 0.4) : 0)
        return [x * f, h + (i ? 0 : -0.05 * jag(j, 5)), (z + 0.03) * f - 0.03]
      }),
    ),
    { back: near },
  )
  on('shoulder', 4, 2)
  loft(
    straw,
    [
      [1.06, 0.352],
      [1.27, 0.312],
      [1.46, 0.232],
      [1.588, 0.098],
    ].map(([y, r], i) =>
      hoop(pick(20, 11, 6), [y, r, 0, -0.035, 0.84]).map(([x, h, z], j) => [
        x * (1 + (i < 2 ? 0.07 * (jag(j, 2) - 0.5) : 0)),
        h - (i ? 0 : 0.1 * jag(j, 7)),
        z,
      ]),
    ),
    { back: true },
  )
  if (!far) turn(straw, pick(16, 9, 5), [
    [1.4, 0.272, 0, -0.035, 0.84],
    [1.48, 0.236, 0, -0.035, 0.84],
    [1.572, 0.12, 0, -0.03, 0.9],
  ])
  on('shoulder', 5, 2)
  turn(
    cloth,
    pick(16, 9, 5),
    trim([
      [1.33, 0.282, 0, -0.03, 0.76],
      [1.46, 0.25, 0, -0.03, 0.76],
      [1.55, 0.17, 0, -0.02, 0.84],
      [1.588, 0.112, 0, -0.008, 1],
    ], 0, 1, 3),
    { back: !far },
  )

  // ---- carried on the back
  on('back', 2, 2)
  alongX(
    straw,
    pick(10, 6, 4),
    [
      [0.235, 0.012],
      [0.23, 0.08],
      [-0.23, 0.08],
      [-0.235, 0.012],
    ],
    1.4,
    -0.225,
  )
  if (near)
    for (const x of [0.12, -0.12])
      alongX(
        hide,
        near ? 10 : 6,
        [
          [x + 0.018, 0.086],
          [x - 0.018, 0.086],
        ],
        1.4,
        -0.225,
      )
  on('back', 3, 2)
  for (const k of [1, -1]) {
    turn(wood, pick(5, 4, 3), [
      [1.05, 0.011, k * 0.05, -0.17],
      [2.44, 0.007, k * 0.33, -0.33],
    ])
    const flag = (e) =>
      [0, 0.34, 0.68, 1].map((u) => [
        k * (0.225 + 0.1 * (1 - e) + 0.42 * u * (1 - 0.28 * e)),
        1.93 + 0.5 * (1 - e) - 0.1 * u * (1 - e) + 0.16 * u * e,
        -0.27 - 0.07 * (1 - e) - 0.13 * u + 0.05 * sin(u * 5),
      ])
    if (k > 0) ribbon(silk, flag(0), flag(1))
    else ribbon(silk, flag(1), flag(0))
  }
  on('back', 4, 2)
  turn(straw, pick(9, 6, 4), trim([
    [1.0, 0.1, 0, -0.25, 0.8],
    [1.03, 0.122, 0, -0.255, 0.8],
    [1.44, 0.158, 0, -0.275, 0.8],
    [1.47, 0.15, 0, -0.275, 0.8],
    [1.53, 0.01, 0, -0.27, 0.8],
  ], 1, 3, 4))
  on('back', 5, 2)
  {
    const n = pick(9, 6, 4),
      drape = [
        [0.98, 0.31, 0.2, 0.3],
        [1.22, 0.27, 0.12, 0],
        [1.44, 0.215, 0.05, 0],
        [1.55, 0.13, 0.02, 0],
      ].map(([y, w, out, hip], i) =>
        Array.from({ length: n }, (_, j) => {
          const u = (2 * j) / (n - 1) - 1
          return [
            -u * w,
            y - (i ? 0 : 0.06 * jag(j, 9)),
            -0.17 - out + 0.09 * u * u + (i < 2 ? 0.028 * cos(j * 2.6) : 0),
            2,
            0,
            hip,
          ]
        }),
      )
    loft(
      silk,
      drape.map((r) => r.map((p) => [-p[0], ...p.slice(1)])).map((r) => r.reverse()),
      { open: true, back: true },
    )
  }

  // ---- sidearms, held at (-.80, 1.435) with the blade along +z
  const haft = (mat, z0, z1, r) => {
    bone = 9
    alongZ(
      mat,
      pick(6, 5, 3),
      [
        [z1, r],
        [z0, r],
      ],
      -0.8,
      1.435,
    )
  }
  const flat = (u, v, t) => [u, 1.435 + t, v]
  on('weapon', 2, 9, SHIELD)
  haft(wood, -0.24, 0.62, 0.017)
  forge(
    edge,
    [
      [-0.775, 0.44],
      [-0.775, 0.57],
      [-0.9, 0.63],
      [-1.0, 0.665],
      [-1.035, 0.52],
      [-1.0, 0.37],
      [-0.9, 0.41],
    ],
    [-0.86, 0.515],
    0.022,
    flat,
  )
  on('weapon', 3, 9, SHIELD)
  haft(wood, -0.22, 0.5, 0.016)
  alongZ(
    iron,
    pick(8, 6, 4),
    [
      [0.72, 0.012],
      [0.68, 0.06],
      [0.585, 0.078],
      [0.49, 0.056],
      [0.455, 0.018],
    ],
    -0.8,
    1.435,
  )
  if (near)
    for (let j = 0; j < 6; j++) {
      const t = (j * PI) / 3,
        c = cos(t),
        q = sin(t)
      forge(
        edge,
        [
          [0.07, 0.54],
          [0.07, 0.63],
          [0.125, 0.585],
        ],
        [0.085, 0.585],
        0.016,
        (u, v, h) => [-0.8 + c * u - q * h, 1.435 + q * u + c * h, v],
      )
    }
  on('weapon', 4, 9, SHIELD)
  haft(hide, -0.26, 0.05, 0.019)
  forge(
    edge,
    [
      [-0.772, 0.04],
      [-0.765, 0.5],
      [-0.75, 0.84],
      [-0.86, 0.72],
      [-0.925, 0.55],
      [-0.885, 0.28],
      [-0.835, 0.05],
    ],
    [-0.822, 0.46],
    0.015,
    flat,
  )

  // ---- pole arms share the scanned shaft; only the head changes
  const pole = (u, v, t) => [u, v, t],
    leaf = (y, w = 0.036, l = 0.3) =>
      forge(
        edge,
        [
          [0, y],
          [w, y + l * 0.28],
          [0, y + l],
          [-w, y + l * 0.28],
        ],
        [0, y + l * 0.3],
        0.014,
        pole,
      )
  on('weapon', 2, 16, SPEAR)
  leaf(1.46, 0.036, 0.36)
  forge(
    edge,
    [
      [0.015, 1.5],
      [0.12, 1.47],
      [0.2, 1.38],
      [0.235, 1.5],
      [0.2, 1.64],
      [0.12, 1.55],
      [0.015, 1.545],
    ],
    [0.15, 1.51],
    0.013,
    pole,
  )
  on('weapon', 3, 16, SPEAR)
  forge(
    edge,
    [
      [-0.018, 1.4],
      [-0.03, 1.62],
      [-0.06, 1.82],
      [0.03, 2.0],
      [0.088, 1.8],
      [0.088, 1.62],
      [0.045, 1.47],
      [0.024, 1.4],
    ],
    [0.02, 1.66],
    0.016,
    pole,
  )
  if (!far) turn(silk, 6, [
    [1.25, 0.02],
    [1.35, 0.036],
    [1.42, 0.018],
  ])
  on('weapon', 4, 16, SPEAR)
  leaf(1.44, 0.024, 0.42)
  for (const k of [1, -1])
    forge(
      edge,
      [
        [0, 1.44],
        [0.1, 1.47],
        [0.15, 1.56],
        [0.145, 1.78],
        [0.115, 1.58],
        [0.08, 1.51],
        [0, 1.49],
      ],
      [0.1, 1.51],
      0.012,
      (u, v, t) => [k * u, v, t],
    )
  on('weapon', 5, 16, SPEAR)
  leaf(1.44, 0.04, 0.34)
  {
    const edgeOf = (e) =>
      [0, 0.5, 1].map((u) => [
        0.012 + 0.03 * sin(u * 4.6),
        (e ? 1.02 : 1.38) + (e ? 0.17 : -0.17) * u * 0.92,
        -0.01 - 0.52 * u,
      ])
    ribbon(silk, edgeOf(0), edgeOf(1))
  }
  on('weapon', 6, 16, SPEAR)
  turn(hide, pick(6, 5, 3), [
    [1.33, 0.02],
    [1.46, 0.021],
  ])
  turn(iron, pick(6, 5, 3), [
    [1.42, 0.018],
    [1.5, 0.026],
    [1.74, 0.002],
  ])

  // ---- shields on the left forearm; the face is +y in the bind pose
  const face = (p) => [p[0] - 0.6, p[2] + 0.06],
    disc = (mat, rings, o) =>
      turn(
        mat,
        pick(20, 10, 6),
        rings.map(([y, r]) => [y, r, 0.6, -0.06]),
        o,
      )
  on('off', 2, 5, SHIELD)
  if (!far) {
    disc(wood, [
      [1.53, 0.002],
      [1.49, 0.405],
    ])
    disc(iron, [
      [1.49, 0.405],
      [1.514, 0.412],
      [1.528, 0.389],
    ])
  }
  disc(
    paint,
    [
      [1.525, 0.405],
      [1.58, 0.003],
    ],
    { map: face },
  )
  on('off', 3, 5, SHIELD)
  {
    // Shouldered shield: a peaked top and a long keel down the middle.
    const rim = [
        [0, 0.72],
        [0.3, 0.4],
        [0.29, -0.3],
        [0, -0.62],
        [-0.29, -0.3],
        [-0.3, 0.4],
      ],
      at = (u, v, y) => [0.6 + u, y, v - 0.06]
    add(
      paint,
      [...rim.map(([u, v]) => at(u, v, u ? 1.5 : 1.545)), at(0, 0.36, 1.6), at(0, -0.28, 1.6)],
      [
        [0, 1, 6],
        [1, 2, 7],
        [1, 7, 6],
        [2, 3, 7],
        [3, 4, 7],
        [4, 5, 6],
        [4, 6, 7],
        [5, 0, 6],
      ],
      { map: face },
    )
    if (!far)
      add(
        wood,
        [...rim.map(([u, v]) => at(u, v, 1.494)), at(0, 0.05, 1.53)],
        rim.map((_, i) => [(i + 1) % 6, i, 6]),
      )
  }
  on('off', 4, 5, SHIELD)
  disc(iron, trim([
    [1.52, 0.235],
    [1.54, 0.232],
    [1.552, 0.1],
    [1.61, 0.07],
    [1.64, 0.006],
  ], 0, 2, 4))
  if (!far) disc(hide, [
    [1.525, 0.003],
    [1.52, 0.234],
  ])
  on('off', 5, 5, SHIELD)
  disc(
    straw,
    trim([
      [1.49, 0.452],
      [1.535, 0.44],
      [1.6, 0.28],
      [1.648, 0.09],
      [1.675, 0.004],
    ], 0, 2, 4),
    { map: (p) => [hypot(p[0] - 0.6, p[2] + 0.06) * 0.25, hypot(p[0] - 0.6, p[2] + 0.06)] },
  )
  if (!far) {
    disc(hide, [
      [1.6, 0.003],
      [1.49, 0.446],
    ])
    for (const k of [1, 2]) {
      on('off', k, 5, SHIELD)
      disc(iron, [
        [1.55, 0.114],
        [1.6, 0.094],
        [1.654, 0.012],
      ])
    }
    if (near)
      for (const x of [0.405, 0.795])
        for (const z of [-0.54, -0.22, 0.1, 0.42]) {
          on('off', 1, 5, SHIELD)
          turn(edge, 5, [
            [1.529, 0.019, x, z],
            [1.553, 0.005, x, z],
          ])
        }
  }

  // ---- over the coat
  const plate = (x, y, z, r, d) =>
    loft(
      iron,
      (d > 0
        ? [
            [z, r],
            [z + 0.022, r * 0.86],
            [z + 0.034, 0.004],
          ]
        : [
            [z, r],
            [z - 0.022, r * 0.86],
            [z - 0.034, 0.004],
          ]
      ).map(([w, q]) =>
        Array.from({ length: near ? 12 : 6 }, (_, j) => {
          const t = ((2 * PI * j) / (near ? 12 : 6)) * -d
          return [x + q * cos(t), y + q * sin(t), w]
        }),
      ),
    )
  if (!far) {
    on('chest', 1, 2)
    plate(0, 1.355, 0.142, 0.108, 1)
    plate(0, 1.35, -0.142, 0.115, -1)
    for (const k of [1, -1])
      ribbon(
        hide,
        [
          [k * 0.13, 1.54, 0.06],
          [k * 0.075, 1.4, 0.158],
        ],
        [
          [k * 0.17, 1.52, 0.055],
          [k * 0.105, 1.37, 0.154],
        ],
      )
    on('chest', 2, 2)
    ribbon(
      hide,
      [
        [0.14, 1.52, 0.09],
        [0.05, 1.36, 0.166],
        [-0.11, 1.12, 0.152],
      ],
      [
        [0.18, 1.49, 0.075],
        [0.1, 1.33, 0.164],
        [-0.055, 1.085, 0.158],
      ],
    )
    turn(hide, near ? 7 : 5, [
      [0.95, 0.045, -0.19, 0.06, 1.3, 0],
      [1.06, 0.055, -0.185, 0.06, 1.3, 0],
      [1.09, 0.01, -0.18, 0.06, 1.3, 0],
    ])
    on('chest', 5, 2)
    for (const k of [1, -1])
      ribbon(
        silk,
        [
          [k * 0.1, 1.55, 0.07],
          [k * 0.045, 1.4, 0.166],
          [-k * 0.03, 1.17, 0.156],
        ],
        [
          [k * 0.14, 1.535, 0.07],
          [k * 0.09, 1.385, 0.164],
          [k * 0.02, 1.14, 0.156],
        ],
      )
  }
  for (const choice of [3, 5]) {
    on('chest', choice, 0)
    turn(silk, pick(14, 8, 5), [
      [1.03, 0.176, 0, 0, 0.86],
      ...(near ? [[1.075, 0.186, 0, 0, 0.88]] : []),
      [1.13, 0.178, 0, 0, 0.88],
    ])
    if (!far && choice === 3)
      for (const k of [0, 1])
        ribbon(
          silk,
          [
            [0.04 + 0.05 * k, 1.1, 0.16],
            [0.05 + 0.06 * k, 0.9, 0.21],
            [0.03 + 0.08 * k, 0.7 + 0.09 * k, 0.235],
          ],
          [
            [0.075 + 0.05 * k, 1.1, 0.155],
            [0.1 + 0.06 * k, 0.9, 0.205],
            [0.09 + 0.08 * k, 0.68 + 0.09 * k, 0.225],
          ],
        )
  }
  on('chest', 4, 1)
  turn(lamellar, pick(14, 8, 5), trim([
    [1.0, 0.17, 0, 0.008, 0.92, 0],
    [1.09, 0.205, 0, 0.035, 0.98],
    [1.2, 0.214, 0, 0.034, 0.94],
    [1.33, 0.2, 0, 0.006, 0.8, 2],
  ], 0, 2, 3))
  on(0, 1, ARCHER)
  if (!far)
    for (let j = -1; j <= 1; j++) {
      const x = 0.058 + j * 0.06,
        y = 1.69 - j * j * 0.052
      turn(wood, 4, [
        [1.34, 0.009, -0.025 + j * 0.032, -0.195],
        [y, 0.006, x, -0.25],
      ])
      turn(edge, 4, [
        [y - 0.105, 0.01, x - 0.032, -0.235],
        [y, 0.022, x, -0.25, 0.52],
      ])
    }

  // One vertex buffer, one index list per type: a spearman never pays for
  // the shields, nor an archer for the pole arms.
  const lists = [SHIELD, SPEAR, ARCHER].map((t) => {
    const l = []
    for (let i = 0; i < idx.length; i += 3)
      if (only[idx[i]] & t) l.push(idx[i], idx[i + 1], idx[i + 2])
    return new Uint16Array(l)
  })
  return {
    n: pos.length / 3,
    pos: new Float32Array(pos),
    nor: new Int8Array(nor),
    a: new Uint8Array(a),
    b: new Uint8Array(b),
    uv: new Float32Array(uv),
    idx: lists,
  }
}

// ---------------------------------------------------------------- gaits
// Ten ways to carry the same clip: five with free arms, five with a pole arm.
// They are baked beside the source clip, so a soldier only picks a column.
// Directions are in model space: +x his left, +y up, +z ahead.
export const GAITS = [
  {},
  // stooped charge, shield up, blade trailing
  {
    lean: 0.34, head: -0.1, crouch: 0.36, swing: 1.08, turn: -0.2,
    lu: [0.35, -0.5, 0.8], lf: [-0.75, 0.32, 0.6], face: [0.15, 0.2, 1],
    ru: [-0.45, -0.5, -0.72], rf: [-0.35, -0.8, -0.35], tip: [-0.35, 0.3, -0.9],
  },
  // upright, weapon overhead, long legs
  {
    lean: -0.06, head: -0.06, swing: 1.16, turn: 0.22,
    lu: [0.55, -0.8, -0.1], lf: [0.25, -0.35, 0.9], face: [0.95, 0.1, 0.3],
    ru: [-0.72, 0.6, 0.25], rf: [0.05, 0.98, 0.1], tip: [-0.1, 0.62, -0.78],
  },
  // heavy, rolling, elbows wide
  {
    lean: 0.1, head: 0.02, crouch: 0.2, stance: 0.17, swing: 0.86, sway: 0.13,
    lu: [0.8, -0.55, 0.25], lf: [0.1, 0.1, 1], face: [0.8, 0.2, 0.5],
    ru: [-0.86, -0.5, 0.1], rf: [-0.45, 0.25, 0.86], tip: [-0.55, 0.8, 0.2],
  },
  // spent: head down, limping, weapon on the shoulder
  {
    lean: 0.2, head: 0.34, crouch: 0.1, swing: 0.9, sway: 0.05, limp: 0.3,
    lu: [0.25, -0.96, -0.1], lf: [0.15, -0.88, 0.45], face: [1, 0.1, -0.1],
    ru: [-0.3, -0.85, 0.42], rf: [-0.02, 0.62, 0.78], tip: [-0.12, 0.42, -0.9],
  },
  {},
  // levelled at the hip, head low
  {
    lean: 0.36, head: -0.12, crouch: 0.34, swing: 1.1, turn: 0.12, pitch: 0.1,
    lu: [0.5, -0.45, -0.7], lf: [0.3, -0.85, -0.1],
    ru: [-0.42, -0.72, -0.55], rf: [-0.2, -0.35, 0.92], pole: [0.06, 0.62, 0.8],
  },
  // sloped over the shoulder
  {
    lean: 0.02, head: 0, swing: 1.04, turn: -0.1, pitch: -0.62,
    lu: [0.3, -0.92, 0.1], lf: [0.12, -0.25, 0.95],
    ru: [-0.3, -0.8, 0.5], rf: [-0.05, 0.6, 0.8], pole: [-0.2, 0.52, -0.83],
  },
  // planted like a standard, wide stamping step
  {
    lean: 0, head: 0.02, crouch: 0.22, stance: 0.17, swing: 0.84, sway: 0.12, pitch: -0.3,
    lu: [0.85, -0.5, 0.15], lf: [0.35, -0.15, 0.92],
    ru: [-0.8, -0.5, 0.3], rf: [-0.35, 0.3, 0.88], pole: [-0.24, 0.96, 0.05],
  },
  // spent: leaning on it, one leg short
  {
    lean: 0.24, head: 0.34, crouch: 0.12, swing: 0.88, sway: 0.05, limp: 0.3, pitch: 0.22, turn: -0.18,
    lu: [0.2, -0.97, 0.05], lf: [0.1, -0.9, 0.42],
    ru: [-0.4, -0.78, 0.48], rf: [-0.15, 0.15, 0.97], pole: [0.12, 0.86, 0.5],
  },
]
const RUN = { march: 1, jogSword: 1, jogSpear: 1, jogUp: 1, jogRaise: 1, jogGuard: 1, sprint: 1 },
  REST = { stand: 0.75, ready: 0.75, guard: 0.6, cheer: 0.3 },
  FIGHT = { slashA: 0.4, slashB: 0.4, slashC: 0.4, bash: 0.35, block: 0.6, thrust: 0.5, bow: 0.3 },
  FALL = { knock: [4, 12], death: [15, 30] },
  PARENT = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14, 9],
  JOINT = [
    [0, 0.98, 0], [0, 1.174, 0], [0, 1.315, -0.005], [0, 1.521, -0.005],
    [0.186, 1.432, -0.044], [0.466, 1.441, -0.07], [0.739, 1.441, -0.065],
    [-0.184, 1.437, -0.062], [-0.466, 1.441, -0.07], [-0.739, 1.441, -0.065],
    [0.089, 0.932, 0.001], [0.089, 0.532, -0.001], [0.089, 0.104, -0.036],
    [-0.089, 0.932, 0.001], [-0.089, 0.532, -0.001], [-0.089, 0.104, -0.036],
    [0, 0, 0],
  ]
const unit = (v) => {
    const l = hypot(...v) || 1
    return v.map((x) => x / l)
  },
  cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
  inner = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2],
  // quaternions [x, y, z, w]
  spin = (axis, t) => [...unit(axis).map((x) => x * sin(t / 2)), cos(t / 2)],
  times = (p, q) => [
    p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1],
    p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0],
    p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3],
    p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2],
  ],
  swing = (from, to) => {
    const c = inner(from, to)
    if (c < -0.9999) return spin(Math.abs(from[0]) < 0.8 ? cross(from, [1, 0, 0]) : cross(from, [0, 1, 0]), PI)
    const q = [...cross(from, to), 1 + c],
      l = hypot(...q)
    return q.map((x) => x / l)
  },
  // The turn that takes frame (a, b) to (c, d); b and d are squared up first.
  align = (a, b, c, d) => {
    const q = swing(a, c),
      e = spun(q, unit(b.map((x, i) => x - a[i] * inner(a, b)))),
      f = unit(d.map((x, i) => x - c[i] * inner(c, d)))
    return times(spin(c, atan2(inner(cross(e, f), c), inner(e, f))), q)
  },
  part = (q, w) => {
    const s = q[3] < 0 ? -1 : 1,
      r = [q[0] * s * w, q[1] * s * w, q[2] * s * w, 1 - w + q[3] * s * w],
      l = hypot(...r)
    return r.map((x) => x / l)
  },
  spun = (q, v) => {
    const t = cross(q, v).map((x) => 2 * x),
      u = cross(q, t)
    return v.map((x, i) => x + q[3] * t[i] + u[i])
  },
  STILL = [0, 0, 0, 1],
  X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1],
  ease = (a, b, x) => {
    x = min(1, max(0, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)
  }
const toHalf = (() => {
  const f = new Float32Array(1),
    u = new Uint32Array(f.buffer)
  return (x) => {
    f[0] = x
    const v = u[0],
      e = (v >>> 23) & 255,
      s = (v >>> 16) & 0x8000
    if (e < 103) return s
    if (e < 113) return s | (((v & 0x7fffff) | 0x800000) >> (126 - e))
    if (e > 142) return s | 0x7bff
    return (s | ((e - 112) << 10) | ((v >> 13) & 0x3ff)) + ((v >> 12) & 1)
  }
})()
const fromHalf = (h) => {
  const e = (h >> 10) & 31,
    m = h & 1023,
    v = e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24
  return h & 0x8000 ? -v : v
}

export function bakeGaits(h, src) {
  const { W, H } = h,
    S = GAITS.length,
    out = new Uint16Array(W * S * H * 4),
    raw = Float32Array.from(src, fromHalf)
  for (let r = 0; r < H; r++)
    for (let s = 0; s < S; s++) out.set(src.subarray(r * W * 4, (r + 1) * W * 4), (r * S + s) * W * 4)
  const at = (r, b) => (r * W + b * 3) * 4,
    move = (o, p) => [0, 4, 8].map((k) => raw[o + k] * p[0] + raw[o + k + 1] * p[1] + raw[o + k + 2] * p[2] + raw[o + k + 3]),
    column = (o, k) => unit([raw[o + k], raw[o + 4 + k], raw[o + 8 + k]]),
    minus = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]],
    plus = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]],
    sole = [
      [0.089, 0, -0.09],
      [0.089, 0, 0.17],
    ]
  for (const c of h.clips) {
    const run = RUN[c.name] || 0,
      rest = REST[c.name] || 0,
      fight = FIGHT[c.name] || 0,
      fall = FALL[c.name],
      body = run || rest || fight
    if (!body && !fall) continue
    const rows = c.n + 1,
      thigh = (r, b) => {
        const d = minus(move(at(r, b + 1), JOINT[b + 1]), move(at(r, b), JOINT[b]))
        return atan2(d[2], -d[1])
      },
      mean = [10, 13].map((b) => {
        let t = 0
        for (let i = 0; i < c.n; i++) t += thigh(c.start + i, b)
        return t / c.n
      })
    for (let i = 0; i < rows; i++) {
      const r = c.start + i,
        J = JOINT.map((j, b) => move(at(r, b), j)),
        hand = move(at(r, 16), [0, 0, 0]),
        beat = (2 * PI * i) / c.n
      GAITS.forEach((g, s) => {
        const D = new Array(17).fill(STILL),
          N = J.map((j) => j)
        const pole = s > 4
        if (fall) {
          // No two men land alike. Limbs turn flat, about the vertical.
          const w = ease(fall[0], fall[1], i),
            v = (k) => (((sin(s * 37.7 + k * 91.3) * 951.3) % 1) + 1) % 1
          D[4] = D[5] = D[6] = spin(Y, w * (v(1) * 1.5 - 0.5))
          D[7] = D[8] = D[9] = spin(Y, w * (0.5 - v(2) * 1.5))
          D[5] = D[6] = times(spin(Y, w * (v(3) - 0.5) * 1.6), D[4])
          D[10] = D[11] = D[12] = spin(Y, w * (v(4) * 0.75 - 0.2))
          D[13] = D[14] = D[15] = spin(Y, w * (0.2 - v(5) * 0.75))
          D[11] = D[12] = times(spin(Y, w * (v(6) - 0.5) * 0.9), D[10])
          D[3] = spin(Y, w * (v(7) - 0.5) * 1.5)
          D[16] = D[9]
        } else if (s === 0 || s === 5) return
        else {
          const lean = (g.lean || 0) * body,
            limp = (g.limp || 0) * run * max(0, sin(beat)),
            roll = (g.sway || 0) * run * sin(beat + 0.6),
            low = ((g.crouch || 0) + limp) * body,
            wide = (g.stance || 0) * body
          D[0] = spin(Z, roll * 0.35)
          D[1] = times(spin(Z, roll * 0.7), times(spin(Y, (g.turn || 0) * body * 0.5), spin(X, lean * 0.55)))
          D[2] = times(spin(Z, roll), times(spin(Y, (g.turn || 0) * body), spin(X, lean)))
          D[3] = times(spin(Z, -roll * 0.5), spin(X, (g.head || 0) * body))
          ;[10, 13].forEach((b, k) => {
            const side = k ? -1 : 1,
              gain = run * ((g.swing || 1) * (k ? 1 - (g.limp || 0) * 0.5 : 1) - 1),
              t = gain * (thigh(r, b) - mean[k]) + low
            D[b] = times(spin(Z, side * wide), spin(X, -t))
            D[b + 1] = times(spin(Z, side * wide * 0.7), spin(X, low * 0.9 - gain * 0.3))
            D[b + 2] = spin(X, 0)
          })
          const local = new Array(17).fill(STILL),
            free = pole ? c.name === 'march' || c.name === 'jogUp' || c.name === 'stand' : run || (rest && c.name !== 'cheer')
          if (free) {
            const w = run ? 1 : 0.85,
              pump = run * 0.2 * sin(beat + s),
              dir = (v) => unit(spun(spin(X, pump), unit(v))),
              back = (v) => unit(spun(spin(X, -pump), unit(v))),
              toward = (a, b, v) => part(swing(unit(minus(J[b], J[a])), v), w)
            local[7] = toward(7, 8, dir(g.ru))
            local[8] = toward(8, 9, dir(g.rf))
            local[4] = toward(4, 5, back(g.lu))
            if (pole) {
              local[9] = local[16] = part(swing(column(at(r, 16), 1), unit(g.pole)), w)
              local[5] = local[6] = toward(5, 6, back(g.lf))
            } else {
              const o = at(r, 5),
                q = at(r, 9)
              local[5] = local[6] = part(align(column(o, 0), column(o, 1), back(g.lf), unit(g.face)), w)
              local[9] = local[16] = part(
                align(column(q, 2), column(q, 0).map((x) => -x), dir(g.tip), dir(g.rf)),
                w,
              )
            }
          } else if (pole) {
            // Both hands stay on the shaft: tilt it about the line of the shoulders.
            const q = spin(minus(J[4], J[7]), (g.pitch || 0) * (run || fight * 0.35))
            for (const b of [4, 5, 6, 7, 8, 9, 16]) local[b] = q
          }
          for (const b of [4, 5, 6, 7, 8, 9, 16]) D[b] = times(D[2], local[b])
        }
        for (let b = 1; b < 16; b++) N[b] = plus(N[PARENT[b]], spun(D[PARENT[b]], minus(J[b], J[PARENT[b]])))
        const grip = plus(N[9], spun(D[9], minus(hand, J[9])))
        let lift = 0
        if (!fall) {
          let was = 9,
            now = 9
          for (const [b, side] of [
            [12, 1],
            [15, -1],
          ])
            for (const p of sole) {
              const v = move(at(r, b), [p[0] * side, p[1], p[2]])
              was = min(was, v[1])
              now = min(now, N[b][1] + spun(D[b], minus(v, J[b]))[1])
            }
          lift = was - now
        }
        for (let b = 0; b < 17; b++) {
          const o = at(r, b),
            q = D[b],
            from = b === 16 ? hand : J[b],
            to = b === 16 ? grip : N[b],
            t = plus(spun(q, minus([raw[o + 3], raw[o + 7], raw[o + 11]], from)), to),
            e = (r * W * S + s * W + b * 3) * 4
          t[1] += lift
          for (let k = 0; k < 3; k++) {
            const v = spun(q, [raw[o + k], raw[o + 4 + k], raw[o + 8 + k]])
            for (let j = 0; j < 3; j++) out[e + j * 4 + k] = toHalf(v[j])
          }
          for (let j = 0; j < 3; j++) out[e + j * 4 + 3] = toHalf(t[j])
        }
      })
    }
  }
  return { W: W * S, H, data: out }
}

// ---------------------------------------------------------------- the muster roll
// Companies share a dyer and an armourer; the men then make it their own.
const pack = (hex, k = 1) => {
  // stored as the square root of linear light, eight bits a channel
  let v = 0
  for (let i = 16; i >= 0; i -= 8) {
    const c = ((hex >> i) & 255) / 255,
      l = c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    v = v * 256 + round(255 * Math.sqrt(min(1, l * k)))
  }
  return v
}
const DYES = [
    // oxblood, madder, ochre, undyed hemp, soot, walnut, mulberry, grey felt, lichen, tan
    [0x7a3029, 0x87452f, 0x8f6d3c, 0x9a8c74, 0x4a4543, 0x674f3a, 0x5b3c45, 0x77736c, 0x65603f, 0x7f5a38],
    // teal, indigo, washed blue, undyed, deep sea, slate
    [0x2c686c, 0x304b6d, 0x74899a, 0x9f9883, 0x1f5660, 0x51687a],
  ],
  TRIMS = [
    [0x9c3524, 0xb0803a, 0xa89a7c, 0x37312f, 0x7b2c33, 0x9d5730],
    [0x3a8f93, 0xb9b19a, 0x2f5a88, 0xa98a45],
  ],
  ARMOUR = [
    [0x46403d, 0x65302a, 0x7d7871, 0x7d5b3d, 0x786441, 0x54473a],
    [0x647581, 0x2f5c60, 0x89857c, 0x6c5640],
  ]
export function muster(m) {
  const own = (k) => {
      const x = sin((m.seed * 9176.3 + m.i * 0.731 + k * 47.13) % 6283.1) * 43758.5453
      return x - Math.floor(x)
    },
    side = +!!m.side,
    j = side ? m.i - 1344 : m.i,
    company = side ? 90 + ((j / 16) | 0) : (((j % 42) / 7) | 0) + 6 * ((j / 210) | 0),
    unitOf = (k) => {
      const x = sin(company * 127.1 + k * 311.7) * 43758.5453
      return x - Math.floor(x)
    },
    of = (list, x) => list[Math.floor(x * list.length) % list.length],
    // [choice, weight, choice, weight, ...]
    draw = (k, ...odds) => {
      let t = 0
      for (let i = 1; i < odds.length; i += 2) t += odds[i]
      let x = own(k) * t
      for (let i = 0; i < odds.length; i += 2) if ((x -= odds[i + 1]) < 0) return odds[i]
      return odds[0]
    },
    shared = (k, p, list, alone) => (own(k) < p ? of(list, unitOf(k)) : alone),
    chief = own(1) < 0.034,
    type = m.type
  const head = chief
      ? draw(2, 7, 5, 1, 3)
      : type === 2
        ? shared(3, 0.45, [4, 2, 6], draw(4, 4, 4, 2, 4, 6, 3, 5, 2, 3, 1))
        : shared(3, 0.5, [1, 3, 2, 5, 1, 6], draw(4, 1, 5, 3, 4, 2, 4, 5, 3, 6, 4, 4, type)),
    crest = chief
      ? draw(5, 4, 4, 3, 3, 2, 3)
      : head === 1
        ? draw(5, 0, 4, 1, 4, 2, 3, 3, 2, 7, 1)
        : head === 3
          ? draw(5, 0, 5, 5, 3, 2, 2, 7, 2)
          : head === 5
            ? draw(5, 5, 4, 6, 2, 0, 2)
            : draw(5, 0, 3, 5, 3, 6, 3, 7, 2),
    shoulder =
      type === 0
        ? shared(6, 0.3, [1, 2, 3], draw(7, 1, 4, 2, 4, 3, 2, 5, 2, 0, 3))
        : type === 1
          ? shared(6, 0.25, [0, 4, 5], draw(7, 0, 5, 4, 2, 5, 2, 1, 2, 3, 2, 2, 1))
          : draw(7, 0, 5, 4, 3, 5, 3, 3, 1),
    back = chief && type !== 2 ? 3 : type === 2 || shoulder === 4 ? 0 : draw(8, 0, 9, 1, 2, 5, 3, 2, 4, 4, 1.5),
    lower = draw(9, 0, 4, 1, 4, 2, 4, 3, 3, 4, 3),
    weapon =
      type === 0
        ? shared(10, 0.35, [1, 4, 2], draw(11, 1, 4, 2, 3, 3, 2.5, 4, 3))
        : type === 1
          ? shared(10, 0.4, [1, 2, 3, 6], draw(11, 1, 4, 2, 3, 3, 3, 4, 2, 5, 2, 6, 2))
          : 0,
    off = type === 0 ? shared(12, 0.5, [1, 2, 3, 5], draw(13, 1, 3, 2, 3, 3, 3, 4, 2.5, 5, 2.5)) : 0,
    chest = chief ? 1 : draw(14, 0, 3, 1, type ? 1 : 3, 2, 2.5, 3, 3, 4, 2, 5, 2)
  const build = draw(15, 0, 3, 1, 4, 2, 2.5, 3, 2.5), // lean, plain, stout, brawny
    girth = [0.92, 1, 1.1, 1.07][build] + (own(16) - 0.5) * 0.05,
    limb = [0.86, 1, 1.07, 1.17][build] + (own(17) - 0.5) * 0.06,
    belly = build === 2 ? 2 + (own(18) > 0.5) : +(build === 1 && own(18) > 0.7),
    cover = draw(19, 0, type ? 3 : 6, 1, 3, 2, type ? 4 : 1, 3, 1.2),
    bare = own(20) < (type ? 0.3 : 0.16),
    dye = of(DYES[side], own(21) < 0.62 ? unitOf(21) : own(22)),
    trim = of(TRIMS[side], own(23) < 0.7 ? unitOf(23) : own(24)),
    armour = of(ARMOUR[side], own(25) < 0.5 ? unitOf(25) : own(26)),
    fields = [
      [cover, 4],
      [+bare, 2],
      [+(own(27) < 0.35), 2],
      [Math.floor((own(28) < 0.6 ? unitOf(28) : own(29)) * 8), 8],
      [round((min(1.16, max(0.9, girth)) - 0.9) / 0.0175), 16],
      [belly, 4],
      [round((min(1.2, max(0.82, limb)) - 0.82) / 0.055), 8],
      [Math.floor(own(30) * 4), 4],
      [Math.floor(own(31) * 4), 4],
    ]
  let code = 0,
    unitSize = 1
  for (const [v, n] of fields) {
    code += v * unitSize
    unitSize *= n
  }
  return {
    kit: kit({
      head, crest, shoulder, back, weapon, off, chest,
      robe: lower < 2,
      tasset: lower === 0 || lower === 2 || lower === 4,
      baggy: lower > 2 || (lower === 2 && own(32) < 0.4),
    }),
    code,
    cloth: pack(dye, 0.75 + 0.5 * own(33)),
    trim: pack(trim, 0.8 + 0.4 * own(34)),
    armour: pack(armour, 0.75 + 0.5 * own(35)),
    // Hardly anyone is a parade-ground runner.
    gait: (type === 1 ? 5 : 0) + draw(36, 0, 2, 1, 3, 2, 2, 3, 2.6, 4, 1.7),
    wide: [0.94, 1, 1.06, 1.08][build] + (type ? 0 : 0.03) + (own(37) - 0.5) * 0.06,
    warp: (own(38) - 0.5) * 0.085,
    turn: own(39) - 0.5,
    build,
    chief,
  }
}
