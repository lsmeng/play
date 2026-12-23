// v5 gate: the Hulao pass gate. Rammed-earth wall, brick gate block, two-storey timber tower, flags, fire baskets.
import { T, mesh, lerp, clamp01, sst, rng, pixels } from './lib.js'
import { Kit, vn, unit, add, sub, cross } from './v5-gate-kit.js'
import { piece, pieceDepth, wallMat } from './v5-gate-mat.js'
export const DIM = { wall: 12, plat: 13, gateZ: 7, bast: 62 }
export const FIRES = []
const BAT = 0.085, GB = 0.05 // batter of earth wall and of brick gate block
// foot line of the front, left to right: [x, z, wall top]
const HALF = [[14.5, 6, 13], [14.5, 0, 12], [57.5, 0, 12], [57.5, 5.5, 12.6], [66.5, 5.5, 12.6], [66.5, 0, 12], [150, 0, 12]]
const PATH = [...HALF.map(([x, z, h]) => [-x, z, h]).reverse(), ...HALF]
// ------------------------------------------------ basket of iron straps with charcoal, shared with the ground brazier
export function basket(K, x, y, z, r = 0.46, h = 0.62) {
  const n = 11
  for (const [t, rr] of [[0.1, 0.62], [0.72, 0.95]]) { K.vary('iron', 0.95, 0.1); const P = []; for (let i = 0; i <= 20; i++) { const g = (i / 20) * 6.2832; P.push([x + Math.cos(g) * r * rr, y + h * t + 0.006 * Math.sin(i * 5), z + Math.sin(g) * r * rr]) } K.tube(P, 0.024, 4) }
  for (let i = 0; i < n; i++) { const g = (i / n) * 6.2832, c = Math.cos(g), s = Math.sin(g), top = 1.0 + 0.12 * K.r(), out = 1.12 + 0.1 * K.r(); K.vary('iron', 0.9, 0.15)
    const p = [[0.3, 0], [0.62, 0.08], [0.95, 0.7], [out, top]].map(([q, t]) => [x + c * r * q, y + h * t, z + s * r * q]); for (let k = 0; k < 3; k++) K.beam(p[k], p[k + 1], 0.05, 0.018) }
  K.set('iron', 0.5); K.rod([x, y - 0.02, z], [x, y + 0.05, z], r * 0.62, r * 0.66, { seg: 10, cap: 2 })
  for (let i = 0; i < 12; i++) { const g = K.r() * 6.28, q = r * 0.55 * K.r(), a = K.r() * 6.28; K.vary('bark', 0.45, 0.3); const c = [x + Math.cos(g) * q, y + 0.1 + 0.035 * i, z + Math.sin(g) * q], d = [Math.cos(a) * r * 0.45, 0.05 + 0.12 * K.r(), Math.sin(a) * r * 0.45]; K.rod(sub(c, d), add(c, d), 0.05, 0.042, { seg: 6, rings: 1, wob: 0.15, cap: 2 }) }
}
// ------------------------------------------------ earth
async function earth() {
  const K = new Kit(5), H = await Promise.all([0, 1].map((i) => pixels(`assets/v5/gate_wall${i}_n.webp`)))
  const depth = (s, y) => { s = ((s % 170) + 170) % 170; const g = Math.floor(s / 42.5), im = H[g >> 1], X = ((s - g * 42.5) / 42.5) * im.w, Y = ((clamp01((y + 1) / 14) * 0.98 + 0.01 + (g & 1)) / 2) * im.h; let a = 0
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) a += im.d[(Math.min(im.h - 1, Math.max(0, (Y + j * 4) | 0)) * im.w + Math.min(im.w - 1, Math.max(0, (X + i * 3) | 0))) * 4 + 2]; return (a / 9 / 255) * 0.8 - 0.6 }
  const n = PATH.length, E = []
  for (let i = 0; i < n - 1; i++) { const a = PATH[i], b = PATH[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); E.push({ a, b, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }) }
  const mit = PATH.map((_, i) => { const p = E[Math.max(0, i - 1)].n, q = E[Math.min(E.length - 1, i)].n, x = p[0] + q[0], z = p[1] + q[1], k = 2 / (x * x + z * z); return [x * k, z * k] })
  let arc = -E.reduce((s, e) => s + e.l, 0) / 2
  const raw = K; const tops = []
  E.forEach((e, i) => {
    const h = i < E.length / 2 ? Math.min(e.a[2], e.b[2]) : Math.min(e.a[2], e.b[2]), hi = Math.max(e.a[2], e.b[2]), topY = e.l < 6.5 ? hi : h, far = Math.abs(e.a[0] + e.b[0]) / 2 > 100
    const pos = (u, y, off = 0) => { const f = lerp(1, 0, 0), A = [e.a[0] - mit[i][0] * BAT * y * f, e.a[1] - mit[i][1] * BAT * y], B = [e.b[0] - mit[i + 1][0] * BAT * y, e.b[1] - mit[i + 1][1] * BAT * y]; return [lerp(A[0], B[0], u) + e.n[0] * off, y, lerp(A[1], B[1], u) + e.n[1] * off] }
    tops.push({ e, i, topY, pos, far })
    // split where the sheet changes page
    const cut = [0]; let s0 = arc + 85; for (let m = Math.ceil(s0 / 42.5 + 1e-6) * 42.5; m < s0 + e.l - 1e-6; m += 42.5) cut.push(m - s0); cut.push(e.l)
    const ny = 44, st = far ? 1 : 0.27, ys = [...Array(ny + 1).keys()].map((j) => -1 + (topY + 1) * (j / ny))
    for (let c = 0; c < cut.length - 1; c++) {
      const L = cut[c + 1] - cut[c], nx = Math.max(2, Math.round(L / st)), g0 = Math.floor((((s0 + cut[c] + 1e-4) % 170) + 170) % 170 / 42.5), q = []
      const mid = e.a[0] < 0 && e.b[0] > 0 && e.a[1] > 5
      for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) {
        const l = cut[c] + (L * k) / nx, y = ys[j], ed = Math.min(l, e.l - l), fade = sst(0, 0.9, ed) * sst(topY, topY - 0.3, y)
        const nb = l < e.l / 2 ? E[Math.max(0, i - 1)].n : E[Math.min(E.length - 1, i + 1)].n, w = 0.5 * sst(0.7, 0, ed), N = unit([e.n[0] * (1 - w) + nb[0] * w, BAT, e.n[1] * (1 - w) + nb[1] * w])
        const round = -0.22 * sst(0.7, 0, ed) * 0.7, big = 0.10 * vn((arc + l) * 0.21, y * 0.25), off = (depth(s0 + l, y) * 1.05 + 0.05 + big) * fade, p = pos(l / e.l, y, off)
        const m = l < e.l / 2 ? mit[i] : mit[i + 1]; p[0] += m[0] * round; p[2] += m[1] * round
        const u = (((s0 + cut[c] + 1e-4) % 170 + 170) % 170 - g0 * 42.5 + (L * k) / nx) / 42.5, v = ((y + 1) / 14 + (g0 & 1)) / 2
        K.lay = g0 >> 1; K.t = [1, 1, 1]; const ao = lerp(0.62, 1, sst(-0.4, 1.8, y)) * lerp(1, 0.8, sst(1.2, 0, ed) * (fade < 1 ? 0.6 : 0))
        q.push(K.v(...p, ...N, 0, 0, ao)); K.u[K.u.length - 2] = clamp01(u); K.u[K.u.length - 1] = v; K.c[K.c.length - 1] = (g0 >> 1) * 16 + 8
      }
      for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { if (mid) { const x = PATH[i][0] + cut[c] + (L * (k + 0.5)) / nx; if (Math.abs(x) < 6.3) continue } const a = q[j * (nx + 1) + k]; K.quad(a, a + 1, a + nx + 2, a + nx + 1) }
    }
    arc += e.l
  })
  return { wall: K, tops }
}
// ------------------------------------------------ battlements along one straight run, local x along, z outward, y = 0 at wall top
function battlement(K, L, far, hole = true) {
  const pitch = 3.35, n = Math.max(1, Math.round(L / pitch)), p = L / n, gap = Math.min(1.05, p * 0.4), sill = 0.78, top = 1.62, th = 0.55, r = K.r, tint = [0.98, 0.86, 0.7]
  K.set('brick', [0.62, 0.54, 0.44], 0.8)
  K.box(L / 2, (sill - 0.7) / 2, -th / 2 - 0.02, L, sill + 0.7, th - 0.05)
  for (let i = 0; i < n; i++) {
    const a = i * p + gap / 2, b = (i + 1) * p - gap / 2, w = b - a, ruin = r() < 0.16 ? 0.35 + r() * 0.35 : 0, T = top - ruin, hx = (a + b) / 2, hw = 0.17, hy = sill + 0.1, hh = 0.34, H = hole && !ruin && w > 1.4
    K.set('brick', [0.55, 0.48, 0.4], 0.75); const zc = -th / 2 - 0.02, D = th - 0.05
    if (H) { K.box((a + hx - hw) / 2, (sill + T) / 2, zc, hx - hw - a, T - sill, D); K.box((b + hx + hw) / 2, (sill + T) / 2, zc, b - hx - hw, T - sill, D); K.box(hx, (hy + hh + T) / 2, zc, 2 * hw, T - hy - hh, D); K.box(hx, (sill + hy) / 2, zc, 2 * hw, hy - sill, D) }
    else K.box((a + b) / 2, (sill + T) / 2, zc, w - 0.04, T - sill, D)
    if (far) continue
    const cL = r() < 0.4 ? r() * 0.5 : 0, cR = r() < 0.4 ? r() * 0.5 : 0
    K.bricks(a, b, sill, T, 0, { tint, rough: 0.03, row0: i, lose: 0.02, clip: (x0, x1, y0, y1) => { const k = clamp01((y1 - T + 0.55) / 0.55); let A = Math.max(x0, a + cL * k * k), B = Math.min(x1, b - cR * k * k); if (H && y1 > hy + 0.05 && y0 < hy + hh - 0.05) { if (A > hx - hw && B < hx + hw) return null; if (A < hx - hw && B > hx - hw) B = hx - hw; else if (B > hx + hw && A < hx + hw) A = hx + hw } return [A, B] } })
    // cap course: thicker slabs, some gone
    let x = a - 0.03 + cL * 0.8; while (x < b - cR * 0.8 - 0.1) { const q = 0.36 + r() * 0.12; if (r() > 0.1) { K.t = K.tone(tint, x, T, {}); K.lay = 1; K.ao = 1; K.box(x + q / 2, T + 0.045 + r() * 0.012, -th / 2 + (r() - 0.5) * 0.04, q - 0.015, 0.1, th + 0.1, { bev: 0.018, jit: 0.02 }) } x += q }
    // cheeks
    const keep = K.m.clone(), e = keep.elements, o = (lx, lz) => [e[12] + e[0] * lx + e[8] * lz, e[13], e[14] + e[2] * lx + e[10] * lz], ax = [e[0], e[1], e[2]], az = [e[8], e[9], e[10]], up = [0, 1, 0], neg = (v) => v.map((q) => -q)
    K.frame(o(b, 0), neg(az), up, ax); K.bricks(0.02, th - 0.04, sill, T - cR * 0.6, 0.0, { tint, bw: 0.3 })
    K.frame(o(a, 0), az, up, neg(ax)); K.bricks(-th + 0.04, -0.02, sill, T - cL * 0.6, 0.0, { tint, bw: 0.3 }); K.m.copy(keep)
    // sill slabs in the gap
    for (let g = b + 0.02; g < b + gap - 0.1 && i < n - 1; g += 0.36) { K.t = K.tone(tint, g, 0, {}); K.box(g + 0.17, sill + 0.03, -th / 2, 0.34, 0.09, th + 0.06, { bev: 0.016, jit: 0.02 }) }
  }
  if (!far) K.bricks(0, L, -0.62, sill, 0.0, { tint, rough: 0.03, lose: 0.02 })
}
// ------------------------------------------------ brick gate block
function gateBlock(K) {
  const W = 7, H = 13, z0 = DIM.gateZ, R = 3, SP = 4, ring = 0.86, rec = 3.95, recTop = 11.55, zf = (x, y) => z0 - GB * y - (Math.abs(x) < rec && y < recTop ? 0.3 : 0)
  const tint = [1.0, 0.94, 0.86], r = K.r
  const archX = (y, R) => (y < SP ? R : y < SP + R ? Math.sqrt(R * R - (y - SP) ** 2) : -1)
  // backing (mortar) sheet, cut by the arch
  K.set('brick', [0.5, 0.45, 0.38], 0.7)
  const back = (x0, x1, y0, y1, d) => K.grid(1, 1, (s, t) => { const x = lerp(x0, x1, s), y = lerp(y0, y1, t); return [x, y, zf((x0 + x1) / 2, (y0 + y1) / 2) + (Math.abs((x0 + x1) / 2) < rec && (y0 + y1) / 2 < recTop ? 0 : 0) - GB * (y - (y0 + y1) / 2) - d, x, y] })
  for (const s of [-1, 1]) { back(Math.min(s * W, s * rec), Math.max(s * W, s * rec), -1, H, 0.03)
    for (let j = 0; j < 14; j++) { const y = -1 + (j * (recTop + 1)) / 14, y1 = y + (recTop + 1) / 14, a = Math.max(0, archX(y1, R + ring * 0.6)); back(Math.min(s * a, s * rec), Math.max(s * a, s * rec), y, y1, 0.03) } }
  back(-rec, rec, recTop, H, 0.03)
  const o = { tint, bw: 0.74, bh: 0.3, bev: 0.022, gap: 0.016, rough: 0.035, lose: 0.012 }
  K.ao = 1
  K.at(0, 0, 0); K.bricks(-W, -rec, -0.6, H - 1, zf, o); K.bricks(rec, W, -0.6, H - 1, zf, o); K.bricks(-rec, rec, recTop, H - 1, zf, o)
  const Ro = R + ring - 0.03
  for (const s of [-1, 1]) K.bricks(s < 0 ? -rec : 0, s < 0 ? 0 : rec, -0.6, recTop, zf, { ...o, bw: 0.6, bh: 0.24, tint: [0.86, 0.83, 0.79], row0: s, clip: (a, b, y0, y1) => { const x = Math.max(archX(y0, Ro), archX(y1, Ro)); if (x < 0) return [a, b]; return s < 0 ? (a > -x ? null : [a, Math.min(b, -x)]) : b < x ? null : [Math.max(a, x), b] } })
  // string course and the band under the battlements
  for (let x = -W - 0.05; x < W; x += 0.9) { const w = Math.min(0.9, W + 0.05 - x); K.t = K.tone(tint, x, 12, {}); K.box(x + w / 2, H - 0.9, zf(6, H) - 0.05, w - 0.02, 0.2, 0.5, { bev: 0.03, jit: 0.025 }) }
  K.bricks(-W, W, H - 0.8, H + 0.2, (x, y) => zf(6, y), { tint, bw: 0.5, bh: 0.2 })
  // reveals of the recess
  for (const s of [-1, 1]) { K.set('brick', K.tone(tint, 0, 5, {}), 0.8); K.grid(1, 24, (a, t) => { const y = lerp(-1, recTop, t); return [s * rec, y, z0 - GB * y - 0.3 * a - 0.0, a * 0.3, y, 0.9] }, s) }
  K.grid(12, 1, (a, t) => [lerp(-rec, rec, a), recTop, z0 - GB * recTop - 0.3 * t, a * 8, t * 0.3, 0.5], -1)
  // returns: brick sides back to the earth
  for (const s of [-1, 1]) { K.frame([s * W, 0, z0], [0, 0, -s], [0, 1, 0], [s, 0, 0]); const b = (x, y) => -0.0; K.bricks(s > 0 ? 0 : -3.2, s > 0 ? 3.2 : 0, -0.6, H, b, { ...o, clip: (a, c, y0) => { const f = GB * y0; return s > 0 ? [Math.max(a, f), c] : [a, Math.min(c, -f)] } }); K.set('brick', [0.5, 0.45, 0.38], 0.7); K.grid(1, 1, (a, t) => { const y = lerp(-1, H, t); return [s > 0 ? lerp(GB * y, 3.2, a) : lerp(-3.2, -GB * y, a), y, -0.03, a * 3, y] }) }
  K.at(0, 0, 0)
  // arch: jamb stones and voussoirs, standing proud of the recessed panel
  const zr = (y) => z0 - GB * y - 0.1, st = [0.98, 0.9, 0.8]
  const wedge = (P, y) => { K.t = K.tone(st, P[0][0] * 3, y, {}); K.lay = 1; const c = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2], z = zr(c[1]) + (r() - 0.5) * 0.04, u = r(), b = 0.035, q = [], e = [], f = []
    P.forEach((p, i) => { const d = [c[0] - p[0], c[1] - p[1]], l = Math.hypot(...d); q.push(K.v(p[0] + (d[0] / l) * b * (1 + r()), p[1] + (d[1] / l) * b * (1 + r()), z, 0, 0, 1, p[0] + u, p[1])); e.push(K.v(p[0] + (d[0] / l) * 0.008, p[1] + (d[1] / l) * 0.008, z - b, (-d[0] / l) * 0.7, (-d[1] / l) * 0.7, 0.5, p[0] + u, p[1], 0.7)); f.push(K.v(p[0], p[1], z - 0.6, (-d[0] / l), (-d[1] / l), 0, p[0] + u, p[1] + 0.6, 0.5)) })
    K.quad(...q); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; K.quad(e[i], e[j], q[j], q[i]); K.quad(f[i], f[j], e[j], e[i]) } }
  const nv = 19; for (let i = 0; i < nv; i++) { const a = (i / nv) * Math.PI, b = ((i + 1) / nv) * Math.PI, P = (g, q) => [Math.cos(g) * q, SP + Math.sin(g) * q], o2 = R + ring + (r() - 0.5) * 0.08; wedge([P(a, R), P(a, o2), P(b, o2), P(b, R)], SP + 2) }
  // thin outer moulding
  { const P = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI; P.push([Math.cos(a) * (R + ring + 0.07), SP + Math.sin(a) * (R + ring + 0.07), zr(SP + 3) + 0.0]) } K.set('brick', [0.85, 0.77, 0.68]); K.tube(P, 0.085, 6, { su: 0.5 }) }
  for (const s of [-1, 1]) { let y = -0.6; while (y < SP - 0.05) { const h = Math.min(0.42 + r() * 0.2, SP - y), y1 = SP - y - h < 0.25 ? SP : y + h, wd = R + ring + (r() - 0.5) * 0.1; const A = s * R, B = s * wd; wedge(s > 0 ? [[A, y], [B, y], [B, y1], [A, y1]] : [[B, y], [A, y], [A, y1], [B, y1]], y); y = y1 }
    K.t = [0.9, 0.82, 0.72]; K.box(s * (R + 0.35), 0.25, z0 + 0.05, 0.95, 0.75, 1.0, { bev: 0.08, jit: 0.1 }) } // guard stones
  // barrel vault and passage walls, door 3 m in
  K.set('brick', [0.72, 0.66, 0.58]); const zi = z0 - 0.45, zd = z0 - 3.4
  K.grid(26, 8, (a, t) => { const L = SP * 2 + Math.PI * R, l = a * L, z = lerp(zi, zd - 0.6, t); let x, y; if (l < SP) { x = R; y = l } else if (l < SP + Math.PI * R) { const g = (l - SP) / R; x = Math.cos(g) * R; y = SP + Math.sin(g) * R } else { x = -R; y = L - l } return [x, y - 0.0 - (l < 0.01 || l > L - 0.01 ? 0.6 : 0), z, z, l, lerp(0.8, 0.28, t)] }, -1)
  // courses inside
  for (const s of [-1, 1]) { K.frame([s * R, 0, zi], [0, 0, s], [0, 1, 0], [-s, 0, 0]); K.ao = 0.55; K.bricks(s > 0 ? -3 : 0, s > 0 ? 0 : 3, -0.5, SP, 0.02, { tint: [0.8, 0.74, 0.66], bw: 0.6, bh: 0.24 }) }
  K.at(0, 0, 0); K.ao = 1
  // doors
  for (const s of [-1, 1]) {
    const n = 9; for (let i = 0; i < n; i++) { const w = R / n, x = s * (w * (i + 0.5) + 0.012), h = SP + Math.sqrt(Math.max(0, R * R - (Math.abs(x) - w / 2) ** 2)); K.vary('wood', [0.62, 0.55, 0.5], 0.22, 0.75); K.box(x, h / 2 - 0.04, zd + (r() - 0.5) * 0.02, w - 0.014, h + 0.05, 0.14, { bev: 0.012 }) }
    for (const y of [0.55, 1.75, 2.95, 4.15, 5.35]) { const x1 = (y < SP ? R : Math.sqrt(R * R - (y - SP) ** 2)) - 0.04; K.vary('iron', 0.8, 0.1, 0.8); K.box((s * (x1 + 0.03)) / 2, y, zd + 0.085, x1 - 0.03, 0.17, 0.03, { bev: 0.008 }); for (let x = 0.16; x < x1 - 0.05; x += 0.235) { K.vary('iron', 1.1, 0.2, 0.9); K.dome([s * x, y, zd + 0.1], [0, 0, 1], 0.05, 0.045) } }
    K.set('iron', 1.05, 0.9); K.rod([s * 0.42, 2.95, zd + 0.1], [s * 0.42, 2.95, zd + 0.17], 0.2, 0.17, { seg: 12, cap: 1 }); K.dome([s * 0.42, 2.98, zd + 0.17], [0, 0, 1], 0.12, 0.12, 8)
    const P = []; for (let i = 0; i <= 18; i++) { const g = (i / 18) * 6.2832; P.push([s * 0.42 + Math.sin(g) * 0.17, 2.77 + Math.cos(g) * 0.17, zd + 0.27 + 0.05 * Math.cos(g)]) } K.tube(P, 0.026, 6)
  }
  K.set('wood', 0.5, 0.6); K.box(0, 0.02, zd + 0.1, 6, 0.24, 0.4, { bev: 0.03 })
  K.set('earth', 0.8, 0.7); K.grid(6, 4, (a, t) => { const x = lerp(-3, 3, a), z = lerp(zd, z0 + 0.2, t); return [x, 0.03 + 0.04 * vn(x * 2, z * 2), z, x, z] }, -1)
}
// ------------------------------------------------ roofs
const TC = [1.02, 0.95, 0.86]
function roof(K, G, o) {
  const { A, B, y0, rise, run, D, zc } = o, r = K.r, Lc = 3.8
  const prof = (d) => { const t = d / run; return rise * (0.56 * t + 0.44 * t * t) }
  // side: 0 front, 1 back, 2 right, 3 left
  const S = (side, a, d, up = 0) => {
    const E = side < 2 ? A : B, q = E - d - Math.abs(a), k = clamp01(1 - q / Lc) ** 2 * (1 - 0.35 * clamp01(d / D)), sg = a < 0 ? -1 : 1, y = y0 + prof(d) + o.lift * k + up, pu = 0.28 * k * (1 - clamp01(d / D)), wob = 0.03 * vn(a * 0.7 + side * 20, d * 0.6)
    const al = a + sg * pu, ou = (side < 2 ? B : A) - d + pu
    return side === 0 ? [al, y + wob, zc + ou] : side === 1 ? [-al, y + wob, zc - ou] : side === 2 ? [ou, y + wob, zc - al] : [-ou, y + wob, zc + al]
  }
  const dmax = (side, a) => { const E = side < 2 ? A : B; const h = E - Math.abs(a); return side < 2 ? (o.gable ? (Math.abs(a) <= o.gable ? run : Math.min(h, A - o.gable)) : Math.min(h, D)) : Math.min(h, o.gable ? A - o.gable : D) }
  const frameAt = (side, a, d) => { const e = 0.04, p = S(side, a, d), n0 = sub(S(side, a, d + e), p), t0 = sub(S(side, a + e, d), p), z = unit(n0), x = unit(t0); return { p, up: unit(cross(x, z)), sl: z, al: x } }
  const pitch = 0.335, tl = 0.36, rt = 0.088
  for (let side = 0; side < 4; side++) {
    const E = side < 2 ? A : B, n = Math.floor((2 * E - 0.3) / pitch), hid = side === 1
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * pitch, dm = dmax(side, a) - 0.02, m = Math.max(1, Math.round(dm / tl)), jx = (r() - 0.5) * 0.02
      // barrel tiles
      if (!hid) for (let j = 0; j < m; j++) {
        if (r() < 0.018 && j) continue
        const d0 = (dm * j) / m - (j ? 0.03 : 0), d1 = (dm * (j + 1)) / m, sl = (r() - 0.5) * 0.022, f0 = frameAt(side, a + jx + sl, d0), f1 = frameAt(side, a + jx + sl * 0.3, d1), k = 1 + 0.25 * vn(a * 0.9 + side * 31, j * 0.7)
        K.vary('tile', [TC[0] * k, TC[1] * k, TC[2] * k], 0.24); const u = r(), v = r(), q = []
        for (const [f, rr, w] of [[f0, rt * 1.06, 0], [f1, rt * 0.9, 1]]) for (let s = 0; s <= 5; s++) { const g = (s / 5) * Math.PI, c = Math.cos(g), sn = Math.sin(g), nn = add([f.al[0] * c, f.al[1] * c, f.al[2] * c], f.up, sn); q.push(K.v(...add(add(f.p, nn, rr), f.up, -0.012), ...nn, u + s * 0.055, v + w * tl, s === 0 || s === 5 ? 0.45 : 1)) }
        for (let s = 0; s < 5; s++) K.quad(q[s], q[s + 1], q[s + 7], q[s + 6])
        if (!j) { // round end tile
          const o1 = f0.sl.map((v) => -v), c = add(f0.p, f0.up, 0.0), t = K.v(...add(c, o1, 0.03), ...o1, u, v, 0.9), z = []; for (let s = 0; s <= 8; s++) { const g = (s / 8) * 6.2832; z.push(K.v(...add(add(add(c, f0.al, Math.cos(g) * rt * 1.12), f0.up, Math.sin(g) * rt * 1.12), o1, 0.012), ...add(o1, f0.up, Math.sin(g) * 0.5), u + Math.cos(g) * 0.1, v + Math.sin(g) * 0.1, 0.8)) } for (let s = 0; s < 8; s++) K.tri(t, z[s], z[s + 1])
        }
      }
      // pan tiles between
      if (i < n - 1 || hid) { const ac = a + pitch / 2, dp = Math.max(0.1, Math.min(dmax(side, a), dmax(side, a + pitch))), mp = hid ? 5 : Math.max(1, Math.round(dp / tl)), w = pitch / 2
        for (let j = 0; j < mp; j++) { const d0 = (dp * j) / mp, d1 = (dp * (j + 1)) / mp, q = []; K.vary('tile', [0.72, 0.67, 0.6], 0.3, 0.75); const u = r(), v = r()
          for (const [d, lf, vv] of [[d0, 0.022, 0], [d1, 0, 1]]) { const f = frameAt(side, ac, d); for (const s of [-1, 0, 1]) q.push(K.v(...add(S(side, ac + s * w, d), f.up, (s ? 0.012 : -0.04) + lf), ...add(f.up, f.al, -s * 0.4), u + s * 0.16, v + vv * tl)) }
          K.quad(q[0], q[1], q[4], q[3]); K.quad(q[1], q[2], q[5], q[4])
          if (!j && !hid) { const f = frameAt(side, ac, 0), o1 = f.sl.map((v) => -v), P = (s, h) => add(add(add(f.p, f.al, s), f.up, h), o1, 0.02); const t = [P(-w * 0.72, 0.01), P(0, -0.13), P(w * 0.72, 0.01)].map((p) => K.v(...p, ...o1, u, v, 0.8)); K.tri(...t) } }
      }
      // eave: fascia, two layers of rafters
      if (!hid) {
        K.vary('paint', [0.38, 0.50, 0.45], 0.2, 0.55); const q = [S(side, a - pitch / 2, 0.02, -0.03), S(side, a + pitch / 2, 0.02, -0.03), S(side, a + pitch / 2, 0.05, -0.17), S(side, a - pitch / 2, 0.05, -0.17)], oo = frameAt(side, a, 0).sl.map((v) => -v); K.quad(...q.map((p, s) => K.v(...p, ...oo, s * 0.1, 0.1)))
        const dw = Math.min(o.over + 0.3, dmax(side, a)); K.vary('wood', [0.6, 0.48, 0.4], 0.2, 0.5); if (dw > 0.5) K.beam(S(side, a, 0.07, -0.2), S(side, a, Math.min(dw, 1.15), -0.2), 0.09, 0.09, { open: ['z+'] })
        K.vary('wood', [0.6, 0.48, 0.4], 0.2, 0.42); if (dw > 0.7) K.rod(S(side, a + 0.0, 0.5, -0.33), S(side, a, dw, -0.33), 0.06, 0.06, { seg: 6, rings: 1 })
      }
    }
    // boards above the rafters
    if (!hid) { K.set('wood', [0.5, 0.42, 0.36], 0.32); const E2 = side < 2 ? A : B; K.grid(26, 3, (s, t) => { const d = 0.03 + t * (o.over + 0.5), a = (s * 2 - 1) * (E2 - d); return [...S(side, a, d, -0.15), d, a * 0.5] }, -1) }
    // weeds
    if (!hid) for (let i = 0; i < E * 30 * (o.weeds ?? 1); i++) { const a = (r() * 2 - 1) * E * 0.96, dm = dmax(side, a), d = Math.pow(r(), 0.8) * dm, dens = vn(a * 0.28 + side * 9 + 2, d * 0.5) + 0.25 * vn(a * 1.1, d * 1.3 + 4); if (dens < 0.02 + r() * 0.3) continue
      const f = frameAt(side, a, d), g = 0.55 + r() * 0.7, dry = r(); G.set('sack', dry < 0.7 ? [0.4 * g, 0.37 * g, 0.27 * g] : [0.24 * g, 0.28 * g, 0.16 * g], 1)
      for (let b = 0; b < 6; b++) { const g1 = r() * 6.28, h = (0.2 + r() * 0.42), w = 0.012 + r() * 0.01, p = add(add(f.p, f.al, (r() - 0.5) * 0.18), f.up, 0.05), t = add(add(p, [0, 1, 0], h), [Math.cos(g1), 0, Math.sin(g1)], h * (0.25 + r() * 0.5)), sd = [Math.sin(g1 + 0.6) * w, 0, Math.cos(g1 + 0.6) * w]; G.tri(G.v(...sub(p, sd), 0, 1, 0.3, 0, 0, 0.6), G.v(...add(p, sd), 0, 1, 0.3, 0.02, 0, 0.6), G.v(...t, 0, 1, 0.3, 0.01, h)) } }
  }
  // corner beams and hip ridges
  const ridge = (P, w, h, tint = 1) => { // stacked course ridge following points
    for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], z = unit(sub(b, a)), y = [0, 1, 0]; K.vary('tile', [0.9 * tint, 0.85 * tint, 0.78 * tint], 0.15)
      K.beam(add(a, y, h * 0.32), add(b, y, h * 0.32), w, h * 0.72); K.vary('tile', [1.05 * tint, 1 * tint, 0.9 * tint], 0.15); K.beam(add(a, y, h * 0.36), add(b, y, h * 0.36), w * 1.25, h * 0.08); K.beam(add(a, y, h * 0.62), add(b, y, h * 0.62), w * 1.25, h * 0.08); K.vary('tile', TC, 0.2); K.rod(add(a, y, h * 0.74), add(b, y, h * 0.74), w * 0.5, w * 0.46, { seg: 7, rings: 1 }) } }
  for (const sx of [-1, 1]) for (const sz of [1, -1]) {
    const side = sz > 0 ? 0 : 1, dEnd = o.gable ? A - o.gable : D, hp = (d, up) => S(side, (sz > 0 ? sx : -sx) * (A - d), d, up), P = []; for (let i = 0; i <= 9; i++) P.push(hp(0.25 + (dEnd - 0.25) * (i / 9), 0.02)); ridge(P, 0.2, 0.36)
    K.set('wood', [0.6, 0.45, 0.38], 0.5); K.beam(hp(0.02, -0.28), hp(Math.min(dEnd, o.over + 0.6), -0.42), 0.2, 0.26)
    // upturned end ornament and a file of small beasts
    const p = hp(0.2, 0.1), q = hp(1.0, 0.1), dir = unit([p[0] - q[0], 0, p[2] - q[2]]), sdv = [dir[2], 0, -dir[0]]; K.frame(p, dir, [0, 1, 0], sdv); K.vary('tile', [0.9, 0.85, 0.78], 0.1); K.plate([[-0.5, -0.05], [-0.1, -0.1], [0.12, 0.0], [0.3, 0.24], [0.33, 0.5], [0.2, 0.62], [0.2, 0.42], [0.06, 0.32], [-0.1, 0.42], [-0.22, 0.34], [-0.5, 0.3]], 0.17); K.at(0, 0, 0)
    if (sz > 0) for (let i = 0; i < 4; i++) { const b = hp(0.75 + i * 0.34, 0.34); K.vary('tile', [0.85, 0.8, 0.72], 0.15); K.frame(b, dir, [0, 1, 0], sdv); if (r() > 0.2) K.plate([[-0.09, 0], [0.07, 0], [0.08, 0.1], [0.13, 0.17], [0.1, 0.25], [0.03, 0.26], [-0.02, 0.15], [-0.1, 0.12]], 0.08, { bev: 0.02 }); K.at(0, 0, 0) }
  }
  if (o.gable) {
    const g = o.gable, ry = y0 + prof(run), dEnd = A - g
    // descending ridges on the gable line
    for (const sx of [-1, 1]) for (const side of [0, 1]) { const P = []; for (let i = 0; i <= 7; i++) P.push(S(side, (side ? -sx : sx) * (g - 0.02), lerp(run, dEnd * 0.86, i / 7), 0.02)); ridge(P, 0.24, 0.42); const e = P[7], q = P[6], dir = unit([0, 0, e[2] - q[2]]); K.frame(add(e, [0, 1, 0], 0.05), dir, [0, 1, 0], [dir[2], 0, 0]); K.vary('tile', [0.9, 0.85, 0.78], 0.1); K.plate([[-0.3, 0], [0.12, 0], [0.26, 0.2], [0.24, 0.46], [0.1, 0.56], [0.06, 0.4], [-0.3, 0.4]], 0.24); K.at(0, 0, 0) }
    for (const sx of [-1, 1]) { K.set('wood', [0.75, 0.55, 0.45], 0.8); const x = sx * (g - 0.12), zz = B - dEnd, yb = y0 + prof(dEnd), a = K.v(x, yb, zc + zz, sx, 0, 0, 0, 0), b = K.v(x, yb, zc - zz, sx, 0, 0, 2 * zz, 0), c = K.v(x, ry, zc, sx, 0, 0, zz, 1.6); K.tri(a, b, c)
      for (const s of [-1, 1]) { K.vary('paint', [0.50, 0.63, 0.56], 0.1); K.beam([x + sx * 0.14, ry - 0.1, zc], [x + sx * 0.14, yb + 0.05, zc + s * zz], 0.05, 0.34) } }
    // main ridge: moulded courses with panels
    const W = g + 0.05; K.set('tile', [0.82, 0.77, 0.7]); K.box(0, ry + 0.3, zc, 2 * W, 0.72, 0.3); for (const [y, w, h] of [[0.02, 0.5, 0.1], [0.16, 0.38, 0.07], [0.62, 0.4, 0.07]]) for (let x = -W; x < W; x += 0.55) { K.vary('tile', [1, 0.94, 0.85], 0.18); K.box(x + 0.27, ry + y, zc, 0.54, h, w, { bev: 0.012 }) }
    for (let x = -W + 0.2; x < W - 0.2; x += 0.46) { K.vary('tile', [0.95, 0.9, 0.8], 0.15); K.box(x + 0.22, ry + 0.39, zc + 0.155, 0.36, 0.3, 0.04, { bev: 0.018 }); K.dome([x + 0.22, ry + 0.39, zc + 0.17], [0, 0, 1], 0.09, 0.035, 6) }
    for (let x = -W; x < W; x += 0.36) { K.vary('tile', TC, 0.22); K.rod([x, ry + 0.7, zc], [x + 0.38, ry + 0.7, zc], 0.135, 0.125, { seg: 8, rings: 1 }) }
    // owl-tail finials
    for (const sx of [-1, 1]) { K.frame([sx * (W + 0.12), ry - 0.1, zc], [sx, 0, 0], [0, 1, 0], [0, 0, sx]); K.vary('tile', [0.98, 0.92, 0.84], 0.05); const Pn = [[-0.62, 0], [0.34, 0], [0.42, 0.45], [0.36, 0.95], [0.16, 1.32], [-0.14, 1.56], [-0.5, 1.62], [-0.78, 1.5], [-0.9, 1.28], [-0.86, 1.1], [-0.72, 1.16], [-0.55, 1.26], [-0.34, 1.2], [-0.24, 1.0], [-0.34, 0.86], [-0.6, 0.78], [-0.72, 0.55]]; K.plate(Pn, 0.42, { bev: 0.06 })
      for (let i = 0; i < 6; i++) { const t = i / 5, p = [lerp(0.4, -0.35, t * t), lerp(0.25, 1.52, t)]; K.plate([[p[0] - 0.05, p[1] - 0.09], [p[0] + 0.1, p[1] - 0.06], [p[0] + 0.16, p[1] + 0.06], [p[0] - 0.04, p[1] + 0.09]], 0.3, { bev: 0.02 }) } K.dome([-0.42, 0.62, 0.2], [0, 0, 1], 0.09, 0.07, 8); K.at(0, 0, 0) }
  }
  return S
}
// bracket set on a column head: local z outward
function bracket(K, big = 1) {
  const P = (t = 1) => K.vary('paint', [0.56 * t, 0.64 * t, 0.57 * t], 0.18, 0.62), b = { bev: 0.018 }
  P(0.9); K.box(0, 0.12, 0, 0.44, 0.24, 0.44, b)
  P(); K.box(0, 0.33, 0, 1.3 * big, 0.17, 0.15, b); P(); K.box(0, 0.33, 0.28, 0.15, 0.17, 1.15, b)
  for (const x of [-0.56, 0, 0.56]) { P(0.9); K.box(x * big, 0.48, 0, 0.22, 0.13, 0.22) } P(0.9); K.box(0, 0.48, 0.72, 0.24, 0.13, 0.24)
  P(); K.box(0, 0.63, 0, 1.75 * big, 0.17, 0.14); P(); K.box(0, 0.63, 0.72, 1.35 * big, 0.17, 0.14, b); P(); K.box(0, 0.63, 0.45, 0.15, 0.17, 1.75, b)
  for (const x of [-0.58, 0, 0.58]) { P(0.9); K.box(x * big, 0.78, 0.72, 0.2, 0.12, 0.2) }
}
function lattice(K, x0, x1, y0, y1, z, s = 0.17) {
  const w = 0.028; for (let x = x0 + s; x < x1 - 0.05; x += s) { if (K.r() < 0.05) continue; K.vary('wood', [0.5, 0.36, 0.3], 0.2, 0.7); K.box(x, (y0 + y1) / 2, z, w, y1 - y0, 0.04, { open: ['y+', 'y-'] }) }
  for (let y = y0 + s * 1.3; y < y1 - 0.05; y += s * 1.3) { if (K.r() < 0.05) continue; K.vary('wood', [0.5, 0.36, 0.3], 0.2, 0.7); K.box((x0 + x1) / 2, y, z + 0.012, x1 - x0, w, 0.04, { open: ['x+', 'x-'] }) }
}
function storey(K, o) { // columns, beams, walls. X column lines, half depth Z
  const { X, Z, y, h, zc, lower } = o, n = X.length, rc = 0.24
  const paint = (t = 1, ao = 0.8) => K.vary('paint', [0.61 * t, 0.75 * t, 0.70 * t], 0.16, ao)
  const zs = [Z, Z * 0.34, -Z * 0.34, -Z]
  const col = (x, z) => { K.vary('brick', [0.9, 0.82, 0.72], 0.1); K.rod([x, y - 0.05, z], [x, y + 0.16, z], 0.36, 0.3, { seg: 12, rings: 1, cap: 1 }); paint(1.05, 0.9); K.rod([x, y + 0.12, z], [x, y + h, z], rc, rc * 0.9, { seg: 14, rings: 3, wob: 0.02 }) }
  for (const x of X) for (const z of [Z, -Z]) col(x, zc + z); for (const x of [X[0], X[n - 1]]) for (const z of [zs[1], zs[2]]) col(x, zc + z)
  const XE = X[n - 1] + 0.35
  for (const s of [1, -1]) { paint(0.95, 0.7); K.box(0, y + h - 0.2, zc + s * Z, 2 * XE, 0.36, 0.2, { bev: 0.02 }); paint(0.8, 0.7); K.box(0, y + h + 0.03, zc + s * Z, 2 * XE + 0.1, 0.1, 0.42, { bev: 0.015 }); paint(0.9, 0.7); K.box(s * X[n - 1], y + h - 0.2, zc, 0.2, 0.36, 2 * Z + 0.7, { bev: 0.02 }); paint(0.8, 0.7); K.box(s * X[n - 1], y + h + 0.03, zc, 0.42, 0.1, 2 * Z + 0.8)
    for (const [yy, e] of [[0.82, 0.72]]) { paint(0.75, 0.5); K.box(0, y + h + 0.05 + yy + 0.12, zc + s * (Z + e), 2 * (X[n - 1] + e) + 0.4, 0.17, 0.17); paint(0.75, 0.5); K.box(s * (X[n - 1] + e), y + h + 0.05 + yy + 0.12, zc, 0.17, 0.17, 2 * (Z + e) + 0.4); K.set('paint', [0.34, 0.38, 0.32], 0.4); K.box(0, y + h + 0.55, zc + s * (Z - 0.02), 2 * XE, 1.0, 0.06); K.box(s * X[n - 1], y + h + 0.55, zc, 0.06, 1.0, 2 * Z) } }
  // brackets: one on each column, one between
  const bx = []; for (let i = 0; i < n; i++) { bx.push(X[i]); if (i < n - 1 && X[i + 1] - X[i] > 2.8) bx.push((X[i] + X[i + 1]) / 2) }
  for (const x of bx) { K.at(x, y + h + 0.05, zc + Z); bracket(K) } for (const s of [-1, 1]) for (const z of [zs[0], zs[1], zs[2]]) { K.at(s * X[n - 1], y + h + 0.05, zc + z, (s * Math.PI) / 2); bracket(K) } K.at(0, 0, 0)
  // corner diagonal arms
  for (const s of [-1, 1]) { paint(0.85, 0.6); K.beam([s * X[n - 1], y + h + 0.45, zc + Z], [s * (X[n - 1] + 1.2), y + h + 0.75, zc + Z + 1.2], 0.17, 0.2) }
  return { zs, paint }
}
function tower(K, G) {
  const zc = -2.6, F = DIM.plat, r = K.r
  // floor plinth
  K.set('brick', [0.85, 0.76, 0.66]); K.box(0, F + 0.05, zc, 23.4, 0.5, 13, { bev: 0.05 })
  { const y = F + 0.3, h = 2.85, X = [-10.3, -7.0, -2.45, 2.45, 7.0, 10.3], Z = 5.4, { paint } = storey(K, { X, Z, y, h, zc, lower: true })
    for (let i = 0; i < 5; i++) { const a = X[i] + 0.22, b = X[i + 1] - 0.22, z = zc + Z - 0.05, door = i > 0 && i < 4, n = Math.round((b - a) / 0.62)
      for (let j = 0; j < n; j++) { const x = lerp(a, b, (j + 0.5) / n), w = (b - a) / n; if (door && r() < 0.12) continue; paint(0.62, 0.55); K.box(x, y + 0.55, z, w - 0.03, 1.1, 0.08, { bev: 0.012 }); paint(0.7, 0.55); K.box(x, y + 0.55, z + 0.045, w - 0.2, 0.75, 0.03, { bev: 0.012 }); for (const s of [-1, 1]) { paint(0.75, 0.6); K.box(x + s * (w / 2 - 0.05), y + 1.6, z, 0.07, 1.4, 0.09) } }
      paint(0.8, 0.6); K.box((a + b) / 2, y + 1.15, z, b - a, 0.1, 0.12); paint(0.8, 0.6); K.box((a + b) / 2, y + 2.28, z, b - a, 0.1, 0.12); lattice(K, a, b, y + 1.2, y + 2.25, z, 0.15) }
    K.set('wood', [0.16, 0.13, 0.11], 0.25); K.box(0, y + 1.5, zc - 0.4, 20.2, 3, 2 * Z - 1.6); for (const s of [-1, 1]) for (let k = 0; k < 14; k++) { paint(0.62, 0.55); K.box(s * 10.3, y + 1.35, zc - Z + 0.4 + k * 0.77, 0.1, 2.7, 0.74, { bev: 0.012 }) }
    roof(K, G, { A: 12.85, B: 7.95, y0: F + 3.68, rise: 1.95, run: 3.85, D: 3.85, lift: 0.85, over: 2.2, zc, weeds: 0.4 }) }
  { const y = F + 5.75, h = 2.7, X = [-8.65, -6.05, -2.25, 2.25, 6.05, 8.65], Z = 4.0
    // ridge course round the foot of the upper storey
    for (const s of [-1, 1]) { for (let x = -9.05; x < 9; x += 0.5) { K.vary('tile', [1, 0.93, 0.84], 0.18); K.box(x + 0.25, y - 0.12, zc + s * (Z + 0.12), 0.49, 0.42, 0.34, { bev: 0.03 }) } K.vary('tile', TC, 0.1); K.rod([-9.1, y + 0.12, zc + s * (Z + 0.12)], [9.1, y + 0.12, zc + s * (Z + 0.12)], 0.12, 0.12, { seg: 8, rings: 12, wob: 0.05 }); K.vary('tile', [1, 0.93, 0.84], 0.1); K.box(s * 8.95, y - 0.12, zc, 0.34, 0.42, 2 * Z + 0.5, { bev: 0.03 }) }
    const { paint } = storey(K, { X, Z, y, h, zc })
    K.set('wood', [0.7, 0.6, 0.5], 0.6); K.box(0, y + 0.0, zc, 17.3, 0.12, 2 * Z); K.set('wood', [0.4, 0.33, 0.28], 0.35); K.box(0, y + h + 0.6, zc, 17.2, 0.1, 2 * Z)
    for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const a = X[i] + 0.2, b = X[i + 1] - 0.2, z = zc + s * Z, m = (a + b) / 2
      if (i > 0 && i < 4) { paint(0.8, 0.7); K.box(m, y + 0.24, z, b - a, 0.36, 0.1, { bev: 0.015 }); for (const [yy, hh] of [[0.46, 0.11], [2.02, 0.12]]) { paint(0.95, 0.8); K.box(m, y + yy, z, b - a, hh, 0.17, { bev: 0.015 }) } for (const xx of [a + 0.06, m, b - 0.06]) { paint(0.9, 0.8); K.box(xx, y + 1.24, z, 0.1, 1.5, 0.14, { bev: 0.012 }) } lattice(K, a + 0.1, b - 0.1, y + 0.5, y + 1.97, z) }
      else { for (const yy of [0.3, 0.52, 0.86]) { paint(0.9, 0.8); K.box(m, y + yy, z, b - a, yy > 0.8 ? 0.1 : 0.06, 0.09) } for (let x = a + 0.25; x < b; x += 0.42) { if (r() < 0.1) continue; paint(0.85, 0.8); K.box(x, y + 0.42, z, 0.05, 0.84, 0.05) }
        for (const e of [-1, 1]) { paint(0.8, 0.7); K.at(0, 0, z); K.plate([[0, 0], [0, -0.75], [0.1, -0.5], [0.24, -0.42], [0.34, -0.22], [0.58, -0.14], [0.8, 0]].map(([p, q]) => [(e < 0 ? a : b) - e * p, y + h - 0.38 + q]), 0.09, { bev: 0.015 }); K.at(0, 0, 0) } } }
    for (const s of [-1, 1]) { // inner side walls between outer bay and hall, and end railings
      for (let k = 0; k < 10; k++) { paint(0.7, 0.5); K.box(s * 6.05, y + 1.2, zc - Z + 0.4 + k * 0.8, 0.09, 2.4, 0.77, { bev: 0.01 }) }
      for (const yy of [0.52, 0.86]) { paint(0.9, 0.8); K.box(s * 8.65, y + yy, zc, 0.09, 0.09, 2 * Z) } }
    // hanging red strips and a drum glimpsed inside
    K.set('hide', [1.1, 0.8, 0.6], 0.8); K.rod([-1.0, y + 1.2, zc + 0.6], [0.1, y + 1.2, zc + 0.6], 0.6, 0.6, { seg: 16, rings: 1, cap: 2 })
    roof(K, G, { A: 11.6, B: 6.75, y0: F + 8.86, rise: 4.35, run: 6.75, D: 4.6, gable: 7.0, lift: 1.05, over: 2.3, zc, weeds: 0.7 }) }
}
// ------------------------------------------------ assembled
export async function buildPass(ground) {
  const { wall, tops } = await earth(), K = new Kit(11), G = new Kit(12), C = new Kit(13, true)
  const gy = ground ?? (() => 0)
  // battlements on every run
  for (const { e, i, topY, pos, far } of tops) {
    const mid = e.a[0] < 0 && e.b[0] > 0 && e.a[1] > 5, runs = mid ? [[0, 7.55 / e.l * 1], [1 - 7.55 / e.l, 1]] : [[0, 1]]
    for (const [u0, u1] of runs) { const a = pos(u0, topY, 0.06), b = pos(u1, topY, 0.06), L = Math.hypot(b[0] - a[0], b[2] - a[2]), d = unit(sub(b, a)); K.frame(a, d, [0, 1, 0], [e.n[0], 0, e.n[1]]); battlement(K, L, far) }
  }
  { const z = DIM.gateZ - GB * 13 + 0.05; K.frame([-7.05, 13, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]); battlement(K, 14.1, false)
    for (const s of [-1, 1]) { K.frame([s * 7.05, 13, s > 0 ? z : z - 1.7], [0, 0, -s], [0, 1, 0], [s, 0, 0]); battlement(K, 1.7, false, false) } }
  K.at(0, 0, 0); gateBlock(K)
  // walkways, rear faces
  K.set('earth', [0.9, 0.86, 0.8]); for (const s of [-1, 1]) { K.box(s * 82, 11.38, -4.8, 136, 1.1, 7.0); K.box(s * 62, 11.9, -1.6, 6.4, 1.2, 10); K.box(s * 82, 5, -8.3, 136, 13, 0.4) } K.box(0, 12.35, -3.1, 25.7, 1.1, 15.2); K.box(0, 12.45, 5, 13.6, 1.0, 2.6); K.box(0, 5.5, -10.5, 28.6, 14, 0.4)
  // slumped earth along the foot
  const r = rng(77)
  for (const { e, far } of tops) { if (far) continue; const n = Math.max(2, Math.round(e.l / 0.7)); K.set('earth', [0.8, 0.74, 0.66]); const mid = e.a[0] < 0 && e.b[0] > 0 && e.a[1] > 5
    for (const [f, g] of mid ? [[0, 7.4 / e.l], [1 - 7.4 / e.l, 1]] : [[0, 1]]) K.grid(Math.max(2, Math.round(n * (g - f))), 5, (s, t) => { const l = lerp(f, g, s) * e.l, x = e.a[0] + e.d[0] * l, z = e.a[1] + e.d[1] * l, q = e.a[0] * 1.7 + l, hh = 0.55 + 0.45 * vn(q * 0.33, 3) + 0.2 * vn(q * 1.3, 8), w = 1.0 + 0.7 * vn(q * 0.27, 12) + hh * 0.5, off = -0.25 + (w + 0.25) * t, px = x + e.n[0] * off, pz = z + e.n[1] * off; return [px, gy(px, pz) - 0.06 * t + hh * (1 - t) ** 1.7 + 0.05 * vn(px * 2.2, pz * 2.2) * (1 - t), pz, l, t * 2, 0.8 + 0.2 * t] }, -1) }
  tower(K, G)
  // flags along the top: [x, z, wall top, height, cloth hoist, fly]
  const FL = [[-22.6, -1.7, 12, 7.2, 2.5, 2.4], [-18.3, -1.7, 12, 8.6, 2.3, 2.5], [-15.6, -1.9, 12, 6.8, 2.2, 2.6], [15.4, -1.9, 12, 6.6, 2.2, 2.4], [17.4, -1.7, 12, 8.8, 2.8, 3.1], [30, -1.7, 12, 7.4, 2.5, 2.6], [-38, -1.7, 12, 7.6, 2.4, 2.7], [52, -1.7, 12, 7, 2.3, 2.5]]
  FL.forEach(([x, z, y, h, hoist, fly], n) => {
    const lx = (r() - 0.5) * 0.25; K.vary('wood', [0.6, 0.5, 0.42], 0.2); K.rod([x, y - 0.4, z], [x + lx, y + h, z], 0.06, 0.038, { seg: 7, rings: 5, bend: 0.03 }); K.set('iron', 0.8); K.rod([x + lx, y + h - 0.02, z], [x + lx, y + h + 0.42, z], 0.05, 0.008, { seg: 4, rings: 1 }); K.rod([x + lx, y + h - 0.12, z], [x + lx, y + h, z], 0.05, 0.05, { seg: 7, rings: 1 })
    C.vary('cloth', [0.78, 0.98, 0.78], 0.2); const yt = y + h - 0.95, nu = 16, nv = 9, q = []
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, w = lerp(1, 0.42, u), dr = 0.62 * u ** 1.25 * hoist; C.fx = [u, u, v, n / 8 + 0.06]; q.push(C.v(x + lx + 0.05 + u * fly * 0.86, yt - v * hoist * w - dr, z + 0.12 * Math.sin(u * 5 + v * 2 + n) * u, 0, 0, 1, u, v, 0.95)) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = q[j * (nu + 1) + i]; C.quad(a, a + 1, a + nu + 2, a + nu + 1) }
    for (let k = 0; k < 4; k++) K.wrap([x + lx, yt - 0.08 - (k * (hoist - 0.2)) / 3, z], [0, 1, 0], 0.055, 1.5, 0.014, { pts: 6, S: 3 })
  })
  FIRES.length = 0
  for (const [x, y, z] of [[-13.0, 14.72, 4.75], [13.0, 14.72, 4.75], [-31.5, 13.72, -1.25], [31.5, 13.72, -1.25]]) { basket(K, x, y, z, 0.5, 0.75); K.set('iron', 0.7); K.rod([x, y - 0.25, z], [x, y, z], 0.1, 0.14, { seg: 8, rings: 1 }); FIRES.push([x, y + 0.5, z]) }
  return { wall, K, G, C }
}
export async function gateway({ scene, still, groundY }) {
  const t0 = performance.now(), b = await buildPass(groundY), all = []
  const put = (k, m, d, order = 1) => { const g = k.geometry(), a = mesh(g, m, order); scene.add(a); all.push(a); if (d) { const s = mesh(g, d); still.add(s); all.push(s) } }
  put(b.wall, wallMat(), pieceDepth()); put(b.K, piece({ brick: true }), pieceDepth()); put(b.G, piece()); put(b.C, piece({ cloth: true, amp: 1.6 }), pieceDepth({ cloth: true, amp: 0 }))
  const info = { wall: b.wall.tris, pieces: b.K.tris, weeds: b.G.tris, flags: b.C.tris, ms: Math.round(performance.now() - t0) }
  return { toggle(v) { for (const m of all) m.visible = v }, FIRES, info }
}
