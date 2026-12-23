// War horse, v5: code-built body, tack and hair; bones and gaits below. Head points to -z, origin on the ground between the hooves.
import { THREE, T, U, S, clip, mat, mesh, depthMat, shade, finish, sunShade, noise, tex, sst, lerp, clamp01, rng } from './lib.js'
import { unpack } from './pack5.js'
import { groundY } from './world.js'
const { vec2, vec3, vec4, float, attribute, varying, positionLocal, texture, normalize, dot, cross, mix, uniform, uniformArray, step, max, min, abs, sin, int, smoothstep, dFdx, dFdy, pow, cameraPosition } = T
const { sin: Sin, cos: Cos, atan2, hypot, PI, acos, exp } = Math
const TAU = PI * 2
let A
export async function load() {
  return (A ??= (async () => {
    const a = 'assets/v5/horse',
      o = { aniso: S.tier.aniso ?? 8, clamp: true }
    const [p, c, n, r, tc, tn, h] = await Promise.all([
      unpack(a + '.pack.gz'),
      tex(a + '_c.webp', { ...o, srgb: true }),
      tex(a + '_n.webp', o),
      tex(a + '_o.webp', o),
      tex(a + '_tc.webp', { ...o, srgb: true }),
      tex(a + '_tn.webp', o),
      tex(a + '_h.webp', o),
    ])
    A = { p, c, n, r, tc, tn, h, bones: p.meta.bones }
    A.id = Object.fromEntries(A.bones.map((b, i) => [b.n, i]))
    return A
  })())
}
// ------------------------------------------------------------------ coats. body = colour the bay coat is remapped to, k = how far
export const COATS = [
  { name: 'bay', body: [0.2, 0.07, 0.025], k: 0, tint: [0.47, 0.76, 1.2], points: [1.15, 1.25, 1.4], hair: [0.021, 0.0185, 0.0175], dapple: 0 },
  { name: 'black', body: [0.026, 0.021, 0.019], k: 1, tint: [1, 1, 1], points: [0.8, 0.8, 0.85], hair: [0.013, 0.012, 0.012], dapple: 0 },
  { name: 'grey', body: [0.33, 0.325, 0.32], k: 1, tint: [1, 1, 1], points: [2.0, 2.4, 2.9], hair: [0.13, 0.135, 0.145], dapple: 1 },
]
// ------------------------------------------------------------------ materials
function skin(B) {
  const wi = attribute('wi', 'vec4').mul(255).add(0.5).floor().toVar(),
    wb = attribute('wb', 'vec4')
  const row = (k) => {
    let r = vec4(0)
    for (const c of ['x', 'y', 'z', 'w']) r = r.add(B.element(int(wi[c].mul(3).add(k))).mul(wb[c]))
    return r.toVar()
  }
  const r = [row(0), row(1), row(2)]
  return {
    r,
    pos: (p) => vec3(dot(r[0], vec4(p, 1)), dot(r[1], vec4(p, 1)), dot(r[2], vec4(p, 1))),
    dir: (n) => vec3(dot(r[0].xyz, n), dot(r[1].xyz, n), dot(r[2].xyz, n)),
  }
}
// tangent-space bump without stored tangents
const bump = (p, uv, n, m) => {
  const px = dFdx(p),
    py = dFdy(p),
    ux = dFdx(uv),
    uy = dFdy(uv)
  const a = cross(py, n),
    b = cross(n, px)
  const t = a.mul(ux.x).add(b.mul(uy.x)),
    bt = a.mul(ux.y).add(b.mul(uy.y))
  const k = max(dot(t, t), dot(bt, bt)).max(1e-12).inverseSqrt()
  return normalize(t.mul(k.mul(m.x)).add(bt.mul(k.mul(m.y))).add(n.mul(m.z)))
}
function materials(B, C) {
  const out = {}
  const sway = uniform(new THREE.Vector3())
  {
    const s = skin(B),
      w = varying(s.pos(positionLocal)),
      R = s.r.map((r) => varying(r.xyz)),
      uv = varying(attribute('uv', 'vec2')),
      q = varying(positionLocal)
    out.body = mat(clip(s.pos(positionLocal)), () => {
      const c = texture(A.c, uv).rgb,
        o = texture(A.r, uv).rgb,
        m = texture(A.n, uv).rgb.mul(2).sub(1)
      const sd = step(0, q.x).mul(2).sub(1)
      const l = vec3(m.x.mul(sd), m.y, m.z)
      const n = normalize(vec3(dot(R[0], l), dot(R[1], l), dot(R[2], l))).toVar()
      const big = noise(vec2(q.z.mul(0.9).add(sd.mul(0.31)), q.y.mul(0.9))).r
      const lum = dot(c, vec3(0.45, 0.45, 0.1)).div(0.085)
      const dap = smoothstep(0.36, 0.62, noise(vec2(q.z.mul(3.7).add(sd.mul(0.17)), q.y.mul(3.7))).a)
      const re = C.body.mul(pow(lum, 0.8)).mul(mix(1, mix(0.6, 1.06, dap), C.dapple.mul(smoothstep(0.75, 1.05, q.y)).mul(smoothstep(-0.62, -0.2, q.z).mul(0.7).add(0.3))))
      const coat = smoothstep(0.03, 0.75, o.z)
      let a = mix(c.mul(mix(C.points, vec3(1), smoothstep(0.1, 0.3, c.g))), mix(c.mul(C.tint), re, C.k), coat)
      // hoof horn, muzzle and eye rims
      a = mix(a, c.mul(vec3(0.72, 0.8, 0.9)), smoothstep(0.045, 0.09, c.g).mul(float(1).sub(coat)).mul(step(q.y, 0.2)))
      const mz = smoothstep(0.21, 0.06, T.length(vec2(q.z.add(1.345), q.y.sub(1.325)).mul(vec2(1, 0.8))))
      const er = smoothstep(0.055, 0.02, T.length(vec2(q.z.add(1.175), q.y.sub(1.633))))
      a = mix(a, vec3(0.04, 0.034, 0.031).mul(lum.mul(0.7).add(0.45).min(1.5)), mz.mul(0.9)).mul(er.mul(-0.4).add(1))
      const fur = noise(vec2(q.z.mul(2.2).add(q.x), q.y.mul(9).add(q.z.mul(2)))).b
      a = a.mul(fur.mul(0.55).add(0.72)).mul(mix(1, 0.78, smoothstep(1.3, 1.62, q.y)))
      a = a.mul(big.mul(0.36).add(0.82))
      const v = normalize(cameraPosition.sub(w))
      const rim = pow(float(1).sub(max(dot(n, v), 0)).max(0), 4).mul(0.35).mul(coat)
      a = a.mul(rim.add(1))
      const r = o.y.add(big.sub(0.5).mul(0.16)).add(0.1).sub(mz.mul(0.12)).clamp(0.3, 1)
      // same lens light and warm edge as the rider
      const nv = max(dot(n, v), 0),
        edge = a.mul(nv.mul(0.14).add(0.04)).add(a.mul(0.7).add(0.012).mul(pow(float(1).sub(nv).max(0), 3)).mul(vec3(1, 0.68, 0.42)).mul(0.6)).mul(2.3).mul(o.x)
      return finish(shade({ p: w, n, a, r, ao: o.x, sh: sunShade(w, n, { taps: 4 }), spec: 0.5 }).add(edge), w)
    })
  }
  {
    const s = skin(B),
      w = varying(s.pos(positionLocal)),
      n0 = varying(s.dir(attribute('normal', 'vec4').xyz)),
      uv = varying(attribute('uv', 'vec2')),
      c0 = varying(attribute('color', 'vec4')),
      q = varying(positionLocal)
    out.tack = mat(clip(s.pos(positionLocal)), () => {
      const c = texture(A.tc, uv).rgb,
        m = texture(A.tn, uv).rgb
      const f = T.faceDirection
      const ng = normalize(n0).mul(f)
      const n = bump(w, uv, ng, vec3(m.xy.mul(2).sub(1).mul(1.0), 1)).toVar()
      const big = noise(vec2(q.z.mul(1.3), q.y.mul(1.3).add(step(0, q.x).mul(0.4)))).r
      const a = c.mul(c0.rgb).mul(big.mul(0.4).add(0.98)).mul(mix(vec3(1), vec3(0.95, 0.92, 0.88), c0.a))
      return finish(shade({ p: w, n, a, r: m.z.add(c0.a.mul(0.1)).min(1), m: c0.a.mul(0.75), ao: float(0.85), sh: sunShade(w, ng, { taps: 4 }) }), w)
    }, { side: THREE.DoubleSide })
  }
  {
    const s = skin(B),
      c0 = attribute('color', 'vec4')
    const wv = sin(U.time.mul(2.3).add(c0.g.mul(9)).add(positionLocal.z.mul(3))).mul(0.018).mul(c0.a)
    const P = s.pos(positionLocal).add(sway.mul(c0.a).mul(c0.g.mul(0.5).add(0.75))).add(vec3(U.wind.x, 0, U.wind.y).mul(wv))
    const w = varying(P),
      n0 = varying(s.dir(attribute('normal', 'vec4').xyz)),
      uv = varying(attribute('uv', 'vec2')),
      cc = varying(c0)
    out.hair = mat(clip(P), () => {
      const h = texture(A.h, uv).rgb
      T.Discard(h.z.lessThan(0.42))
      const ng = normalize(n0),
        n = bump(w, uv, ng, vec3(h.y.mul(2).sub(1).mul(0.5), 0, 1)).toVar()
      const v = normalize(cameraPosition.sub(w)),
        nn = normalize(n.add(v.mul(0.25)))
      const k = h.x.mul(1.1).add(0.42).mul(cc.r).mul(cc.b)
      const a = C.hair.mul(k).mul(mix(vec3(1), vec3(1.12, 1.04, 1.0), smoothstep(0.55, 1, uv.y).mul(0.6)))
      return finish(shade({ p: w, n: nn, a, r: float(0.62).sub(h.x.mul(0.1)), ao: cc.b.mul(0.8), sh: sunShade(w, ng, { taps: 4 }), trans: float(0.25), spec: 0.45 }), w)
    }, { side: THREE.DoubleSide })
  }
  {
    const s = skin(B)
    out.shadow = depthMat(clip(s.pos(positionLocal)))
  }
  out.sway = sway
  return out
}
// ------------------------------------------------------------------ gaits
const curve = (t, x) => {
  if (x <= t[0][0]) return t[0][1]
  for (let i = 1; i < t.length; i++) if (x < t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]))
  return t[t.length - 1][1]
}
// metres per second -> stride length, share of the stride on the ground, footfall of LH RH LF RF (walk: lateral 4 beats, trot: diagonal pairs, canter 3 beats, gallop 4 beats + flight)
const STRIDE = [[0, 1.0], [1.6, 1.65], [3.5, 2.45], [6.5, 3.7], [9, 4.8], [13, 6.1]],
  DUTY = [[0, 0.7], [1.6, 0.62], [3.2, 0.44], [6.5, 0.32], [9, 0.26], [13, 0.215]],
  FALL = [
    [[2, 0], [9, 0]],
    [[4.6, 0.5], [6.5, 0.32], [8.5, 0.13]],
    [[2, 0.25], [3, 0.5], [4.6, 0.5], [6.5, 0.4], [8.5, 0.36]],
    [[2, 0.75], [3, 1], [4.6, 1], [6.5, 0.72], [8.5, 0.5]],
  ],
  LIFT = [[0, 0.05], [1.6, 0.09], [3.5, 0.16], [6.5, 0.22], [9, 0.29], [13, 0.34]]
const rotZ = (z, y, a) => z * Cos(a) + y * Sin(a),
  rotY = (z, y, a) => y * Cos(a) - z * Sin(a),
  ang = (z, y) => atan2(-z, -y) // 0 = straight down, + = forward
function rig() {
  const b = A.bones,
    id = A.id,
    n = b.length
  const L = b.map(() => new THREE.Matrix4()),
    W = b.map(() => new THREE.Matrix4()),
    K = b.map(() => new THREE.Matrix4())
  const rx = new Float32Array(n),
    ry = new Float32Array(n),
    rz = new Float32Array(n),
    ox = Array.from({ length: n }, () => [0, 0, 0])
  let girth = 1
  const e = new THREE.Euler(),
    m = new THREE.Matrix4()
  const solve = (i) => {
    const q = b[i],
      pa = q.p < 0 ? null : b[q.p]
    const M = L[i].makeRotationFromEuler(e.set(rx[i], ry[i], rz[i], 'YXZ'))
    M.setPosition(q.o[0] - (pa ? pa.o[0] : 0) + ox[i][0], q.o[1] - (pa ? pa.o[1] : 0) + ox[i][1], q.o[2] - (pa ? pa.o[2] : 0) + ox[i][2])
    if (pa) W[i].multiplyMatrices(W[q.p], M)
    else W[i].copy(M)
    K[i].copy(W[i]).multiply(m.makeTranslation(-q.o[0], -q.o[1], -q.o[2]))
  }
  return { b, id, n, W, K, rx, ry, rz, ox, solve, get girth() { return girth }, set girth(v) { girth = v } }
}
const v3 = new THREE.Vector3(),
  im = new THREE.Matrix4()
function animator() {
  const R = rig(),
    { b, id, rx, ry, rz, ox, K, solve } = R
  const O = (k) => b[id[k]].o
  const spine = ['body', 'spine', 'chest', 'neck1', 'neck2', 'neck3', 'head'].map((k) => id[k])
  const legs = [
    ['L', 1], ['R', 1], ['L', 0], ['R', 0],
  ].map(([s, hind], i) => {
    const nm = hind ? ['thigh', 'shin', 'hcann', 'hpast', 'hhoof'] : ['scap', 'hum', 'fore', 'cann', 'past', 'hoof']
    const j = nm.map((k) => id[k + s]),
      o = j.map((k) => b[k].o)
    const d = o.slice(1).map((q, k) => [q[2] - o[k][2], q[1] - o[k][1]]) // rest segments (z,y)
    const hoof = o[o.length - 1]
    return { i, s, hind, j, o, d, hoof, toe: [hoof[2] - 0.088, 0], len: d.map((q) => hypot(...q)), par: hind ? id.body : id.chest, fz: hoof[2], ground: 1 }
  })
  const st = { ph: 0, v: 0, acc: 0, rear: 0, yaw: 0, x: null, z: null, f: null, t: null, idle: Math.random() * 60, tail: [0, 0], tv: [0, 0], lag: 0, miss: 0 }
  function leg(l, m, fall) {
    const { v, ph } = st,
      hind = l.hind
    const beta = curve(DUTY, v),
      len = curve(STRIDE, v),
      F = (beta * len) / 2
    let f = (((ph - curve(FALL[l.i], v)) % 1) + 1) % 1
    // hoof joint target, root space (z back, y up); hoof and pastern absolute angles
    const stand = l.i === 0 ? 0.1 : l.i === 1 ? -0.23 : l.i === 2 ? -0.035 : 0.05
    const zc = hind ? 0.62 : -0.36
    let toeZ, lift = 0, ah, ap, u = -1
    if (f < beta) {
      const s = f / beta
      toeZ = -F + 2 * F * s
      const off = sst(0.68, 1, s)
      ah = -0.62 * off * off
      ap = 0.3 * Sin(PI * Math.min(1, s * 1.12)) * Math.min(1, 0.45 + v / 9) - 0.55 * off
    } else {
      u = (f - beta) / (1 - beta)
      const g = (2 * F * (1 - beta)) / beta // stance speed in swing time, matched at both ends
      const h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = 1 - h00, h11 = u ** 3 - u * u
      toeZ = h00 * F + h10 * g * 0.55 - h01 * F + h11 * g * 0.55
      const up = Sin(PI * u ** 0.8)
      lift = curve(LIFT, v) * (hind ? 0.8 : 1) * up ** 1.3
      ah = -0.62 * (1 - sst(0, 0.12, u)) - (hind ? 1.05 : 1.35) * Math.min(1, 0.35 + v / 8) * Sin(PI * Math.min(1, u * 1.18)) + 0.12 * sst(0.75, 0.95, u) * (1 - sst(0.95, 1, u))
      ap = -0.55 * (1 - sst(0, 0.15, u)) - (hind ? 0.75 : 1.1) * Math.min(1, 0.3 + v / 8) * Sin(PI * Math.min(1, u * 1.15))
    }
    const jz = l.hoof[2] - l.toe[0], jy = l.hoof[1]
    const hz0 = zc + toeZ + (l.toe[0] - l.hoof[2]) + 0
    ah *= m
    ap *= m
    lift *= m
    const tz = lerp(l.hoof[2] + stand - jz, hz0, m)
    let hz = tz + rotZ(jz, jy, ah),
      hy = lift + rotY(jz, jy, ah)
    const body = st.pitch
    // into the resting frame of the parent bone
    im.copy(K[l.par]).invert()
    v3.set(0, hy, hz).applyMatrix4(im)
    hz = v3.z
    hy = v3.y
    ah -= body
    ap -= body
    const air = hind ? 0 : clamp01(st.rear * 1.6)
    if (air > 0) {
      const w = Sin(U.time.value * 9 + l.i * 2.2) * 0.05
      hz = lerp(hz, -0.78 + (l.i === 2 ? 0.1 : 0) + w, air)
      hy = lerp(hy, l.i === 2 ? 0.62 : 0.5, air)
      ap = lerp(ap, -1.2, air)
      ah = lerp(ah, -1.7, air)
    }
    if (fall > 0) {
      const k = sst(0.1, 0.8, fall)
      hz = lerp(hz, l.hoof[2] + (hind ? [0.05, -0.28][l.i] : [-0.3, 0.02][l.i - 2]), k)
      hy = lerp(hy, 0.28 + 0.1 * (l.i % 2), k)
      ap = lerp(ap, -0.5, k)
      ah = lerp(ah, -0.7, k)
    }
    const n = l.d.length,
      pst = l.d[n - 1]
    const fz = hz - rotZ(pst[0], pst[1], ap),
      fy = hy - rotY(pst[0], pst[1], ap) // fetlock
    const a = []
    if (!hind) {
      const top = l.o[0]
      const prot = ang(fz - top[2], fy - top[1]) - ang(l.o[4][2] - top[2], l.o[4][1] - top[1])
      const hl = u > 0 ? Sin(PI * u) * Math.min(1, v / 8) * m : 0
      a[0] = 0.42 * prot + 0.05 * hl
      a[1] = a[0] + 0.25 * prot + 0.3 * hl + 0.5 * air
      // shoulder blade and upper arm swing further when the hoof would be out of reach
      const s0 = a[0], s1 = a[1], reach = l.len[2] + l.len[3] - 0.004
      let ez = 0, ey = 0
      const sg = Math.max(-1, Math.min(1, (l.o[4][2] - fz) / 0.25))
      const elbow = (x) => {
        a[0] = s0 + 0.55 * x * sg
        a[1] = s1 + x
        ez = top[2] + rotZ(...l.d[0], a[0]) + rotZ(...l.d[1], a[1])
        ey = top[1] + rotY(...l.d[0], a[0]) + rotY(...l.d[1], a[1])
        return hypot(fz - ez, fy - ey)
      }
      if (elbow(0) > reach && !fall) {
        let lo = 0, hi = 0, best = 9
        for (let k = 1; k < 11; k++) {
          const D = elbow(k * 0.1)
          if (D < best) (best = D), (hi = k * 0.1)
          if (D < reach) break
        }
        for (let k = 0; k < 9 && best < reach; k++) {
          const c = (lo + hi) / 2
          if (elbow(c) > reach) lo = c
          else hi = c
        }
        elbow(hi)
      }
      let D = hypot(fz - ez, fy - ey)
      const [, , l1, l2] = l.len
      st.miss = Math.max(st.miss, air || fall ? 0 : D - (l1 + l2))
      D = Math.min(Math.max(D, 0.2), l1 + l2 - 1e-4)
      const g = ang(fz - ez, fy - ey),
        al = acos(Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))
      const t1 = g + al,
        kz = -Sin(t1) * l1,
        ky = -Cos(t1) * l1
      a[2] = t1 - ang(...l.d[2])
      a[3] = ang(-Sin(g) * D - kz, -Cos(g) * D - ky) - ang(...l.d[3])
    } else {
      const top = l.o[0],
        tzv = fz - top[2],
        tyv = fy - top[1],
        D = hypot(tzv, tyv)
      const V = (f) => {
        const q = [f * 0.6, -f * 0.75, f * 0.7]
        let z = 0, y = 0
        for (let k = 0; k < 3; k++) (z += rotZ(...l.d[k], q[k])), (y += rotY(...l.d[k], q[k]))
        return [z, y, q]
      }
      let lo = -0.42, hi = 1.5
      { const e = V(lo); st.miss = Math.max(st.miss, fall ? 0 : D - hypot(e[0], e[1])) }
      for (let k = 0; k < 16; k++) {
        const c = (lo + hi) / 2, q = V(c)
        if (hypot(q[0], q[1]) > D) lo = c
        else hi = c
      }
      const q = V((lo + hi) / 2), dl = ang(tzv, tyv) - ang(q[0], q[1])
      for (let k = 0; k < 3; k++) a[k] = q[2][k] + dl
    }
    a.push(ap, ah)
    let prev = 0
    l.j.forEach((k, i) => {
      rx[k] = a[i] - prev
      prev = a[i]
      solve(k)
    })
  }
  return {
    R, st, legs,
    step(p, dt) {
      const fall = p.fall || 0
      // speed, acceleration, turning
      const tv = Math.abs(p.move || 0) * (1 - sst(0, 0.4, fall))
      const v0 = st.v
      st.v += (tv - st.v) * (1 - exp(-dt * (tv < st.v ? 7 : 4.5)))
      if (Math.abs(tv - st.v) < 0.01) st.v = tv
      const acc = dt > 0 ? (st.v - v0) / dt : 0
      st.acc += (acc - st.acc) * (1 - exp(-dt * 9))
      let dist = st.v * dt
      if (st.x != null && p.move) {
        const mv = hypot(p.x - st.x, p.z - st.z)
        if (mv > 1e-4 && mv < 1.6) dist = mv
      }
      let dy = st.f == null ? 0 : p.facing - st.f
      dy = atan2(Sin(dy), Cos(dy))
      st.yaw += ((dt > 0 ? Math.max(-3, Math.min(3, dy / dt)) : 0) - st.yaw) * (1 - exp(-dt * 6))
      st.x = p.x; st.z = p.z; st.f = p.facing
      if (tv > 0.05 || st.v > 0.25) st.ph = (st.ph + dist / curve(STRIDE, st.v)) % 1
      st.idle += dt
      const brake = clamp01((-st.acc - 9) / 22) * (tv < 2 ? 1 : 0.4)
      const rear = p.rear != null ? p.rear : brake * 0.55
      st.rear += (rear - st.rear) * (1 - exp(-dt * 8))
      const v = st.v, ph = st.ph * TAU, m = sst(0.05, 0.9, v), t = st.idle
      const wk = m * (1 - sst(2, 3, v)), tr = sst(2, 3, v) * (1 - sst(5, 7.5, v)), ga = sst(5, 8.5, v), idle = 1 - m
      const rr = st.rear
      // trunk
      const pitch = ga * 0.07 * Cos(ph - 0.12 * TAU) + 0.72 * rr, tuck = ga * 0.13 * Cos(ph - 0.9 * TAU)
      const drop = curve([[0, 0], [1.6, 0.026], [3.5, 0.03], [6.5, 0.045], [9, 0.075], [13, 0.10]], v)
      const y = -drop + wk * 0.012 * Cos(ph * 2 + 0.6) + tr * 0.032 * Cos(ph * 2 - 0.62 * TAU) + ga * 0.045 * Cos(ph - 0.88 * TAU)
      st.pitch = pitch
      const bd = id.body
      rx[bd] = pitch - tuck * 0.6
      ry[bd] = wk * 0.03 * Sin(ph)
      rz[bd] = wk * 0.028 * Sin(ph) + idle * 0.012 * Sin(t * 0.31) - st.yaw * 0.035 * m
      ox[bd][1] = y - 0.13 * rr
      ox[bd][2] = 0.16 * rr + ga * 0.02 * Sin(ph)
      const sp = id.spine, ch = id.chest
      rx[sp] = tuck * 0.55
      rx[ch] = tuck * 0.05 - 0.03 * ga
      ry[sp] = -wk * 0.03 * Sin(ph)
      ry[ch] = -st.yaw * 0.04
      rz[sp] = -wk * 0.02 * Sin(ph)
      // neck and head
      const dip = idle * sst(0.86, 0.97, Sin(t * 0.23 + 1)) * (0.12 + 0.05 * Sin(t * 3.1))
      const look = idle * (0.10 * Sin(t * 0.37) + 0.06 * Sin(t * 0.83))
      const nod = wk * 0.055 * Cos(ph * 2 + 0.9) + tr * 0.02 * Cos(ph * 2) + ga * 0.085 * Cos(ph + 0.2 * TAU)
      const br = idle * 0.008 * Sin(t * 1.5)
      const down = 0.035 * wk + 0.02 * tr + 0.22 * ga - 0.18 * rr
      rx[id.neck1] = nod * 0.6 - down * 0.75 - dip + br - pitch * 0.35
      rx[id.neck2] = nod * 0.4 - down * 0.45 - dip * 0.8 + br
      rx[id.neck3] = -down * 0.1 - dip * 0.3
      rx[id.head] = -nod * 0.6 + down * 1.0 + dip * 1.1 + idle * 0.03 * Sin(t * 0.61) - 0.25 * rr
      ry[id.neck1] = look * 0.4 - st.yaw * 0.08
      ry[id.neck2] = look * 0.5 - st.yaw * 0.08
      ry[id.neck3] = look * 0.5 - st.yaw * 0.06
      ry[id.head] = look * 0.4
      rz[id.head] = idle * 0.04 * Sin(t * 0.47)
      if (fall > 0) { rx[id.neck1] -= 0.25 * fall; rx[id.head] += 0.1 * fall }
      for (const i of spine) solve(i)
      // ears
      for (const [s, g] of [['L', -1], ['R', 1]]) {
        const k = id['ear' + s], fl = idle * sst(0.9, 1, Sin(t * (0.9 + g * 0.13) + g)) * Sin(t * 21)
        rx[k] = 0.42 * ga + 0.5 * rr + fl * 0.2 + idle * 0.12 * Sin(t * 0.5 + g * 2)
        ry[k] = g * (-0.25 * ga) + fl * 0.35 + g * idle * 0.25 * Sin(t * 0.41 + g)
        solve(k)
        const q = id['stir' + s]
        rx[q] = -0.10 * ga + 0.07 * ga * Sin(ph + 1) + 0.05 * tr * Sin(ph * 2) - pitch * 0.6
        rz[q] = g * (0.03 + 0.05 * Math.abs(Sin(ph))) * m
        solve(q)
      }
      // tail: a driven, damped swing plus lift with speed
      const swish = idle * (0.24 * Sin(t * 1.25) * sst(-0.2, 0.7, Sin(t * 0.33)) + 0.05 * Sin(t * 0.8))
      const want = [-(0.05 * tr + 0.62 * ga) - 0.12 * ga * Cos(ph + 1) - 0.05 * tr * Cos(ph * 2) + pitch * 0.4, swish - st.yaw * 0.16 + 0.05 * wk * Sin(ph)]
      for (let k = 0; k < 2; k++) {
        const h = Math.min(dt, 0.04)
        st.tv[k] += ((want[k] - st.tail[k]) * 70 - st.tv[k] * 9) * h
        st.tail[k] += st.tv[k] * h
      }
      const wv = (k) => ga * 0.10 * Sin(ph - k * 1.1)
      ;['tail1', 'tail2', 'tail3', 'tail4'].forEach((k, i) => {
        const j = id[k]
        rx[j] = st.tail[0] * [0.6, 0.45, 0.12, -0.05][i] + wv(i)
        rz[j] = st.tail[1] * [0.35, 0.5, 0.75, 0.9][i] - st.tv[1] * 0.03 * i
        solve(j)
      })
      st.miss = 0
      for (const l of legs) leg(l, m, fall)
      st.breath = 1 + 0.012 * Sin(t * (1.5 + 3 * ga)) * (1 + ga)
      return st
    },
  }
}
// ------------------------------------------------------------------ one horse
export function mount(opts = {}) {
  if (!A?.p) throw new Error('v5-horse: await load() first')
  const an = animator(),
    n = A.bones.length,
    rows = Array.from({ length: n * 3 }, () => new THREE.Vector4()),
    B = uniformArray(rows, 'vec4'),
    c = COATS[opts.coat ?? 0]
  const col = (v) => uniform(new THREE.Vector3(...v))
  const M = materials(B, { body: col(c.body), tint: col(c.tint), points: col(c.points), hair: col(c.hair), k: uniform(c.k), dapple: uniform(c.dapple) })
  const root = new THREE.Group(),
    lod = new THREE.LOD(),
    P = A.p
  root.rotation.order = 'YXZ'
  ;[['near', 0], ['mid', opts.lod?.[0] ?? 13], ['far', opts.lod?.[1] ?? 42]].forEach(([q, d]) => {
    const g = new THREE.Group()
    g.add(mesh(P['body_' + q], M.body, 1), mesh(P['tack_' + q], M.tack, 1), mesh(P['hair_' + q], M.hair, 2))
    lod.addLevel(g, d)
  })
  root.add(lod)
  const shadow = mesh(P.shadow, M.shadow)
  const w = new THREE.Matrix4(),
    s = new THREE.Vector3(),
    kit = { root, shadow, coat: c.name, saddle: new THREE.Vector3(0, 1.5, 0), anim: an }
  let last = null
  kit.update = (p) => {
    const now = U.time.value,
      dt = last == null ? 0 : Math.max(0, Math.min(0.1, now - last))
    last = now
    const fall = p.fall || 0,
      st = an.step(p, dt)
    const gy = groundY(p.x, p.z), sx = Sin(p.facing), sz = -Cos(p.facing)
    const slope = (groundY(p.x + sx * 0.55, p.z + sz * 0.55) - groundY(p.x - sx * 0.55, p.z - sz * 0.55)) / 1.1
    root.position.set(p.x, gy + (p.jump || 0) + 0.27 * sst(0.2, 1, fall), p.z)
    root.rotation.set(Math.atan(slope) * (1 - fall), -p.facing, 1.5 * sst(0, 1, fall))
    root.updateMatrixWorld(true)
    const K = an.R.K, sp = A.id.spine
    for (let i = 0; i < n; i++) {
      w.multiplyMatrices(root.matrixWorld, K[i])
      const e = w.elements, k = i === sp ? st.breath : 1
      rows[i * 3].set(e[0] * k, e[4], e[8], e[12])
      rows[i * 3 + 1].set(e[1] * k, e[5], e[9], e[13])
      rows[i * 3 + 2].set(e[2] * k, e[6], e[10], e[14])
    }
    // mane and tail lag behind the motion (world space)
    const ga = sst(4, 11, st.v), bob = Sin(st.ph * TAU + 2) * ga
    M.sway.value.set(-sx * 0.2 * ga, 0.05 * ga + 0.06 * bob + 0.02 * sst(1, 4, st.v) * Sin(st.ph * TAU * 2), -sz * 0.2 * ga)
    s.set(0, 1.5, 0).applyMatrix4(K[sp])
    kit.saddle.copy(s)
    kit.pitch = st.pitch
    return 0.793 + (s.y - 1.5)
  }
  kit.dispose = () => {
    for (const k of ['body', 'tack', 'hair', 'shadow']) M[k].dispose()
  }
  kit.update({ x: 0, z: 0, facing: 0, move: 0, walk: 0 })
  last = null
  return kit
}
// ------------------------------------------------------------------ workbench
export async function lab({ G, scene, live }) {
  await load()
  // the level's ground rolls here: take the flattest 14 x 20 m patch near (0,100)
  let X = 0, Z = 0, best = 1e9
  for (let x = -16; x <= 16; x += 2)
    for (let z = -44; z <= 4; z += 2) {
      let lo = 1e9, hi = -1e9
      for (let i = -6; i <= 6; i += 2)
        for (let j = -12; j <= 9; j += 1.5) {
          const y = groundY(x + i, 100 + z + j)
          lo = Math.min(lo, y)
          hi = Math.max(hi, y)
        }
      const e = hi - lo + (Math.abs(x) + Math.abs(z)) * 0.004
      if (e < best) (best = e), (X = x), (Z = z)
    }
  const at = (coat, x0, z0, facing, move, o = {}) => {
    const x = x0 + X, z = z0 + 100 + Z
    const k = mount({ coat })
    scene.add(k.root)
    live.add(k.shadow)
    k.anim.st.v = move
    return { k, p: { x, z, facing, move, walk: 0, ...o } }
  }
  const H = [
    at(0, 0, 0, -PI / 2, 0),
    at(1, -5.5, 0.5, -PI / 2 + 0.7, 0),
    at(2, 5.5, 0.5, -PI / 2 - 0.5, 0),
    at(1, -2.75, -6, -PI / 2, 1.6),
    at(2, 2.75, -6, -PI / 2, 12.5),
    at(0, 0, -11, -PI / 2, 3.8),
  ]
  H.forEach((h, i) => (h.k.anim.st.idle = 3 + i * 7))
  window.HORSE = { H, load, mount, patch: [X, Z, best] }
  return {
    update(t, dt) {
      U.time.value = t
      for (const h of H) {
        h.p.walk += dt * h.p.move * 1.03
        h.dy = h.k.update(h.p)
      }
    },
  }
}
