// v5 ground for Hulao: trodden loess, crossing cart ruts and dead turf (sheets computed by build_v5/ground), real grass and stones.
import { stains, field } from './v5-fx.js'
import { THREE, T, S, U, noise, mat, clip, mesh, depthMat, shade, finish, sunShade, texArray, rng, sst } from './lib.js'
const { attribute, varying, positionLocal, cameraPosition, texture, vec2, vec3, vec4, float, mix, smoothstep, step, normalize, dot, dFdx, dFdy, max, min, abs, sin, cos, clamp, length, select, pow } = T
const X = {}
export const load = async () => {
  const A = (k) => [0, 1, 2].map((i) => `assets/v5/ground_${k}${i}.webp`)
  ;[X.c, X.n, X.h] = await Promise.all([texArray(A('c'), { srgb: true, aniso: 8 }), texArray(A('n'), { aniso: 8 }), texArray(A('h'), { aniso: 4 })])
}
// Height range of each sheet in metres, printed by the generator.
const RANGE = [0.0415, 0.081, 0.0513]
// Cart tracks: [x0, z0, heading, wander]. The first is the road through the gate and follows the bend of the terrain's road.
const TRACKS = [[0, 0, 0, 0], [-9, 60, 0.62, 1.4], [13, 74, -0.95, 2.2], [-20, 104, 1.38, 1.8]]
const lane = (P, k) => {
  const [x0, z0, a, w] = TRACKS[k]
  if (!k) return vec2(P.x.sub(sin(P.z.mul(0.012)).mul(6)).add(sin(P.z.mul(0.15)).mul(0.32)), P.z)
  const x = P.x.sub(x0), z = P.z.sub(z0), c = Math.cos(a), s = Math.sin(a), v = x.mul(s).add(z.mul(c))
  return vec2(x.mul(c).sub(z.mul(s)).add(sin(v.mul(0.045 + k * 0.011).add(k)).mul(w)), v.add(k * 2.7))
}
// Where the turf survives: away from the road, thicker on the verges. The same sums run on the CPU to plant the tufts.
const turfNode = (P) => {
  const n = noise(P.xz.mul(0.031)).r, m = noise(P.xz.mul(0.0093).add(0.41)).r, x = abs(P.x.sub(sin(P.z.mul(0.012)).mul(6)))
  return clamp(smoothstep(20, 46, x.add(n.sub(0.5).mul(34))).mul(0.95).add(smoothstep(0.57, 0.78, m.mul(0.55).add(n.mul(0.45))).mul(smoothstep(3.5, 9, x)).mul(0.8)), 0, 1).mul(smoothstep(4, 15, P.z.add(abs(P.x).mul(0.12))))
}
const pick = (u, v, c) => {
  const d = S.tex.noise.image.data, x = u * 256 - 0.5, y = v * 256 - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, q = (p, r) => d[(((j + r) & 255) * 256 + ((i + p) & 255)) * 4 + c] / 255
  return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b
}
export const turf = (x, z) => {
  const n = pick(x * 0.031, z * 0.031, 0), m = pick(x * 0.0093 + 0.41, z * 0.0093 + 0.41, 0), d = Math.abs(x - Math.sin(z * 0.012) * 6)
  return Math.min(1, sst(20, 46, d + (n - 0.5) * 34) * 0.95 + sst(0.57, 0.78, m * 0.55 + n * 0.45) * sst(3.5, 9, d) * 0.8) * sst(4, 15, z + Math.abs(x) * 0.12)
}

export function material() {
  const nA = attribute('nrm', 'vec4'), N1 = varying(nA.xyz), hollow = varying(nA.w), info = varying(attribute('cover', 'vec4')), P = varying(positionLocal)
  const frag = () => {
    const N0 = normalize(N1).toVar(), D = length(P.sub(cameraPosition)).toVar()
    const m1 = noise(P.xz.mul(0.071)).toVar(), m2 = noise(P.zx.mul(0.013).add(0.37)).toVar(), fine = noise(P.xz.mul(0.55)).toVar()
    const dx = dFdx(P.xz).toVar(), dy = dFdy(P.xz).toVar()
    // One sheet turned by an angle; slopes come back in world axes.
    const turn = (a) => { const c = Math.cos(a), s = Math.sin(a); return { f: (v) => vec2(v.x.mul(c).add(v.y.mul(s)), v.y.mul(c).sub(v.x.mul(s))), b: (v) => vec2(v.x.mul(c).sub(v.y.mul(s)), v.x.mul(s).add(v.y.mul(c))) } }
    const read = (uv, gx, gy, l) => ({ c: texture(X.c, uv).depth(T.int(l)).grad(gx, gy).rgb, n: texture(X.n, uv).depth(T.int(l)).grad(gx, gy).rgb, h: texture(X.h, uv).depth(T.int(l)).grad(gx, gy).rgb })
    const slope = (n) => { const x = n.x.mul(2).sub(1), y = n.y.mul(2).sub(1); return vec2(x, y).div(float(1).sub(x.mul(x)).sub(y.mul(y)).max(0.06).sqrt()) }
    // Soil: the sheet twice, turned and scaled, swapping along ragged edges, so the 4 m repeat never shows.
    const A = turn(0.31), B = turn(2.27), ka = 1 / 4, kb = 1 / 4.7
    const pick = step(0.5, noise(P.xz.mul(0.039).add(0.17)).r.add(fine.r.sub(0.5).mul(0.24))).toVar()
    const uvA = A.f(P.xz).mul(ka), uvB = B.f(P.xz).mul(kb).add(0.37)
    const uv = mix(uvA, uvB, pick).toVar(), gx = mix(A.f(dx).mul(ka), B.f(dx).mul(kb), pick).toVar(), gy = mix(A.f(dy).mul(ka), B.f(dy).mul(kb), pick).toVar()
    const s = read(uv, gx, gy, 0), ss = slope(s.n).toVar()
    const a = s.c.toVar(), sl = mix(A.b(ss), B.b(ss), pick).toVar(), h = s.h.toVar(), hm = h.x.mul(RANGE[0]).toVar(), rough = s.n.z.toVar()
    // Turf grows through where fewer feet passed.
    const tf = turfNode(P).toVar(), C = turn(1.1), kc = 1 / 3.6, t = read(C.f(P.xz).mul(kc), C.f(dx).mul(kc), C.f(dy).mul(kc), 2)
    const wt = smoothstep(0.36, 0.64, tf.add(t.h.z.sub(0.5).mul(0.42)).add(s.h.x.sub(0.5).mul(-0.3))).mul(smoothstep(0.02, 0.2, tf)).toVar()
    a.assign(mix(a, t.c.mul(mix(vec3(0.8, 0.86, 0.66), vec3(1.15, 1, 0.8), m1.r)), wt)); sl.assign(mix(sl, C.b(slope(t.n)), wt)); h.assign(mix(h, t.h, wt)); hm.assign(mix(hm, t.h.x.mul(RANGE[2]), wt))
    // Ruts: the strongest track wins, so four tracks cost one read.
    const q = [0, 1, 2, 3].map((k) => { const l = lane(P, k).toVar(); return { l, w: smoothstep(1.4, 0.95, abs(l.x)).mul(smoothstep(k ? 0.3 : 0.14, k ? 0.52 : 0.3, noise(vec2(l.y.mul(0.013).add(k * 0.31), k * 0.23 + 0.1)).r)).toVar() } })
    let L = q[0].l, W = q[0].w, K = float(0), gX = dFdx(L), gY = dFdy(L)
    for (let k = 1; k < 4; k++) { const b = q[k].w.greaterThan(W); L = select(b, q[k].l, L); K = select(b, float(k), K); gX = select(b, dFdx(q[k].l), gX); gY = select(b, dFdy(q[k].l), gY); W = max(W, q[k].w) }
    const fr = vec2(1 / 2.8, 1 / 8), ru = read(L.mul(fr).add(vec2(0.5, 0)), gX.mul(fr), gY.mul(fr), 1), rs = slope(ru.n).toVar()
    const an = select(K.lessThan(0.5), cos(P.z.mul(0.012)).mul(0.072), select(K.lessThan(1.5), float(TRACKS[1][2]), select(K.lessThan(2.5), float(TRACKS[2][2]), float(TRACKS[3][2])))), ca = cos(an), sa = sin(an)
    const wr = W.mul(ru.h.z).mul(smoothstep(0.1, 0.45, ru.h.x.sub(h.x).mul(0.8).add(0.55))).mul(float(1).sub(wt.mul(0.45))).toVar()
    a.assign(mix(a, ru.c, wr)); sl.assign(mix(sl, vec2(rs.x.mul(ca).add(rs.y.mul(sa)), rs.y.mul(ca).sub(rs.x.mul(sa))), wr)); h.assign(mix(h, ru.h, wr)); hm.assign(mix(hm, ru.h.x.mul(RANGE[1]), wr))
    // Large tone: dry crowns, damp low ground, old fires, old blood.
    a.mulAssign(vec3(0.74, 0.86, 1.02))
    a.mulAssign(mix(vec3(0.66, 0.64, 0.62), vec3(1.2, 1.14, 1.06), m2.r.mul(0.55).add(m1.r.mul(0.45))))
    const damp = smoothstep(0.56, 0.74, m1.g.mul(0.45).add(m2.g.mul(0.55)).add(h.x.sub(0.5).mul(-0.24))).mul(float(1).sub(wt)).toVar()
    a.mulAssign(mix(vec3(1), vec3(0.5, 0.47, 0.45), damp)); rough.assign(mix(rough, 0.62, damp))
    const burn = smoothstep(0.68, 0.83, noise(P.xz.mul(0.026).add(vec2(0.63, 0.21))).r.add(fine.r.sub(0.5).mul(0.24))).mul(0.88).toVar()
    a.assign(mix(a, mix(vec3(0.02, 0.017, 0.015), vec3(0.2, 0.185, 0.17), smoothstep(0.6, 0.95, fine.g).mul(h.x).mul(0.8)), burn))
    // what this battle has done: scraped earth first, then blood standing in the hollows
    const st = texture(stains, P.xz.sub(vec2(field[0], field[1])).div(vec2(field[2], field[3]))).level(0).rg.toVar()
    const raw = smoothstep(0.18, 0.62, st.y.add(fine.r.sub(0.5).mul(0.3))).mul(smoothstep(0.01, 0.12, st.y)).toVar()
    a.assign(mix(a, vec3(0.14, 0.106, 0.076).mul(h.x.mul(0.8).add(0.55)), raw.mul(0.7))); rough.assign(mix(rough, 0.97, raw))
    const gore = smoothstep(0.73, 0.78, noise(P.xz.mul(0.083).add(vec2(0.13, 0.57))).r.mul(0.62).add(noise(P.xz.mul(0.93)).r.mul(0.38))).mul(float(1).sub(burn)).max(smoothstep(0.24, 0.46, st.x.add(float(0.5).sub(h.x).mul(0.34)).add(fine.g.sub(0.5).mul(0.2))).mul(smoothstep(0.02, 0.14, st.x))).toVar()
    a.assign(mix(a, vec3(0.045, 0.0095, 0.006), gore.mul(0.86))); rough.assign(mix(rough, 0.42, gore))
    // Steep faces show the cut bank.
    const cut = smoothstep(0.93, 0.8, N0.y).toVar(), seam = noise(vec2(P.x.add(P.z).mul(0.037), P.y.mul(0.43).add(m1.r.mul(0.12)))).r
    a.assign(mix(a, vec3(0.17, 0.126, 0.086).mul(seam.mul(0.95).add(0.55)), cut))
    const fl = smoothstep(150, 26, D).mul(float(1).sub(cut.mul(0.7))).toVar(), n = normalize(N0.add(vec3(sl.x, 0, sl.y).mul(fl))).toVar()
    // Lumps throw their own small shadows when the sun is this low.
    const sh = sunShade(P, N0, { push: 0.05 }).toVar(), s2 = U.sun.xz, tanE = U.sun.y.div(length(s2)), dir = normalize(s2)
    T.If(D.lessThan(34), () => {
      const lift = float(0).toVar(), dv = mix(A.f(dir).mul(ka), B.f(dir).mul(kb), pick)
      for (const r of [0.022, 0.055, 0.115]) lift.assign(max(lift, texture(X.h, uv.add(dv.mul(r))).depth(T.int(0)).level(0).x.mul(RANGE[0]).sub(hm).sub(tanE.mul(r))))
      sh.mulAssign(mix(1, smoothstep(0.0075, 0, lift), smoothstep(34, 16, D).mul(float(1).sub(wt)).mul(float(1).sub(wr)).mul(0.9)))
    })
    const ao = hollow.max(0.2).mul(mix(1, h.y, smoothstep(90, 20, D).mul(0.9)))
    return finish(shade({ p: P, n, a, r: clamp(rough, 0.35, 1), ao, sh, spec: float(0.55) }), P)
  }
  return mat(clip(positionLocal), frag)
}

// ---- grass: clumps of bent blades, dead straw over a dull green base, planted by the same map as the turf
function clump(r, blades, tall, spread) {
  const p = [], k = [], n = [], id = []
  for (let b = 0; b < blades; b++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * spread, bx = Math.cos(a) * d, bz = Math.sin(a) * d, la = a + (r() - 0.5) * 2.2, len = tall * (0.45 + 0.55 * r()), bend = 0.25 + 0.85 * r() * r(), w = 0.0045 + 0.004 * r(), c = Math.cos(la), s = Math.sin(la), tone = r(), seed = r() < 0.1, SG = 3, o = p.length / 3
    for (let i = 0; i <= SG; i++) {
      const t = i / SG, an = bend * t * 1.25, y = (len * Math.sin(Math.min(an, 1.5) + 1e-4)) / (bend * 1.25), q = (len * (1 - Math.cos(an))) / (bend * 1.25), hw = seed && t > 0.6 ? w * 1.9 : w * (1 - 0.82 * t * t)
      for (const e of [-1, 1]) { p.push(bx + c * q - s * hw * e, y, bz + s * q + c * hw * e); k.push(t, tone, b / blades, e); n.push(-s * 0.25 * e - c * 0.35, 0.8, c * 0.25 * e - s * 0.35) }
      if (i < SG) { const v = o + i * 2; id.push(v, v + 1, v + 2, v + 1, v + 3, v + 2) }
    }
  }
  return { p, k, n, id }
}
export function grass({ scene, groundY, avoid = () => false }) {
  const phone = S.tier.name === 'phone', r = rng(91), kinds = [clump(r, phone ? 14 : 26, 0.3, 0.13), clump(r, phone ? 12 : 22, 0.52, 0.1), clump(r, phone ? 16 : 34, 0.17, 0.2)]
  const gi = attribute('gi', 'vec4'), gj = attribute('gj', 'vec4'), gk = attribute('gk', 'vec4'), ng = attribute('ng', 'vec3')
  const c = cos(gj.x), s = sin(gj.x), v = positionLocal.mul(gi.w), D0 = length(gi.xyz.sub(cameraPosition)), keep = smoothstep(74, 52, D0.add(gj.w.mul(16)))
  const gust = noise(gi.xz.mul(0.021).sub(U.wind.mul(U.time).mul(0.045))).r, sway = gk.x.mul(gk.x).mul(gi.w), wob = sin(U.time.mul(3.1).add(gj.w.mul(40)).add(gk.z.mul(9))).mul(0.035).add(gust.mul(0.3).sub(0.06))
  const wp = vec3(v.x.mul(c).sub(v.z.mul(s)).add(U.wind.x.mul(wob).mul(sway)), v.y.mul(float(1).sub(wob.mul(sway).mul(0.35))), v.x.mul(s).add(v.z.mul(c)).add(U.wind.y.mul(wob).mul(sway))).mul(keep).add(gi.xyz)
  const P = varying(wp), K = varying(gk), J = varying(gj), N = varying(vec3(ng.x.mul(c).sub(ng.z.mul(s)), ng.y, ng.x.mul(s).add(ng.z.mul(c))))
  const frag = () => {
    const tip = mix(vec3(0.34, 0.235, 0.105), vec3(0.5, 0.36, 0.17), K.y), root = mix(vec3(0.075, 0.075, 0.03), vec3(0.115, 0.078, 0.038), J.y)
    const a = mix(root, mix(tip, mix(vec3(0.16, 0.15, 0.055), tip, K.y), J.z), smoothstep(0.02, 0.75, K.x)).mul(mix(0.72, 1.1, K.z))
    const n = normalize(N), sh = sunShade(P, vec3(0, 1, 0), { taps: 2, push: 0.06 })
    return finish(shade({ p: P, n, a, r: float(0.72), ao: mix(0.28, 1, smoothstep(0, 0.55, K.x)), sh, trans: float(1.5), spec: 0.35 }), P)
  }
  const M = mat(clip(wp), frag, { side: THREE.DoubleSide }), group = new THREE.Group(), bins = new Map(), total = phone ? 1700 : 5200
  let made = 0
  for (let i = 0; i < total * 9 && made < total; i++) {
    const x = (r() - 0.5) * 168, z = 3 + r() * 150, d = turf(x, z)
    if (d * d < r() * 1.02 || avoid(x, z)) continue
    // tufts keep company
    const mates = 1 + ((r() * 4) | 0)
    for (let m = 0; m < mates; m++) {
      const u = x + (r() - 0.5) * 1.5, w = z + (r() - 0.5) * 1.5, kind = r() < 0.5 ? 2 : r() < 0.62 ? 0 : 1, key = `${Math.floor(u / 34)},${Math.floor(w / 34)},${kind}`
      if (!bins.has(key)) bins.set(key, [])
      bins.get(key).push(u, groundY(u, w) - 0.015, w, 0.7 + 0.75 * r(), r() * 6.283, r(), r() * r(), r()); made++
    }
  }
  for (const [key, q] of bins) {
    const k = kinds[+key.split(',')[2]], g = new THREE.InstancedBufferGeometry(), ib = new THREE.InstancedInterleavedBuffer(new Float32Array(q), 8)
    g.setAttribute('position', new THREE.Float32BufferAttribute(k.p, 3)); g.setAttribute('gk', new THREE.Float32BufferAttribute(k.k, 4)); g.setAttribute('ng', new THREE.Float32BufferAttribute(k.n, 3)); g.setIndex(k.id)
    g.setAttribute('gi', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('gj', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.instanceCount = q.length / 8
    const box = new THREE.Box3(); for (let i = 0; i < q.length; i += 8) box.expandByPoint(new THREE.Vector3(q[i], q[i + 1], q[i + 2]))
    g.boundingBox = box.expandByScalar(1); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere())
    const m = mesh(g, M, 6); m.frustumCulled = true; group.add(m)
  }
  scene.add(group)
  return { toggle: (v) => (group.visible = v), info: { tufts: made, chunks: bins.size, tris: Math.round([...bins].reduce((t, [k, q]) => t + (q.length / 8) * (kinds[+k.split(',')[2]].id.length / 3), 0)) } }
}

// ---- stones: three broken shapes, instanced, half sunk
export function stones({ scene, still, groundY }) {
  const r = rng(47), g0 = (seed) => {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, q = rng(seed), cuts = Array.from({ length: 17 }, () => { const v = new THREE.Vector3(q() - 0.5, q() - 0.5, q() - 0.5).normalize(); return [v, 0.36 + 0.36 * q()] }), v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [d, k] of cuts) { const e = v.dot(d) - k; if (e > 0) v.addScaledVector(d, -e) } p.setXYZ(i, v.x * 1.25, v.y * 0.6, v.z) }
    g.computeVertexNormals(); g.deleteAttribute('uv'); return g
  }
  const gi = attribute('gi', 'vec4'), gj = attribute('gj', 'vec4'), nr = attribute('normal', 'vec3'), c = cos(gj.x), s = sin(gj.x), rot = (v) => vec3(v.x.mul(c).sub(v.z.mul(s)), v.y, v.x.mul(s).add(v.z.mul(c)))
  const wp = rot(positionLocal.mul(vec3(1, gj.y, gj.z))).mul(gi.w).add(gi.xyz), P = varying(wp), N = varying(rot(nr)), J = varying(gj), lp = varying(positionLocal.y)
  const M = mat(clip(wp), () => {
    const n0 = normalize(N).toVar(), t = noise(P.xz.mul(0.9).add(P.y.mul(0.7))).toVar(), u = noise(P.zy.mul(2.3)).toVar(), n = normalize(n0.add(vec3(t.r.sub(0.5), u.r.sub(0.5), t.b.sub(0.5)).mul(0.55)))
    const a = mix(mix(vec3(0.115, 0.1, 0.085), vec3(0.19, 0.158, 0.12), J.w), vec3(0.24, 0.165, 0.1), smoothstep(0.35, -0.35, lp.add(t.r.sub(0.5))).max(smoothstep(0.7, 1, n0.y).mul(0.45))).mul(u.g.mul(0.5).add(0.68))
    return finish(shade({ p: P, n, a, r: float(0.86), ao: smoothstep(-0.55, 0.25, lp).mul(0.65).add(0.35), sh: sunShade(P, n0, { taps: 2, push: 0.05 }), spec: 0.7 }), P)
  }), Z = depthMat(clip(wp)), group = new THREE.Group(), cast = new THREE.Group()
  for (let k = 0; k < 3; k++) {
    const q = [], n = S.tier.name === 'phone' ? 90 : 190
    for (let i = 0; i < n; i++) {
      const edge = r() < 0.55, x = (edge ? (r() < 0.5 ? -1 : 1) * (32 + 30 * r()) : (r() - 0.5) * 80), z = 9 + r() * 128, big = edge ? 0.06 + 0.42 * r() ** 4 : 0.03 + 0.11 * r() ** 3
      q.push(x, groundY(x, z) - big * 0.12, z, big, r() * 6.283, 0.6 + 0.6 * r(), 0.65 + 0.5 * r(), r())
    }
    const g = new THREE.InstancedBufferGeometry(), b = g0(5 + k), ib = new THREE.InstancedInterleavedBuffer(new Float32Array(q), 8)
    for (const a of ['position', 'normal']) g.setAttribute(a, b.attributes[a]); if (b.index) g.setIndex(b.index)
    g.setAttribute('gi', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('gj', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.instanceCount = q.length / 8
    group.add(mesh(g, M, 4)); cast.add(mesh(g, Z))
  }
  scene.add(group); still.add(cast)
  return { toggle: (v) => (group.visible = cast.visible = v) }
}
