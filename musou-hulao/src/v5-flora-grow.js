// Plants grown in code: old scholar tree, arborvitae, dead tree, thorn shrub, grass tuft, clod of earth.
// Every maker returns { near, far, H, R }: two bags of plain arrays in metres, foot at the origin.
import { rng, sst } from './lib.js'
const TAU = Math.PI * 2, { sin, cos, min, max, abs, sqrt, hypot } = Math
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => hypot(a[0], a[1], a[2]), nor = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
const ball = (r) => { for (;;) { const v = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]; if (dot(v, v) < 1) return v } }
export const LAYER = { locust: 0, locust2: 1, thuja: 2, thuja2: 3, thorn: 4, twig: 5, tuft: 6, barkL: 7, barkT: 8, wood: 9, earth: 10, sod: 11 }
// part of the sheet each spray fills: u0 u1 v1
const CROP = [[0.17, 0.84, 0.995], [0.005, 0.8, 0.995], [0.13, 0.75, 0.78], [0.18, 0.88, 0.63], [0.01, 0.99, 0.99], [0.005, 0.995, 0.995], [0.01, 0.99, 0.84]]

export class Bag {
  constructor() { this.p = []; this.n = []; this.t = []; this.u = []; this.w = []; this.id = [] }
  get count() { return this.p.length / 3 }
  // position, normal, ao, tangent, uv, sway, flutter, phase, layer
  v(p, n, ao, t, u, v, sw, fl, ph, l) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2], ao); this.t.push(t[0], t[1], t[2], 0); this.u.push(u, v); this.w.push(sw, fl, ph, l / 255); return this.p.length / 3 - 1 }
  quad(a, b, c, d) { this.id.push(a, b, c, b, d, c) }
}

// ---- a limb: chain of { p, r }. shape(angle, i, node) scales the radius.
function tube(b, ch, { sides, layer, sway, ao = () => 1, shape, tile = 0.62, every = 1 }) {
  if (every > 1) ch = ch.filter((_, i) => i % every === 0 || i === ch.length - 1)
  const n = ch.length; if (n < 2) return
  const K = max(1, Math.round((TAU * ch[min(1, n - 1)].r) / tile)); let N, v = 0, prev = -1
  for (let i = 0; i < n; i++) {
    const c = ch[i], T = nor(sub(ch[min(n - 1, i + 1)].p, ch[max(0, i - 1)].p))
    if (!N) N = nor(cross(T, abs(T[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]))
    N = nor(add(N, T, -dot(N, T))); const B = cross(T, N), o = b.count, f = shape ? (a) => shape(a, i, c) : null, slope = (ch[max(0, i - 1)].r - ch[min(n - 1, i + 1)].r) / (len(sub(ch[min(n - 1, i + 1)].p, ch[max(0, i - 1)].p)) + 1e-6)
    if (i) v += len(sub(c.p, ch[i - 1].p)) / ((2 * TAU * max(c.r, 0.006)) / K)
    const sw = sway(c.p), A = ao(c.p)
    for (let s = 0; s <= sides; s++) {
      const a = ((s % sides) / sides) * TAU, d = add([N[0] * cos(a), N[1] * cos(a), N[2] * cos(a)], B, sin(a)), t = add([-N[0] * sin(a), -N[1] * sin(a), -N[2] * sin(a)], B, cos(a)); let k = 1, m = d, dark = 1
      if (f) { k = f(a); m = add(m, t, (-(f(a + 0.12) - f(a - 0.12)) / 0.24) / k); dark = cl(1.15 - (1 - k) * 1.9, 0.12, 1) }
      b.v(add(c.p, d, c.r * k), nor(add(m, T, cl(slope, -0.6, 0.6))), A * dark, t, (s / sides) * K, v, sw, 0, 0, layer.call ? layer(a, c) : layer)
    }
    if (prev >= 0) for (let s = 0; s < sides; s++) b.quad(prev + s, prev + s + 1, o + s, o + s + 1)
    prev = o
  }
  return { ring: prev, sides, end: ch[n - 1] }
}
// torn end: splinters round a sunk heart
function snap(b, e, r, sw, layer) {
  if (!e) return
  const { ring, sides, end } = e, o = b.count, T = end.dir, c = b.v(add(end.p, T, -end.r * 0.5), T, 0.18, [1, 0, 0], 0.5, 0.5, sw, 0, 0, layer)
  for (let s = 0; s <= sides; s++) { const q = (ring + (s % sides)) * 3, l = end.r * (0.25 + 2.4 * r() * r()), p = [b.p[q], b.p[q + 1], b.p[q + 2]], d = sub(end.p, p); b.v(add(add(p, T, s === sides ? 0 : l), d, 0.25), nor(add(T, d, 2)), 0.62, [1, 0, 0], s / sides, 0.1 + l, sw, 0, 0, layer) }
  // close the seam
  for (let k = 0; k < 3; k++) b.p[(o + 1 + sides) * 3 + k] = b.p[(o + 1) * 3 + k]
  for (let s = 0; s < sides; s++) { b.quad(ring + s, ring + s + 1, o + 1 + s, o + 2 + s); b.id.push(o + 1 + s, o + 2 + s, c) }
}
// ---- a spray: strip bent by its weight. S = width of the whole sheet in metres
function spray(b, p, d, face, S, layer, N, ao, sway, ph, seg = 2, sag = 0.12, fl = 1) {
  const [u0, u1, v1] = CROP[layer]; let s = cross(d, face); if (len(s) < 1e-3) s = cross(d, [0.3, 0.2, 1]); s = nor(s)
  let prev = -1
  for (let i = 0; i <= seg; i++) {
    const t = (i / seg) * v1, q = add(p, d, t * S); q[1] -= sag * S * t * t * (1 - abs(d[1]) * 0.6); const sw = sway(q), A = ao(q), a = b.v(add(q, s, (u0 - 0.5) * S), N, A, s, u0, t, sw, fl * (0.25 + 0.75 * t), ph, layer)
    b.v(add(q, s, (u1 - 0.5) * S), N, A, s, u1, t, sw, fl * (0.25 + 0.75 * t), ph, layer)
    if (prev >= 0) b.quad(prev, prev + 1, a, a + 1); prev = a
  }
}
const swayOf = (H, R) => (p) => cl((max(p[1], 0) / H) ** 1.7 * 0.55 + (hypot(p[0], p[2]) / R) * 0.45 * cl(p[1] / H))

// ---- bole that splits low into crooked limbs: nodes { p, up, still } for reach()
function frame(r, { fork, lean, W, n, tilt = 0.5, step = 0.27, wob = 0.17, el = [0.6, 1.0], kink = 0.22, rough = 0.5 }) {
  const L = [], main = [], m = max(4, Math.round((fork + 0.3) / 0.24)), a0 = r() * 9
  for (let i = 0; i <= m; i++) { const t = i / m; L.push({ p: [cos(lean) * t * t * tilt + sin(t * 4 + a0) * 0.09 * t, t * (fork + 0.3) - 0.3, sin(lean) * t * t * tilt + cos(t * 5 + a0) * 0.09 * t], up: i - 1, still: 1 }) }
  for (let k = 0; k < n; k++) {
    const az = lean + (k * TAU) / n + (r() - 0.5) * 0.9, e0 = k === n - 1 ? 1.25 : mix(el[0], el[1], r()), len0 = W * (0.5 + 0.35 * r()); let up = m - (k % 3 === 1 ? 1 : 0) - (k === n - 1 ? 0 : k % 2), d = [cos(az) * cos(e0), sin(e0), sin(az) * cos(e0)], bend = ball(r), q = L[up].p; const lay = r()
    for (let j = 0, c = Math.round(len0 / step); j < c; j++) { if (r() < kink) bend = ball(r); d = nor(add(add(add(d, bend, wob), ball(r), wob * rough), [0, 1, 0], j < c * 0.45 ? -0.07 : 0.1)); q = add(q, d, step); L.push({ p: q, up, still: j < 3, d, t: j / c, mf: mix(k === n - 1 ? 0.7 : 0.42 + 0.22 * lay, 0.09, (j / c) ** 0.7) }); up = L.length - 1 }
    main.push([L.length - Math.round(len0 / step), L.length, len0])
  }
  // side limbs: each leaves on the outside of a bend, half as thick as what carries it
  for (const [i0, i1, len0] of main) for (let i = i0 + 4 + ((r() * 3) | 0), side = r() < 0.5 ? 1 : -1; i < i1 - 2; i += 3 + ((r() * 3) | 0), side = -side) {
    const u = L[i], s = nor(cross(u.d, [0, 1, 0.01])), c = Math.round((len0 * (0.3 + 0.3 * r()) * (1.15 - u.t * 0.6)) / step); let up = i, q = u.p, d = nor(add(add(u.d, s, side * (0.8 + 0.5 * r())), [0, 1, 0], 0.1 + 0.5 * r())), bend = ball(r)
    for (let j = 0; j < c; j++) { if (r() < kink + 0.08) bend = ball(r); d = nor(add(add(add(d, bend, wob * 1.2), ball(r), wob * rough * 1.2), [0, 1, 0], 0.05)); q = add(q, d, step); L.push({ p: q, up, still: j < 1, d, t: 1, mf: mix(u.mf * (0.5 + 0.2 * r()), 0.055, (j / c) ** 0.8) }); up = L.length - 1 }
  }
  return L
}
// roots that grip the ground
function roots(b, r, R, layer, sway, n = 5) {
  const a0 = r() * TAU
  for (let k = 0; k < n; k++) {
    let a = a0 + (k / n) * TAU + (r() - 0.5) * 0.7; const far = R * 1.05 + 0.2 + 0.55 * r(), hi = R * 1.0 + 0.2 * r(), turn = (r() - 0.5) * 1.1, c = [], w = R * (0.42 + 0.2 * r())
    for (let i = 0; i <= 7; i++) { const t = i / 7, d = R * 0.3 + far * t, g = a + turn * t * t; c.push({ p: [cos(g) * d, hi * (1 - t) ** 2.3 + 0.03 * sin(i * 2 + k) - 0.24 * t * t, sin(g) * d], r: w * (1 - t) ** 0.7 + 0.018 }) }
    tube(b, c, { sides: 7, layer, sway, ao: (p) => cl(0.5 + p[1] * 1.6, 0.35, 0.85), tile: 0.45 })
  }
}
// ---- branches that reach for points in the crown (space colonisation)
function reach(r, trunk, att, { step = 0.26, sight = 3.2, kill = 0.42, lift = 0.12, wob = 0.16 }) {
  const N = trunk.map((q, i) => ({ ...q, i })), A = att.map((p) => ({ p, d: 1e9, n: -1 }))
  const near = (q) => { for (const a of A) { if (a.d < kill) continue; const d = len(sub(a.p, q.p)); if (d < a.d) { a.d = d; a.n = q.i } } }
  for (const q of N) if (!q.still) near(q)
  for (let it = 0; it < 120; it++) {
    const pull = new Map()
    for (const a of A) if (a.d >= kill && (a.d < sight || it < 14)) { const d = nor(sub(a.p, N[a.n].p)), q = pull.get(a.n); if (q) { q[0] += d[0]; q[1] += d[1]; q[2] += d[2] } else pull.set(a.n, d) }
    const born = []
    for (const [i, d] of pull) {
      const q = N[i], e = nor(add(add(nor(d), ball(r), wob), [0, 1, 0], lift)); if (q.kids?.some((k) => dot(k, e) > 0.94)) continue
      ;(q.kids ??= []).push(e); if (q.kids.length > 4) continue
      const m = { p: add(q.p, e, step * (0.85 + 0.3 * r())), up: i, i: N.length }; N.push(m); born.push(m)
    }
    if (!born.length || N.length > 2300) break
    for (const m of born) near(m)
  }
  return N
}
// radii from the twigs down, then chains that follow the thicker child
function limbs(N, tip, expo, base, slim = 0.0125, soft = 2) {
  for (const q of N) { q.s = 0; q.main = -1; q.L = 0 }
  for (let i = N.length - 1; i > 0; i--) { const q = N[i], u = N[q.up]; q.r = q.s ? q.s ** (1 / expo) : tip; u.s += q.r ** expo; u.L = max(u.L, q.L + len(sub(q.p, u.p))) }
  N[0].r = N[0].s ** (1 / expo); const r0 = N[0].r, k = base / r0; for (const q of N) q.r = max(tip * 0.7, q.r * mix(1, k, sst(tip * 1.5, r0, q.r)), (q.mf || 0) * base, tip * 0.7 + slim * q.L ** 1.1)
  for (let i = N.length - 1; i > 0; i--) { const q = N[i], u = N[q.up]; u.r = min(max(u.r, q.r * 1.015), base); if (u.main < 0 || N[u.main].r < q.r) u.main = i }
  for (let t = 0; t < soft; t++) { const s = N.map((q) => (q.up < 0 || q.main < 0 ? q.p : [0, 1, 2].map((k) => q.p[k] * 0.5 + (N[q.up].p[k] + N[q.main].p[k]) * 0.25))); N.forEach((q, i) => (q.p = s[i])) }
  const C = []; for (const q of N) if (q.up < 0 || N[q.up].main !== q.i) { const c = []; if (q.up >= 0) c.push({ p: N[q.up].p, r: min(N[q.up].r * 0.8, q.r * 1.45), on: N[q.up] }); for (let m = q; m; m = N[m.main]) c.push(m); C.push(c) }
  for (const c of C) for (let t = 0; t < (c[0].up < 0 ? 7 : 4); t++) { const s = c.map((q, i) => (i && i < c.length - 1 ? (c[i - 1].r + 2 * q.r + c[i + 1].r) / 4 : q.r)); c.forEach((q, i) => (q.r = s[i])) }
  for (const c of C) if (c[0].on) { c[0].r = min(c[0].r, c[0].on.r * 0.72); if (c[1]) c[1].r = min(c[1].r, c[0].on.r * 0.9) }
  return C
}
// the same limb with a ring every so often, so bends and lumps are round close up
function fine(c) {
  const o = []; let s = 0
  for (let i = 0; i < c.length - 1; i++) {
    const [a, b, d, e] = [c[max(0, i - 1)], c[i], c[i + 1], c[min(c.length - 1, i + 2)]], l = len(sub(d.p, b.p)), n = max(1, Math.round(l / cl(b.r * 0.75, 0.07, 0.3)))
    for (let j = 0; j < n; j++) { const t = j / n, h = (x, y, z, w) => 0.5 * (2 * y + (z - x) * t + (2 * x - 5 * y + 4 * z - w) * t * t + (3 * y - x - 3 * z + w) * t * t * t); o.push({ p: [0, 1, 2].map((k) => h(a.p[k], b.p[k], d.p[k], e.p[k])), r: mix(b.r, d.r, t), s: s + l * t }) }
    s += l
  }
  o.push({ ...c[c.length - 1], s }); return o
}
const sidesOf = (r) => (r > 0.2 ? 16 : r > 0.1 ? 11 : r > 0.05 ? 7 : r > 0.022 ? 5 : 3)

// ---- old scholar tree: short thick bole, forks low into crooked limbs, flat tiers of thinning yellow leaf
export function locust(seed, q = 1) {
  const r = rng(seed * 977 + 5), H = 8.4 + 2.2 * r(), W = H * (0.52 + 0.09 * r()), lean = r() * TAU, fork = H * (0.15 + 0.06 * r()), k = 13 + ((r() * 4) | 0), lobes = []
  for (let i = 0; i < k; i++) { const t = (i + 0.5) / k, a = lean + i * 2.39996 + (r() - 0.5) * 0.7, d = W * sqrt(1 - t * 0.88) * (0.5 + 0.42 * r()), y = mix(H * 0.36, H * 0.9, t ** 0.85) + (r() - 0.5) * 0.7, R = W * (0.21 + 0.13 * r()) * (1 - 0.2 * t); lobes.push({ c: [cos(a) * d + cos(lean) * 0.5, y, sin(a) * d + sin(lean) * 0.5], R, f: 0.4 + 0.18 * r(), bare: r() < 0.2 ? 0.9 : r() * 0.4 }) }
  const att = []; for (const l of lobes) for (let i = 0; i < 74; i++) { const v = nor(ball(r)), s = 0.3 + 0.7 * r() ** 0.5; att.push([l.c[0] + v[0] * s * l.R, l.c[1] + (v[1] * 0.85 + 0.15) * s * l.R * l.f, l.c[2] + v[2] * s * l.R]) }
  const trunk = frame(r, { fork, lean, W, n: 4 + ((r() * 2) | 0), tilt: 0.7 })
  const N = reach(r, trunk, att, { kill: 0.4 }), base = 0.4 + 0.11 * r(), C = limbs(N, 0.0095, 1.95, base), sway = swayOf(H, W * 1.3), near = new Bag(), far = new Bag()
  const mid = [cos(lean) * 0.4, H * 0.58, sin(lean) * 0.4], who = (p) => { let b = null, e = 1e9; for (const l of lobes) { const d = sub(p, l.c), m = hypot(d[0] / l.R, d[1] / (l.R * l.f), d[2] / l.R); if (m < e) { e = m; b = l } } return [b, e] }
  const ao = (p) => { const [l, e] = who(p), up = cl((p[1] - l.c[1]) / (l.R * l.f) * 0.5 + 0.55); return cl(0.3 + 0.7 * sst(0.1, 1.05, e) * (0.45 + 0.55 * up), 0.22, 1) }, wood = (p) => mix(0.92, 0.5, sst(H * 0.35, H * 0.6, p[1]))
  const g1 = r() * 9, g2 = r() * 9, bole = (a, i, c) => { const h = c.p[1], f = Math.exp(-max(h, 0) / 0.38); return 1 + f * (0.3 + 0.26 * cos(a * 5 + g1 + h)) + 0.09 * cos(a * 2 + g2 + h * 1.3) + 0.08 * cos(a * 3 - h * 2.1 + g1) + 0.045 * cos(a * 7 + h * 3.1) }
  roots(near, r, base, LAYER.barkL, sway); const lump = (a, i, c) => 1 + 0.08 * cos(a * 2 + g2 + c.s * 2) + 0.06 * cos(a * 3 + g1 - c.s * 3.1) + 0.05 * sin(c.s * 5.3 + a)
  for (const c of C) {
    const R = c[min(1, c.length - 1)].r, root = c[0].up === -1; for (let i = 0; i < c.length; i++) c[i].dir = nor(sub(c[min(c.length - 1, i + 1)].p, c[max(0, i - 1)].p))
    if (root) c[0] = { ...c[0], p: add(c[0].p, [0, -0.25, 0]) }
    tube(near, R > 0.055 ? fine(c) : c, { sides: root ? 24 : sidesOf(R), layer: LAYER.barkL, sway, ao: (p) => wood(p) * mix(0.5, 1, sst(-0.05, 0.5, p[1])), shape: root ? bole : R > 0.055 ? lump : null, tile: 0.55 })
    if (R > 0.02) tube(far, c, { sides: R > 0.15 ? 8 : R > 0.05 ? 4 : 3, layer: LAYER.barkL, sway, ao: wood, shape: root ? bole : null, tile: 0.55, every: R > 0.05 ? 2 : 3 })
  }
  let j = 0
  for (const n of N) {
    if (n.r > 0.027 || n.up < 0) continue
    const [l, e] = who(n.p), tip = n.main < 0, out = nor(add(add(nor(sub(n.p, l.c)), nor(sub(n.p, mid)), 0.45), [0, 1, 0], 0.4)), dir = nor(sub(n.p, N[n.up].p)), m = tip ? 4 : r() < 0.85 ? 1 : 0
    for (let i = 0; i < m; i++) {
      const bare = r() < l.bare * 0.55, layer = bare ? LAYER.twig : r() < 0.42 + l.bare * 0.4 ? LAYER.locust2 : LAYER.locust, d = nor(add(add(dir, ball(r), tip ? 0.75 : 1.15), out, 0.35)), S = (bare ? 0.75 : 0.62) * (0.8 + 0.5 * r()), face = nor(add(ball(r), [0, 1, 0], 0.9)), nn = nor(add(out, face, 0.45 * (dot(face, out) < 0 ? -1 : 1))), ph = r()
      if (r() < q) spray(near, n.p, d, face, S, layer, nn, ao, sway, ph, 2, 0.22)
      if (j++ % 3 === 0) spray(far, n.p, d, face, S * 1.62, layer, nn, ao, sway, ph, 1, 0.2)
    }
  }
  return { near, far, H, R: W }
}

// ---- arborvitae: dark upright flames packed on a hidden stem, a few dead spikes
export function thuja(seed, q = 1) {
  const r = rng(seed * 1511 + 11), H = 7.6 + 3.6 * r(), R = H * (0.17 + 0.045 * r()), lean = r() * TAU, bend = 0.25 + 0.4 * r(), sway = swayOf(H, R * 3), near = new Bag(), far = new Bag()
  const axis = (t) => [cos(lean) * bend * t * t + 0.07 * sin(t * 9 + seed), t * H, sin(lean) * bend * t * t + 0.07 * cos(t * 8 + seed)], low = 0.1 + 0.08 * r(), prof = (t) => { const s = cl((t - low) / (1 - low)); return R * min(1, 1.55 * s ** 0.5) * (1 - s ** 2.1) ** 0.75 }
  const g = r() * 9, bole = (a, i, c) => 1 + Math.exp(-max(c.p[1], 0) / 0.3) * (0.35 + 0.25 * cos(a * 4 + g)) + 0.1 * cos(a * 3 + c.p[1] * 1.7 + g) + 0.05 * cos(a * 7 + c.p[1] * 2.3)
  const stem = []; for (let i = 0; i <= 26; i++) { const t = i / 26; stem.push({ p: add(axis(t * 0.97), [0, i ? 0 : -0.3, 0]), r: mix(0.2 + H * 0.007, 0.02, t ** 0.8) }) }
  tube(near, stem, { sides: 14, layer: LAYER.barkT, sway, ao: (p) => mix(0.9, 0.4, sst(low * H * 0.8, low * H * 1.5, p[1])), shape: bole, tile: 0.5 }); tube(far, stem, { sides: 6, layer: LAYER.barkT, sway, ao: () => 0.6, tile: 0.5, every: 3 })
  roots(near, r, 0.2 + H * 0.007, LAYER.barkT, sway, 4)
  const n = 46, F = [], gap = Array.from({ length: 5 }, () => [low + (0.85 - low) * r(), r() * TAU, 0.05 + 0.06 * r(), 0.5 + 0.5 * r()]); for (let i = 0; i < n; i++) { const t = mix(low, 0.985, ((i + 0.5 * r()) / n) ** 0.92), a = i * 2.39996 + (r() - 0.5) * 0.9, out = r() < 0.2, w = prof(t) * (out ? 1.05 + 0.4 * r() : 0.6 + 0.5 * r()), top = t > 0.95; if (!top && gap.some(([y, b, dy, da]) => abs(t - y) < dy && abs(Math.atan2(sin(a - b), cos(a - b))) < da)) continue; const c = add(axis(t), [cos(a), 0, sin(a)], top ? 0.03 : w * 0.7), R1 = max(0.22, prof(t) * (out ? 0.24 : 0.36) * (0.75 + 0.5 * r())); F.push({ c, a, t, R: R1, Y: R1 * (1.5 + 1.3 * r()), brown: r() < 0.16 }) }
  const ao = (p) => { const t = p[1] / H, x = axis(cl(t)), d = hypot(p[0] - x[0], p[2] - x[2]) / (prof(cl(t, low + 0.03, 0.97)) + 0.1); return cl(0.16 + 0.84 * sst(0.42, 1.08, d) * (0.72 + 0.28 * t), 0.14, 1) }
  let j = 0
  for (const f of F) {
    const t0 = max(0.05, f.t - 0.1 - 0.05 * r()), s = axis(t0), c = []; for (let i = 0; i <= 5; i++) { const t = i / 5; c.push({ p: [mix(s[0], f.c[0], t ** 0.75), mix(s[1], f.c[1], t ** 1.5), mix(s[2], f.c[2], t ** 0.75)], r: mix(0.045, 0.012, t) }) }
    tube(near, c, { sides: 5, layer: LAYER.barkT, sway, ao: () => 0.4, tile: 0.3 })
    const m = Math.round(cl(f.R / 0.42, 0.45, 1.7) * 100 * mix(0.5, 1, sst(0.12, 0.34, f.t)))
    for (let i = 0; i < m; i++) {
      const y = mix(-0.75, 0.95, r()), a = r() < 0.72 ? f.a + (r() - 0.5) * 3.4 : r() * TAU, w = sqrt(1 - y * y * 0.98), o = [cos(a), 0, sin(a)], p = add([f.c[0], f.c[1] + y * f.Y - 0.18, f.c[2]], o, f.R * w * (0.5 + 0.3 * r())), d = nor(add(add([0, 1, 0], o, 0.2 + 0.95 * r()), ball(r), 0.42)), side = ball(r), face = nor(add(o, side, 0.75)), out = nor(add(add(o, [cos(f.a), 0, sin(f.a)], 0.7), [0, 1, 0], 0.25 + 0.5 * max(0, y))), nn = nor(add(out, face, 0.3)), S = 0.5 * (0.55 + 0.95 * r() ** 1.8), layer = f.brown && r() < 0.7 ? LAYER.thuja2 : r() < 0.2 ? LAYER.thuja2 : LAYER.thuja, ph = r()
      if (r() < q) spray(near, p, d, face, S, layer, nn, ao, sway, ph, 2, 0.1, 0.5)
      if (j++ % 6 === 0) spray(far, p, d, face, S * 2.1, layer, nn, ao, sway, ph, 1, 0, 0.5)
    }
  }
  for (let i = 0; i < 7; i++) { const t = 0.12 + 0.75 * r(), a = r() * TAU, s = axis(t), d = nor([cos(a), 0.7, sin(a)]), w = prof(t) * 1.25 + 0.3, c = []; for (let k = 0; k <= 4; k++) c.push({ p: add(add(s, d, (w * k) / 4), ball(r), 0.04), r: mix(0.03, 0.006, k / 4) }); tube(near, c, { sides: 4, layer: LAYER.wood, sway, tile: 0.3 }) }
  return { near, far, H, R }
}

// ---- dead tree: the same skeleton stripped, limbs broken off, bark left in patches on hollow silver wood
export function dead(seed, q = 1) {
  const r = rng(seed * 733 + 17), H = 6.4 + 2.6 * r(), W = H * (0.46 + 0.12 * r()), lean = r() * TAU, fork = H * (0.2 + 0.12 * r()), near = new Bag(), far = new Bag(), sway0 = swayOf(H * 1.6, H), sway = (p) => sway0(p) * 0.4, att = []
  for (let i = 0, k = 13; i < k; i++) { const t = (i + 0.5) / k, a = lean + i * 2.39996 + r(), d = W * sqrt(1 - t * 0.8) * (0.4 + 0.55 * r()), R = W * (0.24 + 0.14 * r()), c = [cos(a) * d, mix(H * 0.4, H * 0.92, t), sin(a) * d]; for (let j = 0; j < 34; j++) att.push(add(c, ball(r), R)) }
  const N = reach(r, frame(r, { fork, lean, W, n: 4 + ((r() * 2) | 0), tilt: 0.9, wob: 0.23, el: [0.5, 1.1], kink: 0.5, rough: 1.3 }), att, { step: 0.24, kill: 0.5, lift: 0.08, wob: 0.4 }), base = 0.33 + 0.12 * r(), C = limbs(N, 0.0095, 2.1, base, 0.0115, 1)
  // break: everything beyond the break is gone
  for (const c of C) { const R = c[min(1, c.length - 1)].r, root = c[0].up === -1, i = root ? c.findIndex((n) => n.r < base * (0.2 + 0.06 * r())) : R > 0.03 && c.length > 5 && r() < 0.36 ? Math.ceil(c.length * (0.35 + 0.5 * r())) : -1; if (i > 1) { c[i].cut = 1; c[i - 1].torn = 1 } }
  for (const n of N) if (n.up >= 0 && N[n.up].cut) n.cut = 1
  const g = r() * 9, ha = r() * TAU, h0 = 1 + 1.1 * r(), hh = min(0.4 + 0.5 * r(), fork * 0.28), hy = min(h0, fork - 0.6 - hh)
  const bole = (a, i, c) => { const h = c.p[1], f = Math.exp(-max(h, 0) / 0.4), da = Math.atan2(sin(a - ha), cos(a - ha)), hole = max(0, 1 - (da / 0.55) ** 2 - ((h - hy) / hh) ** 2); return 1 + f * (0.32 + 0.3 * cos(a * 4 + g + h * 0.7)) + 0.12 * cos(a * 3 + h * 1.4 + g) + 0.09 * cos(a * 5 - h * 2.2) + 0.05 * cos(a * 9 + h * 1.1) - 0.72 * sqrt(hole) }
  const bark = (a, c) => sin(a * 2 + g + c.p[1] * 1.9) + sin(c.p[1] * 3.1 - a + g * 2) + sin(c.p[0] * 2.3 + c.p[2] * 1.7) * 0.8 + 0.5 * sin(a * 7 + c.p[1] * 9) > 0.55 + 0.32 * c.p[1], skin = (a, c) => (bark(a, c) ? LAYER.barkL : LAYER.wood)
  const lump = (a, i, c) => 1 + 0.1 * cos(a * 2 + g + c.s * 2.3) + 0.08 * cos(a * 3 - c.s * 3.4) + 0.07 * sin(c.s * 6.1 + a + g) + (bark(a, c) ? 0.07 : 0), trunk = (a, i, c) => bole(a, i, c) + (bark(a, c) ? 0.05 : 0), foot = (p) => mix(0.45, 1, sst(-0.05, 0.6, p[1]))
  roots(near, r, base, LAYER.wood, sway, 5)
  for (let c of C) {
    c = c.filter((n) => !n.cut); if (c.length < 2) continue
    const R = c[1].r, root = c[0].up === -1; const w = R > 0.045 ? fine(c) : c, end = w[w.length - 1] = { ...w[w.length - 1] }; end.dir = nor(sub(end.p, w[max(0, w.length - 2)].p))
    const e = tube(near, w, { sides: root ? 26 : max(4, sidesOf(R)), layer: R > 0.045 ? skin : LAYER.wood, sway, ao: foot, shape: root ? trunk : R > 0.045 ? lump : null, tile: 0.45 }); if (end.torn) snap(near, e, r, sway(end.p), LAYER.wood)
    if (R > 0.012) tube(far, c, { sides: root ? 9 : R > 0.07 ? 6 : R > 0.03 ? 4 : 3, layer: LAYER.wood, sway, shape: root ? bole : null, tile: 0.45, every: 2 })
  }
  for (const n of N) {
    if (n.cut || n.torn || n.up < 0 || n.r > 0.03 || r() > (n.main < 0 ? 0.85 : 0.13)) continue
    const d = nor(add(add(nor(sub(n.p, N[n.up].p)), ball(r), 0.35), [0, 1, 0], 0.12)), f = ball(r), S = 0.5 + 0.55 * r(), ph = r(), nn = nor(add(d, f, 0.5))
    spray(near, n.p, d, f, S, LAYER.twig, nn, () => 0.9, sway, ph, 2, 0.05, 0.3); if (r() < 0.75) spray(far, n.p, d, f, S * 1.25, LAYER.twig, nn, () => 0.9, sway, ph, 1, 0, 0.3)
  }
  return { near, far, H, R: W }
}

// ---- thorn bush (wild jujube): a thicket of zigzag stems
export function thorn(seed, q = 1) {
  const r = rng(seed * 389 + 23), H = 1.1 + 0.6 * r(), W = 0.65 + 0.35 * r(), near = new Bag(), far = new Bag(), sway = (p) => cl((p[1] / H) * 0.5), ao = (p) => cl(0.24 + 0.8 * sst(0.05, 0.95, hypot(p[0] / W, p[1] / H, p[2] / W)), 0.2, 1), heads = []
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996 + r(), k = 0.25 + 0.75 * sqrt((i + 0.5) / 9), d = nor([cos(a) * k, 1.15 - 0.55 * k, sin(a) * k]), L = H * (0.6 + 0.35 * r()), c = []; let p = [cos(a) * 0.07, -0.08, sin(a) * 0.07], e = d
    for (let j = 0; j <= 5; j++) { c.push({ p, r: mix(0.017, 0.005, j / 5) }); e = nor(add(add(e, ball(r), 0.3), [0, 1, 0], 0.06)); p = add(p, e, L / 5); if (j > 0) heads.push([p, e]) }
    tube(near, c, { sides: 4, layer: LAYER.barkT, sway, ao, tile: 0.3 })
  }
  heads.forEach(([p, e], i) => { const m = r() < q ? 1 : 0; for (let j = 0; j < 1 + (i & 1); j++) { const d = nor(add(e, ball(r), 0.85)), f = nor(add(ball(r), [0, 1, 0], 0.6)), out = nor([p[0] / W, 0.55 + p[1] / H, p[2] / W]), S = 0.44 + 0.26 * r(), l = r() < 0.12 ? LAYER.twig : LAYER.thorn, ph = r(); if (m) spray(near, p, d, f, S, l, nor(add(out, f, 0.4)), ao, sway, ph, 2, 0.15); if ((i + j) % 3 === 0) spray(far, add(p, d, -0.12), d, f, S * 1.55, l, nor(add(out, f, 0.4)), ao, sway, ph, 1, 0.1) } })
  return { near, far, H, R: W }
}

// ---- a tuft of dry grass and a broken lump of loess, drawn once at one level
export function tuft(seed) {
  const r = rng(seed * 57 + 3), b = new Bag(), a0 = r() * TAU
  for (let i = 0; i < 3; i++) { const a = a0 + (i * TAU) / 6 + r() * 0.3, f = [cos(a), 0, sin(a)]; spray(b, [f[0] * 0.05, -0.03, f[2] * 0.05], nor([f[0] * 0.12, 1, f[2] * 0.12]), f, 1, LAYER.tuft, [0, 1, 0], (p) => cl(0.4 + p[1] * 1.2), (p) => p[1] * 0.35, r(), 1, 0, 0.6) }
  return b
}
export function fallen(seed) { // a shed spray lying flat
  const r = rng(seed * 41 + 9), b = new Bag(); spray(b, [0, 0, 0], nor([1, 0.03, 0]), [0, 1, 0], 0.62, seed & 1 ? LAYER.locust2 : LAYER.twig, [0, 1, 0], () => 0.75, () => 0, r(), 2, -0.05, 0); return b
}
export function clod(seed, detail) {
  const r = rng(seed * 131 + 7), t = (1 + sqrt(5)) / 2; let P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nor), F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]
  for (let k = 0; k < detail; k++) { const M = new Map(), m = (a, b) => { const key = a < b ? a * 9999 + b : b * 9999 + a; if (!M.has(key)) { M.set(key, P.length); P.push(nor([0, 1, 2].map((i) => P[a][i] + P[b][i]))) } return M.get(key) }; F = F.flatMap(([a, b, c]) => { const x = m(a, b), y = m(b, c), z = m(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]] }) }
  const cuts = Array.from({ length: 15 }, () => [nor(ball(r)), 0.42 + 0.4 * r()]), sc = [1, 0.62 + 0.25 * r(), 0.7 + 0.3 * r()]
  P = P.map((v) => { let q = v; for (const [d, k] of cuts) { const e = dot(q, d) - k; if (e > 0) q = add(q, d, -e) } const j = 0.05; return [q[0] * sc[0] + (r() - 0.5) * j, q[1] * sc[1] + (r() - 0.5) * j, q[2] * sc[2] + (r() - 0.5) * j] })
  const S = P.map(() => [0, 0, 0]), fn = F.map(([a, b, c]) => { const n = nor(cross(sub(P[b], P[a]), sub(P[c], P[a]))); for (const i of [a, b, c]) S[i] = add(S[i], n); return n }), b = new Bag()
  F.forEach((f, i) => { const n = fn[i], x = abs(n[0]), y = abs(n[1]), z = abs(n[2]), ax = y > x && y > z ? 1 : x > z ? 0 : 2; for (const k of f) { const p = P[k], m = nor(add(nor(S[k]), n, 3)), u = ax === 0 ? p[2] : p[0], v = ax === 1 ? p[2] : p[1]; b.id.push(b.v(p, m, cl(0.5 + 0.6 * (p[1] / sc[1] + 0.55), 0.3, 1), ax === 0 ? [0, 0, 1] : [1, 0, 0], u * 0.5, v * 0.5, 0, 0, 0, LAYER.earth)) } })
  return b
}
