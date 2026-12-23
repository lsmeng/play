// Thousands of soldiers. The fixed-step CPU simulation drives position and action;
// the GPU poses him from a baked bone texture. Three mesh LODs of three troop types, each one draw.
// Every man brings his own kit, build, dyes and gait: twenty floats an instance, no extra draws.
import {
  THREE,
  T,
  S,
  U,
  rng,
  hash,
  lerp,
  sst,
  clamp01,
  noise,
  layered,
  shade,
  sunShade,
  finish,
  mat,
  clip as clipPos,
  depthMat,
  mesh,
  KEEP_ALPHA,
  PI,
} from './lib.js'
import { groundY } from './world.js'
import { equipArmy, bakeGaits, muster } from './army-gear.js'
const {
  attribute,
  vec2,
  vec3,
  vec4,
  float,
  int,
  ivec2,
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
  length,
  dot,
  cameraPosition,
  textureLoad,
  texture,
  clamp,
  fwidth,
  select,
  mod,
  pow,
  mat4,
  Fn,
  If,
} = T
const ST = 20,
  TYPES = [0, 1, 2]
let A // parsed asset
export const asset = () => A
export async function loadArmy() {
  const b = await fetch('assets/army.bin').then((r) => r.arrayBuffer())
  const n = new DataView(b).getUint32(0, true)
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)))
  const o = 4 + n
  const gaits = bakeGaits(h, new Uint16Array(b.slice(o + h.anim, o + h.anim + h.W * h.H * 8)))
  const t = new THREE.DataTexture(gaits.data, gaits.W, gaits.H, THREE.RGBAFormat, THREE.HalfFloatType)
  t.minFilter = t.magFilter = THREE.NearestFilter
  t.generateMipmaps = false
  t.needsUpdate = true
  A = { h, t, c: {} }
  h.clips.forEach((c, i) => {
    c.i = i
    A.c[c.name] = c
  })
  A.geo = h.lods.map((l, level) =>
    equipArmy(
      {
        n: l.n,
        pos: new Float32Array(b.slice(o + l.pos, o + l.pos + l.n * 12)),
        nor: new Int8Array(b.slice(o + l.nor, o + l.nor + l.n * 4)),
        a: new Uint8Array(b.slice(o + l.a, o + l.a + l.n * 4)),
        b: new Uint8Array(b.slice(o + l.b, o + l.b + l.n * 4)),
        uv: new Float32Array(b.slice(o + l.uv, o + l.uv + l.n * 8)),
        idx: new Uint16Array(b.slice(o + l.idx, o + l.idx + l.ni * 2)),
      },
      level,
    ),
  )
  return A
}
function geom(l, type, cap) {
  const s = A.geo[l],
    g = new THREE.InstancedBufferGeometry()
  s.shared ??= {
    position: new THREE.BufferAttribute(s.pos, 3),
    nrm: new THREE.BufferAttribute(s.nor, 4, true),
    ba: new THREE.BufferAttribute(s.a, 4, true),
    bb: new THREE.BufferAttribute(s.b, 4, true),
    tuv: new THREE.BufferAttribute(s.uv, 2),
  }
  for (const k in s.shared) g.setAttribute(k, s.shared[k])
  g.setIndex(new THREE.BufferAttribute(s.idx[type], 1))
  return withInst(g, cap)
}
function withInst(g, cap, share) {
  const ib = share ?? new THREE.InstancedInterleavedBuffer(new Float32Array(cap * ST), ST)
  ib.setUsage(THREE.DynamicDrawUsage)
  g.setAttribute('i0', new THREE.InterleavedBufferAttribute(ib, 4, 0))
  g.setAttribute('i1', new THREE.InterleavedBufferAttribute(ib, 4, 4))
  g.setAttribute('i2', new THREE.InterleavedBufferAttribute(ib, 4, 8))
  g.setAttribute('i3', new THREE.InterleavedBufferAttribute(ib, 4, 12))
  g.setAttribute('i4', new THREE.InterleavedBufferAttribute(ib, 4, 16))
  g.instanceCount = 0
  g.ib = ib
  return g
}
// ---------------------------------------------------------------- vertex: bone texture -> world
function posed(l, depth) {
  const i0 = attribute('i0', 'vec4'),
    i1 = attribute('i1', 'vec4'),
    i2 = attribute('i2', 'vec4'),
    i3 = attribute('i3', 'vec4'),
    i4 = attribute('i4', 'vec4'),
    ba = attribute('ba', 'vec4').mul(255).add(0.5).floor(),
    bb = attribute('bb', 'vec4'),
    nA = attribute('nrm', 'vec4')
  const code = int(i4.w),
    field = (shift, size) => float(code.shiftRight(int(shift)).bitAnd(int(size - 1)))
  const gait = floor(i2.y.mul(0.5)),
    side = i2.y.sub(gait.mul(2))
  // Build, in the bind pose: girth and belly on the trunk, thick or thin limbs.
  const at = positionLocal,
    form = floor(bb.y.mul(255).add(0.5)),
    trunk = step(abs(form.sub(1)), 0.5),
    leg = step(abs(form.sub(2)), 0.5),
    arm = step(abs(form.sub(3)), 0.5)
  const girth = mix(1, field(8, 16).mul(0.0175).add(0.9), smoothstep(1.56, 1.34, at.y)),
    limb = field(14, 8).mul(0.055).add(0.82).sub(1),
    paunch = max(0, float(1).sub(at.y.sub(1.09).div(0.27).pow2())).mul(field(12, 4).mul(0.036)),
    shin = leg.mul(limb),
    sleeve = arm.mul(limb),
    hip = step(0, at.x).mul(2).sub(1).mul(0.089)
  const made = vec3(
    at.x.mul(mix(1, girth.add(paunch.mul(0.6)), trunk)).add(at.x.sub(hip).mul(shin)),
    at.y.add(at.y.sub(1.44).mul(sleeve)),
    at.z
      .mul(mix(1, girth.add(paunch.mul(mix(0.3, 1.9, step(0, at.z)))), trunk))
      .add(at.z.mul(shin))
      .add(at.z.add(0.065).mul(sleeve)),
  )
  const p4 = vec4(made, 1),
    n = nA.xyz
  const col = gait.mul(A.h.W)
  const tx = (bone, row) =>
    [0, 1, 2].map((k) => textureLoad(A.t, ivec2(int(bone.mul(3).add(col).add(k)), int(row))))
  const full = l < 2 && !depth
  const rows = []
  const r0 = i1.x.floor(),
    f0 = i1.x.sub(r0)
  if (full) {
    rows.push([r0, float(1).sub(f0)], [r0.add(1), f0])
    if (l == 0) {
      const w = i1.z
      rows[0][1] = rows[0][1].mul(float(1).sub(w))
      rows[1][1] = rows[1][1].mul(float(1).sub(w))
      rows.push([i1.y.floor(), w])
    }
  } else rows.push([i1.x.add(0.5).floor(), float(1)])
  const bones =
    l === 0 && full
      ? [
          [ba.x, float(1).sub(bb.x)],
          [ba.y, bb.x],
        ]
      : [[ba.x, float(1)]]
  // The rack test of army-gear.js: 0 always, slot * 8 + choice, 64 + single bit.
  const gear = int(ba.w),
    kit = int(i1.w),
    rack = kit.shiftRight(min(gear.shiftRight(int(3)), int(7)).mul(int(3))).bitAnd(int(7)),
    layer = kit.shiftRight(max(gear.sub(int(64)), int(0))).bitAnd(int(1)),
    has = select(
      gear.equal(int(0)),
      float(1),
      select(gear.lessThan(int(64)), step(abs(float(rack.sub(gear.bitAnd(int(7))))), 0.5), float(layer)),
    ).toVar()
  // Two vertices in three stay on the rack: they collapse without a single fetch.
  const M = Fn(() => {
    const sum = [0, 1, 2].map(() => vec4(0).toVar())
    If(has.greaterThan(0.5), () => {
      for (const [b, w] of bones)
        for (const [r, q] of rows) tx(b, r).forEach((m, k) => sum[k].addAssign(m.mul(w.mul(q))))
    })
    return mat4(sum[0], sum[1], sum[2], vec4(0, 0, 0, 1))
  })().toVar()
  const R = [0, 1, 2].map((k) => M.element(int(k)))
  const bp = vec3(dot(R[0], p4), dot(R[1], p4), dot(R[2], p4))
  const bn = vec3(dot(R[0].xyz, n), dot(R[1].xyz, n), dot(R[2].xyz, n))
  // Rotate around the descending torso. The caster and the lit normals
  // follow the same pitch and roll as the body throughout the entire arc.
  const s = sin(i0.w),
    c = cos(i0.w),
    cp = cos(i3.x),
    sp = sin(i3.x),
    cr = cos(i3.y),
    sr = sin(i3.y)
  const rotate = (q) => {
    const y = q.y.mul(cp).sub(q.z.mul(sp)),
      z = q.z.mul(cp).add(q.y.mul(sp)),
      x = q.x.mul(cr).sub(y.mul(sr))
    return vec3(x.mul(c).add(z.mul(s)), y.mul(cr).add(q.x.mul(sr)), z.mul(c).sub(x.mul(s)))
  }
  const proportion = vec3(i2.w, 1, i2.w)
  const pivot = vec3(0, i3.w, 0)
  const wp = rotate(bp.mul(proportion).sub(pivot)).add(pivot).mul(i2.z).mul(has).add(i0.xyz)
  return {
    wp,
    wn: rotate(bn.div(proportion)),
    bp,
    i4,
    ba,
    code,
    field,
    side,
    seed: i2.x,
    ao: nA.w,
  }
}
// Everything a soldier wears is coloured once, at the vertex. The fragment
// stage only adds what is finer than a vertex.
function worn(v) {
  const { field, side, seed, ba } = v
  const s1 = fract(seed.mul(17.31)),
    s2 = fract(seed.mul(57.7)),
    s3 = fract(seed.mul(131.9))
  const dye = (x) => {
    const q = int(x),
      c = vec3(
        float(q.shiftRight(int(16)).bitAnd(int(255))),
        float(q.shiftRight(int(8)).bitAnd(int(255))),
        float(q.bitAnd(int(255))),
      ).div(255)
    return c.mul(c)
  }
  const one = (a, b) => step(abs(a.sub(b)), 0.5)
  const body = one(ba.w, 0),
    cover = field(0, 4)
  // His coat may be scale, hide, quilted cloth or rattan; his sleeves rolled up.
  const coat = float(2).add(one(cover, 1).mul(2)).sub(one(cover, 2)).add(one(cover, 3).mul(8))
  const plated = one(ba.z, 2).mul(max(body, one(ba.w, 71))),
    rolled = one(ba.z, 1).mul(body).mul(step(3.5, ba.x)).mul(step(ba.x, 9.5)).mul(field(2, 2)),
    wrapped = one(ba.z, 11)
      .mul(step(0.5, max(one(ba.x, 11), one(ba.x, 14))))
      .mul(field(3, 2))
  const m = mix(mix(ba.z, coat, plated), 0, rolled)
  const is = (k) => one(m, k)
  const cloth = dye(v.i4.x),
    trim = dye(v.i4.y),
    armour = dye(v.i4.z)
  const skin = mix(vec3(0.36, 0.215, 0.14), vec3(0.17, 0.092, 0.055), field(17, 4).div(3)),
    pelt = mix(
      mix(vec3(0.022, 0.018, 0.016), vec3(0.075, 0.044, 0.026), step(0.5, field(19, 4))),
      mix(vec3(0.21, 0.135, 0.075), vec3(0.24, 0.235, 0.225), step(2.5, field(19, 4))),
      step(1.5, field(19, 4)),
    ),
    // A beard is never fairer than its owner's hair; only pelts are pale.
    locks = mix(pelt, pelt.mul(0.42), step(ba.w, 15.5)),
    slacks = mix(
      mix(vec3(0.075, 0.062, 0.052), vec3(0.2, 0.16, 0.115), step(0.42, s2)),
      cloth.mul(0.62),
      step(0.7, s2),
    )
  const board = field(4, 8)
  const ground = mix(mix(cloth, armour, step(0.34, s3)), trim.mul(0.8), step(0.8, s3)),
    device = mix(trim, vec3(0.46, 0.39, 0.28), step(0.62, s1))
  const tint = skin
    .mul(is(0))
    .add(cloth.mul(is(1)))
    .add(armour.mul(is(2)))
    .add(mix(vec3(0.135, 0.13, 0.128), armour, mix(0.12, 0.6, s1)).mul(is(3)))
    .add(mix(vec3(0.062, 0.04, 0.027), vec3(0.165, 0.098, 0.052), s3).mul(is(4)))
    .add(mix(vec3(0.21, 0.135, 0.078), vec3(0.075, 0.045, 0.03), step(0.55, s1)).mul(is(5)))
    .add(mix(vec3(0.24, 0.24, 0.245), vec3(0.15, 0.142, 0.13), s2).mul(is(6)))
    .add(trim.mul(is(7)))
    .add(ground.mul(is(8)))
    .add(locks.mul(is(9)))
    .add(mix(vec3(0.33, 0.235, 0.115), vec3(0.2, 0.15, 0.085), s2).mul(is(10)))
    .add(mix(slacks, vec3(0.17, 0.135, 0.095), wrapped).mul(is(11)))
  return { m, tint, device, board, side, seed }
}
function material(l) {
  const v = posed(l, false),
    w0 = worn(v)
  const flat = (x) => varying(x).setInterpolation('flat')
  const P = varying(v.wp),
    wnV = varying(v.wn),
    // map uv, ambient, height in the pose
    skinned = varying(vec4(attribute('tuv', 'vec2'), v.ao, v.bp.y)),
    part = flat(vec4(w0.m, w0.board, step(abs(v.ba.w.sub(50)), 0.5), w0.seed)),
    tint = flat(w0.tint),
    device = flat(w0.device),
    uv = skinned.xy,
    ao = skinned.z,
    m = part.x,
    seed = part.w
  const frag = () => {
    const N = normalize(wnV).toVar()
    const is = (k) => step(abs(m.sub(k)), 0.5)
    const s1 = fract(seed.mul(17.31)),
      s2 = fract(seed.mul(57.7))
    // At long range a plate is sub-pixel. Keep each man's colours and outline,
    // directional light, self occlusion, terrain shadow and atmospheric falloff.
    if (l === 2) {
      const sun = U.sunCol
        .mul(max(0, dot(N, U.sun)))
        .mul(sunShade(P, N, { taps: 1, push: 0.15, live: false }))
        .mul(0.4)
      const base = mix(tint, mix(tint, device, 0.34), is(8))
      return finish(
        base
          .mul(sun.add(vec3(0.35, 0.38, 0.44)))
          .mul(ao)
          .mul(s2.mul(0.3).add(0.84)),
        P,
      )
    }
    const D = length(P.sub(cameraPosition))
    const w = noise(uv.mul(2.3).add(seed.mul(7))).toVar(),
      fn = noise(uv.mul(9).add(seed)).toVar()
    const near = smoothstep(34, 12, D).toVar()
    const metal = is(2).add(is(3)).add(is(6)),
      fabric = is(1).add(is(11))
    const fab = texture(S.tex.c, uv.mul(3.2)).depth(6).r
    // lamellar: overlapping plates, laced
    const pr = uv.y.div(0.034),
      row = floor(pr),
      pu = uv.x.div(0.0225).add(mod(row, 2).mul(0.5))
    const fx = fract(pu).sub(0.5),
      fy = fract(pr)
    const id = fract(sin(row.mul(12.9).add(floor(pu).mul(78.2)).add(seed.mul(9))).mul(4375.5))
    const kk = near.mul(smoothstep(0.9, 0.3, fwidth(pr)))
    const gap = smoothstep(0.5, 0.36, abs(fx)).mul(smoothstep(0.0, 0.18, fy))
    const lace = smoothstep(0.1, 0.04, abs(fx)).mul(smoothstep(0.75, 0.9, fy))
    let lam = tint.mul(mix(1, mix(0.7, 1.4, id), kk)).mul(mix(1, mix(0.22, 1, gap), kk))
    lam = mix(lam, device, lace.mul(kk).mul(0.8))
    lam = mix(lam, vec3(0.11, 0.058, 0.032), smoothstep(0.56, 0.85, w.g).mul(0.45)).mul(mix(0.6, 1.1, w.r))
    // painted boards: eight devices, one to a company
    const p = mix(uv.div(vec2(0.3, 0.66)), uv.div(0.405), part.z),
      rd = mix(max(abs(p.x), abs(p.y)), length(p), part.z),
      on = (k) => step(abs(part.y.sub(k)), 0.5),
      line = (d, t) => smoothstep(t, t * 0.55, abs(d))
    const sign = line(abs(p.x).add(abs(p.y)).sub(0.5), 0.12)
      .mul(on(0))
      .add(step(0.12, p.y).mul(on(1)))
      .add(line(p.x, 0.24).mul(on(2)))
      .add(max(line(rd.sub(0.36), 0.09), line(rd.sub(0.64), 0.09)).mul(on(3)))
      .add(step(0, p.x.mul(p.y)).mul(on(4)))
      .add(
        step(0.5, fract(T.atan(p.y, p.x).mul(1.2732)))
          .mul(step(0.2, rd))
          .mul(on(5)),
      )
      .add(step(0.5, fract(p.y.sub(abs(p.x).mul(0.7)).mul(1.9))).mul(on(6)))
      .add(max(line(p.x.sub(p.y), 0.16), line(p.x.add(p.y), 0.16)).mul(on(7)))
    const band = line(rd.sub(0.9), 0.07)
    let pt = mix(tint, device, max(clamp(sign, 0, 1), band).mul(mix(0.6, 1, w.r)))
    pt = mix(pt, vec3(0.19, 0.135, 0.085), smoothstep(0.6, 0.78, w.g.mul(0.55).add(fn.r.mul(0.45)))).mul(
      mix(0.75, 1.1, fn.b),
    )
    // some companies weave a stripe or a check into the cloth
    const stripe = step(0.62, fract(uv.x.mul(9))).mul(step(0.66, s1)),
      check = step(0.62, fract(uv.y.mul(9))).mul(step(0.86, s1))
    const coat = mix(tint, device, max(stripe, check).mul(is(1)).mul(near).mul(0.42))
      .mul(fab.mul(0.9).add(0.35))
      .mul(mix(0.74, 1.18, w.r))
    const fibre = noise(vec2(uv.x.mul(14), uv.y.mul(1.2))).r
    let a = tint
      .mul(is(0).mul(mix(0.86, 1.1, w.r)))
      .add(coat.mul(fabric))
      .add(lam.mul(is(2)))
      .add(
        mix(
          tint.mul(mix(0.72, 1.3, fn.g)),
          vec3(0.085, 0.045, 0.026),
          smoothstep(0.52, 0.8, w.r.mul(0.6).add(fn.g.mul(0.4))).mul(0.6),
        ).mul(is(3)),
      )
      .add(tint.mul(mix(0.68, 1.22, w.r)).mul(is(4).add(is(5))))
      .add(mix(tint, vec3(0.075, 0.052, 0.038), smoothstep(0.5, 0.8, fn.r)).mul(is(6)))
      .add(tint.mul(mix(0.5, 1.3, fibre)).mul(is(7)))
      .add(pt.mul(is(8)))
      .add(tint.mul(mix(0.45, 1.6, fibre)).mul(is(9)))
      .add(tint.mul(mix(0.5, 1.35, fract(uv.x.mul(2.1).add(uv.y.mul(26)).add(fibre.mul(0.6))))).mul(is(10)))
    let r = float(0.62)
      .mul(is(0))
      .add(fabric.mul(0.92))
      .add(mix(0.42, 0.62, w.r).mul(is(2)))
      .add(mix(0.44, 0.7, fn.r).mul(is(3)))
      .add(is(4).mul(0.66))
      .add(is(5).mul(0.78))
      .add(mix(0.32, 0.58, fn.r).mul(is(6)))
      .add(is(7).add(is(9)).add(is(10)).mul(0.87))
      .add(mix(0.7, 0.9, fn.r).mul(is(8)))
    const me = is(2).mul(0.5).add(is(3).mul(0.8)).add(is(6))
    // road dust and mud climbing from the feet
    const mud = smoothstep(0.95, 0.05, skinned.w.add(w.r.sub(0.5).mul(0.7)))
      .mul(0.5)
      .mul(float(1).sub(is(6)))
    a = mix(a, vec3(0.092, 0.072, 0.05), mud)
    a = mix(a, vec3(0.15, 0.125, 0.095), smoothstep(0.55, 0.95, N.y).mul(0.14))
    r = mix(r, 0.93, mud)
    const T1 = normalize(T.cross(N, vec3(0, 1, 0)).add(vec3(1e-4, 0, 0)))
    const n = normalize(
      N.add(T1.mul(fx.mul(is(2)).mul(kk).mul(0.75)))
        .add(vec3(0, 1, 0).mul(fy.sub(0.45).mul(-0.65).mul(is(2)).mul(kk)))
        .add(T1.mul(fn.r.sub(0.5).mul(fabric).mul(near).mul(0.55)))
        .add(
          T1.mul(
            fibre
              .sub(0.5)
              .mul(is(9).add(is(10)))
              .mul(near)
              .mul(0.9),
          ),
        ),
    )
    const sh = sunShade(P, N, { taps: l == 0 ? 4 : 3, push: 0.12 })
    const aoB = ao.mul(mix(0.42, 1, smoothstep(-0.1, 1.15, skinned.w)))
    const tr = vec3(1).mul(
      fabric
        .mul(0.22)
        .add(is(7).mul(0.15))
        .add(is(0).add(is(9)).add(is(10)).mul(0.12)),
    )
    const c = shade({
      p: P,
      n,
      a,
      r: max(r, 0.22),
      m: me.min(metal),
      ao: aoB,
      sh,
      trans: tr,
      spec: mix(0.42, 0.85, near).mul(float(1).sub(is(8).mul(0.7))),
    })
    return finish(c, P)
  }
  return mat(clipPos(v.wp), frag, { side: l ? THREE.DoubleSide : THREE.FrontSide })
}

const RUNNING = new Set(['march', 'jogSword', 'jogSpear', 'jogUp', 'jogRaise', 'jogGuard', 'sprint'])

export class Army {
  constructor() {
    const cap = [260, 1350, 1600]
    this.cap = cap
    // [LOD 0, 1, 2, casters] x [sword, spear, bow]
    this.g = [0, 1, 2].flatMap((l) => TYPES.map((t) => geom(l, t, cap[l])))
    this.gs = TYPES.map((t) => geom(2, t, S.tier.casters))
    const skins = [0, 1, 2].map(material)
    this.m = this.g.map((g, k) => mesh(g, skins[(k / 3) | 0], 2))
    const vs = posed(2, true),
      dark = depthMat(clipPos(vs.wp))
    this.caster = new THREE.Group()
    this.caster.add(...this.gs.map((g) => mesh(g, dark)))
    // soft contact darkening under each man
    const quad = new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)
    const i0 = attribute('i0', 'vec4'),
      i3 = attribute('i3', 'vec4')
    const p = positionLocal
      .mul(0.62)
      .add(vec3(i0.x, i3.z, i0.z))
      .add(vec3(0, 0.045, 0))
    const q = varying(positionLocal.xz)
    const k = smoothstep(1, 0.0, length(q)).mul(varying(smoothstep(2.1, 0, abs(i0.y.sub(i3.z)))))
    const soft = mat(clipPos(p), vec4(0, 0, 0, k.mul(k).mul(0.62)), {
      ...KEEP_ALPHA,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
    this.blob = this.g.slice(0, 6).map((body) => {
      const g = withInst(new THREE.InstancedBufferGeometry(), 0, body.ib)
      g.setAttribute('position', quad)
      g.setIndex([0, 2, 1, 0, 3, 2])
      return mesh(g, soft, 3)
    })
    this.fr = new THREE.Frustum()
    this.pm = new THREE.Matrix4()
    this.count = [0, 0, 0, 0]
  }

  update(g, cam) {
    this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    this.fr.setFromProjectionMatrix(this.pm, cam.coordinateSystem)
    const pl = this.fr.planes,
      cp = cam.position,
      zoom = cam.fov / 50,
      [d0, d1] = S.tier.lod,
      cnt = [0, 0, 0, 0],
      sets = [...this.g, ...this.gs],
      B = sets.map((g) => g.ib.array),
      fill = new Array(12).fill(0),
      ahead = Math.cos(g.p.yaw),
      aside = Math.sin(g.p.yaw)
    for (const m of g.men) {
      if (m.death >= 3.1||g.posts[0]?.helm) continue
      if(g.campaign&&!g.boss.live&&cp.y<15){
        const dx=m.x-g.p.x,dz=m.z-g.p.z,back=dz*ahead-dx*aside
        if(back>.25&&back<5.5&&Math.abs(dx*ahead+dz*aside)<.65+back*.058&&m.y<2.7)continue
      }
      const { x: ox, z: oz, seed, yaw, type } = m,
        look = (m.look ??= muster(m)),
        ground = groundY(ox, oz),
        // Survivors use the grounded frames in reverse while getting up.
        pose = m.flight?.landed ? 'death' : m.act,
        fallen = pose === 'knock' || pose === 'death',
        down = fallen ? clamp01((m.phase * 30 - (pose === 'knock' ? 5 : 21)) / 6) : 0,
        y = ground + m.y + down * 0.073 - (m.death > 2 ? (m.death - 2) * 0.76 : 0)
      const c = A.c[pose]
      let frame = c.loop ? (m.phase * A.h.fps) % c.n : Math.min(c.n - 1.01, m.phase * A.h.fps)
      // No drill sergeant: each man hurries one half of the step and drags the other.
      if (RUNNING.has(pose)) frame += look.warp * c.n * Math.sin((2 * PI * frame) / c.n) * (1 - 1e-3)
      const row = c.start + Math.max(0, frame)
      if (m.clip !== c) {
        m.prev = m.row ?? row
        m.switch = g.time
        m.clip = c
      }
      m.row = row
      const dist = Math.hypot(cp.x - ox, cp.y - y, cp.z - oz)
      if (dist < 3.35 || (dist < 6.21 && Math.abs((ox - cp.x) * ahead + (oz - cp.z) * aside) < 1.15)) continue
      const put = (k) => {
        const a = B[k]
        let q = fill[k]++ * ST
        a[q] = ox
        a[q + 1] = y
        a[q + 2] = oz
        a[q + 3] = yaw + (fallen ? down * look.turn * 1.5 : m.stroke ? 0 : look.turn * 0.46)
        a[q + 4] = row
        a[q + 5] = m.prev
        a[q + 6] = Math.max(0, 1 - (g.time - m.switch) * (fallen ? 13 : 8))
        a[q + 7] = look.kit
        a[q + 8] = seed
        a[q + 9] = +!!m.side + 2 * look.gait
        a[q + 10] = (type === 1 ? 0.869 : type === 0 ? 0.851 : 0.826) + 0.275 * seed
        a[q + 11] = look.wide
        a[q + 12] = m.pitch || 0
        a[q + 13] = m.bank || 0
        a[q + 14] = ground
        a[q + 15] = 0.91 - 0.64 * down
        a[q + 16] = look.cloth
        a[q + 17] = look.trim
        a[q + 18] = look.armour
        a[q + 19] = look.code
      }
      let vis = dist < S.tier.view
      for (let k = 0; k < 5 && vis; k++) {
        const p = pl[k]
        if (p.normal.x * ox + p.normal.y * (y + 1) + p.normal.z * oz + p.constant < -1.7) vis = false
      }
      if (vis) {
        const e = dist * zoom
        let l = e < d0 ? 0 : e < d1 ? 1 : 2
        if (l == 0 && cnt[0] >= this.cap[0]) l = 1
        if (l == 1 && cnt[1] >= this.cap[1]) l = 2
        if (cnt[l] < this.cap[l]) {
          cnt[l]++
          put(l * 3 + type)
        }
      }

      if (dist < 30 && cnt[3] < S.tier.casters) {
        cnt[3]++
        put(9 + type)
      }
    }
    sets.forEach((g, k) => {
      g.instanceCount = fill[k]
      if (!fill[k]) return
      g.ib.clearUpdateRanges()
      g.ib.addUpdateRange(0, fill[k] * ST)
      g.ib.needsUpdate = true
    })
    this.m.forEach((m, k) => (m.visible = fill[k] > 0))
    this.caster.children.forEach((m, k) => (m.visible = fill[9 + k] > 0))
    this.blob.forEach((b, k) => {
      b.geometry.instanceCount = fill[k]
      b.visible = fill[k] > 0
    })
    this.count = cnt
  }
}
