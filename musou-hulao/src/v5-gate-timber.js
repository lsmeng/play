// v5 gate: outworks of rough timber, rope and iron. Origin on the ground at the centre, front +z.
import { T, lerp } from './lib.js'
import { Kit, vn, unit, add, sub } from './v5-gate-kit.js'
import { basket } from './v5-gate-pass.js'
import { piece, pieceDepth } from './v5-gate-mat.js'
const log = (K, a, b, r0, r1, o = {}) => (K.vary('bark', (o.tint ?? 0.95) === +(o.tint ?? 0.95) ? [0.80, 0.82, 0.86].map((v) => v * (o.tint ?? 0.95)) : o.tint, 0.2), K.rod(a, b, r0, r1, { seg: 9, wob: 0.13, bend: r0 * 0.18, cap: 2, ...o })),
  saw = (K, a, b, w, h, o = {}) => (K.vary('wood', o.tint ?? [0.56, 0.53, 0.5], 0.2), K.beam(a, b, w, h, { bev: 0.014, jit: 0.018, ...o })),
  plank = (K, x, y, z, w, h, d, o = {}) => (K.vary('wood', o.tint ?? [0.44, 0.46, 0.47], 0.26), K.box(x, y, z, w, h, d, { bev: 0.01, jit: 0.02, ...o })),
  studs = (K, L, ax, r = 0.032) => { for (const p of L) { K.vary('iron', 1, 0.2); K.dome(p, ax, r, r * 0.8, 6) } }
function stakes(K) {
  log(K, [-2.2, 0.72, 0], [2.2, 0.76, 0.02], 0.155, 0.135, { rings: 9, seg: 11 })
  const xs = [-1.92, -1.5, -1.12, -0.62, -0.08, 0.3, 0.92, 1.3, 1.82, 2.0]
  xs.forEach((x, i) => { const s = i % 2 ? 1 : -1, tl = (K.r() - 0.5) * 0.24, off = 0.2 * s, a = [x - tl * 0.8, -0.12, -0.66 * s], b = [x + tl, 1.72 + K.r() * 0.2, 0.86 * s + 0.1 * K.r() * s]
    const t = 0.52, c = [lerp(a[0], b[0], t), 0, 0]; log(K, a, b, 0.088 + 0.012 * K.r(), 0.072, { rings: 5, tip: 0.3 })
    const d = unit(sub(b, a)); K.wrap([c[0], 0.76, 0.03 * s], [0.85, d[1] * 0.25, d[2] * 0.45], 0.185, 2.6, 0.019, { pts: 10 }); if (i % 3 !== 2) K.wrap([c[0], 0.78, 0.05 * s], [0.75, -d[1] * 0.2, -d[2] * 0.7], 0.2, 1.6, 0.018, { pts: 10 }) })
}
function wheel(K, c, R, solid, S = 1) { // axis x
  const [x, y, z] = c
  if (solid) { for (let i = 0; i < 4; i++) { const w = (2 * R) / 4, y0 = -R + w * (i + 0.5), n = 5, P = []; for (let k = 0; k <= n; k++) { const q = lerp(-R + i * w, -R + (i + 1) * w, k / n) * 0.999, h = Math.sqrt(Math.max(0, R * R - q * q)); P.push([q, h]) } const Q = [...P.map(([q, h]) => [h, q]), ...P.reverse().map(([q, h]) => [-h, q])].filter((p, k, A) => !k || Math.hypot(p[0] - A[k - 1][0], p[1] - A[k - 1][1]) > 0.02)
      const m = K.m.clone(); K.at(x, y, z, Math.PI / 2, 0, 0); K.vary('wood', [0.66, 0.57, 0.48], 0.25); K.plate(Q, 0.17, { bev: 0.014 }); K.m.copy(m) }
    for (let i = 0; i < 9; i++) { const g = (i / 9) * 6.283; for (const s of [-1, 1]) studs(K, [[x + s * 0.082, y + Math.cos(g) * R * 0.78, z + Math.sin(g) * R * 0.78]], [s, 0, 0], 0.035) } }
  else { const n = 16; for (let i = 0; i < n; i++) { const g = (i / n) * 6.2832, h = ((i + 1.02) / n) * 6.2832, p = (a) => [x, y + Math.cos(a) * (R - 0.06), z + Math.sin(a) * (R - 0.06)]; if (i % 2 === 0) K.vary('wood', [0.74, 0.62, 0.52], 0.18); K.beam(p(g), p(h), 0.09, 0.13, { bev: 0.012 }); K.set('iron', 0.85); const o = (a) => [x, y + Math.cos(a) * (R + 0.012), z + Math.sin(a) * (R + 0.012)]; K.beam(o(g), o(h), 0.07, 0.02) }
    for (let i = 0; i < 12; i++) { const g = (i / 12) * 6.2832 + 0.1; K.vary('wood', [0.78, 0.66, 0.55], 0.2); K.rod([x, y + Math.cos(g) * 0.08, z + Math.sin(g) * 0.08], [x, y + Math.cos(g) * (R - 0.1), z + Math.sin(g) * (R - 0.1)], 0.036, 0.028, { seg: 6, rings: 1 }) } }
  const L = solid ? 0.2 : 0.17; K.vary('wood', [0.7, 0.58, 0.48], 0.1); K.rod([x - L, y, z], [x + L, y, z], solid ? 0.15 : 0.12, solid ? 0.12 : 0.09, { seg: 12, rings: 1, cap: 2 }); for (const s of [-0.7, 0.7]) { K.set('iron', 0.85); K.rod([x + s * L - 0.02, y, z], [x + s * L + 0.02, y, z], solid ? 0.15 : 0.12, solid ? 0.15 : 0.12, { seg: 12, rings: 1, cap: 2 }) }
}
function ram(K) {
  const W = 1.12, L = 2.75
  for (const s of [-1, 1]) { saw(K, [s * W, 0.62, -L - 0.15], [s * W, 0.62, L + 0.25], 0.2, 0.24); for (const z of [-L, -0.95, 0.95, L]) { saw(K, [s * W, 0.5, z], [s * W, 1.42, z], 0.17, 0.17) }
    saw(K, [s * W, 1.42, -L - 0.1], [s * W, 1.42, L + 0.1], 0.16, 0.16)
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { if (K.r() < 0.08) continue; plank(K, s * (W + 0.07), 0.84 + i * 0.235, -L + 0.93 + k * 1.84, 0.05, 0.22, 1.8, {}) }
    for (const z of [-L, L, 0]) { saw(K, [s * (W + 0.02), 1.42, z], [0, 2.66, z], 0.15, 0.15, { tint: [0.62, 0.54, 0.47] }) } }
  for (const z of [-L, L]) { saw(K, [-W - 0.1, 0.62, z], [W + 0.1, 0.62, z], 0.2, 0.22); saw(K, [-0.55, 2.05, z], [0.55, 2.05, z], 0.08, 0.1); plank(K, 0, 2.66, z * 1.03, 0.2, 0.24, 0.2) }
  log(K, [0, 2.6, -L - 0.12], [0, 2.6, L + 0.12], 0.09, 0.085, { rings: 6 })
  for (let i = 0; i < 9; i++) if (K.r() > 0.12) plank(K, 0, 0.75, -L + 0.4 + i * 0.62, 2.1, 0.05, 0.2 + 0.1 * K.r())
  for (const z of [-1.72, 1.72]) { K.vary('wood', [0.6, 0.5, 0.42]); K.rod([-1.5, 0.48, z], [1.5, 0.48, z], 0.085, 0.085, { seg: 9, rings: 1, cap: 2 }); for (const s of [-1, 1]) wheel(K, [s * 1.36, 0.46, z], 0.47, true) }
  // hide roof, sagging between the rafters, ragged lower edge
  for (const s of [-1, 1]) for (const inn of [0, 1]) { K.set('hide', inn ? [0.28, 0.24, 0.2] : [1.3, 1.1, 0.9], inn ? 0.4 : 1); const N = 26
    K.grid(N, 9, (a, t) => { const z = lerp(-L - 0.28, L + 0.28, a), rag = t > 0.95 ? 0.05 * vn(a * 40, s) + 0.05 * vn(a * 13, 3 + s) : 0, q = t * 1.2 + rag, sag = -0.045 * Math.sin(t * 3.1) * (0.6 + Math.abs(Math.sin((z / L) * 3.14))) + 0.022 * vn(z * 3, t * 5 + s * 7), nx = 0.742, ny = 0.67, o = 0.12 + sag - inn * 0.035 + (t > 0.8 ? (t - 0.8) * 0.12 : 0); return [s * (q * (W + 0.05) + nx * o - (t < 0.02 ? 0.06 : 0)), 2.72 - q * 1.24 + ny * o, z, z + 3 + s, q * 1.75, inn ? 0.35 : 1] }, s) }
  { K.vary('hide', [0.9, 0.8, 0.7]); K.grid(26, 5, (a, t) => { const z = lerp(-L - 0.3, L + 0.3, a), g = lerp(-1.15, 1.15, t); return [Math.sin(g) * 0.24, 2.68 + Math.cos(g) * 0.17 + 0.015 * vn(z * 4, t * 3), z, t * 0.5, z + 5] }, 1) }
  for (const s of [-1, 1]) for (const z of [-L - 0.28, L + 0.28]) { const P = []; for (let i = 0; i <= 14; i++) { const t = i / 14; P.push([s * (t * 1.2 * (W + 0.05) + 0.12), 2.84 - t * 1.49 + 0.012 * Math.sin(i * 2), z]) } K.vary('rope', 0.9); K.tube(P, 0.028, 5) }
  // the ram: iron head towards +z, slung on ropes
  K.vary('bark', [1.5, 1.35, 1.15], 0.05); K.rod([0, 1.18, -2.6], [0, 1.18, 2.35], 0.25, 0.27, { seg: 14, rings: 8, wob: 0.06, cap: 2 })
  K.set('iron', 1.1); K.rod([0, 1.18, 2.25], [0, 1.18, 2.78], 0.285, 0.29, { seg: 14, rings: 2, wob: 0.02 }); K.rod([0, 1.18, 2.78], [0, 1.18, 3.02], 0.29, 0.2, { seg: 14, rings: 1 }); K.rod([0, 1.18, 3.02], [0, 1.18, 3.2], 0.2, 0.05, { seg: 14, rings: 1 }); K.dome([0, 1.18, 3.19], [0, 0, 1], 0.055, 0.03)
  for (const z of [2.3, 2.6]) { K.set('iron', 0.8); K.rod([0, 1.18, z - 0.035], [0, 1.18, z + 0.035], 0.302, 0.302, { seg: 14, rings: 1, cap: 2 }); for (let i = 0; i < 8; i++) { const g = (i / 8) * 6.28; studs(K, [[Math.cos(g) * 0.3, 1.18 + Math.sin(g) * 0.3, z]], [Math.cos(g), Math.sin(g), 0], 0.022) } }
  for (const z of [-1.9, -0.3, 1.45]) { K.wrap([0, 1.18, z], [0, 0.05, 1], 0.285, 3, 0.026, { pts: 12 }); for (const s of [-1, 1]) { K.vary('rope', 0.9); K.tube([[s * 0.26, 1.24, z], [s * 0.22, 1.6, z + 0.02], [s * 0.12, 2.2, z], [s * 0.06, 2.52, z]], 0.026, 5) } K.wrap([0, 2.6, z], [0, 0, 1], 0.115, 2.5, 0.024, { pts: 8 }) }
}
function brazier(K) {
  for (let i = 0; i < 3; i++) { const g = (i / 3) * 6.283 + 0.5, c = Math.cos(g), s = Math.sin(g); log(K, [c * 0.5, -0.05, s * 0.5], [c * 0.26, 0.78, s * 0.26], 0.052, 0.045, { rings: 3 }); K.wrap([c * 0.3, 0.64, s * 0.3], [-c * 0.3, 1, -s * 0.3], 0.062, 3.5, 0.016, { pts: 8 }); const h = g + 2.094; log(K, [c * 0.34, 0.5, s * 0.34], [0, 0.72, 0], 0.032, 0.03, { rings: 1 }) }
  basket(K, 0, 0.72, 0, 0.44, 0.56)
}
function cart(K) { // tipped forward on its shafts, right wheel off
  const keep = K.m.clone(); K.at(0.05, 0.72, -0.15, 0.0, 0.2, 0.2)
  for (const s of [-1, 1]) { saw(K, [s * 0.55, 0, -1.3], [s * 0.5, -0.02, 2.05], 0.1, 0.12); for (const z of [-1.15, -0.2, 0.8]) saw(K, [s * 0.62, -0.05, z], [s * 0.72, 0.72, z], 0.08, 0.08); for (let i = 0; i < 3; i++) { if (s > 0 && i === 2) continue; plank(K, s * (0.6 + i * 0.028), 0.17 + i * 0.215, -0.2, 0.045, 0.2, 2.2 - (i === 1 && s > 0 ? 0.6 : 0)) } saw(K, [s * 0.72, 0.74, -1.35], [s * 0.72, 0.76, 0.95], 0.08, 0.09) }
  for (let i = 0; i < 9; i++) if (i !== 6) plank(K, 0, 0.075, -1.2 + i * 0.255, 1.16, 0.04, 0.24)
  for (const y of [0.2, 0.42]) plank(K, 0, y, -1.28, 1.2, 0.2, 0.045); saw(K, [-0.5, -0.02, 1.35], [0.5, -0.02, 1.35], 0.07, 0.07)
  K.vary('wood', [0.6, 0.5, 0.42]); K.rod([-0.95, -0.1, -0.3], [0.95, -0.1, -0.3], 0.06, 0.055, { seg: 8, rings: 1, cap: 2 }); wheel(K, [-0.82, -0.1, -0.3], 0.62, false)
  const sack = (c, r, l, ry, k) => { const m = K.m.clone(); K.vary('sack', [1.3, 1.16, 0.95], 0.1); K.grid(22, 14, (a, t) => { const g = a * 6.2832, f = Math.sin(t * Math.PI) ** 0.62 * (t > 0.78 && t < 0.92 ? 1 - 0.72 * Math.sin(((t - 0.78) / 0.14) * Math.PI) : 1), neck = t > 0.9 ? 0.26 : 0, rr = r * Math.max(0.03, f * (1 + 0.08 * vn(a * 9 + k, t * 5)) + neck) * (1 + 0.16 * Math.sin(g * 7 + k) * (t > 0.5 ? (t - 0.5) * 2.2 : 0) + 0.05 * vn(Math.cos(g) * 2.4 + k, t * 7 + Math.sin(g) * 2.4)), x = Math.cos(g) * rr, y = Math.sin(g) * rr * 0.72, z = (t - 0.5) * l, C = Math.cos(ry), S = Math.sin(ry); return [c[0] + x * C + z * S, c[1] + Math.max(y, -r * 0.55), c[2] - x * S + z * C, a * 2, t * 0.9, 0.55 + 0.45 * Math.min(1, (y / r + 0.7))] }, 1); K.m.copy(m); K.wrap([c[0] + Math.sin(ry) * l * 0.35, c[1], c[2] + Math.cos(ry) * l * 0.35], [Math.sin(ry), 0, Math.cos(ry)], r * 0.34, 3, 0.016, { pts: 8, sq: 0.75 }) }
  sack([-0.1, 0.42, -0.75], 0.44, 1.05, 1.4, 1); sack([0.05, 0.4, 0.1], 0.4, 0.95, 1.8, 5); sack([-0.05, 0.86, -0.35], 0.38, 0.95, 0.5, 9)
  // wicker basket
  K.vary('rope', [0.85, 0.72, 0.55]); for (let j = 0; j < 9; j++) { const P = []; for (let i = 0; i <= 16; i++) { const g = (i / 16) * 6.2832; P.push([0.15 + Math.cos(g) * (0.24 + j * 0.008 + 0.012 * (i % 2 ^ j % 2)), 0.13 + j * 0.045, 0.72 + Math.sin(g) * (0.24 + j * 0.008 + 0.012 * (i % 2 ^ j % 2))]) } K.tube(P, 0.026, 4) }
  K.m.copy(keep); K.at(1.15, 0.07, 0.55, 0.4, 0.1, Math.PI / 2 - 0.12); wheel(K, [0, 0, 0], 0.62, false); K.m.copy(keep)
  plank(K, 1.0, 0.04, -0.7, 0.2, 0.04, 1.3); plank(K, -1.2, 0.03, 0.9, 0.16, 0.04, 0.9)
}
function mantlet(K) {
  const keep = K.m.clone(); K.at(0, 0, 0, 0, -0.16, 0); const n = 7, W = 1.7
  for (let i = 0; i < n; i++) { const w = W / n, x = -W / 2 + w * (i + 0.5), h = 1.78 + 0.16 * vn(i * 1.7, 4) + (i === 5 ? -0.16 : 0); plank(K, x, h / 2, 0, w - 0.012, h, 0.07, { bev: 0.014, jit: 0.026 }) }
  for (const y of [0.42, 1.4]) { saw(K, [-W / 2 - 0.06, y, -0.08], [W / 2 + 0.06, y, -0.08], 0.09, 0.1); K.vary('iron', 0.85, 0.1); K.box(0, y, 0.045, W + 0.02, 0.09, 0.015); const L = []; for (let i = 0; i < n; i++) for (const s of [-0.06, 0.06]) L.push([-W / 2 + (W / n) * (i + 0.5) + s, y, 0.052]); studs(K, L, [0, 0, 1], 0.024) }
  // rawhide patch nailed over the middle
  K.set('hide', [0.82, 0.78, 0.72]); K.grid(12, 8, (a, t) => [lerp(-0.56, 0.58, a) + 0.03 * vn(t * 6, 1), lerp(0.56, 1.28, t) + 0.03 * vn(a * 7, 2), 0.05 + 0.012 * vn(a * 5, t * 5) + 0.012, a * 1.9 + 0.45, t * 1.2 + 0.1], 1)
  K.m.copy(keep); for (const s of [-1, 1]) { log(K, [s * 0.62, 1.42, -0.32], [s * 0.7, -0.05, -1.12], 0.05, 0.055, { rings: 3 }); log(K, [s * 0.66, 0.1, -0.02], [s * 0.7, 0.12, -1.1], 0.045, 0.045, { rings: 2 }); K.wrap([s * 0.62, 1.38, -0.33], [0, 1, 0.4], 0.075, 3, 0.015, { pts: 8 }) } log(K, [-0.8, 0.13, -1.02], [0.8, 0.13, -1.02], 0.045, 0.04, { rings: 3 })
  // arrows stuck in it
  for (const [x, y] of [[-0.42, 1.1], [0.2, 1.52], [0.5, 0.72]]) { K.set('wood', [1.3, 1.1, 0.8]); K.rod([x, y, 0.02 - y * 0.16], [x + 0.06, y + 0.16, 0.62 - y * 0.16], 0.008, 0.008, { seg: 4, rings: 1 }); K.set('sack', [0.7, 0.66, 0.6]); for (const a of [0, 1.57]) K.beam([x + 0.045, y + 0.12, 0.47 - y * 0.16], [x + 0.06, y + 0.16, 0.6 - y * 0.16], a ? 0.06 : 0.004, a ? 0.004 : 0.06) }
}
function banner(K) {
  K.vary('wood', [1.25, 1.0, 0.66], 0.05); K.rod([0, -0.1, 0], [0, 5.62, 0], 0.045, 0.036, { seg: 9, rings: 8, bend: 0.02 }); for (let y = 0.45; y < 5.5; y += 0.62) { K.set('wood', [0.8, 0.62, 0.4]); K.rod([0, y - 0.012, 0], [0, y + 0.012, 0], 0.052, 0.052, { seg: 9, rings: 1 }) }
  K.set('iron', 1); K.rod([0, 5.55, 0], [0, 5.78, 0], 0.052, 0.04, { seg: 8, rings: 1, wob: 0.05 }); K.rod([0, 5.78, 0], [0, 5.86, 0], 0.035, 0.09, { seg: 4, rings: 1 }); K.rod([0, 5.86, 0], [0, 6.14, 0], 0.09, 0.004, { seg: 4, rings: 1 })
  K.vary('wood', [1.2, 0.95, 0.62], 0.05); K.rod([-0.86, 5.18, 0.07], [0.86, 5.2, 0.07], 0.034, 0.03, { seg: 8, rings: 3, bend: 0.01, cap: 2 }); K.wrap([0, 5.19, 0.035], [0.7, 0.7, 0], 0.07, 4, 0.014, { pts: 8 }); K.wrap([0, 5.19, 0.035], [-0.7, 0.7, 0], 0.07, 3, 0.014, { pts: 8 }); K.wrap([0, 5.42, 0], [0, 1, 0], 0.05, 4, 0.013, { pts: 8 })
  for (const s of [-1, 1]) { K.vary('rope', 0.7); K.tube([[0, 5.44, 0.03], [s * 0.3, 5.33, 0.05], [s * 0.6, 5.22, 0.08]], 0.011, 4); K.wrap([s * 0.6, 5.19, 0.07], [1, 0, 0], 0.04, 5, 0.012, { pts: 7 }) }
  // cloth: hung in front of the pole, uv 0..1 over the whole flag, v = 0 at the top bar
  const w = 1.16, h = 3.75, nu = 12, nv = 24, q = []; K.vary('cloth', [0.62, 0.92, 1.05], 0.04); const ph = 0.37
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, right = Math.max(0, (u - 0.72) / 0.28), t = Math.max(v < 0.4 ? 0 : (v - 0.4) / 0.6, right * (0.7 + 0.3 * v) * Math.min(1, v * 3)); K.fx = [v * 0.85, t, u * 0.8 + v * 0.35 * right, ph]; q.push(K.v((u - 0.5) * w * (1 - 0.06 * v), 5.16 - v * h, 0.115 + 0.035 * Math.sin(u * 14 + v * 2) * (0.3 + v) + 0.02 * vn(u * 4, v * 6), 0, 0, 1, u, v, 0.95)) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = q[j * (nu + 1) + i]; K.quad(a, a + nu + 1, a + nu + 2, a + 1) } K.fx = [0, 0, 0, 0]
}
function gate(K, s) { // origin at the outer hinge, leaf runs towards -s x for 5 m
  const n = 14, w = 4.92 / n; for (let i = 0; i < n; i++) { const x = -s * (0.08 + w * (i + 0.5)), h = 5.28 + 0.24 * vn(i * 2.3, s * 3); log(K, [x, 0.05, 0], [x + 0.02 * vn(i, 5), h, 0.02 * vn(i, 9)], w * 0.53, w * 0.47, { rings: 4, seg: 8, tip: 0.42, bend: 0.012, tint: 0.85 }) }
  for (const y of [0.7, 2.72, 4.62]) { log(K, [-s * 0.02, y, -0.24], [-s * 4.95, y + 0.04, -0.24], 0.1, 0.09, { rings: 4, seg: 8 }); K.vary('iron', 0.9, 0.1); K.box(-s * 2.5, y, 0.2, 4.95, 0.15, 0.025, { bev: 0.006, jit: 0.02 }); const L = []; for (let i = 0; i < n; i++) L.push([-s * (0.08 + w * (i + 0.5)), y, 0.212]); studs(K, L, [0, 0, 1], 0.042); for (let i = 1; i < n; i += 4) K.wrap([-s * (0.08 + w * (i + 0.5)), y, -0.12], [0.5, 1, 0], 0.2, 2, 0.02, { pts: 9, sq: 1 }) }
  for (const [a, b] of [[0.8, 2.6], [2.84, 4.5]]) log(K, [-s * 0.2, a, -0.27], [-s * 4.8, b, -0.27], 0.085, 0.075, { rings: 4, seg: 8 })
  log(K, [0, -0.5, 0], [0, 6.35, 0], 0.27, 0.235, { rings: 7, seg: 13, tip: 0.5, tint: 0.9 }); for (const y of [0.7, 2.72, 4.62, 5.6]) { K.vary('iron', 0.85); K.rod([0, y - 0.07, 0], [0, y + 0.07, 0], 0.285, 0.285, { seg: 13, rings: 1, wob: 0.03 }) }
  if (s) K.wrap([0, 5.2, 0], [0.1, 1, 0], 0.27, 5, 0.026, { pts: 12 })
}
function wing(K, s) {
  for (let i = 0; i < 26; i++) { const x = s * (0.2 + i * 0.392), h = 3.7 + 0.24 * vn(i * 1.3, s * 5), z = 0.05 * vn(i * 1.9, 2); log(K, [x, -1.2, z], [x + 0.07 * vn(i * 1.1, 7), h, z + 0.07 * vn(i, 4)], 0.2 + 0.018 * vn(i, 1), 0.172, { rings: 4, seg: 8, tip: 0.45, bend: 0.02 }) }
  for (const y of [0.85, 2.72]) { for (let k = 0; k < 2; k++) log(K, [s * (0.05 + k * 5.0), y + 0.02 * k, 0.25], [s * (5.2 + k * 5.0), y + 0.05, 0.25], 0.085, 0.072, { rings: 4, seg: 8 }); for (let i = 1; i < 26; i += 3) K.wrap([s * (0.2 + i * 0.392), y, 0.13], [0.55 * (i % 2 ? 1 : -1), 1, 0], 0.23, 1.8, 0.019, { pts: 9 }) }
  for (let i = 0; i < 3; i++) { const x = s * (1.4 + i * 3.7); log(K, [x, 2.75, -0.18], [x, -0.4, -1.9], 0.1, 0.12, { rings: 4, seg: 8 }) }
}
function tower(K) {
  const X = (y) => lerp(1.62, 1.36, y / 9), P = (sx, y, sz) => [sx * X(y), y, sz * X(y)]
  for (const a of [-1, 1]) for (const b of [-1, 1]) log(K, P(a, -0.4, b), P(a, 8.9, b), 0.16, 0.125, { rings: 9, seg: 10, bend: 0.03 })
  const Y = [0.55, 2.7, 4.8, 6.55]
  for (const y of Y) for (const s of [-1, 1]) { log(K, add(P(-1, y, s), [-0.22, 0, 0]), add(P(1, y, s), [0.22, 0, 0]), 0.085, 0.08, { rings: 3, seg: 8 }); log(K, add(P(s, y + 0.16, -1), [0, 0, -0.22]), add(P(s, y + 0.16, 1), [0, 0, 0.22]), 0.085, 0.08, { rings: 3, seg: 8 }); for (const t of [-1, 1]) K.wrap(P(s, y + 0.08, t), [0.5 * t, 1, 0.5], 0.19, 3, 0.022, { pts: 9 }) }
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const f = (k + (s > 0)) % 2 ? 1 : -1; log(K, add(P(-f, Y[k], s), [0, 0, s * 0.1]), add(P(f, Y[k + 1], s), [0, 0, s * 0.1]), 0.06, 0.055, { rings: 3, seg: 7 }); log(K, add(P(s, Y[k], -f), [s * 0.1, 0, 0]), add(P(s, Y[k + 1], f), [s * 0.1, 0, 0]), 0.06, 0.055, { rings: 3, seg: 7 }) }
  for (let i = 0; i < 12; i++) plank(K, 0, 6.76, -1.76 + i * 0.32, 3.9, 0.07, 0.3)
  // parapet of upright planks, one hide-covered side
  for (let sd = 0; sd < 4; sd++) { const m = K.m.clone(); K.at(0, 0, 0, (sd * Math.PI) / 2); for (let i = 0; i < 11; i++) { const h = 1.0 + 0.1 * vn(i * 1.7, sd * 4); if (sd === 2 && i > 4 && i < 7) continue; plank(K, -1.72 + i * 0.344, 6.8 + h / 2, 1.84, 0.325, h, 0.06, { jit: 0.03 }) } saw(K, [-1.9, 7.62, 1.77], [1.9, 7.62, 1.77], 0.08, 0.1); saw(K, [-1.9, 7.0, 1.77], [1.9, 7.0, 1.77], 0.08, 0.1)
    if (sd === 0 || sd === 1) { K.set('hide', [0.95, 0.86, 0.78]); K.grid(12, 6, (a, t) => [lerp(-1.2, 1.3, a), lerp(7.86, 6.98 + 0.08 * vn(a * 7, sd), t), 1.9 + 0.025 * vn(a * 5, t * 3 + sd) + 0.02, a * 3.8, t * 1.4], -1) }
    log(K, [-1.5, 8.86, 1.4], [1.5, 8.88, 1.4], 0.08, 0.075, { rings: 3, seg: 8 }); K.m.copy(m) }
  // plank roof in lapped rows with straw showing
  for (let sd = 0; sd < 4; sd++) { const m = K.m.clone(); K.at(0, 0, 0, (sd * Math.PI) / 2); const R = 2.15, H = 1.25; for (let j = 0; j < 6; j++) { const t0 = j / 6, t1 = (j + 1.25) / 6, w0 = R * (1 - t0), n = Math.max(1, Math.round((2 * w0) / 0.36)); for (let i = 0; i < n; i++) { if (K.r() < 0.05) continue; const x = -w0 + ((2 * w0) / n) * (i + 0.5), x1 = x * (1 - Math.min(1, t1)) / (1 - t0), y0 = 8.72 + H * t0 + 0.05 + 0.015 * K.r(), y1 = 8.72 + H * Math.min(1, t1) - 0.0; K.vary('wood', [0.62, 0.56, 0.5], 0.28); K.beam([x, y0, w0 + 0.05 * K.r()], [x1, y1, R * (1 - Math.min(1, t1))], (2 * w0) / n - 0.01, 0.04, { jit: 0.02 }) } } K.set('wood', [0.4, 0.34, 0.3], 0.5); K.tri(K.v(-R + 0.1, 8.7, R - 0.1, 0, -1, 0, 0, 0), K.v(R - 0.1, 8.7, R - 0.1, 0, -1, 0, 4, 0), K.v(0, 9.86, 0, 0, -1, 0, 2, 2)); K.m.copy(m) }
  for (const a of [-1, 1]) for (const b of [-1, 1]) log(K, [a * 2.2, 8.74, b * 2.2], [a * 0.04, 10.02, b * 0.04], 0.06, 0.05, { rings: 3, seg: 7 }); log(K, [0, 9.7, 0], [0, 10.5, 0], 0.07, 0.05, { rings: 1, seg: 8, tip: 0.25 })
  // ladder at the back
  for (const s of [-1, 1]) log(K, [0.25 + s * 0.24, 0, -2.5], [0.25 + s * 0.22, 7.3, -1.92], 0.045, 0.04, { rings: 5, seg: 7 }); for (let i = 0; i < 17; i++) { const y = 0.35 + i * 0.4; K.vary('wood', [0.9, 0.78, 0.64]); K.rod([-0.02, y, -2.5 + 0.0795 * y], [0.52, y + 0.02 * vn(i, 3), -2.5 + 0.0795 * y], 0.022, 0.022, { seg: 5, rings: 1 }) }
}
// one entry per item: {geo, material, depth}. o.ink(uv) paints a sign on the banner (vec4: rgb, alpha)
export function timbers(o = {}) {
  const model = o.model ?? T.modelWorldMatrix, m = piece({ model, mud: 0.55 }), d = pieceDepth({ model }), mb = piece({ model, mud: 0.4, cloth: true, ink: o.ink }), db = pieceDepth({ model, cloth: true })
  const mk = (f, seed, ...a) => { const K = new Kit(seed); f(K, ...a); return { geo: K.geometry(), material: m, depth: d, tris: K.tris } }
  const K = new Kit(9, true); banner(K)
  return { stakes: mk(stakes, 1), ram: mk(ram, 2), brazier: mk(brazier, 3), cart: mk(cart, 4), mantlet: mk(mantlet, 5), banner: { geo: K.geometry(), material: mb, depth: db, tris: K.tris }, gate_l: mk(gate, 6, -1), gate_r: mk(gate, 7, 1), wing_l: mk(wing, 8, -1), wing_r: mk(wing, 10, 1), tower: mk(tower, 11) }
}
