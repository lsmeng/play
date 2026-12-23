// v5 gate: mesh writer shared by the pass gate and the timber outworks. Metres, +y up.
// attributes: position f3, nrm i8x4 (normal, ao), uv f2 (already in tiles), col u8x4 (tint/2, layer*16), fx u8x4 (cloth only: sway, tear, strip, phase)
import { THREE, rng, lerp, clamp01, sst, hash } from './lib.js'
export const LAY = { earth: 0, brick: 1, wood: 2, paint: 3, tile: 4, bark: 5, iron: 6, cloth: 7, hide: 8, rope: 9, end: 10, sack: 11 }
const SZ = [[3, 3], [1.5, 1.5], [1, 2], [1, 2], [1, 1], [1, 1], [0.6, 0.6], [1, 1], [1.6, 1.6], [0.2, 0.2], [1, 1], [0.6, 0.6]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = (a) => Math.hypot(a[0], a[1], a[2]),
  unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
// smooth value noise on the CPU, for lumps and bends
export const vn = (x, y = 0) => {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) * 2 - 1
}
export class Kit {
  constructor(seed = 1, cloth = false) {
    this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.f = cloth ? [] : null
    this.r = rng(seed); this.m = new THREE.Matrix4(); this.k = 0; this.lay = 2; this.t = [1, 1, 1]; this.ao = 1; this.fx = [0, 0, 0, 0]
  }
  set(lay, tint = 1, ao = 1) { this.lay = LAY[lay]; this.t = Array.isArray(tint) ? tint : [tint, tint, tint]; this.ao = ao; return this }
  // slightly different colour for every piece
  vary(lay, tint = 1, amt = 0.14, ao = 1) {
    const k = 1 + (this.r() * 2 - 1) * amt, w = (this.r() * 2 - 1) * amt * 0.4, b = Array.isArray(tint) ? tint : [tint, tint, tint]
    return this.set(lay, [b[0] * k * (1 + w), b[1] * k, b[2] * k * (1 - w)], ao)
  }
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    this.m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)); return this
  }
  frame(o, x, y, z) { this.m.set(x[0], y[0], z[0], o[0], x[1], y[1], z[1], o[1], x[2], y[2], z[2], o[2], 0, 0, 0, 1); return this }
  v(x, y, z, nx, ny, nz, u, w, ao = 1, lay = this.lay) {
    const e = this.m.elements, s = SZ[lay]
    this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14])
    const a = e[0] * nx + e[4] * ny + e[8] * nz, b = e[1] * nx + e[5] * ny + e[9] * nz, c = e[2] * nx + e[6] * ny + e[10] * nz, l = Math.hypot(a, b, c) || 1
    this.n.push((a / l) * 127, (b / l) * 127, (c / l) * 127, clamp01(ao * this.ao) * 127)
    this.u.push(u / s[0], w / s[1])
    const t = this.t; this.c.push(Math.min(255, t[0] * 127), Math.min(255, t[1] * 127), Math.min(255, t[2] * 127), lay * 16 + 8)
    if (this.f) this.f.push(this.fx[0] * 255, this.fx[1] * 255, this.fx[2] * 255, this.fx[3] * 255)
    return this.k++
  }
  tri(a, b, c) { this.i.push(a, b, c) }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d) }
  // box centred at x,y,z. bev > 0 rounds the edges (44 triangles), 0 = plain (12). open = list of faces to leave out (x+ x- y+ y- z+ z-)
  box(x, y, z, w, h, d, o = {}) {
    const s = [w / 2, h / 2, d / 2], b = Math.min(o.bev ?? 0, s[0] * 0.8, s[1] * 0.8, s[2] * 0.8), id = {}, c = [x, y, z], ou = this.r() * 3, ov = this.r() * 3,
      big = w >= h && w >= d ? 0 : h >= d ? 1 : 2, wood = this.lay === 2 || this.lay === 3, sk = o.jit ?? 0,
      J = Array.from({ length: 8 }, () => [0, 0, 0].map(() => (this.r() - 0.5) * sk))
    for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) {
      if (o.open?.includes('xyz'[ax] + (sg > 0 ? '+' : '-'))) continue
      const A = (ax + 1) % 3, B = (ax + 2) % 3, vA = big === A || (big !== B && s[A] > s[B]) ? 1 : 0
      const q = []
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = sg * s[ax]; p[A] = i * (s[A] - b); p[B] = j * (s[B] - b); n[ax] = sg
        const e = [0, 0, 0]; e[ax] = sg; e[A] = i; e[B] = j; const jj = J[(e[0] > 0) * 4 + (e[1] > 0) * 2 + (e[2] > 0)]
        let u = vA ? p[B] : p[A], v = vA ? p[A] : p[B], lay = this.lay
        if (!wood && ax !== 1) { u = ax === 0 ? p[2] : p[0]; v = p[1] }
        if (wood && ax === big) { lay = 10; u = u * 1.4 + 0.5 - ou; v = v * 1.4 + 0.5 - ov }
        const k = this.v(c[0] + p[0] + jj[0], c[1] + p[1] + jj[1], c[2] + p[2] + jj[2], ...n, u + ou, v + ov, 1, lay)
        q.push(k); id[ax + ':' + e] = k
      }
      sg > 0 ? this.quad(...q) : this.quad(q[3], q[2], q[1], q[0])
    }
    if (b > 0) {
      for (let ax = 0; ax < 3; ax++) { const A = (ax + 1) % 3, B = (ax + 2) % 3
        for (const i of [1, -1]) for (const j of [1, -1]) {
          const e = (t) => { const q = [0, 0, 0]; q[ax] = t; q[A] = i; q[B] = j; return q }
          const a = id[A + ':' + e(-1)], a2 = id[A + ':' + e(1)], c1 = id[B + ':' + e(-1)], c2 = id[B + ':' + e(1)]
          if (a !== undefined && c1 !== undefined) this.quad(a, a2, c2, c1) } }
      for (let q = 0; q < 8; q++) { const e = [q & 1 ? 1 : -1, q & 2 ? 1 : -1, q & 4 ? 1 : -1], a = id['0:' + e], b1 = id['1:' + e], c1 = id['2:' + e]; if (a !== undefined && b1 !== undefined && c1 !== undefined) this.tri(a, b1, c1) }
    }
    return this
  }
  // beam between two points, square section
  beam(a, b, w, h, o = {}) {
    const keep = this.m.clone(), z = unit(sub(b, a)), up = Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], x = unit(cross(up, z)), y = cross(z, x), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
    this.m.multiply(new THREE.Matrix4().set(x[0], y[0], z[0], c[0], x[1], y[1], z[1], c[1], x[2], y[2], z[2], c[2], 0, 0, 0, 1))
    this.box(0, 0, 0, w, h, len(sub(b, a)), o); this.m.copy(keep); return this
  }
  // round timber. o: seg, rings, wob (surface lumps), bend, cap 0/1/2 (none/end/both), tip (length of the sharpened point at b)
  rod(a, b, r0, r1 = r0, o = {}) {
    const S = o.seg ?? 9, L = len(sub(b, a)), R = o.rings ?? Math.max(1, Math.round(L / 0.8)), z = unit(sub(b, a)), up = Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = unit(cross(up, z)), y = cross(z, x),
      wob = o.wob ?? 0, sd = this.r() * 99, su = Math.max(1, Math.round((2 * Math.PI * r0) / SZ[this.lay][0])) * SZ[this.lay][0], ou = this.r(), ov = this.r() * 2, bend = o.bend ?? 0
    const ring = (t, r, nz = (r0 - r1) / L, lay = this.lay, wb = wob) => {
      const bx = bend * vn(t * L * 0.6, sd), by = bend * vn(t * L * 0.6 + 9, sd), c = add(add(add(a, z, t * L), x, bx), y, by), q = []
      for (let i = 0; i <= S; i++) { const g = (i / S) * 2 * Math.PI, C = Math.cos(g), D = Math.sin(g), rr = r * (1 + wb * vn(C * 1.6 + sd + t * L * 0.8, D * 1.6 + 5)), n = add([x[0] * C + y[0] * D, x[1] * C + y[1] * D, x[2] * C + y[2] * D], z, nz)
        q.push(this.v(...add(add(c, x, C * rr), y, D * rr), ...n, (i / S) * su + ou, t * L + ov, 1, lay)) }
      return q
    }
    const join = (p, q) => { for (let i = 0; i < S; i++) this.quad(p[i], p[i + 1], q[i + 1], q[i]) }
    const T = o.tip ? 1 - o.tip / L : 1; let pr = ring(0, r0)
    for (let j = 1; j <= R; j++) { const t = (j / R) * T, q = ring(t, lerp(r0, r1, t)); join(pr, q); pr = q }
    if (o.tip) { const t0 = this.t, l0 = this.lay; this.lay = 2; this.t = o.tipTint ?? [1.9, 1.7, 1.35]; const s = 3; let q0 = ring(T, lerp(r0, r1, T) * 1.0, 0.5, 2)
      for (let j = 1; j <= s; j++) { const f = j / s, q = ring(T + (1 - T) * f * 0.985, lerp(r0, r1, T) * (1 - f * 0.93), 0.45, 2, wob + 0.12 * (j < s)); join(q0, q); q0 = q } this.t = t0; this.lay = l0 }
    const cap = (t, r, s) => { const c = add(a, z, t * L), wb = wob, e = [z[0] * s, z[1] * s, z[2] * s], m = this.v(...add(c, z, s * r * 0.04), ...e, 0.5, 0.5, 1, 10), q = []
      for (let i = 0; i <= S; i++) { const g = (i / S) * 2 * Math.PI, C = Math.cos(g), D = Math.sin(g), rr = r * (1 + wb * vn(C * 1.6 + sd + t * L * 0.8, D * 1.6 + 5)); q.push(this.v(...add(add(c, x, C * rr), y, D * rr), ...e, 0.5 + C * 0.48, 0.5 + D * 0.48, 0.9, 10)) }
      for (let i = 0; i < S; i++) this.tri(m, q[i], q[i + 1]) }
    if (o.cap && !o.tip) cap(1, r1, 1); if (o.cap === 2 || (o.cap && o.tip)) cap(0, r0, -1)
    return this
  }
  tube(P, r, S = 5, o = {}) {
    const n = P.length, R = []; let l = 0, x = null, ov = this.r()
    for (let k = 0; k < n; k++) {
      const z = unit(sub(P[Math.min(n - 1, k + 1)], P[Math.max(0, k - 1)])); if (k) l += len(sub(P[k], P[k - 1]))
      x = x ? unit(sub(x, [z[0] * (x[0] * z[0] + x[1] * z[1] + x[2] * z[2]), z[1] * (x[0] * z[0] + x[1] * z[1] + x[2] * z[2]), z[2] * (x[0] * z[0] + x[1] * z[1] + x[2] * z[2])])) : unit(cross(Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], z))
      const y = cross(z, x), q = []
      for (let i = 0; i <= S; i++) { const g = (i / S) * 6.28319, C = Math.cos(g), D = Math.sin(g), nn = [x[0] * C + y[0] * D, x[1] * C + y[1] * D, x[2] * C + y[2] * D]; q.push(this.v(...add(P[k], nn, r), ...nn, (i / S) * (o.su ?? 0.2), l * (o.sv ?? 1) + ov)) }
      R.push(q)
    }
    for (let k = 1; k < n; k++) for (let i = 0; i < S; i++) this.quad(R[k - 1][i], R[k - 1][i + 1], R[k][i + 1], R[k][i])
    return this
  }
  // rope wound round an axis
  wrap(c, ax, r, turns = 3, rr = 0.022, o = {}) {
    const z = unit(ax), x = unit(cross(Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], z)), y = cross(z, x), N = Math.round(turns * (o.pts ?? 9)), P = [], sq = o.sq ?? 1, g0 = this.r() * 6
    for (let i = 0; i <= N; i++) { const g = g0 + (i / (o.pts ?? 9)) * 6.28319, k = (i / N - 0.5) * turns * rr * 2 + (this.r() - 0.5) * rr * 0.5, w = r * (1 + (this.r() - 0.5) * 0.05); P.push(add(add(add(c, z, k), x, Math.cos(g) * w), y, Math.sin(g) * w * sq)) }
    this.vary('rope', o.tint ?? 0.85, 0.15); return this.tube(P, rr, o.S ?? 4)
  }
  // surface from a function (s,t in 0..1) -> [x,y,z,u,v,ao]; normals by differences
  grid(nu, nv, f, flip = 1) {
    const q = [], e = 1e-3
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const s = i / nu, t = j / nv, a = f(s, t), s1 = s > 0.5 ? s - e : s + e, t1 = t > 0.5 ? t - e : t + e, b = f(s1, t), c = f(s, t1); let n = cross(sub(b, a), sub(c, a)); const k = flip * (s > 0.5 ? -1 : 1) * (t > 0.5 ? -1 : 1); n = unit([n[0] * k, n[1] * k, n[2] * k]); q.push(this.v(a[0], a[1], a[2], ...n, a[3], a[4], a[5] ?? 1)) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = q[j * (nu + 1) + i], b = a + 1, c = a + nu + 2, d = a + nu + 1; flip > 0 ? this.quad(a, b, c, d) : this.quad(d, c, b, a) }
    return this
  }
  // flat outline (x,y) pushed to thickness d along z, with soft edge
  plate(pts, d, o = {}) {
    const n = pts.length, sh = pts.map((p) => new THREE.Vector2(...p)); let F = THREE.ShapeUtils.triangulateShape(sh, [])
    const cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, b = o.bev ?? 0.03, ccw = THREE.ShapeUtils.area(sh) > 0 ? 1 : -1, R = {}
    const nor = pts.map((p, i) => { const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], x = c[0] - a[0], y = c[1] - a[1], l = Math.hypot(x, y) || 1; return [(y / l) * ccw, (-x / l) * ccw] })
    for (const s of [1, -1]) R[s] = pts.map((p, i) => this.v(p[0] - nor[i][0] * b, p[1] - nor[i][1] * b, (s * d) / 2, nor[i][0] * 0.3, nor[i][1] * 0.3, s, p[0], p[1]))
    const E = pts.map((p, i) => this.v(p[0], p[1], 0, nor[i][0], nor[i][1], 0, p[0], p[1] + d / 2))
    for (const [a, c, e] of F) { this.tri(R[1][a], R[1][c], R[1][e]); this.tri(R[-1][e], R[-1][c], R[-1][a]) }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.quad(R[1][i], E[i], E[j], R[1][j]); this.quad(E[i], R[-1][i], R[-1][j], E[j]) }
    return this
  }
  dome(c, ax, r, h = r * 0.7, S = 6) {
    const z = unit(ax), x = unit(cross(Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], z)), y = cross(z, x), t = this.v(...add(c, z, h), ...z, 0.1, 0.1), q = [], m = []
    for (let i = 0; i <= S; i++) { const g = (i / S) * 6.283, d = [x[0] * Math.cos(g) + y[0] * Math.sin(g), x[1] * Math.cos(g) + y[1] * Math.sin(g), x[2] * Math.cos(g) + y[2] * Math.sin(g)]; q.push(this.v(...add(c, d, r), ...add(d, z, 0.2), (i / S) * r * 6, 0)); m.push(this.v(...add(add(c, d, r * 0.72), z, h * 0.7), ...add(z, d, 0.8), (i / S) * r * 6, r)) }
    for (let i = 0; i < S; i++) { this.quad(q[i], q[i + 1], m[i + 1], m[i]); this.tri(m[i], m[i + 1], t) }
    return this
  }
  // courses of separate bricks on the local plane z = zf, facing +z
  bricks(x0, x1, y0, y1, zf, o = {}) {
    const bw = o.bw ?? 0.42, bh = o.bh ?? 0.17, g = o.gap ?? 0.012, bev = o.bev ?? 0.014, rows = Math.max(1, Math.round((y1 - y0) / bh)), h = (y1 - y0) / rows, r = this.r, z = typeof zf === 'function' ? zf : () => zf, base = o.tint ?? 1
    for (let j = 0; j < rows; j++) {
      const y = y0 + j * h; let x = x0 - (((o.row0 ?? 0) + j) % 2 ? bw / 2 : 0) - r() * 0.05
      while (x < x1 - 0.02) {
        const w = bw * (0.92 + r() * 0.16), a = Math.max(x, x0), b = Math.min(x + w, x1); x += w; if (b - a < 0.05) continue
        const mx = (a + b) / 2, my = y + h / 2; let A = a, B = b
        if (o.clip) { const c = o.clip(a, b, y, y + h); if (!c) continue; [A, B] = c; if (B - A < 0.05) continue }
        const lose = r() < (o.lose ?? 0.012), out = lose ? -0.06 - r() * 0.06 : (r() - 0.35) * (o.rough ?? 0.02) - (r() < 0.12 ? 0.02 : 0), T = this.tone(base, mx, my, o)
        this.t = T; const u = r() * 1.5, v = r() * 1.5, q = [], e = [], tl = (r() - 0.5) * 0.012
        for (const [i, k] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
          const px = (i ? B - g / 2 : A + g / 2), py = (k ? y + h - g / 2 : y + g / 2), zz = z(px, py), sx = i ? -1 : 1, sy = k ? -1 : 1
          q.push(this.v(px + sx * bev * (0.6 + r()), py + sy * bev * (0.6 + r()), zz + out + tl * sx, 0, 0, 1, u + px - A, v + py - y, 1)); e.push(this.v(px, py, zz + Math.min(out, 0) - 0.035, -sx * 0.7, -sy * 0.7, 0.45, u + px - A, v + py - y, 0.45))
        }
        this.quad(...q); for (let i = 0; i < 4; i++) this.quad(e[i], e[(i + 1) % 4], q[(i + 1) % 4], q[i])
      }
    }
    return this
  }
  tone(base, x, y, o) {
    const r = this.r, e = this.m.elements, wx = e[12] + e[0] * x, k = (0.82 + r() * 0.36) * (1 + 0.16 * vn(wx * 0.5 + 3, y * 0.6 + 7)), w = (r() - 0.5) * 0.16 + 0.07 * vn(wx * 0.3, y * 0.4 + 40)
    const b = Array.isArray(base) ? base : [base, base, base]; return [b[0] * k * (1 + w), b[1] * k, b[2] * k * (1 - w)]
  }
  merge(o) { const b = this.k; for (const k of ['p', 'n', 'u', 'c']) for (const x of o[k]) this[k].push(x); if (this.f) for (let i = 0; i < (o.f ? o.f.length : o.k * 4); i++) this.f.push(o.f ? o.f[i] : 0); for (const x of o.i) this.i.push(x + b); this.k += o.k; return this }
  get tris() { return this.i.length / 3 }
  geometry() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3))
    g.setAttribute('nrm', new THREE.BufferAttribute(new Int8Array(this.n), 4, true))
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2))
    g.setAttribute('col', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true))
    if (this.f) g.setAttribute('fx', new THREE.BufferAttribute(new Uint8Array(this.f), 4, true))
    g.setIndex(new THREE.BufferAttribute(this.k > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g
  }
}
export { rng, lerp, clamp01, sst }
