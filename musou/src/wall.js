// City wall, gate tower, city roofs, siege engines: all built from code into merged meshes. 1 unit = 1 m.
import {
  THREE,
  T,
  S,
  U,
  rng,
  hash,
  lerp,
  sst,
  noise,
  layered,
  shade,
  sunShade,
  finish,
  mat,
  clip,
  depthMat,
  mesh,
  ambient,
  tex,
} from './lib.js'
const fine2 = (p) => noise(p.xy.add(p.zz).mul(0.8)).r
const { mod } = T
const {
  attribute,
  vec2,
  vec3,
  vec4,
  float,
  mix,
  smoothstep,
  step,
  abs,
  max,
  min,
  fract,
  floor,
  sin,
  cos,
  positionLocal,
  varying,
  normalize,
  fwidth,
  clamp,
  length,
  dot,
  pow,
  cameraPosition,
  texture,
} = T
export const LAY = {
  brick: 0,
  ground: 1,
  grass: 2,
  wood: 3,
  red: 4,
  plaster: 5,
  cloth: 6,
  stone: 7,
  tile: 8,
  green: 9,
  char: 10,
}
const TINT = {}
export class Mesher {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.t = []
    this.i = []
    this.m = new THREE.Matrix4()
    this.nm = new THREE.Matrix3()
    this.lay = 0
    this.tint = [1, 1, 1]
    this.ao = 1
  }
  set(lay, tint = [1, 1, 1], ao = 1) {
    this.lay = LAY[lay]
    this.tint = tint
    this.ao = ao
    return this
  }
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    this.m.compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
      new THREE.Vector3(1, 1, 1),
    )
    return this
  }
  v(x, y, z, nx, ny, nz, u = 0, v = 0, ao = 1) {
    const e = this.m.elements
    this.p.push(
      e[0] * x + e[4] * y + e[8] * z + e[12],
      e[1] * x + e[5] * y + e[9] * z + e[13],
      e[2] * x + e[6] * y + e[10] * z + e[14],
    )
    const a = e[0] * nx + e[4] * ny + e[8] * nz,
      b = e[1] * nx + e[5] * ny + e[9] * nz,
      c = e[2] * nx + e[6] * ny + e[10] * nz,
      l = Math.hypot(a, b, c) || 1
    this.n.push((a / l) * 127, (b / l) * 127, (c / l) * 127, Math.min(1, ao * this.ao) * 127)
    this.c.push(...this.tint.map((q) => Math.min(255, q * 160)), this.lay * 20 + 2)
    this.t.push(u, v)
    return this.p.length / 3 - 1
  }
  quad(a, b, c, d, o = {}) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const l = Math.hypot(...n) || 1
    n = n.map((q) => q / l)
    const lu = Math.hypot(...u),
      lw = Math.hypot(...w)
    const ao = o.ao ?? [1, 1, 1, 1],
      uv = o.uv ?? [0, 0, lu, lw]
    const i = [
      this.v(...a, ...n, uv[0], uv[1], ao[0]),
      this.v(...b, ...n, uv[2], uv[1], ao[1]),
      this.v(...c, ...n, uv[2], uv[3], ao[2]),
      this.v(...d, ...n, uv[0], uv[3], ao[3]),
    ]
    this.i.push(i[0], i[1], i[2], i[0], i[2], i[3])
  }
  // box centred at (x,y,z) with full sizes; tx/tz = taper of the top (metres each side); skip = faces to leave out
  box(x, y, z, w, h, d, o = {}) {
    const t = o.taper ?? [0, 0],
      X = w / 2,
      Y = h / 2,
      Z = d / 2,
      p = (i, j, k) => [x + i * (X - (j > 0 ? t[0] : 0)), y + j * Y, z + k * (Z - (j > 0 ? t[1] : 0))]
    const s = o.skip ?? '',
      ab = o.aoB ?? 1,
      q = (f, a, b, c, e, ao) => {
        if (!s.includes(f)) this.quad(a, b, c, e, { ao })
      }
    const up = [ab, ab, 1, 1]
    q('f', p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), up)
    q('b', p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), up)
    q('r', p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), up)
    q('l', p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), up)
    q('t', p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), [1, 1, 1, 1])
    q('d', p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), [ab * 0.7, ab * 0.7, ab * 0.7, ab * 0.7])
  }
  // round bar between two points
  rod(a, b, r0, r1 = r0, seg = 8, o = {}) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      l = d.length()
    d.normalize()
    const u = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0)
        .cross(d)
        .normalize(),
      w = new THREE.Vector3().crossVectors(d, u)
    const base = []
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * Math.PI * 2,
        c = Math.cos(t),
        s = Math.sin(t),
        n = [u.x * c + w.x * s, u.y * c + w.y * s, u.z * c + w.z * s]
      base.push(
        this.v(a[0] + n[0] * r0, a[1] + n[1] * r0, a[2] + n[2] * r0, ...n, t * r0, 0, o.ao0 ?? 1),
        this.v(b[0] + n[0] * r1, b[1] + n[1] * r1, b[2] + n[2] * r1, ...n, t * r0, l, o.ao1 ?? 1),
      )
    }
    for (let i = 0; i < seg; i++) {
      const q = i * 2
      this.i.push(base[q], base[q + 2], base[q + 1], base[q + 1], base[q + 2], base[q + 3])
    }
    if (o.cap) {
      const c = this.v(...b, d.x, d.y, d.z)
      for (let i = 0; i < seg; i++) {
        const t = (i / seg) * Math.PI * 2,
          t2 = ((i + 1) / seg) * Math.PI * 2,
          f = (t) => [
            b[0] + (u.x * Math.cos(t) + w.x * Math.sin(t)) * r1,
            b[1] + (u.y * Math.cos(t) + w.y * Math.sin(t)) * r1,
            b[2] + (u.z * Math.cos(t) + w.z * Math.sin(t)) * r1,
          ]
        const p = this.v(...f(t), d.x, d.y, d.z),
          q = this.v(...f(t2), d.x, d.y, d.z)
        this.i.push(c, p, q)
      }
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3))
    g.setAttribute('nrm', new THREE.BufferAttribute(new Int8Array(this.n), 4, true))
    g.setAttribute('col', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true))
    g.setAttribute('tuv', new THREE.BufferAttribute(new Float32Array(this.t), 2))
    g.setIndex(
      this.p.length / 3 > 65535
        ? new THREE.BufferAttribute(new Uint32Array(this.i), 1)
        : new THREE.BufferAttribute(new Uint16Array(this.i), 1),
    )
    return g
  }
}
// ---------------------------------------------------------------- curved Chinese roof (hip, or gable-on-hip when gable>0)
// centre (0,0,0)=eave level middle; hw/hd = half size at the eaves; rh = rise; rl = half ridge length
function roof(
  M,
  { hw, hd, rh, rl, top = 0, lift = 0.9, tiles = true, seg = 8, gable = 0, eaves = true, step = 0.27 },
) {
  const topZ = top
  const prof = (k) => rh * (0.62 * k + 0.38 * k * k),
    up = (s, k) => lift * Math.pow(Math.abs(s), 5) * (1 - k) * (1 - k),
    out = (s, k) => 0.55 * lift * Math.pow(Math.abs(s), 6) * (1 - k)
  const side = (W, D, wT, dT, rot) => {
    // surface point: s in -1..1 along eave, k 0..1 up the slope
    const P = (s, k) => {
      const w = lerp(W, wT, k),
        x = s * (w + out(s, k)),
        z = lerp(D, dT, k) + out(s, k) * Math.abs(s)
      const y = prof(k) + up(s, k)
      return rot ? [z, y, -x] : [x, y, z]
    }
    const flip = (q) => (rot < 0 ? [-q[0], q[1], -q[2]] : q)
    const Q = (s, k) => (rot ? flip(P(s, k)) : P(s, k))
    return Q
  }
  const sides = [
    [side(hw, hd, rl, topZ, 0), hw, rl],
    [
      (s, k) => {
        const p = side(hw, hd, rl, topZ, 0)(s, k)
        return [-p[0], p[1], -p[2]]
      },
      hw,
      rl,
    ],
    [side(hd, hw, topZ, rl, 1), hd, topZ],
    [side(hd, hw, topZ, rl, -1), hd, topZ],
  ]
  const slope = Math.hypot(hd - topZ, rh)
  sides.forEach(([P, W, wT], si) => {
    const nx = tiles ? 10 : Math.max(4, seg),
      ny = seg
    M.set('tile', [1, 1, 1])
    const id = []
    const nrm = (s, k) => {
      const e = 0.02,
        a = P(s - e, k),
        b = P(s + e, k),
        c = P(s, Math.max(0, k - e)),
        d = P(s, Math.min(1, k + e))
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        w = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
        l = Math.hypot(...n) || 1
      return n.map((q) => (q / l) * (n[1] < 0 ? -1 : 1))
    }
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const s = (i / nx) * 2 - 1,
          k = j / ny,
          n = nrm(s * 0.98, Math.min(k, 0.97))
        id.push(M.v(...P(s, k), ...n, s * lerp(W, wT, k), k * slope, 0.9))
      }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i
        M.i.push(id[a], id[a + 1], id[a + nx + 1], id[a + 1], id[a + nx + 2], id[a + nx + 1])
      }
    if (eaves) {
      M.set('wood', [0.55, 0.62, 0.52])
      const u = []
      for (let i = 0; i <= nx; i++) {
        const s = (i / nx) * 2 - 1,
          p = P(s, 0),
          q = P(s, 0.0)
        const inn = P(s * 0.93, 0.13)
        u.push(
          M.v(p[0], p[1] - 0.05, p[2], 0, -1, 0, 0, 0, 0.55),
          M.v(inn[0], inn[1] - 0.32, inn[2], 0, -1, 0, 0, 1, 0.35),
        )
      }
      for (let i = 0; i < nx; i++) {
        const a = i * 2
        M.i.push(u[a], u[a + 1], u[a + 2], u[a + 1], u[a + 3], u[a + 2])
      }
      const nr = Math.floor((W * 2) / 0.34)
      for (let i = 0; i <= nr; i++) {
        const s = ((i / nr) * 2 - 1) * 0.985,
          a = P(s, 0.004),
          b = P(s * 0.95, 0.115)
        M.set('green', [0.9, 1, 0.9], 0.55)
        M.rod([b[0], b[1] - 0.27, b[2]], [a[0], a[1] - 0.13, a[2]], 0.055, 0.055, 5, { cap: true })
      }
    }
    if (tiles) {
      const n = Math.floor((W * 2) / step)
      for (let r = 0; r <= n; r++) {
        const xs = ((r / n) * 2 - 1) * W
        const km = 1 - Math.max(0, (Math.abs(xs) - wT) / (W - wT + 1e-6))
        const kk = Math.min(1, Math.max(0.0, km))
        if (kk < 0.05) continue
        const seg2 = Math.max(2, Math.round(6 * kk))
        const R = 0.085
        let prev = null
        const tn = 0.86 + 0.28 * hash(r, si + 3)
        M.set('tile', [tn, tn, tn])
        M.lay = LAY.stone + 0
        M.lay = LAY.tile
        for (let j = 0; j <= seg2; j++) {
          const k = (kk * j) / seg2,
            w = lerp(W, wT, k) || 1e-6,
            s = Math.max(-1, Math.min(1, xs / w)),
            p = P(s, k),
            n0 = nrm(s * 0.97, Math.min(k, 0.96))
          const a = P(Math.max(-1, s - 0.01), k),
            b = P(Math.min(1, s + 0.01), k)
          let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
          const tl = Math.hypot(...t) || 1
          t = t.map((q) => q / tl)
          const row = []
          for (const an of [-90, -35, 35, 90]) {
            const c = Math.cos((an * Math.PI) / 180),
              q = Math.sin((an * Math.PI) / 180)
            const n = [t[0] * q + n0[0] * c, t[1] * q + n0[1] * c, t[2] * q + n0[2] * c]
            row.push(
              M.v(p[0] + n[0] * R, p[1] + n[1] * R, p[2] + n[2] * R, ...n, -99, k * slope, 0.6 + 0.4 * c),
            )
          }
          if (prev)
            for (let q = 0; q < 3; q++)
              M.i.push(prev[q], prev[q + 1], row[q], prev[q + 1], row[q + 1], row[q])
          else {
            const c = M.v(p[0], p[1], p[2], si == 0 ? 0 : 0, -0.2, 1, -99, 0, 0.8)
          }
          prev = row
        }
        const e = P(xs / W, 0),
          e2 = P((xs / W) * 0.995, 0.02)
        const dx = e[0] - e2[0],
          dz = e[2] - e2[2],
          dl = Math.hypot(dx, dz) || 1
        M.rod(
          [e[0], e[1] + 0.02, e[2]],
          [e[0] + (dx / dl) * 0.05, e[1] + 0.01, e[2] + (dz / dl) * 0.05],
          0.09,
          0.09,
          6,
          { cap: true },
        )
      }
    }
  })
  // ridges
  M.set('tile', [0.8, 0.8, 0.8])
  const ry = rh
  const ridge = (a, b, w, h) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = Math.hypot(d[0], d[2]) || 1,
      s = [((-d[2] / l) * w) / 2, ((d[0] / l) * w) / 2]
    const q = (p, sx, y) => [p[0] + s[0] * sx, p[1] + y, p[2] + s[1] * sx]
    M.quad(q(a, 1, -0.1), q(b, 1, -0.1), q(b, 0.7, h), q(a, 0.7, h))
    M.quad(q(b, -1, -0.1), q(a, -1, -0.1), q(a, -0.7, h), q(b, -0.7, h))
    M.quad(q(a, 0.7, h), q(b, 0.7, h), q(b, -0.7, h), q(a, -0.7, h))
    M.quad(q(b, 1, -0.1), q(b, -1, -0.1), q(b, -0.7, h), q(b, 0.7, h))
    M.quad(q(a, -1, -0.1), q(a, 1, -0.1), q(a, 0.7, h), q(a, -0.7, h))
  }
  if (rl > 0.3) {
    ridge([-rl, ry, 0], [rl, ry, 0], 0.42, 0.62)
    for (const s of [1, -1]) {
      let p = [s * (rl - 0.2), ry + 0.3, 0]
      for (let i = 0; i < 7; i++) {
        const a = i / 6,
          q = [s * (rl + 0.05 - 0.75 * Math.sin(a * 2.2)), ry + 0.4 + 1.5 * a, 0]
        M.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0, 0.62 * (1 - a * 0.55), 0.42, 0.34 * (1 - a * 0.4))
        p = q
      }
    }
  }
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const P = sides[0][0]
    let prev = null
    const n = 10
    for (let j = 0; j <= n; j++) {
      const k = j / n
      const q = P(1, k)
      const w = [q[0] * sx, q[1] + 0.03, q[2] * sz]
      if (prev) ridge(prev, w, 0.3, 0.32)
      prev = w
    }
    for (let j = 0; j < 5; j++) {
      const q = P(1, 0.03 + j * 0.035)
      M.box(q[0] * sx, q[1] + 0.55, q[2] * sz, 0.16, 0.42, 0.22)
    }
  }
}
function hall(M, { w, d, h, cols, rowsD, wallIn = 1.1, red = [1, 1, 1], lattice = true }) {
  // one storey of timber hall, floor at y=0
  const X = w / 2,
    Z = d / 2
  const px = (i) => -X + (w * i) / cols,
    pz = (j) => -Z + (d * j) / rowsD
  for (let i = 0; i <= cols; i++)
    for (let j = 0; j <= rowsD; j++) {
      if (i > 0 && i < cols && j > 0 && j < rowsD) continue
      M.set('stone', [1, 1, 1], 0.8)
      M.box(px(i), 0.14, pz(j), 0.85, 0.28, 0.85)
      M.set('red', red)
      M.rod([px(i), 0.2, pz(j)], [px(i), h, pz(j)], 0.27, 0.25, 10, { ao0: 0.7, ao1: 0.55 })
    }
  const bay = (x0, z0, x1, z1, nx, nz) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      cx = (x0 + x1) / 2 - nx * wallIn,
      cz = (z0 + z1) / 2 - nz * wallIn,
      ry = Math.atan2(nx, nz)
    const save = M.m.clone()
    M.m.multiply(
      new THREE.Matrix4().compose(
        new THREE.Vector3(cx, 0, cz),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry),
        new THREE.Vector3(1, 1, 1),
      ),
    )
    M.set('char', [0.5, 0.42, 0.36], 0.35)
    M.quad([-L / 2, 0, -0.12], [L / 2, 0, -0.12], [L / 2, h, -0.12], [-L / 2, h, -0.12])
    M.set('red', red, 0.8)
    M.box(0, 0.5, 0, L, 1.0, 0.12)
    M.box(0, h - 0.35, 0, L, 0.7, 0.14)
    const n = Math.max(2, Math.round(L / 0.95))
    for (let i = 0; i <= n; i++) M.box(-L / 2 + (L * i) / n, h / 2, 0, 0.12, h, 0.16)
    if (lattice) {
      M.set('red', [red[0] * 0.85, red[1] * 0.8, red[2] * 0.8], 0.75)
      for (let i = 0; i < n; i++) {
        const a = -L / 2 + (L * i) / n + 0.06,
          b = a + L / n - 0.12
        for (let k = 1; k < 4; k++) M.box(lerp(a, b, k / 4), h / 2 + 0.12, -0.01, 0.035, h - 1.75, 0.05)
        for (let k = 0; k < 6; k++) M.box((a + b) / 2, lerp(1.05, h - 0.75, k / 5), -0.01, b - a, 0.035, 0.05)
      }
    }
    M.m.copy(save)
  }
  bay(-X, Z, X, Z, 0, 1)
  bay(X, -Z, -X, -Z, 0, -1)
  bay(X, Z, X, -Z, 1, 0)
  bay(-X, -Z, -X, Z, -1, 0)
  // beams and bracket sets
  for (const s of [1, -1]) {
    M.set('green', [1, 1, 1], 0.7)
    M.box(0, h - 0.28, s * Z, w + 0.5, 0.42, 0.3)
    M.box(s * X, h - 0.28, 0, 0.3, 0.42, d + 0.5)
    M.set('red', red, 0.6)
    M.box(0, h - 0.72, s * Z, w, 0.22, 0.18)
    M.box(s * X, h - 0.72, 0, 0.18, 0.22, d)
  }
  const set = (x, z, nx, nz) => {
    for (let k = 0; k < 3; k++) {
      const o = 0.16 + 0.24 * k,
        y = h + 0.1 + 0.22 * k
      M.set('green', k % 2 ? [1.15, 1.0, 0.75] : [0.8, 1, 1.1], 0.55)
      M.box(x + nx * o * 0.5, y, z + nz * o * 0.5, nx ? o + 0.3 : 0.17, 0.15, nz ? o + 0.3 : 0.17)
      M.box(x + nx * o, y + 0.09, z + nz * o, nx ? 0.17 : 0.62 + 0.2 * k, 0.13, nz ? 0.17 : 0.62 + 0.2 * k)
    }
  }
  const nx = Math.round(w / 1.45),
    nz = Math.round(d / 1.45)
  for (let i = 0; i <= nx; i++) {
    set(-X + (w * i) / nx, Z, 0, 1)
    set(-X + (w * i) / nx, -Z, 0, -1)
  }
  for (let i = 0; i <= nz; i++) {
    set(X, -Z + (d * i) / nz, 1, 0)
    set(-X, -Z + (d * i) / nz, -1, 0)
  }
}
function rail(M, X, Z, y, gap = 1.9) {
  M.set('red', [0.9, 0.9, 0.9], 0.9)
  for (const s of [1, -1]) {
    for (const yy of [0.95, 0.55, 0.2]) {
      M.box(0, y + yy, s * Z, X * 2, 0.1, 0.1)
      M.box(s * X, y + yy, 0, 0.1, 0.1, Z * 2)
    }
    const n = Math.round((X * 2) / gap),
      m = Math.round((Z * 2) / gap)
    for (let i = 0; i <= n; i++) M.box(-X + (2 * X * i) / n, y + 0.58, s * Z, 0.15, 1.16, 0.15)
    for (let i = 0; i <= m; i++) M.box(s * X, y + 0.58, -Z + (2 * Z * i) / m, 0.15, 1.16, 0.15)
  }
}

export const WALL = { h: 12, top: -1.5, thick: 8, half: 382, gateH: 14.5, gateW: 24, gateZ: 7 } // outer face foot at z=0
export const BAST = [62, 126, 190, 254, 318].flatMap((x) => [x, -x])
export const frontZ = (x) => {
  const a = Math.abs(x)
  if (a < WALL.gateW) return WALL.gateZ
  for (const b of BAST) if (Math.abs(x - b) < 7.5) return 9
  return a > WALL.half - 12 ? 9 : 0
}
function parapet(M, x0, z0, x1, z1, y, nx, nz, r, o = {}) {
  // crenellated breastwork along a line, (nx,nz) = outside
  const L = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(L / 2.25)),
    dx = (x1 - x0) / L,
    dz = (z1 - z0) / L,
    ry = Math.atan2(-dz, dx)
  const tk = 0.62
  const put = (s, yy, w, h, t = 0) => {
    const save = M.m.clone()
    M.m.multiply(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x0 + dx * s - nx * tk * 0.5, y + yy, z0 + dz * s - nz * tk * 0.5),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, t)),
        new THREE.Vector3(1, 1, 1),
      ),
    )
    M.box(0, h / 2, 0, w, h, tk, { skip: 'd' })
    M.m.copy(save)
  }
  M.set('brick', [1.0, 1.0, 1.0])
  put(L / 2, 0, L, 0.85)
  const p = L / n
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) * p,
      dam = r()
    const g = 0.92 + 0.16 * r()
    M.set('brick', [g, g, g])
    const w = p - 0.62
    if (o.damage && dam < 0.1) {
      put(s - w * 0.18, 0.85, w * 0.55, 0.35 + r() * 0.4, (r() - 0.5) * 0.05)
    } else {
      put(s, 0.85, w, 1.02 + (r() - 0.5) * 0.04, (r() - 0.5) * 0.008)
      M.set('stone', [0.42, 0.41, 0.39])
      put(s, 1.87, w + 0.1, 0.11)
      if (!o.noHole) {
        M.set('char', [0.25, 0.25, 0.25], 0.15)
        const save = M.m.clone()
        M.m.multiply(
          new THREE.Matrix4().compose(
            new THREE.Vector3(x0 + dx * s + nx * 0.006, y + 1.28, z0 + dz * s + nz * 0.006),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(nx, nz)),
            new THREE.Vector3(1, 1, 1),
          ),
        )
        M.quad([-0.13, -0.17, 0], [0.13, -0.17, 0], [0.13, 0.17, 0], [-0.13, 0.17, 0])
        M.m.copy(save)
      }
    }
  }
}
export function buildWall() {
  const M = new Mesher(),
    r = rng(11),
    H = WALL.h,
    b = 1.5
  M.at()
  // long tapered faces, cut into 4 m columns with slight sag so that the silhouette is never a ruler line
  const face = (x0, z0, x1, z1, h, nx, nz, bt = b, lay = 'brick', in0 = 0, in1 = 0) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(1, Math.round(L / 4)),
      ny = 6
    const dx = (x1 - x0) / n,
      dz = (z1 - z0) / n
    M.set(lay, [1, 1, 1])
    const id = []
    const nl = Math.hypot(h, bt)
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= n; i++) {
        const k = j / ny,
          wob = (hash(i + Math.round(x0), j + 77) - 0.5) * 0.1 * (j > 0 && j < ny && i > 0 && i < n ? 1 : 0)
        const sl = (((in0 * (1 - i / n) - (in1 * i) / n) * k) / L) * n
        id.push(
          M.v(
            x0 + dx * (i + sl) - nx * (bt * k + wob),
            h * k - 0.4 * (1 - k),
            z0 + dz * (i + sl) - nz * (bt * k + wob),
            (nx * h) / nl,
            bt / nl,
            (nz * h) / nl,
            0,
            0,
            j == 0 ? 0.55 : j == 1 ? 0.9 : 1,
          ),
        )
      }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i
        M.i.push(id[a], id[a + 1], id[a + n + 1], id[a + 1], id[a + n + 2], id[a + n + 1])
      }
    M.set('stone', [0.8, 0.8, 0.8])
    const S0 = 0.95
    for (let i = 0; i < L / S0 - 1; i++) {
      const f = ((i + 0.5) * S0) / L,
        g = 0.62 + 0.3 * r()
      M.set('stone', [g, g * 0.99, g * 0.96])
      const X = lerp(x0, x1, f),
        Z = lerp(z0, z1, f)
      for (let c = 0; c < 2; c++) {
        const w = S0 - 0.04,
          hh = 0.62
        const save = M.m.clone()
        M.m.multiply(
          new THREE.Matrix4().compose(
            new THREE.Vector3(
              X + nx * (0.1 - c * 0.09 + (r() - 0.5) * 0.03),
              0.18 + c * 0.64,
              Z + nz * (0.1 - c * 0.09),
            ),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(nx, nz)),
            new THREE.Vector3(1, 1, 1),
          ),
        )
        M.box((c % 2) * 0.45, 0, 0, w, hh, 0.5, { skip: 'bd' })
        M.m.copy(save)
      }
    }
  }
  const top = (x0, z0, x1, z1, y) => {
    M.set('stone', [0.4, 0.385, 0.36])
    M.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
  }
  // curtain between bastions
  const xs = [...BAST].sort((a, b) => a - b)
  const cuts = [-WALL.half + 12, ...xs.flatMap((x) => [x - 7.5, x + 7.5]), WALL.half - 12]
  const segs = []
  for (let i = 0; i < cuts.length; i += 2) {
    if (cuts[i] < 0 && cuts[i + 1] > 0) segs.push([cuts[i], -WALL.gateW], [WALL.gateW, cuts[i + 1]])
    else segs.push([cuts[i], cuts[i + 1]])
  }
  for (const [a, c] of segs) {
    face(a - 1.4, 0, c + 1.4, 0, H, 0, 1)
    parapet(M, a, -b, c, -b, H, 0, 1, r, { damage: 1 })
  }
  top(-WALL.half, -WALL.thick, WALL.half, -b, H)
  face(WALL.half, -WALL.thick - 1, -WALL.half, -WALL.thick - 1, H, 0, -1, 1)
  M.set('brick', [1, 1, 1])
  M.box(0, H + 0.45, -WALL.thick + 0.2, WALL.half * 2, 0.9, 0.4)
  for (const x of BAST) {
    const w = 7.5
    face(x - w, 9, x + w, 9, H, 0, 1, b, 'brick', 0.9, 0.9)
    face(x - w, -1.9, x - w, 9, H, -1, 0, 0.9, 'brick', 0, b)
    face(x + w, 9, x + w, -1.9, H, 1, 0, 0.9, 'brick', b, 0)
    top(x - w + 0.9, -b, x + w - 0.9, 9 - b, H)
    parapet(M, x - w + 0.9, 9 - b, x + w - 0.9, 9 - b, H, 0, 1, r, { damage: 1 })
    parapet(M, x - w + 0.9, -b, x - w + 0.9, 9 - b, H, -1, 0, r)
    parapet(M, x + w - 0.9, 9 - b, x + w - 0.9, -b, H, 1, 0, r)
    if (((Math.abs(x) / 64) | 0) % 2 == 1 || Math.abs(x) == 126) {
      // small watch hall on every other bastion
      M.at(x, H, -2.2)
      hall(M, {
        w: 9.5,
        d: 6.6,
        h: 3.5,
        cols: 3,
        rowsD: 2,
        wallIn: 0.5,
        lattice: false,
        red: [0.75, 0.7, 0.7],
      })
      M.at(x, H + 4.25, -2.2)
      roof(M, { hw: 6.4, hd: 4.9, rh: 2.9, rl: 3.4, lift: 0.55, tiles: true, seg: 5, step: 0.32 })
      M.at()
    }
  }
  for (const s of [1, -1]) {
    const X = s * WALL.half
    const a = X - 12,
      c = X + 12
    face(a, 9, c, 9, H + 1.5, 0, 1)
    if (s > 0) {
      face(c, 9, c, -440, H, 1, 0)
      face(a, -1.9, a, 9, H, -1, 0, 0.9)
    } else {
      face(a, -440, a, 9, H, -1, 0)
      face(c, 9, c, -1.9, H, 1, 0, 0.9)
    }
    top(a + 1, -14, c - 1, 9 - b, H + 1.5)
    parapet(M, a + 1.4, 9 - b, c - 1.4, 9 - b, H + 1.5, 0, 1, r)
    M.set('brick', [1, 1, 1])
    M.box(X, H + 0.7, -13, 22, 1.6, 0.5)
    const ox = s > 0 ? c - 1.5 : a + 1.5
    s > 0
      ? parapet(M, ox, 9 - b, ox, -440, H + 0.1, 1, 0, r)
      : parapet(M, ox, -440, ox, 9 - b, H + 0.1, -1, 0, r)
    M.set('stone', [0.42, 0.4, 0.38])
    M.quad(
      [ox - s * 7 * (s > 0 ? 1 : 0) - (s < 0 ? 0 : 0), H, -14],
      [s > 0 ? ox : ox + 7, H, -14],
      [s > 0 ? ox : ox + 7, H, -440],
      [s > 0 ? ox - 7 : ox, H, -440],
    )
    M.at(X, H + 1.5, -3)
    hall(M, { w: 14, d: 9, h: 4, cols: 4, rowsD: 3, wallIn: 0.8, red: [0.8, 0.75, 0.75] })
    M.at(X, H + 6.25, -3)
    roof(M, { hw: 9.6, hd: 6.9, rh: 4, rl: 5, lift: 0.8, seg: 6, step: 0.32 })
    M.at()
  }
  // ---- gate block with a real vaulted passage
  {
    const W = WALL.gateW,
      z1 = WALL.gateZ,
      z0 = -14,
      h = WALL.gateH,
      aw = 3.1,
      ah = 4.3,
      N = 14
    const bt = 1.6
    const arch = []
    for (let i = 0; i <= N; i++) {
      const t = Math.PI * (1 - i / N)
      arch.push([Math.cos(t) * aw, ah + Math.sin(t) * aw])
    }
    face(-W, z0, -W, z1, h, -1, 0, 1.2)
    face(W, z1, W, z0, h, 1, 0, 1.2)
    const zf = (y) => z1 - (bt * y) / h
    M.set('brick', [1, 1, 1])
    const fq = (a, b2, c, d) => {
      const P = (q) => [q[0], q[1], zf(q[1])]
      M.quad(P(a), P(b2), P(c), P(d), { ao: [a[1] < 1 ? 0.6 : 1, b2[1] < 1 ? 0.6 : 1, 1, 1] })
    }
    const tx = (y) => W - (1.2 * y) / h
    for (const s of [1, -1]) {
      const e = (a, b2, c, d) =>
        s > 0 ? fq(a, b2, c, d) : fq([-b2[0], b2[1]], [-a[0], a[1]], [-d[0], d[1]], [-c[0], c[1]])
      e([aw, -0.3], [W, -0.3], [tx(ah), ah], [aw, ah])
      e([aw, ah], [tx(ah), ah], [tx(ah + aw), ah + aw], [aw, ah + aw])
    }
    fq([-tx(ah + aw), ah + aw], [tx(ah + aw), ah + aw], [tx(h), h], [-tx(h), h])
    for (let i = 0; i < N; i++) {
      const [xa, ya] = arch[i],
        [xb, yb] = arch[i + 1]
      fq([xa, ya], [xb, yb], [xb, ah + aw], [xa, ah + aw])
      M.set('brick', [0.75, 0.75, 0.75], 0.8)
      const n1 = [-xa / aw, -(ya - ah) / aw, 0],
        n2 = [-xb / aw, -(yb - ah) / aw, 0]
      const q = [
        M.v(xa, ya, zf(ya), ...n1, 0, 0, 0.8),
        M.v(xb, yb, zf(yb), ...n2, 0, 0, 0.8),
        M.v(xb, yb, z0, ...n2, 0, 0, 0.05),
        M.v(xa, ya, z0, ...n1, 0, 0, 0.05),
      ]
      M.i.push(q[0], q[1], q[2], q[0], q[2], q[3])
      // voussoir ring, 3 rows of headers standing proud
      for (let k = 0; k < 2; k++) {
        const R0 = aw + 0.02 + k * 0.44,
          R1 = R0 + 0.4,
          t0 = Math.PI * (1 - i / N),
          t1 = Math.PI * (1 - (i + 1) / N) + 0.012
        const g = 0.4 + 0.16 * r()
        M.set('stone', [g, g * 0.98, g * 0.94])
        const P = (t, R, z) => [Math.cos(t) * R, ah + Math.sin(t) * R, zf(ah + Math.sin(t) * R) + z]
        const o = 0.12 - k * 0.05
        M.quad(P(t0, R0, o), P(t1, R0, o), P(t1, R1, o), P(t0, R1, o))
        M.quad(P(t0, R1, o), P(t1, R1, o), P(t1, R1, -0.1), P(t0, R1, -0.1))
      }
      M.set('brick', [1, 1, 1])
    }
    for (const s of [1, -1]) {
      M.set('brick', [0.75, 0.75, 0.75])
      s > 0
        ? M.quad([aw, -0.3, z0], [aw, -0.3, z1], [aw, ah, zf(ah)], [aw, ah, z0], {
            ao: [0.05, 0.6, 0.8, 0.05],
          })
        : M.quad([-aw, -0.3, z1], [-aw, -0.3, z0], [-aw, ah, z0], [-aw, ah, zf(ah)], {
            ao: [0.6, 0.05, 0.05, 0.8],
          })
    }
    for (const s of [1, -1])
      for (let k = 0, y = 0; y < ah - 0.05; k++) {
        const hh = Math.min(0.54, ah - y),
          w = k % 2 ? 0.58 : 0.86,
          g = 0.38 + 0.18 * r()
        M.set('stone', [g, g * 0.98, g * 0.94], y < 0.6 ? 0.7 : 1)
        M.box(s * (aw + w / 2 - 0.02), y + hh / 2, zf(y + hh / 2) - 0.18 + 0.02 * r(), w, hh - 0.03, 0.62)
        y += hh
      }
    // iron-studded gate leaves, set 4 m inside
    {
      const z = z1 - 4.4
      M.set('wood', [0.62, 0.42, 0.34], 0.75)
      for (const s of [1, -1]) {
        for (let i = 0; i < 6; i++) M.box(s * (0.28 + i * 0.52), 3.6, z, 0.5, 7.8, 0.22)
        M.set('stone', [0.32, 0.31, 0.3], 0.7)
        for (const y of [1.2, 3, 4.8, 6.4]) M.box(s * 1.56, y, z + 0.13, 3.1, 0.22, 0.06)
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 8; j++) M.box(s * (0.35 + i * 0.6), 0.7 + j * 0.85, z + 0.15, 0.13, 0.13, 0.1)
        M.set('wood', [0.62, 0.42, 0.34], 0.75)
      }
    }
    top(-W + 1.2, z0, W - 1.2, z1 - bt, h)
    parapet(M, -W + 1.2, z1 - bt, W - 1.2, z1 - bt, h, 0, 1, r)
    parapet(M, -W + 1.2, z0, -W + 1.2, z1 - bt, h, -1, 0, r)
    parapet(M, W - 1.2, z1 - bt, W - 1.2, z0, h, 1, 0, r)
    face(W, z0, -W, z0, h, 0, -1, 1)
    M.set('stone', [0.5, 0.49, 0.47])
    M.box(0, h - 0.55, z1 - bt + 0.18, W * 2 - 2.2, 0.22, 0.35)
    // plaque
    M.set('stone', [0.55, 0.55, 0.56])
    M.box(0, ah + aw + 2.15, zf(9.5) + 0.05, 4.6, 1.75, 0.3)
    // two-storey tower, three eaves
    const zt = -4.2
    M.at(0, h, zt)
    M.set('stone', [0.95, 0.95, 0.95])
    M.box(0, 0.35, 0, 34, 0.7, 16)
    M.at(0, h + 0.7, zt)
    hall(M, { w: 30, d: 12, h: 5.2, cols: 9, rowsD: 4, wallIn: 1.6 })
    M.at(0, h + 6.75, zt)
    roof(M, { hw: 17.6, hd: 8.7, rh: 2.5, rl: 13.1, top: 4.6, lift: 1.0 })
    M.at(0, h + 8.9, zt)
    M.set('wood', [0.6, 0.5, 0.45], 0.6)
    M.box(0, 0.05, 0, 28.2, 0.35, 11.2)
    rail(M, 13.9, 5.4, 0.2)
    hall(M, { w: 25.6, d: 8.8, h: 4.4, cols: 9, rowsD: 3, wallIn: 0.35 })
    M.at(0, h + 14.2, zt)
    roof(M, { hw: 15.5, hd: 7.2, rh: 5.2, rl: 9.6, lift: 1.25 })
    M.set('red', [1, 1, 1], 0.7)
    M.at()
    // big name board under the upper eave
    M.set('wood', [0.35, 0.38, 0.5])
    M.box(0, h + 13.05, zt + 5.15, 3.6, 1.5, 0.2)
    M.set('red', [1.5, 1.15, 0.5])
    for (const s of [1, -1]) {
      M.box(0, h + 13.05 + s * 0.78, zt + 5.2, 3.9, 0.14, 0.24)
      M.box(s * 1.88, h + 13.05, zt + 5.2, 0.14, 1.6, 0.24)
    }
  }
  // rubble, broken timber and litter along the foot
  for (let i = 0; i < 1500; i++) {
    const c = Math.floor(r() * 46),
      x = (hash(c, 5) * 2 - 1) * 350 + (r() + r() - 1) * 9 * (0.4 + hash(c, 6)),
      d = Math.pow(r(), 2.2) * 5.5,
      s = 0.07 + 0.4 * Math.pow(r(), 5)
    if (Math.abs(x) < 4.5) continue
    const g = 0.55 + 0.45 * r()
    M.set(r() < 0.55 ? 'brick' : 'stone', [g * 0.62, g * 0.6, g * 0.56], 0.85)
    M.at(x, s * 0.12, frontZ(x) + 0.35 + d, r() * 6, (r() - 0.5) * 0.8, (r() - 0.5) * 0.8)
    M.box(0, 0, 0, s * 1.9, s * 0.8, s * 1.2)
  }
  for (let i = 0; i < 120; i++) {
    const x = (r() * 2 - 1) * 350,
      z = frontZ(x) + 0.8 + r() * 7,
      L = 0.8 + 2.6 * r()
    if (Math.abs(x) < 5) continue
    const g = 0.45 + 0.4 * r()
    M.set('wood', [g, g * 0.9, g * 0.78])
    M.at(x, 0.08, z, r() * 6, (r() - 0.5) * 0.12, 0)
    M.rod([0, 0, 0], [0, 0.05 + r() * 0.35, L], 0.05 + 0.05 * r(), 0.04, 5)
  }
  M.at()
  // rain spouts
  M.set('stone', [0.85, 0.85, 0.85])
  for (let x = -360; x <= 360; x += 11.6) {
    if (frontZ(x) == 0) M.box(x, H - 1.0, -b + 0.55, 0.34, 0.24, 1.3)
  }
  return M
}
export function buildCity() {
  const M = new Mesher(),
    r = rng(23)
  const house = (x, z, w, d, h, ry, rich) => {
    M.at(x, 0, z, ry)
    const g = 0.8 + 0.35 * r()
    M.set(rich ? 'red' : 'plaster', rich ? [0.8, 0.75, 0.75] : [g * 0.62, g * 0.55, g * 0.45], 0.9)
    M.box(0, h / 2, 0, w, h, d, { skip: 'td', aoB: 0.4 })
    M.set('char', [0.5, 0.42, 0.36], 0.5)
    const n = Math.max(2, Math.round(w / 3.2))
    for (let i = 0; i < n; i++) {
      for (const s of [1, -1]) M.box(-w / 2 + (w * (i + 0.5)) / n, h * 0.42, (s * d) / 2, 1.2, h * 0.62, 0.12)
    }
    M.set('wood', [0.6, 0.5, 0.42])
    for (let i = 0; i <= n; i++)
      for (const s of [1, -1]) M.box(-w / 2 + (w * i) / n, h / 2, s * (d / 2 + 0.05), 0.2, h, 0.2)
    const rh = d * 0.3,
      e = 0.8,
      t = 0.65 + 0.55 * r(),
      tint = r() < 0.12 ? [t * 1.25, t * 1.0, t * 0.8] : [t, t * 1.0, t * 1.03]
    M.set('tile', tint)
    const Z = d / 2 + e,
      X = w / 2 + 0.5
    for (const s of [1, -1]) {
      const N = 4,
        id = []
      for (let j = 0; j <= N; j++)
        for (const i of [0, 1, 2]) {
          const k = j / N,
            sx = (i - 1) * s
          id.push(
            M.v(
              sx * X,
              h + rh * (0.6 * k + 0.4 * k * k) - 0.15 + (i != 1 ? 0.12 : 0),
              s * Z * (1 - k),
              0,
              0.86,
              s * 0.5,
              i * X,
              k * Z,
              1,
            ),
          )
        }
      for (let j = 0; j < N; j++)
        for (let i = 0; i < 2; i++) {
          const a = j * 3 + i
          M.i.push(id[a], id[a + 1], id[a + 3], id[a + 1], id[a + 4], id[a + 3])
        }
    }
    M.set('plaster', [g * 0.7, g * 0.68, g * 0.62], 0.8)
    for (const s of [1, -1])
      for (const z of [1, -1]) {
        const a = [(s * w) / 2, h, (-z * d) / 2],
          b = [(s * w) / 2, h, (z * d) / 2],
          c = [(s * w) / 2, h + rh, 0]
        M.quad(s * z < 0 ? a : b, s * z < 0 ? b : a, c, c)
      }
    M.set('tile', [0.7, 0.7, 0.7])
    M.box(0, h + rh + 0.05, 0, w + 1.1, 0.42, 0.36)
  }
  for (let gx = -9; gx <= 9; gx++)
    for (let gz = 0; gz < 12; gz++) {
      const bx = gx * 39 + (gx > 0 ? 4 : gx < 0 ? -4 : 0),
        bz = -34 - gz * 33
      if (gx == 0 && gz < 9) continue
      if (
        (Math.abs(bx + 78) < 30 && Math.abs(bz + 230) < 30) ||
        (Math.abs(bx - 120) < 24 && Math.abs(bz + 300) < 24)
      )
        continue
      const a = (r() - 0.5) * 0.05
      for (let k = 0; k < 2; k++) {
        const h = 3.1 + r() * 1.1 + (r() < 0.14 ? 3 : 0),
          w = 11 + r() * 9,
          d = 7 + r() * 3
        house(
          bx - 9 + k * 18 + (r() - 0.5) * 2,
          bz - 7 + (r() - 0.5) * 2,
          Math.min(w, 17),
          d,
          h,
          a,
          r() < 0.1,
        )
        if (r() < 0.85)
          house(
            bx - 9 + k * 18 + (r() - 0.5) * 2,
            bz + 8 + (r() - 0.5) * 2,
            Math.min(w, 17),
            d * 0.85,
            h * 0.85,
            a + (r() < 0.3 ? Math.PI / 2 : 0),
            false,
          )
      }
    }
  // drum tower and pagoda as landmarks
  M.at(-78, 0, -230)
  M.set('brick', [1, 1, 1])
  M.box(0, 6.5, 0, 40, 13, 28, { taper: [1.4, 1.4], aoB: 0.5 })
  M.at(-78, 13, -230)
  hall(M, { w: 30, d: 18, h: 6, cols: 7, rowsD: 4, wallIn: 1.4 })
  M.at(-78, 19.8, -230)
  roof(M, { hw: 18.5, hd: 12.5, rh: 3, rl: 12, top: 6, lift: 1.1, step: 0.45, seg: 5 })
  M.at(-78, 22.4, -230)
  hall(M, { w: 24, d: 13, h: 4.5, cols: 7, rowsD: 3, wallIn: 0.4 })
  M.at(-78, 27.7, -230)
  roof(M, { hw: 15.5, hd: 9.6, rh: 6.4, rl: 8, lift: 1.2, step: 0.45, seg: 5 })
  for (let i = 0, y = 0; i < 9; i++) {
    const s = 8.6 - i * 0.55,
      h = 4.6 - i * 0.16
    M.at(120, y, -300)
    M.set('plaster', [1.0, 0.86, 0.7], 0.95)
    const n = 8
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + Math.PI / 8,
        b = a + (Math.PI * 2) / n,
        P = (t, R, yy) => [Math.cos(-t) * R, yy, Math.sin(-t) * R]
      M.set('plaster', [1.0, 0.86, 0.7], 0.95)
      M.quad(P(a, s, 0), P(b, s, 0), P(b, s, h), P(a, s, h), { ao: [0.8, 0.8, 0.45, 0.45] })
      M.set('char', [0.4, 0.35, 0.3], 0.3)
      const m = (a + b) / 2,
        cx = Math.cos(-m) * (s * 0.925),
        cz = Math.sin(-m) * (s * 0.925)
      M.box(cx, h * 0.42, cz, 1.1, h * 0.55, 1.1)
      M.set('tile', [0.75, 0.75, 0.78])
      const R = s + 1.9
      M.quad(P(a, R, h - 0.1 + 0.35), P(b, R, h - 0.1 + 0.35), P(b, s * 0.9, h + 1.0), P(a, s * 0.9, h + 1.0))
      M.set('wood', [0.5, 0.45, 0.4], 0.4)
      M.quad(P(b, R, h + 0.15), P(a, R, h + 0.15), P(a, s, h - 0.5), P(b, s, h - 0.5))
    }
    y += h + 0.3
    if (i == 8) {
      M.at(120, y, -300)
      M.set('stone', [0.4, 0.36, 0.3])
      M.rod([0, 0, 0], [0, 9, 0], 0.5, 0.05, 8)
      for (let k = 0; k < 5; k++)
        M.rod([0, 2 + k * 1.1, 0], [0, 2.35 + k * 1.1, 0], 1.1 - k * 0.16, 1.1 - k * 0.16, 10, { cap: true })
    }
  }
  M.at()
  return M
}
export function buildSiegeTower() {
  const M = new Mesher(),
    r = rng(5)
  const H = 16.5,
    w = 3.3,
    d = 3.7
  const wood = () => {
    const g = 0.72 + 0.4 * r()
    M.set('wood', [g * 1.15, g * 0.95, g * 0.75])
  }
  for (const x of [-w, w])
    for (const z of [-d, d]) {
      wood()
      M.rod([x, 1, z], [x * 0.86, H, z * 0.86], 0.22, 0.17, 8)
    }
  for (let k = 0; k < 6; k++) {
    const y = 1.4 + k * 2.95,
      f = 1 - (0.14 * y) / H
    for (const s of [1, -1]) {
      wood()
      M.box(0, y, s * d * f, w * 2 * f, 0.28, 0.26)
      wood()
      M.box(s * w * f, y, 0, 0.26, 0.28, d * 2 * f)
      if (k < 5) {
        const y2 = y + 2.95,
          f2 = 1 - (0.14 * y2) / H
        wood()
        M.rod([-w * f * s, y, s * d * f], [w * f2 * s, y2, s * d * f2], 0.09, 0.09, 6)
        wood()
        M.rod([s * w * f, y, -d * f], [s * w * f2, y2, d * f2], 0.09, 0.09, 6)
      }
    }
    for (let i = 0; i < 9; i++) {
      wood()
      M.box(-w * f + (w * 2 * f * (i + 0.5)) / 9, y + 0.18, 0, (w * 2 * f) / 9 - 0.03, 0.07, d * 2 * f)
    }
  }
  // raw-hide and plank cladding on the front (-z) and sides
  for (let k = 0; k < 4; k++)
    for (const s of [0, 1, 2]) {
      const y = 3 + k * 2.95,
        f = 1 - (0.14 * y) / H
      const n = s == 0 ? 10 : 11,
        L = (s == 0 ? w : d) * 2 * f
      for (let i = 0; i < n; i++) {
        if (r() < 0.1) continue
        wood()
        const t = -L / 2 + (L * (i + 0.5)) / n,
          hh = 2.7 + r() * 0.35
        if (s == 0) M.box(t, y + 1.3, -d * f - 0.16, L / n - 0.03, hh, 0.09)
        else M.box((s == 1 ? 1 : -1) * (w * f + 0.16), y + 1.3, t, 0.09, hh, L / n - 0.03)
      }
    }
  for (let i = 0; i < 9; i++) {
    wood()
    M.box(-2.6 + i * 0.65, H + 0.75, -d * 0.86 - 0.1, 0.6, 1.5 + r() * 0.15, 0.1)
    wood()
    M.box(-2.6 + i * 0.65, H + 0.55, d * 0.86, 0.6, 1.0, 0.1)
  }
  for (const s of [1, -1])
    for (let i = 0; i < 9; i++) {
      wood()
      M.box(s * 2.95, H + 0.65, -2.8 + i * 0.7, 0.1, 1.3 + r() * 0.2, 0.64)
    }
  wood()
  for (let i = 0; i < 7; i++) {
    wood()
    M.box(-1.8 + i * 0.6, H - 0.7, -d * 0.86 - 2.0, 0.55, 0.12, 4.2)
  } // drawbridge laid toward the wall
  for (const s of [1, -1])
    for (const z of [-2.7, 2.7]) {
      M.set('wood', [0.7, 0.6, 0.5])
      M.rod([s * 3.5, 1, z], [s * 3.95, 1, z], 1.05, 1.05, 16, { cap: true })
      M.rod([s * 3.95, 1, z], [s * 3.5, 1, z], 1.05, 1.05, 16, { cap: true })
      M.set('stone', [0.3, 0.28, 0.26])
      M.rod([s * 3.4, 1, z], [s * 4.15, 1, z], 0.2, 0.2, 8, { cap: true })
    }
  for (let i = 0; i < 14; i++) {
    wood()
    M.box(0, 1.6 + i * 1.05, d * 0.7, 0.9, 0.08, 0.1)
  }
  for (const s of [1, -1]) {
    wood()
    M.box(s * 0.45, 8.6, d * 0.7, 0.09, 15, 0.12)
  }
  return M
}
export function buildLadder() {
  const M = new Mesher()
  M.set('wood', [1.05, 0.9, 0.72])
  for (const s of [1, -1]) M.rod([s * 0.3, 0, 0], [s * 0.26, 14.6, 0], 0.055, 0.045, 6)
  for (let i = 0; i < 40; i++) M.rod([-0.3, 0.35 + i * 0.36, 0], [0.3, 0.35 + i * 0.36, 0], 0.022, 0.022, 5)
  M.set('stone', [0.3, 0.3, 0.3])
  for (const s of [1, -1]) M.rod([s * 0.26, 14.5, 0], [s * 0.26, 14.2, -0.55], 0.03, 0.02, 5)
  return M
}
export function buildTrebuchet() {
  const M = new Mesher(),
    r = rng(9)
  const wood = () => {
    const g = 0.75 + 0.35 * r()
    M.set('wood', [g * 1.1, g * 0.92, g * 0.74])
  }
  for (const s of [1, -1]) {
    wood()
    M.box(s * 1.5, 0.35, 0, 0.35, 0.4, 6)
    for (const z of [-2.3, 2.3]) {
      wood()
      M.rod([s * 1.5, 0.4, z], [s * 1.15, 5, 0], 0.16, 0.13, 8)
    }
    wood()
    M.box(s * 1.35, 1.9, 0, 0.18, 0.22, 3.6)
  }
  wood()
  M.box(0, 0.35, 2.6, 3.4, 0.35, 0.3)
  M.box(0, 0.35, -2.6, 3.4, 0.35, 0.3)
  M.rod([-1.6, 5, 0], [1.6, 5, 0], 0.17, 0.17, 8, { cap: true })
  for (let i = 0; i < 4; i++) {
    M.set('stone', [0.35, 0.33, 0.3])
    const a = i * 1.7
    M.rod([-3.2 - i * 0.3, 0.25, 2 + i * 0.5], [-3.2 - i * 0.3, 0.7, 2 + i * 0.5], 0.38, 0.3, 7, {
      cap: true,
    })
  }
  return M
}
export function buildArm() {
  const M = new Mesher()
  M.set('wood', [1, 0.85, 0.66])
  M.rod([0, 0, -6.4], [0, 0, 2.6], 0.09, 0.17, 8)
  M.set('cloth', [0.5, 0.42, 0.3])
  M.rod([0, -0.1, -6.6], [0, -0.35, -7.2], 0.32, 0.22, 8, { cap: true })
  M.set('char', [0.8, 0.7, 0.55])
  for (let i = 0; i < 14; i++)
    M.rod(
      [((i % 7) - 3) * 0.1, 0, 2.5],
      [((i % 7) - 3) * 0.2, -1.0, 2.75 + (i > 6 ? 0.12 : 0)],
      0.01,
      0.01,
      4,
    )
  return M
}

// ---------------------------------------------------------------- shader for everything above
const SC = [1 / 1.9, 1 / 3.6, 1 / 2.2, 1 / 2.0, 1 / 1.6, 1 / 3.0, 1 / 0.8, 1 / 2.4, 1 / 2.4, 1 / 1.6, 1 / 2.4]
const ARR = [0, 1, 2, 3, 4, 5, 6, 7, 7, 3, 3]
export function archMaterial(model = null) {
  const nA = attribute('nrm', 'vec4'),
    cA = attribute('col', 'vec4'),
    tA = attribute('tuv', 'vec2')
  const wp = model ? model.mul(vec4(positionLocal, 1)).xyz : positionLocal
  const wn = model ? normalize(model.mul(vec4(nA.xyz, 0)).xyz) : nA.xyz
  const P = varying(wp),
    N0 = varying(wn),
    lp = varying(positionLocal),
    ln = varying(nA.xyz),
    col = varying(cA),
    tuv = varying(tA),
    ao0 = varying(nA.w)
  const frag = () => {
    const id = col.w.mul(255).sub(2).div(20).add(0.5).floor().toVar()
    const is = (k) => step(abs(id.sub(k)), 0.5)
    const pick = (a) => {
      let v = float(0)
      a.forEach((x, i) => {
        v = v.add(is(i).mul(x))
      })
      return v
    }
    const nL = normalize(ln).toVar(),
      gN = normalize(N0).toVar()
    const layer = pick(ARR).add(0.5).floor().toInt(),
      scale = pick(SC)
    const s = layered(lp, nL, layer, scale, { bump: 1.05 })
    let n = s.n.toVar()
    let a = s.a.mul(col.rgb.mul(255 / 160)).toVar(),
      r = s.r.toVar(),
      ao = ao0.toVar()
    const big = noise(P.xz.mul(0.013).add(P.y.mul(0.017))).toVar(),
      mid = noise(vec2(P.x.add(P.z), P.y).mul(0.11)).toVar(),
      streak = noise(vec2(P.x.add(P.z.mul(1.3)).mul(0.42), P.y.mul(0.03))).toVar()
    // --- brick: colour patches, rain streaks, soot, damp foot with moss, salt bloom
    const br = is(0),
      st = is(7)
    const vert = smoothstep(0.6, 0.2, abs(nL.y))
    const y = P.y
    const cellx = floor(P.x.add(P.z).mul((1.9 / 1.9) * 1.02)),
      celly = floor(P.y.mul(3.9))
    let w = a.mul(mix(vec3(0.8, 0.86, 0.93), vec3(1.22, 1.1, 0.92), big.r)).mul(mix(0.66, 1.26, mid.r))
    w = mix(
      w,
      w.mul(vec3(0.42, 0.41, 0.4)),
      smoothstep(0.5, 0.82, streak.r)
        .mul(smoothstep(1, 11, y))
        .mul(0.85)
        .mul(vert),
    )
    const rep = fract(
      sin(
        floor(P.x.add(P.z).div(7.3))
          .mul(12.7)
          .add(floor(P.y.div(3.1).add(floor(P.x.add(P.z).div(7.3)).mul(0.37))).mul(78.2)),
      ).mul(4375.5),
    )
    w = w.mul(mix(vec3(0.8, 0.82, 0.85), vec3(1.14, 1.09, 1.0), rep))
    w = mix(w, vec3(0.36, 0.34, 0.31), smoothstep(0.35, 1.0, mid.b.mul(streak.r).mul(1.6)).mul(0.22))
    const foot = smoothstep(2.6, 0.0, y.add(mid.r.mul(2.6)).sub(1))
    w = mix(w, mix(vec3(0.12, 0.105, 0.082), vec3(0.105, 0.112, 0.068), mid.g), foot.mul(0.6))
    w = mix(w, vec3(0.16, 0.19, 0.09), smoothstep(0.75, 1.15, mid.g.mul(streak.g).mul(1.5)).mul(0.16))
    // battle damage: hashed shot craters with soot halo, long settling cracks, plus paving joints on the wall walk
    const hx = P.x.add(P.z.mul(0.83))
    const cu = vec2(hx.div(8.7), P.y.sub(1.5).div(4.6)).toVar(),
      ci = floor(cu),
      h0 = fract(sin(dot(ci, vec2(127.1, 311.7))).mul(43758.5)).toVar(),
      h1 = fract(h0.mul(91.7)),
      h2 = fract(h0.mul(417.3))
    const cd = cu
      .sub(ci)
      .sub(vec2(h1.mul(0.5).add(0.25), h2.mul(0.4).add(0.3)))
      .mul(vec2(8.7, 4.6))
      .toVar()
    const rr = mix(0.35, 1.05, fract(h0.mul(53.1))),
      cl = length(cd)
        .add(mid.b.sub(0.5).mul(0.9))
        .add(noise(vec2(hx, P.y).mul(0.9)).r.sub(0.5).mul(0.75))
        .toVar()
    const pit = step(0.7, h0).mul(vert).mul(br).toVar()
    const hole = smoothstep(rr, rr.mul(0.55), cl).mul(pit).toVar()
    w = mix(
      w,
      w.mul(vec3(0.3, 0.28, 0.27)),
      smoothstep(rr.mul(3.4), rr.mul(0.8), cl.sub(max(cd.y, 0).mul(0.55)))
        .mul(pit)
        .mul(0.8),
    )
    w = mix(w, vec3(0.105, 0.092, 0.078).mul(mix(0.45, 1.1, fine2(P))), hole)
    const cn = noise(vec2(hx.mul(0.021), P.y.mul(0.033))).r,
      cm = noise(vec2(hx.mul(0.008), P.y.mul(0.011)).add(0.3)).r
    const crack = smoothstep(0.0085, 0.0015, abs(cn.sub(0.5)).add(mid.b.sub(0.5).mul(0.006)))
      .mul(smoothstep(0.45, 0.62, cm))
      .mul(vert)
      .mul(br)
      .toVar()
    w = mix(w, vec3(0.018, 0.016, 0.014), crack.mul(0.55))
    const gs = smoothstep(63, 72, U.time)
      .mul(smoothstep(6.5, 1.5, abs(P.x).sub(P.y.sub(6).max(0).mul(0.12))))
      .mul(smoothstep(5.2, 8, P.y))
      .mul(smoothstep(15.5, 9, P.y))
      .mul(step(4, P.z))
      .mul(br.add(st).min(1))
    w = mix(w, w.mul(0.14), gs.mul(0.85).mul(mix(0.6, 1.1, streak.r)))
    const walk = st
      .mul(smoothstep(0.9, 0.97, nL.y))
      .mul(step(11, P.y))
      .toVar()
    {
      const pq = vec2(P.x.div(0.62).add(mod(floor(P.z.div(0.31)), 2).mul(0.5)), P.z.div(0.31)),
        pf = abs(fract(pq).sub(0.5)),
        pi2 = floor(pq),
        ph = fract(sin(dot(pi2, vec2(12.98, 78.23))).mul(43758.5)),
        fw = fwidth(pq.y)
      const jt = max(smoothstep(0.465, 0.495, pf.x), smoothstep(0.43, 0.485, pf.y)).mul(
        smoothstep(0.7, 0.2, fw),
      )
      const pv = vec3(0.125, 0.118, 0.108)
        .mul(mix(0.72, 1.22, ph))
        .mul(mix(0.65, 1.2, mid.r))
        .mul(mix(0.75, 1.15, s.a.g.mul(2.2).min(1)))
      w = mix(w, mix(pv, vec3(0.045, 0.04, 0.034), jt.mul(0.85)), walk)
    }
    n.assign(
      normalize(
        n.add(
          vec3(cd.x.div(rr), cd.y.div(rr), 0)
            .mul(hole.mul(smoothstep(0.1, 0.9, cl.div(rr))))
            .mul(1.1),
        ),
      ),
    )
    ao.mulAssign(mix(1, 0.55, hole).mul(mix(1, 0.4, crack)))
    a.assign(mix(a, w, max(br, max(st.mul(0.75), walk))))
    r.assign(mix(r, mix(0.62, 0.95, s.r), max(br, st)))
    // --- glazed/plain barrel tile: rows from uv, with lichen
    const ti = is(8)
    const barrel = step(tuv.x, -90)
    const u = fract(tuv.x.div(0.27)).sub(0.5),
      aaU = fwidth(tuv.x.div(0.27))
    const v = fract(tuv.y.div(0.33)),
      aaV = fwidth(tuv.y.div(0.33))
    const kU = smoothstep(0.9, 0.25, aaU).mul(float(1).sub(barrel)),
      kV = smoothstep(0.9, 0.25, aaV)
    const lic = noise(P.xz.mul(0.31)).toVar()
    let ta = mix(vec3(0.105, 0.112, 0.125), vec3(0.175, 0.172, 0.165), lic.r).mul(col.rgb.mul(255 / 160))
    ta = mix(ta, vec3(0.2, 0.185, 0.11), smoothstep(0.62, 0.9, lic.g.mul(lic.a.add(0.4))).mul(0.55))
    ta = ta
      .mul(mix(0.92, smoothstep(0.0, 0.16, v).mul(0.55).add(0.5), kV))
      .mul(mix(0.66, smoothstep(0.5, 0.28, abs(u)).mul(0.7).add(0.35), kU))
    a.assign(mix(a, ta, ti))
    r.assign(mix(r, mix(0.5, 0.72, lic.r), ti))
    const along = normalize(T.cross(gN, vec3(0, 1, 0)).add(vec3(1e-4, 0, 0)))
    n.assign(mix(n, normalize(gN.add(along.mul(sin(u.mul(6.283)).mul(-0.55).mul(kU)))), ti))
    // --- painted timber: green/blue beam paint, worn red
    const gr = is(9)
    a.assign(
      mix(
        a,
        mix(vec3(0.06, 0.16, 0.15), vec3(0.1, 0.13, 0.24), step(0.5, fract(P.x.add(P.z).mul(0.7))))
          .mul(s.a.mul(2.4).add(0.2))
          .mul(col.rgb.mul(255 / 160)),
        gr,
      ),
    )
    const re = is(4)
    a.assign(
      mix(
        a,
        mix(
          a.mul(vec3(0.62, 0.36, 0.32)),
          vec3(0.2, 0.16, 0.13),
          smoothstep(0.55, 0.85, mid.g.mul(1.05)).mul(0.7),
        ),
        re,
      ),
    )
    a.assign(mix(a, vec3(0.03, 0.026, 0.024).mul(col.rgb.mul(255 / 160)), is(10)))
    const pl = is(5)
    a.assign(mix(a, a.mul(mix(vec3(0.55, 0.5, 0.44), vec3(1), smoothstep(0.25, 0.7, streak.r))), pl))
    const sh = sunShade(P, gN, { live: !model || true })
    const aoT = ao.mul(mix(0.82, 1, smoothstep(0.0, 1.6, y)))
    const c = shade({ p: P, n, a, r: clamp(r, 0.25, 1), ao: aoT, sh })
    return finish(c, P)
  }
  return mat(clip(wp), frag, { side: THREE.DoubleSide })
}
export const archDepth = (model = null) =>
  depthMat(clip(model ? model.mul(vec4(positionLocal, 1)).xyz : positionLocal))

// carved gate plaque and the lacquered board under the tower eave
export async function namePlates() {
  const t = await tex('assets/plaque.webp', { clamp: true, aniso: 4 })
  const p = [],
    u = [],
    id = []
  const add = (y, z, w, h, row) => {
    const b = p.length / 3
    p.push(-w / 2, y - h / 2, z, w / 2, y - h / 2, z, w / 2, y + h / 2, z, -w / 2, y + h / 2, z)
    const a = row * 0.5 + 0.005,
      c = a + 0.49
    u.push(0, c, 1, c, 1, a, 0, a)
    id.push(b, b + 1, b + 2, b, b + 2, b + 3)
  }
  add(9.55, 6.16, 4.0, 1.3, 0)
  add(WALL.gateH + 13.05, 1.07, 3.3, 1.25, 1)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2))
  g.setIndex(id)
  const P = varying(positionLocal),
    q = varying(attribute('uv', 'vec2'))
  return mesh(
    g,
    mat(clip(positionLocal), () => {
      const c = texture(t, q).toVar(),
        b = step(0.5, q.y)
      const a = mix(
        mix(vec3(0.05, 0.047, 0.046), vec3(0.032, 0.03, 0.036), b).mul(mix(0.6, 1.3, c.g)),
        mix(vec3(0.6, 0.44, 0.19), vec3(0.6, 0.42, 0.15), b),
        c.r.mul(0.92),
      )
      const n = vec3(0, 0.1, 0.995)
      return finish(
        shade({ p: P, n, a, r: mix(float(0.8), 0.45, b), sh: sunShade(P, n, { taps: 2 }), ao: float(0.8) }),
        P,
      )
    }),
    1,
  )
}
