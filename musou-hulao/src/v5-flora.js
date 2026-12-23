// v5 plants and earthworks beside the Hulao field: loess cliff on the right, low banks on the left, three trees, thorn, grass, fallen clods.
// load(); const f = await flora({ scene, still, live, groundY }); f.toggle(bool); f.info
import { THREE, T, S, U, noise, mat, clip, mesh, shade, finish, sunShade, texArray, rng, sst, dither } from './lib.js'
import { unpack } from './pack5.js'
import { Bag, locust, thuja, dead, thorn, tuft, clod, fallen } from './v5-flora-grow.js'
const { attribute, varying, positionLocal, cameraPosition, texture, vec2, vec3, vec4, float, int, mix, smoothstep, step, normalize, dFdx, dFdy, max, min, abs, sin, cos, cross, clamp, length, floor, fract, select } = T
const X = {}, PATH = 276.7 // metres of cliff foot under the four sheets
let wait
export const load = () => (wait ??= (async () => {
  const A = 'assets/v5/flora_', q = (k, n) => Array.from({ length: n }, (_, i) => `${A}${k}${i}.webp`), an = S.tier.aniso
  ;[X.c, X.n, X.s, X.lc, X.ln, X.cliff] = await Promise.all([texArray(q('c', 4), { srgb: true, aniso: an, clamp: true }), texArray(q('n', 4), { aniso: an, clamp: true }), texArray(q('s', 4), { aniso: an, clamp: true }), texArray(q('leaf', 12), { srgb: true, aniso: Math.min(4, an) }), texArray(q('leafn', 12), { aniso: Math.min(4, an) }), unpack(A + 'cliff.pack.gz')])
})())
const leafC = (uv, l) => texture(X.lc, uv).depth(int(l)), leafN = (uv, l) => texture(X.ln, uv).depth(int(l))
const LOESS = [0.262, 0.182, 0.11]

// ---- earth close up: cracked loess on faces, dead sod on flats. Tf, Bf: axes of the face; f: metres along the face
function earth({ P, N, n1, base, f, Tf, sod, D, ao, bake }) {
  const nearD = smoothstep(70, 8, D).toVar(), t1 = leafC(f.div(2.3), 10).rgb, t2 = leafC(f.yx.div(7.9).add(0.31), 10).rgb, m1 = leafN(f.div(2.3), 10).rgb.toVar(), m2 = leafN(f.yx.div(7.9).add(0.31), 10).rgb
  const rot = (c, s) => vec2(P.x.mul(c).add(P.z.mul(s)), P.z.mul(c).sub(P.x.mul(s))), w = noise(P.xz.mul(0.0217)).toVar(), g = mix(noise(rot(0.8, 0.6).mul(0.071)), noise(rot(0.28, 0.96).mul(0.123)), 0.45).toVar(), gc = leafC(rot(0.6, 0.8).div(2.7), 11).rgb.mul(0.6).add(leafC(rot(0.96, -0.28).div(4.3), 11).rgb.mul(0.4)), gn = leafN(rot(0.6, 0.8).div(2.7), 11).rgb
  const a = base.mul(mix(vec3(1), t1.div(vec3(...LOESS)), nearD.mul(0.85))).mul(mix(vec3(1), t2.div(vec3(...LOESS)), 0.55)).toVar()
  const e = m1.xy.sub(0.5).mul(nearD.mul(2)).add(m2.yx.sub(0.5).mul(0.7)), n = normalize(n1.add(Tf.mul(e.x)).add(vec3(0, 1, 0).mul(e.y))).toVar()
  const grown = smoothstep(0.32, 0.62, sod.add(g.r.sub(0.5).mul(0.75)).add(w.r.sub(0.5).mul(0.5))).toVar()
  // on a slope the sod slips: level bare treads, dark under the lip, and grass in clumps between
  const sl = smoothstep(0.94, 0.7, N.y).toVar(), al = P.z.sub(P.x.mul(0.37)), tr = noise(vec2(al.mul(0.031), P.y.mul(0.17).add(g.r.mul(0.16)))).toVar(), tf = noise(vec2(al.mul(0.19), P.y.mul(0.27))).toVar(), tread = tr.r.add(tf.b.sub(0.5).mul(0.45)).toVar(), clump = mix(1, smoothstep(0.32, 0.68, tf.r).mul(1.05).add(0.5), sl)
  grown.mulAssign(float(1).sub(smoothstep(0.5, 0.6, tread).mul(sl).mul(0.88)))
  const straw = mix(vec3(0.158, 0.112, 0.056), vec3(0.083, 0.069, 0.032), smoothstep(0.35, 0.65, w.g.mul(0.6).add(g.r.mul(0.4)))).mul(g.b.mul(0.7).add(0.62)).mul(clump).mul(mix(1, smoothstep(0.5, 0.4, tread).mul(0.55).add(0.45), sl))
  a.assign(mix(a, mix(straw, gc.mul(straw).mul(7), nearD.mul(0.6)), grown)); n.assign(normalize(mix(n, normalize(N.add(vec3(gn.x.sub(0.5), 0, gn.y.sub(0.5)).mul(1.1)).add(vec3(g.r.sub(0.5), 0, g.b.sub(0.5)).mul(0.5))), grown)))
  n.assign(normalize(n.add(vec3(tf.g.sub(0.5), tr.g.sub(0.5).add(tf.b.sub(0.5)).mul(1.3), tf.b.sub(0.5)).mul(sl.mul(sod).mul(0.95)))))
  const hollow = ao.mul(mix(1, m1.z.mul(0.8).add(0.36), nearD))
  return finish(shade({ p: P, n, a, r: float(0.93), ao: hollow, sh: sunShade(P, N, { push: 0.14 }).mul(mix(bake, 1, grown.mul(0.6))), spec: 0.4 }), P)
}
function cliffMat() {
  const uv = varying(attribute('uv', 'vec2')), wf = varying(attribute('wf', 'vec4')), G = varying(attribute('normal', 'vec3')), P = varying(positionLocal)
  return mat(clip(positionLocal), () => {
    const q = vec2(uv.x.mul(4), uv.y).toVar(), k = clamp(floor(q.x), 0, 3).toVar(), gx = dFdx(q).toVar(), gy = dFdy(q).toVar(), l = vec2(clamp(q.x.sub(k), 0.0003, 0.9997), q.y), rd = (t) => texture(t, l).depth(int(k)).grad(gx, gy)
    const D = length(P.sub(cameraPosition)).toVar(), N = normalize(G).toVar(), m = rd(X.n).rgb.toVar(), nm = m.xy.mul(2).sub(1).toVar(), O = normalize(vec3(wf.x.mul(2).sub(1), 0, wf.y.mul(2).sub(1))), t = vec3(O.z, 0, O.x.negate())
    const n1 = normalize(t.mul(nm.x).add(vec3(0, nm.y, 0)).add(O.mul(float(1).sub(nm.x.mul(nm.x)).sub(nm.y.mul(nm.y)).max(0.01).sqrt()))).toVar()
    return earth({ P, N, n1: normalize(mix(n1, N, wf.z)), base: rd(X.c).rgb, f: mix(mix(P.zy, P.xy, step(abs(N.x), abs(N.z))), P.xz, step(0.5, wf.z)), Tf: t, sod: wf.z, D, ao: m.z, bake: rd(X.s).r })
  }, { side: THREE.DoubleSide })
}
function bankMat() {
  const G = varying(attribute('normal', 'vec3')), I = varying(attribute('wf', 'vec4')), P = varying(positionLocal)
  return mat(clip(positionLocal), () => {
    const N = normalize(G).toVar(), D = length(P.sub(cameraPosition)).toVar(), side = step(abs(N.x), abs(N.z)), t = normalize(vec3(N.z, 0, N.x.negate()).add(vec3(0.0001, 0, 0))), steep = smoothstep(0.86, 0.68, N.y).toVar(), al = mix(P.z, P.x, side)
    const bed = noise(vec2(al.mul(0.021), P.y.mul(0.31).add(noise(P.xz.mul(0.06)).r.mul(0.2)))).toVar(), rib = noise(vec2(al.mul(0.19), P.y.mul(0.03))).toVar()
    const base = vec3(...LOESS).mul(mix(1, bed.r.mul(0.7).add(0.6), steep)).mul(mix(1, rib.r.mul(0.9).add(0.5), steep.mul(0.8))).toVar(), n1 = normalize(N.add(t.mul(rib.b.sub(0.5).mul(steep).mul(1.2))).add(vec3(0, bed.b.sub(0.5).mul(steep).mul(0.5), 0)))
    return earth({ P, N, n1, base, f: mix(P.xz, vec2(al, P.y), step(0.5, steep)), Tf: t, sod: I.x, D, ao: I.y, bake: float(1) })
  }, { side: THREE.DoubleSide })
}

// ---- plants. One material for the merged stand; the same one, instanced, for what stands close
const cutoff = (D) => mix(0.46, 0.2, smoothstep(7, 48, D))
function plantMat(near, shadow) {
  const nr = attribute('nrm', 'vec4'), tg = attribute('tg', 'vec4'), wd = attribute('wd', 'vec4'), uv = varying(attribute('tuv', 'vec2')), W = varying(wd)
  let p, turn = (v) => v, org, rad, tint
  if (near) { const gi = attribute('gi', 'vec4'), gj = attribute('gj', 'vec4'), c = cos(gj.x), s = sin(gj.x); turn = (v) => vec3(v.x.mul(c).add(v.z.mul(s)), v.y, v.z.mul(c).sub(v.x.mul(s))); p = turn(positionLocal).mul(gi.w).add(gi.xyz); org = gi.xz; rad = gj.z; tint = gj.y } else { const pc = attribute('pc', 'vec4'); p = positionLocal; org = pc.xy; rad = pc.z; tint = pc.w }
  // the limbs lean with the gust, then the leaves shiver on their own
  const gust = noise(org.mul(0.017).sub(U.wind.mul(U.time).mul(0.05))).r, own = noise(p.xz.mul(0.05).sub(U.wind.mul(U.time).mul(0.09)).add(p.y.mul(0.031))).r, t = U.time
  const lean = gust.mul(0.5).add(sin(t.mul(1.15).add(tint.mul(40))).mul(0.1)).add(own.sub(0.5).mul(0.9)).mul(wd.x), quiver = wd.y.mul(own.mul(1.5).add(0.25)), ph = wd.z.mul(50)
  const wp = shadow ? p : p.add(vec3(U.wind.x, 0, U.wind.y).mul(lean)).add(vec3(sin(t.mul(5.3).add(ph)), sin(t.mul(6.7).add(ph.mul(1.7))), cos(t.mul(4.6).add(ph.mul(1.3)))).mul(quiver.mul(0.022)))
  const D0 = length(org.sub(cameraPosition.xz)), fade = clamp(rad.sub(D0).div(3), 0, 1), keep = near ? fade : float(1).sub(fade), P = varying(wp), K = varying(keep), N = varying(turn(nr.xyz)), A = varying(nr.w), Tg = varying(turn(tg.xyz)), J = varying(tint)
  if (shadow) return mat(clip(wp), () => { const l = floor(W.w.mul(255).add(0.5)); T.Discard(leafC(uv, l).a.lessThan(0.4)); return vec4(0) }, { side: THREE.DoubleSide })
  return mat(clip(wp.mul(step(0.002, keep))), () => {
    const l = floor(W.w.mul(255).add(0.5)).toVar(), c = leafC(uv, l).toVar(), D = length(P.sub(cameraPosition)).toVar(), k = dither()
    T.Discard(c.a.lessThan(cutoff(D)).or(near ? k.greaterThan(K) : k.lessThan(float(1).sub(K))))
    const leaf = step(l, 6.5).toVar(), m = leafN(uv, l).rgb.toVar(), n0 = normalize(N).toVar(), t0 = normalize(Tg), b0 = cross(n0, t0), e = m.xy.mul(2).sub(1), n = normalize(n0.add(t0.mul(e.x.mul(mix(1.1, 0.75, leaf)))).add(b0.mul(e.y.mul(mix(1.1, 0.75, leaf))))).toVar()
    const g = fract(J.mul(7.31).add(W.z.mul(0.45))), a = c.rgb.mul(mix(vec3(1), mix(vec3(0.7, 0.82, 0.72), vec3(1.25, 1.1, 0.92), g), leaf)).toVar()
    a.mulAssign(select(abs(l.sub(10)).lessThan(0.5), vec3(0.66, 0.6, 0.55), select(abs(l.sub(9)).lessThan(0.5), mix(vec3(0.36, 0.32, 0.28), vec3(0.74, 0.69, 0.63), smoothstep(0.34, 0.66, noise(vec2(uv.x, uv.y.mul(0.13))).r)).mul(smoothstep(0.25, 0.6, noise(vec2(uv.x.mul(3), uv.y.mul(0.41))).g).mul(0.6).add(0.52)), select(abs(l.sub(8)).lessThan(0.5), vec3(0.62, 0.6, 0.6), select(abs(l.sub(2.5)).lessThan(1), vec3(0.62, 0.68, 0.7), vec3(1))))))
    a.assign(mix(a, vec3(...LOESS).mul(0.72), smoothstep(0.02, 0, W.x).mul(step(6.5, l)).mul(step(l, 9.5)).mul(0.6)))
    // dust carried up the foot of the bole, and earth-coloured variation on the clods
    a.mulAssign(mix(noise(P.xz.mul(0.6).add(P.y.mul(0.35))).r.mul(0.6).add(0.72), 1, leaf))
    const ao = A.mul(mix(m.z.mul(0.85).add(0.3), 1, leaf)), sh = sunShade(P, mix(n0, U.sun, leaf.mul(0.7)), { taps: 3, push: 0.16 })
    return finish(shade({ p: P, n, a, r: mix(0.92, 0.66, leaf), ao, sh, trans: leaf.mul(1.5), spec: mix(0.4, 0.3, leaf) }), P)
  }, { side: THREE.DoubleSide })
}
const i8 = (a) => Int8Array.from(a, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 127)), u8 = (a) => Uint8Array.from(a, (v) => Math.round(Math.max(0, Math.min(1, v)) * 255))
function solo(b, cap) {
  const g = new THREE.InstancedBufferGeometry(), at = (k, a, s, n) => g.setAttribute(k, new THREE.BufferAttribute(a, s, n))
  at('position', new Float32Array(b.p), 3); at('nrm', i8(b.n), 4, true); at('tg', i8(b.t), 4, true); at('tuv', new Float32Array(b.u), 2); at('wd', u8(b.w), 4, true); g.setIndex(b.id)
  const ib = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 8), 8); ib.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('gi', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('gj', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.instanceCount = 0
  return { g, ib, cap }
}
// everything standing, in one buffer. put: { b, x, y, z, s, ry, rad, tint, tilt }
function merge(L) {
  let nv = 0, ni = 0; for (const o of L) { nv += o.b.count; ni += o.b.id.length }
  const p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), t = new Int8Array(nv * 4), u = new Float32Array(nv * 2), w = new Uint8Array(nv * 4), c = new Float32Array(nv * 4), id = new Uint32Array(ni), q = new THREE.Quaternion(), e = new THREE.Euler(), m = new THREE.Matrix4(); let v = 0, k = 0
  for (const { b, x, y, z, s = 1, ry = 0, rad = 0, tint = 0, tilt = 0 } of L) {
    b.pk ??= { n: i8(b.n), t: i8(b.t), w: u8(b.w), p: new Float32Array(b.p), u: new Float32Array(b.u), id: new Uint32Array(b.id) }
    const { p: P, n: N, t: G, u: M, w: W, id: I } = b.pk, a = m.makeRotationFromQuaternion(q.setFromEuler(e.set(tilt, ry, tilt * 0.7, 'YXZ'))).elements, h = b.count, tile = W[3] >= 10 ? s : 1
    for (let i = 0; i < h; i++) {
      const i3 = i * 3, i4 = i * 4, o = (v + i) * 3, r = (v + i) * 4
      for (let j = 0; j < 3; j++) { p[o + j] = (P[i3] * a[j] + P[i3 + 1] * a[4 + j] + P[i3 + 2] * a[8 + j]) * s; n[r + j] = N[i4] * a[j] + N[i4 + 1] * a[4 + j] + N[i4 + 2] * a[8 + j]; t[r + j] = G[i4] * a[j] + G[i4 + 1] * a[4 + j] + G[i4 + 2] * a[8 + j] }
      p[o] += x; p[o + 1] += y; p[o + 2] += z; n[r + 3] = N[i4 + 3]; u[(v + i) * 2] = M[i * 2] * tile; u[(v + i) * 2 + 1] = M[i * 2 + 1] * tile
      w[r] = W[i4]; w[r + 1] = W[i4 + 1]; w[r + 2] = W[i4 + 2]; w[r + 3] = W[i4 + 3]; c[r] = x; c[r + 1] = z; c[r + 2] = rad; c[r + 3] = tint
    }
    for (let i = 0; i < I.length; i++) id[k++] = I[i] + v; v += h
  }
  const g = new THREE.BufferGeometry(), at = (k, a, s, n) => g.setAttribute(k, new THREE.BufferAttribute(a, s, n))
  at('position', p, 3); at('nrm', n, 4, true); at('tg', t, 4, true); at('tuv', u, 2); at('wd', w, 4, true); at('pc', c, 4); g.setIndex(new THREE.BufferAttribute(id, 1)); return g
}

// ---- left side: two broken steps of loess, never higher than the evening sun allows (no shadow may reach x = -39)
const wave = (() => { const g = Float32Array.from({ length: 512 }, rng(61)); return (x, y = 0) => { const i = Math.floor(x), j = Math.floor(y), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), a = (p, q) => g[(((i + p) * 73 + (j + q) * 179) % 512 + 512) % 512]; return ((a(0, 0) * (1 - u) + a(1, 0) * u) * (1 - v) + (a(0, 1) * (1 - u) + a(1, 1) * u) * v) * 2 - 1 } })()
function rise(x, z) {
  const a = -x, rag = 0.55 * wave(z / 3.1) + 0.3 * wave(z / 1.15, 3), e1 = 51.5 + 3.6 * wave(z / 19) + 1.8 * wave(z / 7.3, 5) + rag, e2 = 68 + 8 * wave(z / 27, 9) + 2.5 * wave(z / 9, 2) + rag * 1.3, k = 0.62 + 0.38 * wave(z / 23, 7)
  const s1 = (1.1 + 1.5 * k) * (sst(-0.25, 1.25, a - e1) * 0.8 + sst(-2.4, 0.3, a - e1) * 0.2), s2 = (1.2 + 2.1 * k) * (sst(-0.3, 1.7, a - e2) * 0.8 + sst(-3.2, 0.4, a - e2) * 0.2), roll = 0.9 * wave(x / 15, z / 17) + 0.35 * wave(x / 5.3 + 7, z / 5.7)
  const y = s1 + s2 + max0(a - 52) * 0.045 + (roll + 0.4) * sst(0, 8, a - e1), lim = Math.max(0, (a - 41.5) * 0.225), end = sst(4, 19, z) * sst(158, 128, z) * sst(126, 108, a)
  return Math.min(y, lim) * end * (0.72 + 0.28 * sst(-0.7, 0.2, wave(z / 14, 21)))
}
const max0 = (v) => (v > 0 ? v : 0)
function bank(groundY) {
  const xs = []; for (let a = 46.5; a < 127; a += a < 60 ? 0.42 : a < 80 ? 0.62 : 1.9) xs.push(-a)
  const zs = []; for (let z = 2; z <= 160; z += z < 125 ? 0.8 : 1.8) zs.push(z)
  const C = xs.length, R = zs.length, p = new Float32Array(C * R * 3), n = new Float32Array(C * R * 3), w = new Uint8Array(C * R * 4), id = [], h = (x, z) => { const r = rise(x, z); return groundY(x, z) + r - 0.35 * sst(0.12, 0, r) }
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) p.set([xs[i], h(xs[i], zs[j]), zs[j]], (j * C + i) * 3)
  const Y = (i, j) => p[(Math.max(0, Math.min(R - 1, j)) * C + Math.max(0, Math.min(C - 1, i))) * 3 + 1]
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const o = j * C + i, i0 = Math.max(0, i - 1), i1 = Math.min(C - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(R - 1, j + 1), dx = (Y(i1, j) - Y(i0, j)) / (xs[i1] - xs[i0]), dz = (Y(i, j1) - Y(i, j0)) / (zs[j1] - zs[j0]), l = Math.hypot(dx, 1, dz), cav = (Y(i - 3, j) + Y(i + 3, j) + Y(i, j - 2) + Y(i, j + 2)) / 4 - Y(i, j)
    n.set([-dx / l, 1 / l, -dz / l], o * 3); w.set([255 * sst(0.72, 0.9, 1 / l) * (0.55 + 0.45 * sst(0, 0.8, rise(xs[i], zs[j]))), 255 * Math.max(0.35, Math.min(1, 1 - cav * 0.75)), 0, 0], o * 4)
    if (i < C - 1 && j < R - 1) id.push(o, o + 1, o + C, o + 1, o + C + 1, o + C)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('wf', new THREE.BufferAttribute(w, 4, true)); g.setIndex(id); return { g, h }
}

export async function flora({ scene, still, live, groundY }) {
  await load(); const t0 = performance.now(), phone = S.tier.name === 'phone', q = phone ? 0.55 : 1, r = rng(404), group = new THREE.Group(), cast = new THREE.Group()
  // ---- earth
  const cg = X.cliff.cliff, cp = cg.attributes.position.array, cn = cg.attributes.normal, cw = cg.attributes.wf.array, COL = X.cliff.meta.cols, RF = X.cliff.meta.rf, ROW = cp.length / 3 / COL, B = bank(groundY), at = (c, k) => { const i = k * COL + c; return { i, x: cp[i * 3], y: cp[i * 3 + 1], z: cp[i * 3 + 2], ny: cn.getY(i), sod: cw[i * 4 + 2] / 255, ox: cw[i * 4] / 127.5 - 1, oz: cw[i * 4 + 1] / 127.5 - 1 } }
  group.add(mesh(cg, cliffMat(), 2), mesh(B.g, bankMat(), 2)); const solid = mat(clip(positionLocal), vec4(0), { side: THREE.DoubleSide }); cast.add(mesh(cg, solid), mesh(B.g, solid))
  // ---- stock
  const kinds = { locust: [1, 3, 4], thuja: [1, 2, 3], dead: [1, 3, 2], thorn: [1, 2, 3] }, make = { locust, thuja, dead, thorn }, stock = {}; for (const k in kinds) stock[k] = kinds[k].map((s) => make[k](s, q))
  const tg = performance.now(), plants = [], put = [], NEAR = { tree: phone ? 13 : 25, thorn: phone ? 0 : 15 }
  const plant = (k, x, y, z, s, v = (r() * 3) | 0) => { const o = { k, v, x, y, z, s, ry: r() * 6.283, tint: r(), rad: k === 'thorn' ? NEAR.thorn : NEAR.tree }; plants.push(o); put.push({ ...o, b: stock[k][v].far }) }
  const clear = (x, z, d, all = plants) => all.every((o) => Math.hypot(o.x - x, o.z - z) > d), any = (w) => { let t = r(); for (const k in w) if ((t -= w[k]) < 0) return k; return 'locust' }
  // cliff top: loose groups, dark ones first
  const top = []; for (let c = 0; c < COL; c++) for (let k = RF + 3; k < ROW - 2; k++) { const v = at(c, k); if (v.sod > 0.55 && v.ny > 0.8 && v.z > -12 && v.z < 126 && v.x < 92) top.push({ ...v, k }) }
  for (let i = 0, m = 0; i < 4000 && m < 19 && top.length; i++) { const v = top[(r() * top.length) | 0], g = wave(v.z / 13, 31); if (v.k > RF + 12 ? r() < 0.75 : false) continue; if (g < -0.15 || !clear(v.x, v.z, g > 0.45 ? 3.2 : 6)) continue; plant(any({ thuja: 0.47, locust: 0.31, dead: 0.22 }), v.x, v.y - 0.12, v.z, 0.62 + 0.38 * r()); m++ }
  // left banks: the farther back the more, so their shadows fall short of the field
  const lanes = [24, 49.5, 97].map((z) => z - 11.5) // one tree to a lane of evening light, so the field keeps its sun
  for (let i = 0, m = 0; i < 4000 && m < 25; i++) { const a = 56 + 58 * r() ** 0.75, z = 8 + 128 * r(), g = wave(a / 19, z / 21 + 40); if (g < -0.25 || !clear(-a, z, g > 0.4 ? 4 : 7.5)) continue; const lane = z - a * 0.243, front = a < 86; if (a < 66 && r() < 0.6 || front && lanes.some((l) => Math.abs(l - lane) < 7.5)) continue; if (front) lanes.push(lane); plant(any(front ? { locust: 0.22, thuja: 0.4, dead: 0.38 } : { locust: 0.5, thuja: 0.36, dead: 0.14 }), -a, B.h(-a, z) - 0.1, z, (a < 70 ? 0.55 : front ? 0.68 : 0.86) + 0.24 * r()); m++ }
  // by hand: beside the wall, and the edges of the field between the abandoned gear
  for (const [k, v, x, z, s] of [['thuja', 1, -50.5, 9, 0.9], ['thuja', 0, -54, 12.5, 0.72], ['locust', 1, -47.5, 24, 0.72], ['dead', 1, -46.2, 49.5, 0.85], ['locust', 0, -47.6, 97, 0.7], ['dead', 0, 46.4, 33, 0.9], ['locust', 2, 46.6, 49, 0.78], ['dead', 2, 46.9, 77.5, 0.95], ['thuja', 2, 47.3, 104, 0.82], ['locust', 1, 47.2, 118, 0.8]]) plant(k, x, Math.max(groundY(x, z), x < 0 ? B.h(x, z) : -99) - 0.1, z, s, v)
  const trees = plants.length
  // ---- thorn, grass and fallen earth
  const foot = []; for (let c = 0; c < COL; c++) for (let k = 0; k < 45; k++) { const v = at(c, k); if (v.y > groundY(v.x, v.z) + 0.05) { if (v.z > 1 && v.z < 128) foot.push(v); break } }
  const ledge = []; for (let c = 0; c < COL; c++) for (let k = 7; k < RF - 2; k++) { const v = at(c, k); if (v.ny > 0.62 && v.z > 1 && v.y > 1.2) ledge.push(v) }
  const some = (L) => L[(r() * L.length) | 0], bush = (v, x, z, y, s) => plant('thorn', x, y - 0.06, z, s), tufts = [1, 2, 3, 4].map(tuft), lumps = [[1, 1], [2, 1], [3, 1], [4, 2], [5, 2], [6, 2]].map((a) => clod(...a)), blade = (x, y, z, s) => put.push({ b: tufts[(r() * 4) | 0], x, y, z, s, ry: r() * 6.283, tint: r() })
  // grass, shed sprays and crumbs gather at the foot of the trees by the field
  const shed = [1, 2, 3, 5].map(fallen); for (const o of plants.slice(trees - 10, trees)) if (o.k !== 'thorn') {
    const y0 = (x, z) => Math.max(groundY(x, z), x < 0 ? B.h(x, z) : -99), spot = (lo, hi, f) => { const a = r() * 6.283, d = (lo + (hi - lo) * r()) * o.s, x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d; f(x, y0(x, z), z) }
    for (let i = 0; i < 7; i++) spot(0.45, 1.25, (x, y, z) => blade(x, y - 0.03, z, 0.28 + 0.4 * r()))
    for (let i = 0; i < 5; i++) spot(0.6, 1.8, (x, y, z) => { const s = 0.04 + 0.1 * r(); put.push({ b: lumps[(r() * 3) | 0], x, y: y + s * 0.2, z, s, ry: r() * 6.283, tilt: r() - 0.5, tint: r() }) })
    if (o.k !== 'thuja') for (let i = 0; i < (o.k === 'dead' ? 4 : 16); i++) spot(0.5, 4.6, (x, y, z) => put.push({ b: shed[o.k === 'dead' ? 1 : (r() * 4) | 0], x, y: y + 0.02, z, s: 0.7 + 0.6 * r(), ry: r() * 6.283, tint: r() }))
  }
  const lay = (n, f) => { for (let i = 0, m = 0; i < n * 40 && m < n; i++) if (f()) m++ }
  lay(44, () => { const v = some(foot), d = 0.2 + 2.6 * r() ** 2, x = v.x + v.ox * d, z = v.z + v.oz * d; if (x < 48.6 || wave(z / 7, 51) < -0.3 || !clear(x, z, 1)) return; bush(0, x, z, Math.max(groundY(x, z), d < 0.6 ? v.y : -99), 0.65 + 0.6 * r()); return 1 })
  lay(64, () => { const v = some(top); if ((v.k > RF + 8 && (r() < 0.5 || v.x > 80)) || !clear(v.x, v.z, 1.1)) return; bush(0, v.x, v.z, v.y, 0.6 + 0.6 * r()); return 1 })
  lay(40, () => { const v = some(ledge); if (!clear(v.x, v.z, 1.6)) return; bush(0, v.x, v.z, v.y, 0.5 + 0.45 * r()); return 1 })
  lay(48, () => { const a = 47.5 + 44 * r() ** 1.5, z = 6 + 128 * r(); if (wave(a / 9, z / 9 + 60) < -0.1 || !clear(-a, z, 1.1)) return; bush(0, -a, z, B.h(-a, z), 0.65 + 0.7 * r()); return 1 })
  lay(12, () => { const x = (r() < 0.5 ? -1 : 1) * (41 + 6 * r()), z = 18 + 98 * r(); if (!clear(x, z, 4)) return; bush(0, x, z, groundY(x, z), 0.55 + 0.4 * r()); return 1 })
  lay(560, () => { const v = some(top); if (v.k > RF + 11 && (r() < 0.45 || v.x > 82)) return; blade(v.x + (r() - 0.5) * 0.7, v.y - 0.03, v.z + (r() - 0.5) * 0.7, 0.4 + 0.55 * r()); return 1 })
  const rim = []; for (let c = 0; c < COL; c++) for (let k = RF - 1; k < RF + 3; k++) { const v = at(c, k); if (v.z > 1 && v.z < 126) rim.push(v) }
  lay(330, () => { const v = some(rim); blade(v.x, v.y - 0.05, v.z, 0.45 + 0.65 * r()); return 1 })
  lay(90, () => { const v = some(ledge); blade(v.x, v.y - 0.03, v.z, 0.3 + 0.4 * r()); return 1 })
  lay(200, () => { const v = some(foot), d = 3.2 * r(), x = v.x + v.ox * d, z = v.z + v.oz * d; if (x < 48.4) return; blade(x, groundY(x, z) - 0.02, z, 0.32 + 0.5 * r()); return 1 })
  lay(420, () => { const a = 47 + 50 * r() ** 1.4, z = 5 + 130 * r(); blade(-a, B.h(-a, z) - 0.03, z, 0.35 + 0.6 * r()); return 1 })
  lay(phone ? 120 : 460, () => { const v = some(foot), big = r() < 0.08, s = big ? 0.5 + 0.85 * r() : 0.07 + 0.42 * r() ** 2.2, d = -0.3 + 4.6 * r() ** 1.7 + s, x = v.x + v.ox * d, z = v.z + v.oz * d; if (x < 48.2 + s || wave(z / 6, 81) < -0.45) return; put.push({ b: lumps[big ? 3 + ((r() * 3) | 0) : (r() * 3) | 0], x, y: groundY(x, z) + s * (big ? -0.02 : 0.16), z, s, ry: r() * 6.283, tilt: (r() - 0.5) * 0.9, tint: r() }); return 1 })
  // the slipping slopes behind the brow, last so that nothing above moves
  const back = []; for (let c = 0; c < COL; c++) for (let k = RF + 2; k < ROW - 2; k++) { const v = at(c, k); if (v.sod > 0.5 && v.ny > 0.42 && v.ny < 0.86 && v.y > 3 && v.z > -8 && v.z < 128 && v.x < 96) back.push(v) }
  lay(30, () => { const v = some(back); if (!v || !clear(v.x, v.z, 1.3)) return; bush(0, v.x, v.z, v.y, 0.55 + 0.65 * r()); return 1 })
  lay(260, () => { const v = some(back); if (!v) return; blade(v.x, v.y - 0.06, v.z, 0.45 + 0.6 * r()); return 1 })
  // ---- the stand, and who gets drawn in full
  const G = merge(put), M = mesh(G, plantMat(false), 4), Mn = plantMat(true); group.add(M); cast.add(mesh(G, plantMat(false, true)))
  const close = phone ? [] : Object.keys(stock).flatMap((k) => stock[k].map((o, v) => { const s = solo(o.near, k === 'thorn' ? 28 : 12), m = mesh(s.g, Mn, 5); group.add(m); return { ...s, k, v, all: plants.filter((p) => p.k === k && p.v === v), H: o.H, R: o.R } }))
  const fr = new THREE.Frustum(), pv = new THREE.Matrix4(), ball = new THREE.Sphere(); let full = 0
  M.onBeforeRender = (_, __, cam) => {
    const e = cam.matrixWorld.elements; fr.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem); full = 0
    for (const c of close) {
      let n = 0, was = c.g.instanceCount, dirty = false; const a = c.ib.array
      for (const o of c.all) { if (n >= c.cap || Math.hypot(o.x - e[12], o.z - e[14]) > o.rad) continue; ball.center.set(o.x, o.y + c.H * o.s * 0.5, o.z); ball.radius = Math.max(c.H * 0.55, c.R * 1.3) * o.s + 1; if (!fr.intersectsSphere(ball)) continue; if (a[n * 8] !== o.x || a[n * 8 + 2] !== o.z) { a.set([o.x, o.y, o.z, o.s, o.ry, o.tint, o.rad, 0], n * 8); dirty = true } n++ }
      if (dirty) c.ib.needsUpdate = true; c.g.instanceCount = n; full += (n * c.g.index.count) / 3
    }
  }
  scene.add(group); still.add(cast)
  const info = { ms: Math.round(performance.now() - t0), growMs: Math.round(tg - t0), trees, thorns: plants.length - trees, tris: { cliff: cg.index.count / 3, bank: B.g.index.count / 3, stand: G.index.count / 3, near: () => full }, plants }
  return { toggle: (v) => (group.visible = cast.visible = v), info }
}

export async function lab(ctx) {
  const { scene, still, live, groundY, wall } = ctx; await load(); wall.toggle(false)
  if (!window.G?.v5) { const g = await import('./v5-gate.js'); await g.load(); if (!window.LAB.hasGate) await g.gateway({ scene, still, groundY }) }
  const f = await flora({ scene, still, live, groundY }); window.LAB.f = f; const { plants, ...info } = f.info; window.LAB.info = info
  return { update() {}, info }
}
