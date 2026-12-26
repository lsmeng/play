const T = await (new URLSearchParams(location.search).has('gl') || !navigator.gpu
  ? /*again*/__again(()=>import('./vendor/three.module.js')/*again*/)
  : /*again*/__again(()=>import('./vendor/three.webgpu.js')/*again*/))
import { sin, cos, tau, rand, beasts } from './game.js'
export { T }
export const V = (...a) => new T.Vector3(...a),
  C = (n) => new T.Color(n)
export function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group()
  g.position.set(x, y, z)
  parent?.add(g)
  return g
}
export const tex = {}
export async function materials() {
  const loader = new T.TextureLoader()
  await Promise.all(
    ['altar', 'relief', 'grain', 'silk', 'rock', 'fur'].map(async (k) => {
      let t = (tex[k] = await loader.loadAsync('./' + k + '.webp'))
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 2
      if (['altar', 'glacier', 'lagoon', 'gilt', 'caldera', 'void'].includes(k))
        t.colorSpace = T.SRGBColorSpace
    }),
  )
}
let simple = false
export function quality(low) {
  simple = low
}
export function surface(map = tex.grain, opts = {}) {
  return simple
    ? new T.MeshLambertMaterial({
        side: T.DoubleSide,
        vertexColors: true,
        map,
        alphaTest: opts.alphaTest || 0,
      })
    : new T.MeshStandardMaterial({
        side: T.DoubleSide,
        vertexColors: true,
        roughness: 0.76,
        map,
        bumpMap: map,
        bumpScale: 0.035,
        ...opts,
      })
}
// Fuse small sculpted components before drawing. Angular u, longitudinal v.
export class Cut {
  p = []
  c = []
  uv = []
  ix = []
  grid(n, m, fn, col, uv = 1) {
    let start = this.p.length / 3,
      c = typeof col === 'function' ? null : C(col)
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        let u = i / n,
          v = j / m,
          q = fn(u, v, j, i),
          k = c || C(col(u, v, j, i, q)),
          s = start + j * (n + 1) + i
        this.p.push(...q)
        this.c.push(k.r, k.g, k.b)
        this.uv.push(u * uv, v * uv)
        if (i * j) this.ix.push(s - n - 2, s - n - 1, s, s - n - 2, s, s - 1)
      }
    return this
  }
  // rings [y,rx,rz,centerX,centerZ], optional pleats
  lat(rows, col, n = 24, fold = 0) {
    return this.grid(
      n,
      rows.length - 1,
      (u, v, j) => {
        let [y, r, d = r, x = 0, z = 0] = rows[j],
          a = tau * u,
          f = 1 + fold * (sin(9 * a + v) + 0.4 * cos(16 * a + v))
        return [x + sin(a) * r * f, y, z + cos(a) * d * f]
      },
      col,
    )
  }
  egg(x, y, z, w, h, d, col, n = 12, lean = 0, tilt = 0) {
    if (simple) n = Math.min(8, n)
    return this.grid(
      n,
      Math.max(4, ~~(n * 0.65)),
      (u, v) => {
        let a = tau * u,
          b = (v - 0.5) * Math.PI,
          f = cos(b),
          g = sin(b)
        return [x + sin(a) * w * f + g * lean, y + g * h, z + cos(a) * d * f + g * tilt]
      },
      col,
    )
  }
  tube(points, rads, col, n = 9, m = points.length * 2) {
    if (simple) {
      n = Math.min(n, 5)
      m = Math.min(points.length, m)
    }
    let curve = new T.CatmullRomCurve3(points.map((p) => V(...p))),
      frames = curve.computeFrenetFrames(m, false),
      curvePts = curve.getSpacedPoints(m)
    return this.grid(
      n,
      m,
      (u, v, j) => {
        let f = v * (rads.length - 1),
          i = ~~f,
          r = rads[i] + ((rads[i + 1] ?? rads[i]) - rads[i]) * (f - i)
        return curvePts[j]
          .clone()
          .addScaledVector(frames.normals[j], cos(tau * u) * r)
          .addScaledVector(frames.binormals[j], sin(tau * u) * r)
          .toArray()
      },
      col,
    )
  }
  line(a, b, r, d, col, n = 8) {
    return this.tube([a, b], [r, d], col, n, 1)
  }
  box(x, y, z, w, h, d, col) {
    let b = new T.BoxGeometry(w, h, d)
    b.translate(x, y, z)
    let start = this.p.length / 3,
      c = C(col)
    this.p.push(...b.attributes.position.array)
    this.uv.push(...b.attributes.uv.array)
    for (let i = 0; i < 24; i++) this.c.push(c.r, c.g, c.b)
    for (let i of b.index.array) this.ix.push(i + start)
    return this
  }
  mesh(parent, mat = surface(), shadow = true) {
    let g = new T.BufferGeometry()
    for (let [key, a, n] of [
      ['position', this.p, 3],
      ['uv', this.uv, 2],
      ['color', this.c, 3],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(a, n))
    g.setIndex(this.ix)
    g.computeVertexNormals()
    let mesh = new T.Mesh(g, mat)
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
}
export const gold = 0xffc668,
  ink = 0x101b2a,
  red = 0xe02816,
  bone = 0xffebbe,
  jade = 0x2c928d
function blade(q, y, z, l, w, curve) {
  q.grid(
    6,
    26,
    (u, v, j, i) => {
      let width = w * (1 - v ** 8),
        x = [0, 0.28, 0.36, 0, -0.36, -0.28, 0][i]
      return [x * width, y + (1 - curved(v)) * width + curve * v * v, z + l * v]
    },
    (u, v, j, i) => (i === 1 || i === 5 ? 0xc1dfed : i === 0 || i === 6 ? 0xffffff : 0x42657a),
  )
  function curved(v) {
    return 2 * Math.abs(0.5 - v)
  }
  // sharpened cutting edge
  q.tube(
    Array.from({ length: 9 }, (_, i) => [0, y + curve * (i / 8) ** 2, z + (l * i) / 8]),
    [0.016, 0.012, 0],
    0xfff8de,
    6,
    16,
  )
}
function weapon(root, w, mat) {
  let q = new Cut()
  if (!w) {
    q.line([0, 0, -0.32], [0, 0, 0.23], 0.044, 0.045, ink, 12)
    for (let i = -5; i <= 4; i++)
      q.line([0, 0, i * 0.05], [0, 0, i * 0.05 + 0.012], 0.046, 0.046, i % 2 ? red : gold)
    q.egg(0, 0, 0.18, 0.13, 0.19, 0.04, gold, 18)
    q.grid(
      6,
      26,
      (u, v, j, i) => {
        let width = 0.157 * (1 - v ** 9)
        return [
          [0, 0.22, 0.26, 0, -0.26, -0.22, 0][i] * width,
          [0, 0.18, 0.78, 1, 0.78, 0.18, 0][i] * width + 0.26 * v * v,
          0.17 + v * 1.84,
        ]
      },
      (u, v, j, i) => [0xffffff, 0xd9fffc, 0x528196, 0x243649, 0x39637c, 0xd9fffc, 0xffffff][i],
    )
    q.tube(
      [
        [0, 0, -0.31],
        [0.16, -0.21, -0.44],
        [0.31, -0.4, -0.29],
      ],
      [0.024, 0.044, 0.004],
      red,
    )
  } else if (w === 1) {
    q.line([0, 0, -1.38], [0, 0, 1.86], 0.044, 0.039, 0x6d2616, 12)
    for (let i of [-1.38, -0.4, 0.35, 1.66, 1.84]) q.line([0, 0, i], [0, 0, i + 0.092], 0.06, 0.055, gold)
    for (let s of [-1, 1]) {
      q.tube(
        [
          [0, 0, 1.88],
          [s * 0.16, 0, 2.11],
          [0, 0, 2.78],
        ],
        [0.046, 0.085, 0],
        bone,
      )
      for (let i = 0; i < 6; i++)
        q.tube(
          [
            [0, 0, 1.78],
            [s * 0.11, -i * 0.03, 1.62],
            [s * (i * 0.04 + 0.03), -0.18, 1.28 - i * 0.035],
          ],
          [0.018, 0.042, 0],
          red,
          5,
        )
    }
  } else if (w === 2) {
    for (let s of [-1, 1]) {
      q.tube(
        [
          [0, 0, 0],
          [0, s * 0.37, 0.14],
          [0, s * 0.7, 0.03],
          [0, s * 0.88, -0.22],
          [0, s * 1, -0.14],
        ],
        [0.04, 0.065, 0.054, 0.032, 0],
        gold,
      )
      q.line([0, 0, -0.45], [0, s * 0.9, -0.2], 0.007, 0.007, bone)
    }
    q.line([0, 0, -0.5], [0, 0, 0.57], 0.014, 0.014, bone)
    q.line([0, 0, 0.57], [0, 0, 0.78], 0.067, 0, jade)
  } else {
    q.line([0, 0, -0.38], [0, 0, 1.19], 0.068, 0.061, 0x55241a)
    for (let s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        let y = s * i * 0.12
        q.line(
          [0, y, 1.14],
          [0, y + s * 0.127, 1.14],
          i === 2 ? 0.31 : 0.27,
          i === 2 ? 0.31 : 0.28,
          [jade, 0x263840, gold, 0x305158][i],
          10,
        )
      }
    q.egg(0, 0, 1.14, 0.33, 0.18, 0.33, gold)
  }
  return q.mesh(root, mat)
}
export function hunter(parent) {
  let root = group(parent),
    hips = group(root, 0, 0.87, 0),
    chest = group(hips),
    head = group(chest, 0, 0.74, 0),
    legs = [],
    arms = [],
    scarves = [],
    cloth = surface(tex.silk),
    metal = surface(tex.grain, { metalness: 0.28, roughness: 0.44 }),
    q = new Cut()
  // Pleated overskirt, overlap, stitched band and lamellar waist
  q.lat(
    [
      [-0.46, 0.43, 0.39, 0, -0.11],
      [-0.41, 0.43, 0.389, 0, -0.11],
      [-0.38, 0.421, 0.38, 0, -0.1],
      [-0.36, 0.41, 0.37, 0, -0.09],
      [-0.1, 0.3, 0.27],
      [0.19, 0.195, 0.17],
      [0.52, 0.295, 0.194],
      [0.68, 0.13, 0.117],
    ],
    (u, v, j) => [0x112636, gold, 0x157277, 0x0e4358, ink, 0x103549, 0x256568, ink][j],
    72,
    0.065,
  )
  for (let i = 0; i < 4; i++)
    q.lat(
      [
        [0.025 + i * 0.041, 0.25 - i * 0.01, 0.215 - i * 0.008],
        [0.067 + i * 0.041, 0.25 - i * 0.01, 0.215 - i * 0.008],
      ],
      i === 2 ? gold : 0x431e13,
      32,
    )
  for (let s of [-1, 1]) {
    q.tube(
      [
        [s * 0.14, 0.64, 0],
        [s * 0.17, 0.55, 0.14],
        [-s * 0.15, 0.18, 0.13],
      ],
      [0.06, 0.044, 0.022],
      bone,
    )
    q.egg(0.179 * s, 0.03, 0.163, 0.083, 0.113, 0.047, gold)
    let leg = group(hips, s * 0.134, 0, 0)
    legs.push(leg)
    let l = new Cut()
    l.lat(
      [
        [-0.81, 0.066, 0.07],
        [-0.73, 0.076, 0.085],
        [-0.48, 0.091, 0.104, 0, 0.06],
        [-0.405, 0.132, 0.15, 0, 0.075],
        [-0.1, 0.136, 0.17],
        [0, 0.09, 0.105],
      ],
      ink,
      20,
      0.04,
    )
    for (let i = 0; i < 5; i++)
      l.lat(
        [
          [-0.73 + i * 0.05, 0.087, 0.097, 0, i * 0.013],
          [-0.69 + i * 0.05, 0.089, 0.097, 0, i * 0.013],
        ],
        i % 2 ? 0x654434 : 0x9c6b3c,
        16,
      )
    l.egg(0, -0.79, 0.071, 0.094, 0.09, 0.19, ink, 16)
    l.egg(0, -0.84, 0.064, 0.1, 0.035, 0.19, 0x7d4a29)
    l.mesh(leg, cloth)
    let arm = group(chest, s * 0.272, 0.53, 0)
    arms.push(arm)
    l = new Cut()
    l.tube(
      [
        [0, 0, 0],
        [s * 0.105, -0.27, 0.04],
        [s * 0.11, -0.34, 0.37],
      ],
      [0.114, 0.16, 0.126, 0.066],
      0x103048,
      20,
    )
    for (let i = 0; i < 4; i++)
      l.egg(s * i * 0.024, 0.03 - i * 0.05, 0, 0.184, 0.089, 0.215, i % 2 ? 0xa76425 : 0x213345, 16)
    l.line([s * 0.11, -0.32, 0.18], [s * 0.11, -0.34, 0.38], 0.104, 0.075, 0x813817, 14)
    l.egg(s * 0.11, -0.34, 0.4, 0.062, 0.077, 0.069, 0x38212a)
    for (let j = 0; j < 4; j++) {
      let y = -0.296 - 0.031 * j,
        z = 0.448 - 0.006 * Math.abs(j - 1)
      l.tube(
        [
          [s * 0.143, y, 0.391],
          [s * 0.163, y, z],
          [s * 0.128, y - 0.004, z + 0.03],
          [s * 0.078, y - 0.008, z + 0.026],
        ],
        [0.021, 0.019, 0.018, 0.014],
        j % 2 ? 0xad6746 : 0x935236,
        8,
        7,
      )
      l.egg(s * 0.153, y, z, 0.019, 0.015, 0.018, 0xc88651, 8)
    }
    l.tube(
      [
        [s * 0.09, -0.29, 0.38],
        [s * 0.065, -0.275, 0.41],
        [s * 0.05, -0.309, 0.464],
      ],
      [0.031, 0.027, 0.02],
      0xb67756,
      8,
      6,
    )
    for (let i = 0; i < 4; i++) {
      let k = i * 0.024
      for (let j = -2; j <= 2; j++) {
        let a = j * 0.53
        l.egg(s * (0.174 * cos(a) + k), 0.048 - i * 0.051, 0.199 * sin(a), 0.014, 0.014, 0.014, gold, 7)
      }
      l.tube(
        Array.from({ length: 11 }, (_, j) => [
          s * (0.184 * cos((j - 5) * 0.29) + k),
          0.015 - i * 0.05,
          0.212 * sin((j - 5) * 0.29),
        ]),
        [0.008],
        i % 2 ? red : gold,
        5,
        16,
      )
    }
    for (let j = 0; j < 3; j++)
      l.line(
        [s * 0.11, -0.33, 0.19 + j * 0.06],
        [s * 0.11, -0.33, 0.21 + j * 0.06],
        0.11 - j * 0.01,
        0.11 - j * 0.01,
        gold,
      )
    l.mesh(arm, metal)
  }
  q.egg(0, 0.625, 0, 0.257, 0.129, 0.225, red, 24)
  // Brass sun clasp, knotted cords and tiled brigandine
  for (let j = 0; j < 4; j++)
    for (let i = -3; i <= 3; i++) {
      let a = i * 0.255,
        y = 0.229 + j * 0.079
      q.egg(
        0.265 * sin(a),
        y,
        -(0.177 + j * 0.009) * cos(a),
        0.053,
        0.064,
        0.021,
        (i + j) % 3 ? 0x183749 : 0x185765,
        9,
      )
      q.egg(0.265 * sin(a), y + 0.03, -(0.195 + j * 0.009) * cos(a), 0.013, 0.012, 0.01, gold, 6)
    }
  q.egg(0, 0.398, -0.242, 0.116, 0.122, 0.022, gold, 18)
  q.egg(0, 0.4, -0.259, 0.083, 0.089, 0.018, jade, 16)
  q.egg(0, 0.401, -0.278, 0.04, 0.048, 0.012, gold, 14)
  for (let s of [-1, 1])
    for (let i = 0; i < 2; i++)
      q.tube(
        [
          [0, 0.405, -0.269],
          [0.161 * s, 0.48 - i * 0.05, -0.213],
          [0.28 * s, 0.607 - i * 0.048, -0.085],
        ],
        [0.011, 0.016, 0.012],
        gold,
      )
  for (let i = 0; i < 60; i++) {
    let a = (i * tau) / 60
    q.tube(
      [
        [0.265 * sin(a), 0.012, 0.221 * cos(a)],
        [0.344 * sin(a), -0.196, -0.04 + 0.328 * cos(a)],
        [0.42 * sin(a), -0.36, -0.09 + 0.39 * cos(a)],
      ],
      [0.006, 0.007, 0.003],
      i % 5 === 0 ? gold : 0x1f525a,
      4,
      3,
    )
  }
  for (let j = 0; j < 15; j++) {
    let a = (tau * j) / 15
    for (let side of [-1, 1]) {
      q.tube(
        Array.from({ length: 9 }, (_, k) => {
          let b = a + side * (0.05 + 0.119 * sin(k * 0.5)),
            y = -0.32 + k * 0.018
          return [(0.443 - k * 0.009) * sin(b), y, -0.098 + cos(b) * (0.401 - k * 0.01)]
        }),
        [0.002, 0.007, 0.003],
        j % 3 ? 0x6cb5a4 : gold,
        5,
        11,
      )
    }
  }
  q.mesh(chest, cloth)
  let h = new Cut()
  h.egg(0, 0.061, 0, 0.162, 0.208, 0.157, ink, 24)
  h.egg(0, 0.034, 0.069, 0.134, 0.165, 0.117, 0xb57347, 24)
  h.egg(0, -0.015, 0.088, 0.151, 0.108, 0.137, 0x192732, 24)
  for (let s of [-1, 1])
    h.tube(
      [
        [s * 0.119, 0.17, 0.109],
        [s * 0.146, 0, 0.107],
        [s * 0.18, -0.157, 0.18],
      ],
      [0.048, 0.025, 0.001],
      ink,
    )
  h.lat(
    [
      [0.131, 0.518],
      [0.136, 0.552],
      [0.159, 0.553],
      [0.168, 0.532],
      [0.204, 0.427],
      [0.334, 0.14],
      [0.384, 0.053],
      [0.39, 0.001],
    ],
    (u, v, j, i) => [0x56230d, 0x291513, gold, 0xb36d28, 0xf1b956, 0xcc7c27, 0x874125, gold][j],
    96,
  )
  for (let i = 0; i < 88; i++) {
    let a = (tau * i) / 88,
      pt = (y, r) => [sin(a) * r, y, cos(a) * r]
    h.tube(
      [pt(0.38, 0.05), pt(0.218, 0.41), pt(0.16, 0.54)],
      [0.004, 0.007, 0.004],
      i % 4 === 0 ? 0x683313 : 0xffd384,
      4,
      4,
    )
  }
  h.egg(0, 0.388, 0, 0.057, 0.036, 0.057, gold)
  h.mesh(head, cloth)
  // Layered cords on the shoulder scales and a vermilion hat tassel
  let laces = new Cut()
  for (let side of [-1, 1]) {
    laces.tube(
      [
        [0.127 * side, 0.12, 0.029],
        [0.15 * side, -0.055, 0.045],
        [0.155 * side, -0.149, 0.122],
      ],
      [0.009, 0.009, 0.011],
      gold,
      6,
    )
    laces.tube(
      [
        [0.15 * side, 0.12, -0.03],
        [0.154 * side, -0.042, -0.07],
        [0.116 * side, -0.167, -0.083],
      ],
      [0.017, 0.021, 0.019],
      red,
    )
  }
  for (let i = 0; i < 8; i++)
    laces.tube(
      [
        [0, 0.376, 0],
        [0.087, 0.327, -0.141],
        [0.157 + i * 0.004, 0.229, -0.352],
        [0.23 - i * 0.014, 0.048, -0.523],
      ],
      [0.012, 0.009, 0.01, 0],
      i % 2 ? red : 0xff7021,
      4,
      8,
    )
  for (let i = 0; i < 5; i++) {
    let y = 0.155 + 0.033 * i,
      r = 0.555 - i * 0.078
    laces.tube(
      Array.from({ length: 33 }, (_, j) => [sin((j * tau) / 32) * r, y, cos((j * tau) / 32) * r]),
      [0.005],
      i === 0 ? ink : 0x7d4623,
      6,
      76,
    )
  }
  laces.mesh(head, metal)
  let hand = group(arms[0], -0.11, -0.34, 0.4),
    gear = Array.from({ length: 4 }, (_, i) => weapon(hand, i, metal))
  // wind driven silk, two surfaces with gold selvedges
  for (let j = 0; j < 2; j++) {
    let l = new Cut()
    l.grid(
      10,
      30,
      (u, v) => [u, v, 0],
      (u, v, row, i) =>
        i === 1 || i === 9 || row === 27 || (row > 9 && row % 5 === 0 && i % 4 === 1)
          ? 0xffaa41
          : j
            ? 0xb9120a
            : 0xff3012,
    )
    let m = l.mesh(chest, cloth)
    m.frustumCulled = false
    scarves.push(m)
  }
  function pose(p, w, t, menu = false, lost = false) {
    let step = p.walk ? sin(t * 14) : 0.06 * sin(t * 3),
      f = p.swing ? p.swing / p.total : 0,
      arc = sin(f * Math.PI),
      roll = p.roll / 0.227
    root.scale.setScalar(menu ? 1 : 1.22)
    root.position.set(p.x, roll * 0.27, p.z)
    root.rotation.y = p.a
    hips.rotation.x = lost ? 0.74 : roll ? -Math.sin(roll * Math.PI) * 1.16 : 0
    hips.position.y = (lost ? 0.41 : 0.87) + 0.052 * Math.abs(step) - 0.16 * arc
    chest.rotation.x = (p.walk ? 0.24 : 0.04) + arc * 0.27 + 0.016 * sin(t * 3)
    chest.rotation.y = (f - 0.45) * arc * (p.combo === 1 ? -3 : 3)
    head.rotation.x = lost ? 0.64 : 0.12 - 0.1 * sin(t * 2) + arc * 0.18
    head.rotation.z = 0.086
    legs[0].rotation.x = lost ? -1.54 : step * 0.73 + 0.23
    legs[1].rotation.x = lost ? 0.82 : -step * 0.73 - 0.24
    arms[1].rotation.x = -step * 0.43 - (w === 2 ? 0.82 : 0)
    arms[0].rotation.x = menu && w === 3 ? -0.07 : -0.45 + (w === 3 ? -0.6 : 0) - 0.75 * arc
    arms[0].rotation.y = f && w !== 2 ? (p.combo === 1 ? -1 : 1) * (f - 0.5) * (w === 1 ? 1 : 4.7) : -0.15
    hand.rotation.set(
      (menu ? 0.034 : 0.15) + (w === 1 ? 0.3 : 0),
      w === 2 ? 0.24 : menu ? (w === 3 ? -0.48 : -1.45) : -0.83 + arc * 0.92,
      w === 2 ? 0.47 : -0.48,
    )
    gear.forEach((m, i) => (m.visible = i === w))
    cloth.emissive.setRGB(p.flash * 2, 0, 0)
    scarves.forEach((m, j) => {
      let a = m.geometry.attributes.position
      for (let i = 0; i < a.count; i++) {
        let v = ~~(i / 11) / 30,
          u = ((i % 11) / 10 - 0.5) * (0.182 - 0.073 * j) * (1 - 0.25 * v),
          k = v * 7 - t * 4
        a.setXYZ(
          i,
          0.02 + (menu ? 1.35 : 1.04) * v + 0.15 * sin(k) * v,
          0.67 + u + v * (0.18 * sin(k + j) - 0.34 * j + 0.054 * cos(k * 2)),
          -0.18 - v * (0.95 + j * 0.56) + (u * 0.6 + 0.11 * v * sin(k * 1.4)),
        )
      }
      a.needsUpdate = true
      m.geometry.computeVertexNormals()
    })
  }
  return { root, pose }
}
const templates = new Map()
// One continuous spine from throat to tail. Pigment follows arc length.
function candle() {
  const root = group(),
    body = group(root),
    head = group(body, 0, 1.38, 0.68),
    r = rand(1398)
  body.name = 'body'
  head.name = 'head'
  const path = [
    [0, 1.38, 0.68],
    [0.13, 1.46, 0.17],
    [0.41, 1.13, -0.26],
    [0.53, 0.64, -0.7],
    [0.04, 0.38, -1.12],
    [-0.82, 0.34, -0.97],
    [-1.38, 0.27, -0.34],
    [-1.32, 0.26, 0.58],
    [-0.81, 0.21, 1.19],
    [-0.13, 0.18, 1.28],
    [0.8, 0.18, 1.09],
    [1.4, 0.26, 0.49],
    [1.42, 0.43, -0.51],
    [1.08, 0.68, -1.06],
    [1.35, 0.98, -1.56],
  ]
  const spine = new T.CatmullRomCurve3(path.map((p) => V(...p)))
  const radius = (t) => 0.31 * (1 - t ** 2.6) + 0.036 * Math.sin(4.6 * t) + 0.04
  const frames = spine.computeFrenetFrames(200, false)
  const band = (i, u, d = 1) => {
    let t = i / 200,
      b = radius(t) * d
    return spine
      .getPointAt(t)
      .addScaledVector(frames.normals[i], Math.cos(u) * b)
      .addScaledVector(frames.binormals[i], Math.sin(u) * b)
      .toArray()
  }
  const m = surface(tex.fur),
    q = new Cut(),
    wine = 0x50142a,
    verm = 0xc54626,
    amber = 0xffb34e
  q.grid(
    56,
    200,
    (u, t, i) => band(i, tau * u, 1 + 0.025 * cos(u * tau * 12) * cos(t * 186)),
    (u, t, i, k, o) => {
      const v = 0.5 + 0.5 * sin(96 * t + 1.8 * cos(8 * tau * u))
      return C(wine)
        .lerp(C(verm), 0.25 + 0.7 * v)
        .lerp(C(0xffcf82), Math.max(0, -(o[1] - spine.getPointAt(t).y) * 2.8))
    },
  )
  for (let j = 1; j < 64; j++) {
    let i = 3 * j,
      f = i / 200,
      p = spine.getPointAt(f),
      w = radius(f)
    for (let k = 0; k < 12; k++) {
      let a = (tau * (k + (j % 2) * 0.5)) / 12
      q.grid(
        5,
        4,
        (u, v) =>
          band(
            i + Math.round(v * 5),
            a + (u - 0.5) * 0.69 * Math.sqrt(1 - v * v * 0.98),
            0.98 + 0.092 * v + 0.05 * sin(Math.PI * u),
          ),
        (u, v) =>
          C(wine)
            .lerp(C(k % 4 ? verm : 0xe58440), 0.19 + v * 0.71)
            .multiplyScalar(0.68 + 0.32 * sin(u * Math.PI)),
      )
    }
    let dst = spine.getPointAt(f + 0.027)
    q.tube(
      [
        [p.x, p.y + w * 0.78, p.z],
        [p.x, p.y + w * 1.28, p.z],
        [dst.x, dst.y + w * 1.81, dst.z],
      ],
      [w * 0.31, w * 0.22, 0],
      j % 3 ? 0x891621 : amber,
      7,
      5,
    )
  }
  const skin = q.mesh(body, m)
  skin.name = 'spine'
  const h = new Cut()
  h.egg(0, 0.04, 0.01, 0.405, 0.32, 0.46, verm, 30)
  h.egg(0, -0.035, 0.38, 0.251, 0.174, 0.501, 0xb93422, 24)
  h.egg(0, -0.15, 0.49, 0.248, 0.087, 0.45, 0x340d19, 24)
  h.egg(0, -0.23, 0.48, 0.229, 0.077, 0.423, 0xdd823e, 24)
  h.egg(0, 0.014, 0.756, 0.274, 0.149, 0.193, 0x7b2721, 26)
  for (let s of [-1, 1]) {
    h.egg(s * 0.111, 0.094, 0.878, 0.068, 0.04, 0.054, ink, 16)
    h.egg(s * 0.296, 0.102, 0.311, 0.137, 0.086, 0.108, wine, 18, s * 0.052)
    h.egg(s * 0.32, 0.11, 0.352, 0.092, 0.049, 0.084, 0xffcd56, 16, s * 0.032)
    h.egg(s * 0.35, 0.109, 0.409, 0.014, 0.044, 0.016, ink, 14)
    h.egg(s * 0.35, 0.138, 0.413, 0.013, 0.015, 0.011, 0xfffdea, 10)
    h.tube(
      [
        [s * 0.11, 0.158, 0.44],
        [s * 0.319, 0.21, 0.35],
        [s * 0.52, 0.26, 0.06],
        [s * 0.6, 0.34, -0.22],
      ],
      [0.051, 0.071, 0.048, 0.002],
      0xf3a043,
      10,
    )
    for (let i = 0; i < 6; i++)
      h.line(
        [s * 0.204, -0.093, 0.815 - 0.083 * i],
        [s * 0.215, -0.216 + (i ? 0.05 : 0), 0.778 - 0.083 * i],
        i ? 0.026 : 0.046,
        0,
        bone,
      )
    // Forked antler and brush-fine whiskers
    const horn = [
      [s * 0.225, 0.23, -0.09],
      [s * 0.34, 0.45, -0.305],
      [s * 0.57, 0.56, -0.52],
      [s * 0.62, 0.81, -0.87],
      [s * 0.83, 0.91, -1.21],
    ]
    h.tube(horn, [0.111, 0.094, 0.066, 0.044, 0], (u, v) => C(0x743214).lerp(C(bone), v), 14, 26)
    for (let i = 1; i < 4; i++) {
      let [x, y, z] = horn[i]
      h.tube(
        [horn[i], [x + 0.083 * s, y + 0.23, z + 0.02], [x + 0.12 * s, y + 0.34, z - 0.097]],
        [0.061, 0.043, 0],
        0xefbc76,
      )
    }
    for (let i = 0; i < 3; i++)
      h.tube(
        [
          [s * 0.2, 0, 0.69],
          [s * 0.52, -0.02, 0.82],
          [s * (0.86 + i * 0.04), 0.14 - i * 0.06, 0.7],
          [s * 1.14, 0.068 - i * 0.09, 0.33],
          [s * 1.21, -0.14 - i * 0.1, -0.04],
          [s * 1.04, -0.32 - i * 0.09, -0.2],
        ],
        [0.019, 0.013, 0.012, 0.01, 0.006, 0.001],
        i ? 0xffac58 : bone,
        7,
        25,
      )
    for (let j = 0; j < 72; j++) {
      let a = r() * 3.5 - 1.57,
        x = s * 0.27 * Math.cos(a),
        y = 0.27 * sin(a),
        d = 0.33 + 0.55 * r()
      h.tube(
        [
          [x, y, 0.09],
          [x + s * 0.16, y * 1.39, -0.17],
          [x + s * 0.27, y * 1.84 + 0.02, -0.34],
          [x + s * 0.34, y * 1.61 + 0.25, -d],
        ],
        [0.065, 0.072, 0.039, 0.001],
        j % 6 === 0 ? amber : j % 3 ? 0x9e1916 : 0xe05422,
        6,
        8,
      )
    }
    for (let i = 0; i < 9; i++)
      h.tube(
        [
          [s * i * 0.017, -0.235, 0.64],
          [s * 0.146, -0.45, 0.55],
          [s * (0.24 + 0.16 * r()), -0.63, 0.21],
          [s * 0.24, -0.71, -0.18 * r()],
        ],
        [0.021, 0.024, 0.012, 0],
        i % 2 ? bone : gold,
      )
  }
  h.mesh(head, m)
  const jaw = group(head, 0, -0.17, 0.19)
  jaw.name = 'jaw'
  new Cut().egg(0, -0.06, 0.3, 0.21, 0.057, 0.407, 0xffc283, 16).mesh(jaw, m)
  return root
}

function animal(id, lite = false) {
  if (id === 29) return candle()
  let root = group(),
    body = group(root),
    [, , kind, , , , color] = beasts[id],
    boss = id >= 24,
    r = rand(914 + id),
    dark = C(color).multiplyScalar(0.34),
    pale = C(color).lerp(C(0xfff2c9), 0.52),
    m = surface(tex.fur),
    q = new Cut()
  let fox = kind === 'fox',
    bird = kind === 'bird',
    ox = kind === 'ox',
    deer = kind === 'deer',
    boar = kind === 'boar',
    snake = kind === 'snake' || kind === 'dragon',
    cat = kind === 'tiger',
    shell = kind === 'turtle',
    horn = deer || ox || boss || kind === 'wolf',
    broad = boar || ox || shell,
    wing = bird || id === 25 || id === 28
  let w = broad ? 0.46 : bird ? 0.28 : 0.315,
    h = shell ? 0.41 : deer ? 0.89 : broad ? 0.63 : 0.68
  let head = group(
    body,
    0,
    h + (snake ? 0.66 : bird ? 0.42 : deer ? 0.55 : shell ? 0.13 : 0.29),
    bird ? 0.41 : 0.58,
  )
  let tail = group(body, 0, h, -0.48)
  // Feather vanes follow a twisted rachis; dark shaft and pale worn barbs.
  function plume(q, x, y, z, dx, dy, dz, w, c, angle = 0) {
    let hue = C(c),
      warm = hue.clone().lerp(C(0xffdf8f), 0.58),
      darken = hue.clone().multiplyScalar(0.17)
    let vector = V(dx, dy, dz),
      u = V(-dz, 0, dx).normalize().applyAxisAngle(vector.clone().normalize(), angle)
    q.grid(
      6,
      simple ? 5 : 12,
      (a, v, j, i) => {
        let t = 2 * a - 1,
          b = Math.pow(Math.max(0.002, sin(v * Math.PI)), 0.64) * (1.12 - 0.25 * v),
          f = w * t * b
        if (i === 6 || i === 0) f *= 0.8 + 0.19 * sin(j * 7.3 + dx * 13) + 0.06 * cos(29 * v)
        return [
          x + v * dx + u.x * f,
          y + v * dy + 0.16 * sin(v * 3.14) - 0.11 * v * v + u.y * f - 0.044 * t * t * b,
          z + v * dz + u.z * f,
        ]
      },
      (u, v, j, i) =>
        darken
          .clone()
          .lerp(hue, Math.min(1, v * v * 1.56))
          .lerp(warm, Math.pow(v, 5))
          .multiplyScalar(i === 3 ? 1.39 : i === 0 || i === 6 ? 0.32 : i < 3 ? 0.66 : 0.94),
    )
  }
  let fur = (q, x, y, z, dx, dy, dz, width, c) =>
    q.tube(
      [
        [x, y, z],
        [x + dx * 0.6, y + dy * 0.3, z + dz * 0.5],
        [x + dx, y + dy, z + dz],
      ],
      [width * 0.82, width, 0],
      c,
      5,
      3,
    )
  if (snake) {
    q.tube(
      [
        [0, 0.27, -0.47],
        [-0.45, 0.22, -0.24],
        [0.1, 0.33, 0.18],
        [0.23, 0.87, 0.05],
        [0, 1.26, 0.55],
      ],
      [0.173, 0.31, 0.366, 0.22, 0.19],
      (u, v) => {
        let fleck = (0.5 + 0.5 * cos(tau * (u * 8 + v * 5))) * (0.5 + 0.5 * cos(tau * (u * 8 - v * 5)))
        return dark
          .clone()
          .lerp(C(color), 0.16 + fleck * 1.18)
          .lerp(pale, 0.32 * fleck ** 3)
      },
      simple ? 16 : 48,
      simple ? 21 : 56,
    )
    for (let i = 0; i < 11; i++) {
      let f = i / 10,
        x = 0.13 + 0.12 * sin(f * 4.63),
        y = 0.55 + f * 0.72,
        z = 0.12 - 0.29 * sin(f * 3.78) + f * f * 0.18
      fur(q, x, y, z, -0.034, 0.12 + 0.09 * sin(f * 3), -0.22, 0.06, i % 3 ? dark : gold)
    }
    for (let i = 0; i < 9; i++)
      q.egg(
        0.21 * sin(i * 0.36),
        0.46 + i * 0.086,
        0.34 + 0.14 * cos(i * 0.78),
        0.19,
        0.087,
        0.06,
        i % 2 ? gold : pale,
      )
  } else {
    q.egg(0, h, 0, w, w * 1.05, 0.725, color, 18)
    q.egg(0, h + 0.07, 0.33, w * 1.09, w * 1.18, 0.39, color, 16)
    q.tube(
      [
        [0, h, 0.16],
        [0, h + 0.2, 0.46],
        [0, head.position.y, 0.58],
      ],
      [w * 0.9, w * 0.83, 0.157],
      color,
      14,
    )
    q.egg(0, h - 0.043, 0.448, w * 0.81, w * 0.97, 0.26, pale, 14)
    if (shell) {
      q.egg(0, 0.56, 0, 0.615, 0.421, 0.795, dark, 20)
      for (let i = -2; i <= 2; i++)
        for (let j = -1; j <= 1; j++) {
          let y = 0.94 - 0.047 * i * i - 0.09 * j * j
          q.egg(j * 0.287, y, i * 0.239, 0.174, 0.062, 0.17, i % 2 ? jade : color, 8)
        }
    } else
      for (let i = 0; i < (boss ? 42 : 17); i++) {
        let a = i * 2.4,
          R = 0.22 + r() * 0.13
        fur(
          q,
          sin(a) * R,
          h + 0.14 + cos(a) * R,
          0.32 + r() * 0.22,
          0.16 * sin(a),
          0.23 * cos(a),
          -0.36 - r() * 0.26,
          0.101,
          i % 4 ? color : pale,
        )
      }
    if (cat || boar || kind === 'wolf')
      for (let i = 0; i < 6; i++)
        fur(q, 0, h + w, 0.29 - 0.125 * i, 0, 0.2 + r() * 0.26, -0.29, 0.105, i % 2 ? dark : gold)
  }
  for (let s of [-1, 1]) {
    if (!snake && (id !== 11 || s === 1))
      for (let j = 0; j < (bird ? 1 : 2); j++) {
        let z = bird ? 0 : j ? 0.395 : -0.421,
          L = group(body, id === 11 ? -0.045 : w * 0.65 * s, h, z),
          l = new Cut()
        L.name = 'leg' + s * (j ? -1 : 1)
        l.tube(
          [
            [0, 0, 0],
            [0.06 * s, -h * 0.41, j ? -0.11 : 0.18],
            [0.052 * s, -h * 0.73, j ? 0.02 : -0.026],
            [0.07 * s, -h * 0.92, 0.07],
          ],
          [w * 0.51, w * 0.44, deer ? 0.044 : 0.084, 0.063],
          bird ? gold : color,
          9,
        )
        l.egg(0.07 * s, -h + 0.071, 0.121, deer ? 0.069 : 0.116, 0.079, 0.17, dark, 10)
        for (let k = -1; k <= 1; k++) {
          l.egg(0.07 * s + k * 0.055, -h + 0.054, 0.208, 0.045, 0.055, 0.068, color, 8)
          l.tube(
            [
              [0.07 * s + k * 0.045, -h + 0.07, 0.24],
              [0.07 * s + k * 0.052, -h + 0.071, 0.271],
              [0.07 * s + k * 0.078, -h + 0.023, 0.321],
            ],
            [0.024, 0.021, 0],
            bone,
            6,
            3,
          )
        }
        for (let i = 0; i < 3; i++)
          l.egg(
            0.057 * s,
            -h * 0.69 + i * 0.03,
            0.01,
            0.098 + i * 0.008,
            0.023,
            0.103 + i * 0.01,
            i === 1 ? 0x742516 : gold,
          )
        if (bird) l.egg(0.057 * s, -h * 0.64, 0.018, 0.102, 0.047, 0.107, red)
        l.mesh(L, m)
      }
    if (wing) {
      let W = group(body, s * w, h + 0.12, 0.14),
        l = new Cut()
      W.name = 'wing' + s
      if (id === 6) W.rotation.y = s * 0.73
      if (id === 11) W.scale.set(0.71, 1.28, 1.12)
      if (id === 17) W.scale.set(1.12, 0.73, 1.24)
      l.tube(
        [
          [0, 0, 0],
          [0.54 * s, 0.23, 0.02],
          [0.88 * s, 0.37, 0.25],
        ],
        [0.16, 0.125, 0.054],
        color,
      )
      for (let i = 0; i < 10; i++) {
        let j = i / 10
        plume(
          l,
          j * 0.81 * s,
          j * 0.39,
          j * 0.16,
          s * (0.31 + j * 0.66),
          0.32 * j + 0.086 * sin(j * 5.46),
          -0.88 + j * 0.59 - 0.24 * sin(j * 3.8),
          0.164,
          i > 7 ? dark : color,
          s * (0.28 + 0.34 * j),
        )
        plume(
          l,
          j * 0.72 * s,
          0.047 + j * 0.34,
          j * 0.2,
          s * (0.18 + 0.24 * j),
          0.24 * j,
          -0.69 + j * 0.45,
          0.136,
          i < 5 ? C(color).lerp(C(gold), 0.26) : gold,
          s * 0.33,
        )
        plume(
          l,
          j * 0.69 * s,
          0.139 + j * 0.37,
          j * 0.25,
          s * 0.18,
          0.15 * j,
          -0.4 + j * 0.25,
          0.119,
          i > 7 ? dark : color,
          s * 0.22,
        )
      }
      l.egg(0.79 * s, 0.342, 0.19, 0.166, 0.077, 0.133, color)
      let f = l.mesh(W, m).geometry.attributes.position
      f.rest = f.array.slice()
    }
    if (cat || deer)
      for (let i = 0; i < 6; i++)
        fur(q, s * w * 0.87, h + 0.195, 0.25 - 0.137 * i, 0.031 * s, -0.245, -0.09, 0.054, cat ? ink : bone)
  }
  if (!shell && !snake) {
    for (let i = 0; i < (simple ? 18 : boss ? 214 : 72); i++) {
      let a = i * 2.4,
        t = cos(a),
        s = sin(a),
        z = r() * 0.91 - 0.45,
        R = w * Math.sqrt(1 - z * z * 1.85)
      if (t < -0.57) continue
      if (bird) {
        if (i % 2 === 0)
          plume(
            q,
            s * R * 0.86,
            h + t * R * 0.88,
            z,
            s * 0.075,
            t * 0.045,
            -0.23,
            0.057,
            i % 6 ? color : pale,
            s * 0.93,
          )
      } else
        fur(
          q,
          s * R * 0.92,
          h + t * R,
          z,
          s * 0.085,
          t * 0.092,
          -0.22 - 0.15 * r(),
          0.027 + r() * 0.032,
          i % 7 ? color : pale,
        )
    }
  }
  if (id === 31) {
    for (let i = 0; i < 9; i++) {
      let a = i * 2.4,
        x = 0.41 * sin(a),
        z = 0.55 * cos(a),
        h = 0.24 + 0.18 * (i % 4)
      q.lat(
        [
          [0.74, 0.22, 0.24, x, z],
          [0.91 + h * 0.5, 0.18, 0.21, x, z],
          [0.96 + h, 0.09, 0.13, x, z],
          [1 + h, 0, 0, x, z],
        ],
        (u, v) => C(0x163549).lerp(C(0x67d9c0), v),
        7,
        0.09,
      )
    }
    for (let j = 0; j < 3; j++) q.box(0, 1.31 + j * 0.135, 0, 0.31 - j * 0.06, 0.1, 0.31 - j * 0.06, gold)
  }
  if (id === 32)
    for (let s of [-1, 1]) {
      q.line([s * 0.44, 0.83, -0.19], [s * 0.69, 0.83, -0.19], 0.49, 0.52, red, 22)
      q.line([s * 0.69, 0.83, -0.19], [s * 0.73, 0.83, -0.19], 0.53, 0.53, gold, 22)
      q.line([s * 0.73, 0.83, -0.19], [s * 0.74, 0.83, -0.19], 0.46, 0.46, 0xf6c78c, 28)
      for (let i = 0; i < 12; i++)
        q.egg(
          s * 0.75,
          0.83 + 0.4 * sin((i * tau) / 12),
          -0.19 + 0.4 * cos((i * tau) / 12),
          0.045,
          0.04,
          0.04,
          ink,
          6,
        )
    }
  if (id === 33)
    for (let i = 0; i < 88; i++) {
      let a = (tau * i) / 88,
        k = 1 + (i % 3) * 0.16
      plume(
        q,
        0.26 * sin(a),
        0.92 + 0.27 * cos(a),
        0.27,
        0.61 * k * sin(a),
        0.62 * k * cos(a),
        -0.65,
        0.137,
        i % 4 ? 0x76599a : gold,
        a,
      )
    }
  // Long shoulder tufts, broad striped ruff and swept-back quills read at combat scale.
  if ([9, 13, 16, 21].includes(id)) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const f = i / 8
        if (id === 9 || id === 16) {
          const rise = 0.58 + 0.34 * Math.cos(f * 4.7)
          const x = side * (id === 9 ? 0.09 : 0.23)
          q.tube(
            [
              [x, h + 0.21, 0.43 - f * 0.89],
              [x * 1.65, h + rise * 0.74, 0.22 - f * 0.71],
              [x * 2.53, h + rise, -0.22 - f * 0.76],
            ],
            [0.086, 0.07, 0.001],
            id === 16 ? (i % 2 ? 0xff4817 : 0xe89218) : i % 2 ? ink : 0xffbb40,
            7,
          )
        } else if (id === 21) {
          const a = (f - 0.5) * 2.52
          fur(
            q,
            side * 0.27 * cos(a),
            h + 0.11 + 0.25 * sin(a),
            0.39,
            side * 0.57 * cos(a),
            0.52 * sin(a),
            -0.47,
            0.148,
            i % 3 ? bone : ink,
          )
        } else {
          fur(
            q,
            side * 0.25,
            h + 0.12,
            0.4 - f * 0.67,
            side * 0.29,
            0.14,
            -0.54,
            0.08,
            i % 2 ? pale : 0x6683a4,
          )
        }
      }
      if (id === 21)
        for (let i = 0; i < 4; i++) {
          const z = 0.24 - i * 0.18
          q.tube(
            [
              [0, h + 0.334, z],
              [side * 0.22, h + 0.26, z - 0.06],
              [side * 0.32, h + 0.02, z + 0.02],
            ],
            [0.047, 0.054, 0.005],
            ink,
            7,
          )
        }
    }
  }
  q.mesh(body, m)
  q = new Cut()
  // Broad brow, muzzle, lining of the jaw, ears, whiskers and tusks
  let b = broad ? 0.35 : bird ? 0.191 : shell ? 0.237 : fox ? 0.265 : snake ? 0.212 : cat ? 0.314 : 0.267
  q.egg(0, 0, 0, b, b * 0.94, b * 1.22, color, 18)
  if (bird)
    q.tube(
      [
        [0, 0.026, 0.079],
        [0, 0.015, 0.271],
        [0, -0.102, 0.426],
      ],
      [0.122, 0.09, 0],
      gold,
      12,
    )
  else {
    let length = fox ? 0.294 : deer ? 0.28 : cat ? 0.16 : snake ? 0.264 : 0.2
    let width = fox ? 0.435 : boar ? 0.74 : snake ? 0.8 : 0.58
    q.egg(0, -0.091, 0.24, b * width, boar ? 0.138 : 0.101, length, pale, 14)
    q.egg(0, -0.178, 0.225, b * width, 0.061, length * 0.88, dark, 12)
    q.egg(
      0,
      -0.065,
      0.24 + length * 0.87,
      b * (boar ? 0.49 : fox ? 0.18 : 0.29),
      fox ? 0.036 : 0.052,
      0.043,
      snake ? dark : ink,
      12,
    )
    if (boar) for (let i of [-1, 1]) q.egg(i * 0.08, -0.058, 0.457, 0.038, 0.04, 0.012, dark, 8)
    if (snake) for (let i of [-1, 1]) q.line([0, -0.13, 0.44], [i * 0.042, -0.18, 0.69], 0.012, 0.001, red)
  }
  for (let s of [-1, 1]) {
    if (!snake && !bird && !shell) {
      let H = cat ? 0.147 : fox ? 0.422 : boar ? 0.158 : 0.305
      fur(q, s * b * 0.62, b * 0.52, -0.037, s * 0.103, H, -0.129, b * 0.41, color)
      fur(q, s * b * 0.71, b * 0.55, 0.026, s * 0.091, H * 0.72, -0.089, b * 0.272, 0x75301d)
    }
    q.egg(s * b * 0.56, 0.038, b * 0.83, 0.114, 0.075, 0.052, dark, 12, s * 0.032)
    q.egg(s * b * 0.6, 0.026, b * 0.883, 0.089, 0.052, 0.042, ink, 12, s * 0.028)
    q.egg(s * b * 0.59, 0.03, b * 0.986, 0.067, 0.035, 0.029, 0xff4d11, 12, s * 0.028)
    q.egg(s * b * 0.58, 0.035, b * 1.046, 0.047, 0.026, 0.021, 0xffe788, 10, s * 0.019)
    q.tube(
      [
        [s * 0.038, 0.092, b],
        [s * b * 0.66, 0.109, b * 0.85],
        [s * b * 1.32, 0.17, 0.036],
      ],
      [0.031, 0.046, 0],
      gold,
      8,
    )
    if (!bird)
      for (let i = 0; i < 4; i++)
        fur(
          q,
          s * b * 0.75,
          0.044 - i * 0.061,
          0.059,
          s * (0.19 + r() * 0.17),
          -0.12 + i * 0.071,
          -0.264,
          0.074,
          i % 2 ? pale : color,
        )
    if (fox || (boss && !bird) || snake)
      for (let j = 0; j < 3; j++)
        q.tube(
          [
            [s * 0.09, -0.121, 0.25],
            [s * 0.31, -0.084, 0.36],
            [s * (0.6 + j * 0.16), -0.14 + j * 0.11, 0.21],
            [s * (0.61 + j * 0.18), -0.16 + j * 0.18, -0.27],
          ],
          [0.012, 0.009, 0.004, 0],
          gold,
          5,
        )
    if (boar || ox || cat || snake)
      q.tube(
        [
          [s * b * 0.42, -0.18, 0.3],
          [s * 0.22, boar ? -0.08 : -0.26, 0.42],
          [s * 0.236, boar ? 0.23 : -0.43, 0.391],
        ],
        [0.063, 0.048, 0],
        bone,
      )
    if (horn && !bird && !shell) {
      let size = deer ? 1.28 : ox ? 1.16 : boss ? 0.85 : 0.5
      q.tube(
        [
          [s * 0.14, 0.116, 0],
          [s * 0.31 * size, 0.34 * size, -0.1],
          [s * 0.5 * size, 0.52 * size, -0.36],
          [s * 0.56 * size, 0.8 * size, -0.4],
        ],
        [0.094, 0.068, 0.042, 0],
        gold,
        10,
      )
      if (deer || (boss && !fox && !ox))
        for (let j = 0; j < 3; j++)
          q.tube(
            [
              [s * (0.24 + j * 0.16), 0.265 + j * 0.15, -j * 0.146],
              [s * (0.194 + j * 0.22), 0.47 + j * 0.18, -j * 0.21],
              [s * (0.31 + j * 0.26), 0.76 + j * 0.135, -0.2 - j * 0.2],
            ],
            [0.046, 0.034, 0],
            j ? gold : bone,
            7,
          )
    }
  }
  if (bird)
    for (let j = -3; j <= 3; j++)
      plume(
        q,
        j * 0.036,
        0.127,
        0,
        j * 0.075,
        0.43 - 0.072 * Math.abs(j),
        -0.64,
        0.077,
        j % 2 ? red : gold,
        j * 0.27,
      )
  else if (boss)
    for (let j = -2; j <= 2; j++)
      fur(q, j * 0.068, 0.127, 0, j * 0.094, 0.41 - 0.06 * Math.abs(j), -0.59, 0.075, j % 2 ? red : gold)
  for (let i = 0; i < (boss ? 99 : 32); i++) {
    let a = i * 2.4,
      y = cos(a),
      x = sin(a),
      R = b * (0.68 + r() * 0.29)
    if (y < -0.44) continue
    fur(q, x * R, y * R, -0.04, x * 0.121, 0.085 * y, -0.24 - r() * 0.13, 0.025, i % 6 ? pale : gold)
  }
  if (!fox) for (let s of [-1, 1]) q.egg(s * b * 0.574, 0.041, b * 1.094, 0.022, 0.026, 0.018, 0x220e02, 10)
  if (fox && boss) {
    // Red lacquer face paint and brass crown, suspended temple bells.
    for (let s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        q.tube(
          [
            [s * (0.036 + i * 0.024), 0.138, 0.292],
            [s * (0.129 + i * 0.032), 0.216, 0.196],
            [s * (0.206 + i * 0.024), 0.29, 0.028],
          ],
          [0.018, 0.027, 0],
          i % 2 ? gold : red,
          7,
        )
        q.tube(
          [
            [s * 0.14, -0.035 - i * 0.019, 0.304],
            [s * 0.226, -0.011 - i * 0.014, 0.234],
            [s * 0.321, 0.065 - i * 0.031, 0.077],
          ],
          [0.007, 0.015, 0],
          i % 2 ? red : gold,
          7,
        )
      }
      q.tube(
        [
          [s * 0.258, 0.159, 0.196],
          [s * 0.303, 0.032, 0.198],
          [s * 0.321, -0.21, 0.19],
        ],
        [0.012, 0.011, 0.009],
        gold,
      )
      q.egg(s * 0.321, -0.214, 0.191, 0.058, 0.058, 0.058, gold)
      q.tube(
        [
          [s * 0.321, -0.246, 0.191],
          [s * 0.34, -0.344, 0.201],
          [s * 0.36, -0.477, 0.225],
        ],
        [0.025, 0.04, 0.005],
        red,
        9,
      )
    }
  }
  if (fox) {
    for (let i = 0; i < 78; i++) {
      let a = i * 2.4,
        t = cos(a),
        s = sin(a),
        h = 0.17 + r() * 0.12
      if (t < -0.67) continue
      fur(
        q,
        h * s,
        h * t,
        -0.036,
        s * (0.22 + 0.176 * r()),
        t * (0.18 + 0.29 * r()),
        -0.36 - r() * 0.26,
        0.038 + r() * 0.043,
        i % 4 ? pale : bone,
      )
    }
    for (let s of [-1, 1]) {
      q.tube(
        [
          [0.04 * s, 0.065, 0.32],
          [s * 0.157, 0.113, 0.282],
          [s * 0.28, 0.138, 0.17],
          [s * 0.39, 0.27, 0.035],
        ],
        [0.017, 0.029, 0.018, 0],
        0xad230e,
      )
      q.tube(
        [
          [s * 0.124, -0.062, 0.31],
          [s * 0.211, -0.047, 0.242],
          [s * 0.31, 0.026, 0.115],
        ],
        [0.002, 0.023, 0],
        0x9e130c,
      )
      q.line([s * 0.062, -0.144, 0.402], [s * 0.084, -0.232, 0.412], 0.026, 0.002, bone)
    }
  }
  if (fox)
    for (let s of [-1, 1]) {
      q.egg(0.176 * s, 0.038, 0.344, 0.021, 0.026, 0.014, ink, 12, 0.004 * s)
      q.egg(0.171 * s, 0.037, 0.348, 0.009, 0.008, 0.011, 0xfffcea)
    }
  q.egg(0, 0.137, b * 0.83, 0.044, 0.074, 0.032, red)
  if (id === 11)
    q.tube(
      [
        [0, 0.02, 0.11],
        [0, 0.01, 0.34],
        [0, 0.02, 0.92],
      ],
      [0.096, 0.062, 0.002],
      bone,
    )
  if (id === 21)
    for (let side of [-1, 1])
      for (let i = 0; i < 3; i++)
        q.tube(
          [
            [side * 0.04, 0.27 - i * 0.05, 0.09 + i * 0.06],
            [side * 0.17, 0.22 - i * 0.05, 0.13 + i * 0.055],
            [side * 0.29, 0.12 - i * 0.04, 0.09 + i * 0.045],
          ],
          [0.036, 0.043, 0.001],
          ink,
          7,
        )
  if (id < 24)
    for (let s of [-1, 1]) {
      // Each family carries a different identifying feature on the skyline.
      if ([2, 5, 15, 18].includes(id)) {
        const wide = id === 5 || id === 15
        q.tube(
          [
            [s * 0.15, -0.09, 0.22],
            [s * 0.47, -0.08, 0.54],
            [s * (wide ? 0.91 : 0.51), 0.12, 0.58],
            [s * (wide ? 1.1 : 0.37), wide ? 0.38 : 0.83, 0.48],
          ],
          [0.123, 0.105, 0.064, 0],
          bone,
          11,
          14,
        )
      }
      if ([0, 4, 8, 12, 16, 19, 22].includes(id)) {
        let count = 1 + (id % 3)
        for (let k = 0; k < count; k++)
          q.tube(
            [
              [s * 0.12, 0.06, 0.02],
              [s * 0.36, 0.22, 0.01],
              [s * (0.51 + k * 0.18), 0.3 + k * 0.18, -0.13],
              [s * (0.43 + k * 0.22), 0.69 + k * 0.14, -0.5],
            ],
            [0.11, 0.12, 0.064, 0],
            k ? gold : pale,
          )
      }
      if ([6, 11, 14, 17, 20, 23].includes(id)) {
        for (let i = 0; i < 6; i++)
          plume(
            q,
            s * 0.12,
            0.02,
            -0.05,
            s * (0.41 + i * 0.084),
            0.84 - 0.138 * i,
            -0.79,
            0.12,
            i % 2 ? pale : color,
            s * 0.5,
          )
      }
      if ([9, 13, 21].includes(id))
        q.line([s * 0.135, -0.08, 0.32], [s * 0.16, -(id === 21 ? 0.55 : 0.38), 0.47], 0.06, 0.004, bone)
    }
  q.c = q.c.map((v) => v * 1.21)
  q.mesh(head, m)
  q = new Cut()
  if (fox) {
    let n = boss ? 9 : id === 3 ? 1 : id === 22 ? 5 : 3
    for (let j = 0; j < n; j++) {
      let a = (j - (n - 1) * 0.5) * (boss ? 0.616 : n === 5 ? 0.67 : 0.88) + r() * 0.1 - 0.05,
        X = sin(a),
        Y = cos(a),
        l = 1.28 + r() * 0.62,
        z = -0.58 - r() * 1.53,
        bend = (j % 2 ? -1 : 1) * (0.78 + r() * 0.6)
      let path = new T.CatmullRomCurve3(
        [
          [0, 0.1, 0],
          [X * 0.68, 0.18 + Y * 0.27, -0.49],
          [X * l * 0.78 + bend * 0.11, 0.42 + Y * l * 0.72, z * 0.82],
          [X * l, 0.85 + Y * l, z],
          [X * l + 0.31 * bend, 1.31 + Y * l, z - 0.37],
          [X * l + 0.58 * bend, 1.51 + Y * l, z - 0.23],
        ].map((p) => V(...p)),
      )
      let m = boss && !simple ? 21 : 11,
        frames = path.computeFrenetFrames(m, false),
        pts = path.getSpacedPoints(m)
      let radius = (v) => 0.318 * Math.pow(Math.max(0, sin(Math.PI * (v * 0.85 + 0.15))), 1.28)
      let pt = (k, a, s = 1) =>
        pts[k]
          .clone()
          .addScaledVector(frames.normals[k], cos(a) * radius(k / m) * s)
          .addScaledVector(frames.binormals[k], sin(a) * radius(k / m) * s)
      let hue = (v) =>
        C(0x783a23)
          .lerp(C(color), Math.min(1, v * 2.1))
          .lerp(C(0xfff2d7), Math.min(1, v * v * 1.48))
      q.grid(
        18,
        m,
        (u, v, k) => pt(k, u * tau, 0.98 + 0.077 * sin(7 * u * tau + k * 0.31)).toArray(),
        (u, v, k) => hue(v).multiplyScalar(0.84 + 0.12 * sin(u * tau * 9 + v * 7)),
      )
      for (let i = 0; i < (simple ? 42 : boss ? 312 : 35); i++) {
        let t = i * 2.4,
          k = ~~(r() * (m - 3)),
          end = Math.min(k + 3 + ~~(4 * r()), m),
          width = 0.019 + r() * 0.039,
          c = hue((k + 1) / m).multiplyScalar(0.56 + r() * 0.59 + 0.22 * sin(t * 6))
        if (k === ~~(m * 0.54) && i % 2) c = C(0xdb7131)
        q.grid(
          3,
          5,
          (u, v) => {
            let f = k + v * (end - k),
              j = Math.floor(f),
              pt0 = pt(j, t + 0.32 * v + 0.06 * sin(k), 0.99 + v * 0.29 + 0.045 * sin(t * 5))
            pt0.lerp(
              pt(Math.min(j + 1, m), t + 0.32 * v + 0.06 * sin(k), 0.99 + v * 0.29 + 0.045 * sin(t * 5)),
              f - j,
            )
            let w = (u - 0.5) * width * (1 - v ** 1.5)
            pt0.x += 0.051 * v * sin(t * 7)
            pt0.z += 0.028 * v * cos(t * 7)
            pt0.y += 0.033 * v * sin(t * 5)
            return pt0
              .addScaledVector(frames.normals[j], -w * sin(t))
              .addScaledVector(frames.binormals[j], w * cos(t))
              .toArray()
          },
          (u, v) => c.clone().lerp(C(bone), v * 0.33),
        )
      }
    }
  } else if (bird)
    for (let i = -5; i <= 5; i++) {
      plume(q, 0, 0, 0.27, i * 0.133, 0.28, -1.78 + 0.124 * Math.abs(i), 0.18, i ? color : gold, 0.15)
      plume(q, 0, 0.072, 0.17, i * 0.11, 0.32, -1.12 + 0.08 * Math.abs(i), 0.151, i % 4 ? dark : color)
    }
  else
    q.tube(
      [
        [0, snake ? -0.4 : 0, 0],
        [0.22, 0.12, -0.61],
        [0.5, 0.47, -0.88],
        [0.74, 0.58, -1.18],
      ],
      [snake ? 0.232 : 0.093, 0.107, 0.086, 0],
      color,
      10,
    )
  if (boss && fox) {
    for (let side of [-1, 1])
      for (let n = 0; n < 4; n++) {
        let k = side * (0.8 + n * 0.26)
        q.tube(
          [
            [0, 0.1, 0.1],
            [k * 0.6, 0.19, -0.43],
            [k, 1.35, -0.97],
            [k * 0.65, 2.06, -1.13],
            [k * 0.4, 2.16, -1.09],
          ],
          [0.014, 0.016, 0.011, 0.009, 0],
          n % 2 ? red : gold,
          7,
          18,
        )
      }
  }
  if (id === 30)
    for (let i = -4; i <= 4; i++) {
      let a = i * 0.27,
        dx = sin(a) * 1.72,
        dz = -cos(a) * 1.73
      plume(q, 0, 0, 0, dx, 0.39 + 0.63 * cos(a), dz, 0.16, i % 2 ? 0x5589c2 : 0x2eac86, a)
      q.egg(dx * 0.81, 0.55 + 0.53 * cos(a), dz * 0.81, 0.037, 0.019, 0.061, 0xefd19a, 9)
    }
  q.mesh(tail, m)
  head.name = 'head'
  tail.name = 'tail'
  body.name = 'body'
  return root
}
export function beast(parent, id) {
  if (!templates.has(id)) templates.set(id, animal(id))
  let root = templates.get(id).clone(),
    m = surface(tex.fur),
    parts = []
  root.traverse((o) => {
    if (o.isMesh) o.material = m
    else if (o.name) parts.push(o)
  })
  parent.add(root)
  let fluff = id === 24 ? root.getObjectByName('tail').children[0].geometry.attributes.position : null
  // The three doubles share geometry. Move the fur on the GPU once per vertex,
  // keeping the rest positions immutable across all instances.
  const gpuTail = fluff && !simple && (location.search.includes('gl=') || !navigator.gpu)
  const tailTime = { value: 0 }
  if (gpuTail) {
    const tail = root.getObjectByName('tail').children[0]
    if (!tail.geometry.attributes.tuft) {
      const pos = tail.geometry.attributes.position
      tail.geometry.setAttribute('tuft', new T.BufferAttribute(new Float32Array(pos.count).fill(1), 1))
    }
    m.onBeforeCompile = (shader) => {
      shader.uniforms.tailTime = tailTime
      shader.vertexShader =
        'attribute float tuft; uniform float tailTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        float w=tuft*min(1.,abs(position.z)*.55);
        transformed+=w*vec3(.18*sin(2.*tailTime+1.8*position.y+2.*position.x),.104*cos(2.5*tailTime+2.*position.x+position.y),.21*sin(1.8*tailTime+position.x+position.y));
      `,
        )
    }
    m.defaultAttributeValues = { tuft: [0] }
  }
  // Keep the original fur value even when fire and frost stack. Flash at grazing angles only.
  const impact = { value: 0 },
    hunterView = { value: V(0, 0, -1) }
  if (!simple && (location.search.includes('gl=') || !navigator.gpu)) {
    const bend = gpuTail ? m.onBeforeCompile : null
    m.customProgramCacheKey = () => (gpuTail ? 'tuft-rim' : 'fur-rim')
    m.onBeforeCompile = (shader) => {
      bend?.(shader)
      shader.uniforms.impact = impact
      shader.uniforms.hunterView = hunterView
      shader.fragmentShader =
        'uniform float impact; uniform vec3 hunterView;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        // Screen door fade only where a foreground beast crosses the hunter's footing.
        if(hunterView.z > vViewPosition.z) {
          vec2 dp = vViewPosition.xy * (hunterView.z / vViewPosition.z) - hunterView.xy;
          float mask = 1.0-smoothstep(.56,1.13,length(dp*vec2(1.,.82)));
          float grain = fract(52.982*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
          if(grain<.52*mask) discard;
        }
        float edgeLight = pow(1.0-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),4.);
        outgoingLight += impact*edgeLight*vec3(1.,.76,.32);
        #include <opaque_fragment>`,
        )
    }
  }
  if (fluff && !gpuTail && !fluff.base) fluff.base = fluff.array.slice()
  function pose(e, t, fall = 0) {
    if (id === 29) {
      let a = root.getObjectByName('spine').geometry.attributes.position
      if (!a.base) a.base = a.array.slice()
      if (a.at !== t) {
        for (let i = 0; i < a.array.length; i += 3) {
          const f = Math.max(0, 1 - a.base[i + 1] * 0.71)
          a.array[i] = a.base[i] + 0.114 * sin(t * 2.87 + a.base[i + 2] * 2.7) * f
          a.array[i + 1] = a.base[i + 1] + 0.068 * cos(t * 3.1 + a.base[i] * 3) * f
        }
        a.needsUpdate = true
        a.at = t
      }
    }
    tailTime.value = t
    if (fluff && !simple && !gpuTail) {
      let p = fluff.array,
        b = fluff.base
      for (let i = 0; i < p.length; i += 3) {
        let y = b[i + 1],
          x = b[i],
          v = Math.min(1, Math.abs(b[i + 2]) * 0.55)
        p[i] = x + 0.18 * v * sin(2 * t + 1.8 * y + 2 * x)
        p[i + 1] = y + 0.104 * v * cos(2.5 * t + 2 * x + y)
        p[i + 2] = b[i + 2] + 0.21 * v * sin(1.8 * t + x + y)
      }
      fluff.needsUpdate = true
    }
    let sc = (e.boss ? 1.88 : e.elite ? 1.19 : 0.87) * (1 - fall * 0.55),
      walk = e.rest || e.wind ? 0 : Math.sin(t * (e.rush ? 25 : 12) + e.x) * 0.39,
      wind = e.wind ? 1 - e.wind / e.full : 0
    root.position.set(e.x, (e.airborne ? 1.6 : 0) - fall * 0.62 - Math.max(0, e.spawn) * 1.65, e.z)
    root.rotation.set(0, e.a, 0)
    root.scale.setScalar(e.mirage ? sc * 1.43 : sc)
    if (id < 24) {
      const factor = [
        [0.8, 0.91, 1.28],
        [1.27, 0.81, 0.91],
        [1.16, 0.91, 1.26],
        [0.9, 1.02, 0.9],
        [1.14, 1.18, 1.1],
        [1.3, 1.17, 1.03],
        [0.89, 1.36, 1.18],
        [1, 1.26, 1],
        [1.1, 0.82, 1.18],
        [0.94, 0.86, 1.34],
        [1.38, 0.76, 1.28],
        [1.19, 1.23, 0.95],
        [0.91, 1.38, 1.07],
        [1.03, 0.73, 1.24],
        [1.25, 0.69, 1.47],
        [1.17, 1.28, 0.98],
        [1.07, 0.85, 0.96],
        [1.46, 1.03, 1.28],
        [1.13, 1.28, 1.26],
        [0.9, 1.39, 0.9],
        [1.17, 1.12, 1.1],
        [1.14, 1.05, 1.34],
        [0.92, 1.19, 1.28],
        [1.28, 1.19, 1.3],
      ][id]
      root.scale.set(...factor).multiplyScalar(sc)
    }
    impact.value = Math.max(0, e.flash - 0.01) * 12
    m.emissive.setRGB(e.eye > 0 && e.eye < 2.4 ? 0.11 : 0, 0, 0)
    for (let o of parts) {
      if (o.name === 'body') {
        o.position.y =
          -0.018 - 0.064 * Math.abs(walk) + (e.form === 'bird' ? 0.28 + 0.117 * sin(6 * t) : 0) - wind * 0.117
        o.rotation.x = -0.18 * wind + e.flash * 1.45
        o.rotation.z = fall * 1.73 + (e.stun > 0 ? 0.17 * sin(23 * t) : 0)
      }
      if (o.name === 'jaw') o.rotation.x = 0.14 + 0.09 * sin(t * 3) + wind * 0.38
      if (o.name === 'head') {
        o.rotation.y = 0.11 * sin(3 * t)
        o.rotation.x = 0.04 * sin(4 * t) + wind * 0.55 + (e.rest ? -0.055 : 0)
      }
      if (o.name === 'tail') {
        o.rotation.y = 0.22 * sin(4 * t)
        o.rotation.x = 0.14 * sin(3 * t)
      }
      if (o.name.startsWith('leg')) o.rotation.x = walk * Number(o.name.slice(3))
      if (o.name.startsWith('wing')) {
        let phase = t * (e.rest ? 3.4 : 6.2)
        o.rotation.z = (0.08 + 0.43 * sin(phase)) * Number(o.name.slice(4))
        o.rotation.x = -0.18 * cos(phase)
        let f = o.children[0].geometry.attributes.position
        if (!simple && f.time !== t) {
          f.time = t
          for (let i = 0; i < f.count; i++) {
            let x = Math.abs(f.rest[i * 3]),
              z = f.rest[i * 3 + 2],
              flex = x * x * 0.17 + z * z * 0.37
            f.array[i * 3 + 1] =
              f.rest[i * 3 + 1] + flex * (0.52 * sin(phase - 1.2 * x + z) + 0.075 * sin(t * 14 + 13 * x))
          }
          f.needsUpdate = true
        }
      }
    }
  }
  return { root, pose, m, hunterView }
}
