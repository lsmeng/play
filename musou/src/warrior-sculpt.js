// All parts use metres. -Z is forward. A joint is baked into one draw per pass.
import { THREE as B } from './lib.js'
const { sin, cos, PI } = Math
export const vec = (...a) => new B.Vector3(...a),
  sides = [-1, 1]
export const gold = 0xe7b969,
  bronze = 0x99562b,
  steel = 0x394153,
  black = 0x241c21,
  hair = 0x20171a
export const skinMat = -1,
  hairMat = -2,
  eyeMat = -3
export function joint(parent, x = 0, y = 0, z = 0) {
  const b = new B.Group()
  parent?.add(b)
  b.position.set(x, y, z)
  b.v = []
  b.n = []
  b.c = []
  b.idx = []
  return b
}
export function add(b, geo, color, m = 0.1, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const c = new B.Color(color),
    base = b.v.length / 3
  if (rx) geo.rotateX(rx)
  if (rz) geo.rotateZ(rz)
  if (ry) geo.rotateY(ry)
  if (x || y || z) geo.translate(x, y, z)
  for (const n of geo.attributes.position.array) b.v.push(n)
  for (const n of geo.attributes.normal.array) b.n.push(n)
  const ix = geo.index.array
  for (let j = 0; j < ix.length; j++) b.idx.push(base + ix[j])
  for (let j = 0; j < geo.attributes.position.count; j++) b.c.push(c.r, c.g, c.b, m)
  geo.dispose()
}
export function ell(b, x, y, z, sx, sy, sz, c, m = 0, rx = 0, ry = 0, rz = 0) {
  const k = sx + sy + sz < 0.11 ? 7 : 16
  add(b, new B.SphereGeometry(1, k, k < 9 ? 5 : 11).scale(sx, sy, sz), c, m, x, y, z, rx, ry, rz)
}
export function rod(b, a, d, r, t, c, m = 0.1, k = 10) {
  const p = vec(...a),
    q = vec(...d),
    v = q.clone().sub(p),
    l = v.length()
  const g = new B.CylinderGeometry(t, r, l, k).applyQuaternion(
    new B.Quaternion().setFromUnitVectors(vec(0, 1, 0), v.normalize()),
  )
  p.lerp(q, 0.5)
  add(b, g, c, m, p.x, p.y, p.z)
}
export function line(b, points, r, c, m = 0.15) {
  const n = points.length
  stroke(b, points, [r, r], c, m, 1, r < 0.005 ? 5 : 7, n > 8 ? n - 1 : n * 2)
}
export function grid(nx, ny, point) {
  const a = [],
    idx = [],
    g = new B.BufferGeometry()
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      a.push(...point(i / nx, j / ny))
      if (i * j) {
        let k = i + j * (nx + 1)
        idx.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1)
      }
    }
  g.setAttribute('position', new B.Float32BufferAttribute(a, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
// Profile rings [height, radius X, radius Z, forward offset, horizontal offset]
export function shell(b, profile, c, m = 0.5, fold = 0, n = 32) {
  add(
    b,
    grid(n, profile.length - 1, (u, v) => {
      let [y, w, d, z = 0, x = 0] = profile[Math.round(v * (profile.length - 1))],
        a = u * PI * 2,
        r = 1 + fold * sin(9 * a + v * 0.9)
      return [x + sin(a) * w * r, y, z + cos(a) * d * r]
    }),
    c,
    m,
  )
}
export function band(b, y, w, d, h, c = gold, m = 0.9, z = 0, x = 0) {
  shell(
    b,
    [
      [y - h * 0.5, w * 0.965, d * 0.965, z, x],
      [y - h * 0.32, w, d, z, x],
      [y + h * 0.32, w, d, z, x],
      [y + h * 0.5, w * 0.965, d * 0.965, z, x],
    ],
    c,
    m,
    0,
    w < 0.06 ? 14 : w < 0.13 ? 22 : 32,
  )
}
export function crest(b, x, y, z, s) {
  for (let i = 0; i < 8; i++) {
    let a = (i * PI) / 4,
      r = s * (i % 2 ? 0.94 : 1.29)
    rod(
      b,
      [x + sin(a) * s * 0.35, y + cos(a) * s * 0.35, z],
      [x + sin(a) * r, y + cos(a) * r, z - 0.007],
      s * 0.24,
      0.001,
      i % 2 ? bronze : gold,
      0.93,
      6,
    )
  }
  for (let i = 0; i < 2; i++)
    add(b, new B.TorusGeometry(s * (0.59 + i * 0.15), s * 0.06, 6, 24), gold, 0.92, x, y, z - 0.015)
  ell(b, x, y, z, s * 0.57, s * 0.57, s * 0.23, steel, 0.9)
  ell(b, x, y, z - 0.012, s * 0.23, s * 0.32, s * 0.23, 0x1c9994, 0.8)
}
export function tiles(b, y, w, d, h, n, c, spread = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n
    const at = (u, v, r = 0) => {
      let t = a + ((u - 0.5) * 6) / n,
        l = spread * (1 - v) + r
      return [
        sin(t) * (w + l),
        y + h * (v - 0.5) + 0.008 * cos((u - 0.5) * PI * 2) * (v - 1),
        cos(t) * (d + l),
      ]
    }
    add(
      b,
      grid(3, 3, (u, v) => at(u, v, 0.009 * sin(v * 2.9))),
      i % 4 === 0 ? steel : c,
      0.78,
    )
    if (i % 2 === 0) ell(b, ...at(0.5, 0.36, 0.012), 0.007, 0.007, 0.007, gold, 0.8)
  }
}
// Optional per-vertex dye. Winding follows du cross dv.
export function patch(b, nx, ny, point, color, m, flip = false) {
  const from = b.c.length
  const g = grid(nx, ny, (u, v) => point(flip ? 1 - u : u, v))
  if (typeof color !== 'function') return add(b, g, color, m)
  add(b, g, 0, m)
  let k = from
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const c = color(flip ? 1 - i / nx : i / nx, j / ny)
      b.c[k] = c.r
      b.c[k + 1] = c.g
      b.c[k + 2] = c.b
      k += 4
    }
}

// Parallel transport a tapered cross section along a stroke. Also used for
// individual locks, rolled hems and finger bones. No caps on pointed ends.
export function stroke(b, pts, radii, color, m = 0.1, flat = 1, n = 7, steps = pts.length * 3) {
  const path = new B.CatmullRomCurve3(pts.map((p) => vec(...p)))
  const d = new B.Vector3(),
    p = new B.Vector3(),
    a = vec(1, 0, 0),
    f = new B.Vector3()
  const c = new B.Color(color),
    start = b.v.length / 3
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      h = t * (radii.length - 1),
      j = Math.min(radii.length - 2, Math.floor(h))
    const r = Math.max(0.00008, radii[j] + (radii[j + 1] - radii[j]) * (h - j))
    path.getPoint(t, p)
    path.getTangent(t, d)
    if (Math.abs(a.dot(d)) > 0.998) Math.abs(d.y) < 0.8 ? a.set(0, 1, 0) : a.set(1, 0, 0)
    a.addScaledVector(d, -d.dot(a)).normalize()
    f.crossVectors(d, a)
    for (let k = 0; k < n; k++) {
      const x = cos((k * PI * 2) / n),
        y = sin((k * PI * 2) / n),
        l = Math.hypot(x, y / flat)
      for (const axis of ['x', 'y', 'z']) {
        b.v.push(p[axis] + r * (a[axis] * x + f[axis] * y * flat))
        b.n.push((a[axis] * x + (f[axis] * y) / flat) / l)
      }
      b.c.push(c.r, c.g, c.b, m)
      if (i) {
        const u = start + i * n + k,
          v = start + i * n + ((k + 1) % n)
        b.idx.push(u - n, v - n, u, u, v - n, v)
      }
    }
  }
}
