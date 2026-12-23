// v5 gate: textures and the two surface shaders (piece shader, rammed-earth wall shader).
import { THREE, T, U, noise, mat, clip, depthMat, shade, finish, sunShade, texArray } from './lib.js'
const { attribute, varying, positionLocal, texture, vec2, vec3, vec4, float, mix, smoothstep, step, normalize, cross, dot, dFdx, dFdy, max, min, sign, abs, sin, cos, fract, clamp, modelWorldMatrix, cameraPosition } = T
export const X = {}
let job
export const loadTex = () => (job ??= (async () => {
  const A = 'assets/v5/gate_', n = [...Array(12).keys()]
  ;[X.c, X.n, X.wc, X.wn] = await Promise.all([
    texArray(n.map((i) => A + `c${i}.webp`), { srgb: true, aniso: 8 }), texArray(n.map((i) => A + `n${i}.webp`), { aniso: 4 }),
    texArray([0, 1].map((i) => A + `wall${i}_c.webp`), { srgb: true, aniso: 8, clamp: true }), texArray([0, 1].map((i) => A + `wall${i}_n.webp`), { aniso: 4, clamp: true })])
})())
// tangent space from screen derivatives, so no tangents are stored
const bump = (N, P, uv, q, k = 1) => {
  const x = q.x.mul(2).sub(1).mul(k), y = q.y.mul(2).sub(1).mul(k), a = dFdx(P).toVar(), b = dFdy(P).toVar(), s = dFdx(uv).toVar(), t = dFdy(uv).toVar()
  const e = cross(b, N).toVar(), f = cross(N, a).toVar(), g = sign(dot(N, cross(a, b))).toVar()
  const Tn = e.mul(s.x).add(f.mul(t.x)).mul(g).toVar(), B = e.mul(s.y).add(f.mul(t.y)).mul(g).toVar(), l = max(dot(Tn, Tn), dot(B, B)).max(1e-20).inverseSqrt()
  return normalize(N.mul(float(1).sub(x.mul(x).add(y.mul(y))).max(0.05).sqrt()).add(Tn.mul(l.mul(x))).add(B.mul(l.mul(y))))
}
const DUST = vec3(0.25, 0.192, 0.138), MUD = vec3(0.115, 0.083, 0.057)
// o.model: node matrix for movable things. o.cloth: geometry carries fx and may sway. o.mud: height of the dirty foot. o.ink(uv): optional vec4 (rgb, alpha) painted on cloth
const sway = (o) => {
  let p = positionLocal
  if (o.cloth) {
    const f = attribute('fx', 'vec4'), w = f.x.mul(f.x.mul(0.6).add(0.4)), t = U.time.mul(2.6).add(f.w.mul(40)), wind = U.wind.length().clamp(0.2, 1.6)
    const a = sin(t.sub(f.x.mul(5.2)).add(f.z.mul(2.1))), b = sin(t.mul(1.73).sub(f.x.mul(9.5)).add(f.z.mul(4.3)))
    p = p.add(vec3(b.mul(0.05), a.mul(0.05).add(b.mul(0.03)), a.mul(0.17).add(b.mul(0.07))).mul(w).mul(wind).mul(o.amp ?? 1))
  }
  return p
}
export function pieceDepth(o = {}) {
  const p = sway(o), w = o.model ? o.model.mul(vec4(p, 1)).xyz : p
  if (!o.cloth) return depthMat(clip(w))
  const f = varying(attribute('fx', 'vec4'))
  return mat(clip(w), () => { tear(f); return vec4(0) }, { side: THREE.DoubleSide })
}
const tear = (f) => {
  const n = noise(vec2(f.z.mul(0.55).add(f.w.mul(3.7)), f.w.mul(7.1).add(f.y.mul(0.035)))).r, n2 = noise(vec2(f.z.mul(1.9), f.y.mul(0.9).add(f.w))).r
  T.Discard(f.y.greaterThan(mix(float(0.42), float(1.12), n).add(n2.sub(0.5).mul(0.2))))
  T.Discard(f.y.greaterThan(0.3).and(noise(vec2(f.z.mul(0.9).add(f.w.mul(5)), f.y.mul(0.7))).r.greaterThan(mix(float(0.9), float(0.62), f.y))))
}
export function piece(o = {}) {
  const lpos = sway(o), nA = attribute('nrm', 'vec4'), M = o.model
  const wp = M ? M.mul(vec4(lpos, 1)).xyz : lpos, wn = M ? M.mul(vec4(nA.xyz, 0)).xyz : nA.xyz
  const P = varying(wp), N0 = varying(wn), lp = varying(positionLocal), ln = varying(nA.xyz), ao0 = varying(nA.w), uv = varying(attribute('uv', 'vec2')), col = varying(attribute('col', 'vec4')), f = o.cloth ? varying(attribute('fx', 'vec4')) : null
  const frag = () => {
    if (o.cloth) tear(f)
    const id = col.w.mul(255).div(16).floor().toVar(), is = (k) => step(abs(id.sub(k)), 0.5)
    const tuv = (o.cloth ? mix(uv, uv.mul(vec2(1.2, 2.6)), is(7)) : uv).toVar()
    const c = texture(X.c, tuv).depth(id.toInt()).rgb, q = texture(X.n, tuv).depth(id.toInt()).rgb.toVar()
    let gn = normalize(N0).toVar()
    if (o.cloth) { const v = cameraPosition.sub(P); const g = normalize(cross(dFdx(P), dFdy(P))).toVar(); gn = mix(gn, g.mul(sign(dot(g, v))), is(7)).toVar() }
    const n = bump(gn, P, tuv, q, 1).toVar()
    let a = c.mul(col.rgb).mul(2.008).toVar(), r = q.z.toVar(), ao = ao0.toVar()
    const w1 = noise(vec2(lp.x.add(lp.z.mul(0.7)), lp.y).mul(0.13)).toVar(), w2 = noise(vec2(lp.x.sub(lp.z).mul(0.61), lp.y.mul(0.055))).toVar()
    a.mulAssign(mix(0.7, 1.16, w1.r))
    // fired-grey roof tiles, lichen and soot in patches
    a.assign(mix(a, mix(vec3(0.42, 0.45, 0.48), vec3(0.4, 0.4, 0.31), smoothstep(0.52, 0.75, w1.g)).mul(dot(a, vec3(0.3, 0.55, 0.15))), is(4).mul(0.9)))
    if (o.brick) {
      // rain streaks from the parapet, salt bloom, damp foot
      const b = is(1), sm = b.mul(step(abs(n.y), 0.6))
      a.assign(mix(a, a.mul(vec3(0.5, 0.49, 0.47)), smoothstep(0.5, 0.78, w2.r).mul(smoothstep(4, 12.5, lp.y)).mul(0.8).mul(sm)))
      a.assign(mix(a, vec3(0.98, 0.99, 0.95).mul(dot(a, vec3(0.3, 0.5, 0.2)).mul(1.08)), b.mul(0.5)))
      a.assign(mix(a, vec3(0.43, 0.41, 0.37), smoothstep(0.62, 0.86, noise(vec2(lp.x.add(lp.z), lp.y).mul(0.21)).r).mul(smoothstep(0.35, 0.6, noise(vec2(lp.x, lp.y.add(lp.z)).mul(0.9)).r)).mul(0.8).mul(sm)))
      a.assign(mix(a, a.mul(vec3(0.62, 0.56, 0.5)), smoothstep(2.1, 0.0, lp.y.sub(w1.r)).mul(0.75).mul(b)))
    }
    const up = smoothstep(0.35, 0.95, normalize(ln).y).mul(float(1).sub(is(7)))
    a.assign(mix(a, DUST, up.mul(smoothstep(0.35, 0.75, w1.r).mul(0.4).add(0.12)).mul(float(1).sub(is(4).mul(0.75)))))
    if (o.mud) { const k = smoothstep(o.mud, 0.0, lp.y.add(w1.r.sub(0.5).mul(o.mud))).toVar(); a.assign(mix(a, mix(MUD, DUST, w2.r.mul(0.7)), k.mul(0.72))); r.assign(mix(r, 0.96, k)) }
    if (o.cloth && o.ink) { const k = o.ink(uv); a.assign(mix(a, k.rgb.mul(mix(0.75, 1.1, w1.r)), k.a.mul(is(7)))) }
    const m = is(6).mul(smoothstep(0.82, 0.55, r)).mul(0.8)
    const sh = sunShade(P, gn, { taps: 4, push: o.push ?? 0.06 })
    return finish(shade({ p: P, n, a, r: clamp(r, 0.3, 1), m, ao, sh, trans: o.cloth ? is(7).mul(1.1) : null, spec: 0.7 }), P)
  }
  return mat(clip(wp), frag, { side: THREE.DoubleSide })
}
// rammed-earth wall: unwrapped 170 m sheet + a close-up layer
export function wallMat() {
  const nA = attribute('nrm', 'vec4'), P = varying(positionLocal), N0 = varying(nA.xyz), ao = varying(nA.w), uv = varying(attribute('uv', 'vec2')), col = varying(attribute('col', 'vec4'))
  return mat(clip(positionLocal), () => {
    const id = col.w.mul(255).div(16).floor().toInt(), g = normalize(N0).toVar(), du = uv.mul(vec2(42.5 / 3, 28 / 3)).toVar()
    const c = texture(X.wc, uv).depth(id).rgb, q = texture(X.wn, uv).depth(id).rgb.toVar(), dc = texture(X.c, du).depth(T.int(0)).rgb, dn = texture(X.n, du).depth(T.int(0)).rgb
    const n0 = bump(g, P, uv, q, 1).toVar(), n = normalize(n0.add(bump(g, P, du, dn, 0.75).sub(g).mul(0.55))).toVar()
    const w = noise(vec2(P.x.add(P.z), P.y).mul(0.045)).r
    const a0 = c.mul(mix(vec3(1), dc.div(vec3(0.311, 0.19, 0.104)), 0.4)).mul(col.rgb).mul(2.008).mul(mix(0.7, 0.98, w)).mul(vec3(0.93, 1, 0.94)), hole = smoothstep(0.62, 0.3, q.z)
    const a = mix(a0, vec3(1.12, 1, 0.82).mul(dot(a0, vec3(0.3, 0.55, 0.15))), 0.4)
    const sh = sunShade(P, g, { taps: 4, push: 0.1 }).mul(float(1).sub(hole.mul(0.6)))
    return finish(shade({ p: P, n, a, r: float(0.95), ao: ao.mul(float(1).sub(hole.mul(0.55))), sh, spec: 0.5 }), P)
  }, { side: THREE.DoubleSide })
}
