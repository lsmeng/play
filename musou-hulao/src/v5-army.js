// v5 troops for Hulao: three kinds (sword and board, spear, bow), body and arms in one draw each,
// one 2K atlas a kind, four mesh tiers. Same simulation, gaits and baked bone texture as army.js.
import {
  THREE, T, S, clamp01, noise, shade, sunShade, finish, mat, clip, depthMat, mesh, tex, KEEP_ALPHA, PI,
} from './lib.js'
import { unpack } from './pack5.js'
import { groundY } from './world.js'
import { muster } from './army-gear.js'
import { asset } from './army.js'
const {
  attribute, positionLocal, vec2, vec3, vec4, float, int, ivec2, mat4, dot, cross, normalize, mix, step, smoothstep, sin, cos, abs, max, min, floor,
  fract, length, select, varying, texture, textureLoad, faceDirection, Fn, If,
} = T
const ST = 20,
  KINDS = ['shield', 'spear', 'bow'],
  CAP = [110, 420, 900, 1600],
  FAR = [8.5, 21, 46]
let K // loaded kinds
export async function load() {
  return (K ??= await Promise.all(
    KINDS.map(async (n) => {
      const u = 'assets/v5/so_' + n
      const [p, c, nr, am] = await Promise.all([
        unpack(u + '.pack.gz'),
        tex(u + '_c.webp', { srgb: true, aniso: 8 }),
        tex(u + '_n.webp', { aniso: 8 }),
        tex(u + '_m.webp', { aniso: 4 }),
      ])
      return { p, c, nr, am, meta: p.meta }
    }),
  ))
}
// ------------------------------------------------------------------ dyes, as linear albedo
const pack = (c, k = 1) =>
  c.reduce((s, x) => s * 256 + Math.round(Math.sqrt(Math.min(1, x * k)) * 255), 0)
const CLOTH = [
    [[0.118, 0.03, 0.025], [0.1, 0.027, 0.024], [0.066, 0.024, 0.021], [0.088, 0.045, 0.028], [0.05, 0.036, 0.03]],
    [[0.058, 0.076, 0.104], [0.05, 0.07, 0.1], [0.04, 0.084, 0.088], [0.1, 0.12, 0.13], [0.2, 0.175, 0.13]],
  ],
  TRIM = [
    [[0.2, 0.034, 0.024], [0.165, 0.03, 0.023], [0.2, 0.095, 0.036], [0.13, 0.028, 0.022]],
    [[0.03, 0.13, 0.15], [0.28, 0.2, 0.09], [0.035, 0.1, 0.19], [0.03, 0.13, 0.15]],
  ],
  // multiplies the lacquer: bare black, oiled black, red lacquer, rawhide, grey iron
  PLATE = [
    [[0.25, 0.25, 0.25], [0.23, 0.22, 0.21], [0.62, 0.25, 0.2], [0.44, 0.35, 0.26], [0.25, 0.25, 0.25]],
    [[0.27, 0.28, 0.3], [0.25, 0.25, 0.25], [0.44, 0.46, 0.48], [0.44, 0.36, 0.27], [0.27, 0.28, 0.3]],
  ]
function muster5(m) {
  const old = muster(m),
    side = +!!m.side,
    j = side ? m.i - 1344 : m.i,
    squad = side ? 90 + ((j / 16) | 0) : (((j % 42) / 7) | 0) + 6 * ((j / 210) | 0),
    f = (a, k) => {
      const x = Math.sin((a * 9176.3 + k * 47.13) % 6283.1) * 43758.5453
      return x - Math.floor(x)
    },
    own = (k) => f(m.seed + m.i * 0.00731, k),
    unit = (k) => f(squad * 0.0173, k),
    pick = (l, p, k) => l[Math.floor((own(k) < p ? unit(k) : own(k + 9)) * l.length) % l.length]
  const weapon = own(3) < 0.3 ? 2 : 1
  return {
    ...old,
    kit: 1 + weapon * 32768,
    cloth: pack(pick(CLOTH[side], 0.66, 21), 0.78 + 0.44 * own(33)),
    trim: pack(pick(TRIM[side], 0.7, 23), 0.8 + 0.4 * own(34)),
    armour: pack(pick(PLATE[side], 0.55, 25), 0.8 + 0.4 * own(35)),
    // face (3) + grime (8) + skin (4) + blood (8)
    code: Math.floor(own(41) * 3) + 4 * Math.floor(own(42) * 8) + 32 * Math.floor(own(43) * 4),
  }
}
// ------------------------------------------------------------------ geometry
function geom(kind, tier, cap) {
  const s = K[kind].p['l' + tier],
    g = new THREE.InstancedBufferGeometry()
  for (const k in s.attributes) g.setAttribute(k, s.attributes[k])
  g.setIndex(s.index)
  return inst(g, cap)
}
function inst(g, cap, share) {
  const ib = share ?? new THREE.InstancedInterleavedBuffer(new Float32Array(cap * ST), ST)
  ib.setUsage(THREE.DynamicDrawUsage)
  for (let k = 0; k < 5; k++) g.setAttribute('i' + k, new THREE.InterleavedBufferAttribute(ib, 4, k * 4))
  g.instanceCount = 0
  g.ib = ib
  return g
}
// ------------------------------------------------------------------ pose: bone texture -> world
function posed(tier, depth) {
  const A = asset(),
    [i0, i1, i2, i3, i4] = [0, 1, 2, 3, 4].map((k) => attribute('i' + k, 'vec4')),
    wb = attribute('wb', 'vec4'),
    nA = attribute('normal', 'vec4'),
    tA = attribute('tangent', 'vec4'),
    bone = wb.mul(255).add(0.5).floor(),
    col = floor(i2.y.mul(0.5)).mul(A.h.W)
  const at = positionLocal
  // girth: trunk only, eased out over the shoulders and the knees
  const p4 = vec4(at, 1)
  const tx = (b, row) =>
    [0, 1, 2].map((k) => textureLoad(A.t, ivec2(int(b.mul(3).add(col).add(k)), int(row))))
  const r0 = i1.x.floor(),
    f0 = i1.x.sub(r0),
    rows = []
  if (tier < 2 && !depth) {
    const w = tier ? float(0) : i1.z
    rows.push([r0, float(1).sub(f0).mul(float(1).sub(w))], [r0.add(1), f0.mul(float(1).sub(w))])
    if (!tier) rows.push([i1.y.floor(), w])
  } else rows.push([i1.x.add(0.5).floor(), float(1)])
  const bones =
    tier < 2
      ? [
          [bone.x, float(1).sub(wb.z)],
          [bone.y, wb.z],
        ]
      : [[bone.x, float(1)]]
  const gear = int(bone.w),
    rack = int(i1.w).shiftRight(gear.shiftRight(int(3)).mul(int(3))).bitAnd(int(7)),
    has = select(gear.equal(int(0)), float(1), step(abs(float(rack.sub(gear.bitAnd(int(7))))), 0.5)).toVar()
  const M = Fn(() => {
    const sum = [0, 1, 2].map(() => vec4(0).toVar())
    If(has.greaterThan(0.5), () => {
      for (const [b, w] of bones) for (const [r, q] of rows) tx(b, r).forEach((m, k) => sum[k].addAssign(m.mul(w.mul(q))))
    })
    return mat4(sum[0], sum[1], sum[2], vec4(0, 0, 0, 1))
  })().toVar()
  const R = [0, 1, 2].map((k) => M.element(int(k))),
    turn3 = (q) => vec3(dot(R[0].xyz, q), dot(R[1].xyz, q), dot(R[2].xyz, q)),
    bp = vec3(dot(R[0], p4), dot(R[1], p4), dot(R[2], p4))
  const s = sin(i0.w), c = cos(i0.w), cp = cos(i3.x), sp = sin(i3.x), cr = cos(i3.y), sr = sin(i3.y)
  const rotate = (q) => {
    const y = q.y.mul(cp).sub(q.z.mul(sp)),
      z = q.z.mul(cp).add(q.y.mul(sp)),
      x = q.x.mul(cr).sub(y.mul(sr))
    return vec3(x.mul(c).add(z.mul(s)), y.mul(cr).add(q.x.mul(sr)), z.mul(c).sub(x.mul(s)))
  }
  const prop = vec3(i2.w, 1, i2.w),
    pivot = vec3(0, i3.w, 0),
    wp = rotate(bp.mul(prop).sub(pivot)).add(pivot).mul(i2.z).mul(has).add(i0.xyz)
  return { wp, wn: rotate(turn3(nA.xyz).div(prop)), wt: rotate(turn3(tA.xyz).mul(prop)), hand: tA.w, slot: nA.w.mul(3).add(0.5).floor(), i2, i4, at }
}
// ------------------------------------------------------------------ cloth, iron, skin
function material(kind, tier) {
  const { c, nr, am, meta } = K[kind],
    v = posed(tier, false),
    near = tier < 2,
    code = int(v.i4.w),
    face = float(code.bitAnd(int(3)))
  const un = (x) => {
    const q = int(x),
      d = vec3(float(q.shiftRight(int(16)).bitAnd(int(255))), float(q.shiftRight(int(8)).bitAnd(int(255))), float(q.bitAnd(int(255)))).div(255)
    return d.mul(d)
  }
  const is = (k) => step(abs(v.slot.sub(k)), 0.5)
  const [, f1, f2] = meta.faces,
    shift = mix(vec2(0), mix(mix(vec2(0), vec2(...f1), step(0.5, face)), vec2(...f2), step(1.5, face)), is(3))
  const uv = varying(attribute('uv', 'vec2').add(shift)),
    P = varying(v.wp),
    N = varying(v.wn),
    TT = near ? varying(vec4(v.wt, v.hand)) : null,
    ref = (k) => vec3(...meta.ref[k].map((x) => Math.max(x, 0.004)))
  // the dye, and the colour painted in the atlas that it replaces
  const dye = varying(mix(un(v.i4.x), un(v.i4.y), is(1))),
    paint = varying(mix(ref(0), ref(1), is(1))),
    plate = varying(mix(vec3(1), un(v.i4.z).mul(4), is(2))),
    skin = varying(is(3)),
    seed = varying(v.i2.x),
    B = varying(vec4(v.at, float(code.shiftRight(int(2)).bitAnd(int(7))).div(7))),
    tan = varying(mix(1.12, 0.8, float(code.shiftRight(int(5)).bitAnd(int(3))).div(3))),
    gore = varying(float(code.shiftRight(int(7)).bitAnd(int(7))).div(7))
  const frag = () => {
    const base = texture(c, uv).rgb.toVar(),
      q = texture(nr, uv).rgb.toVar(),
      o = texture(am, uv).rgb.toVar()
    let n = normalize(N).toVar()
    if (near) {
      const t = normalize(TT.xyz.sub(n.mul(dot(n, TT.xyz)))),
        b = cross(n, t).mul(TT.w),
        xy = q.xy.mul(2).sub(1).mul(tier ? 0.9 : 1.05).toVar()
      n.assign(normalize(t.mul(xy.x).add(b.mul(xy.y)).add(n.mul(T.sqrt(max(float(1).sub(dot(xy, xy)), 0.06))))))
    }
    // re-dye by brightness, and let mud stay mud: a per-channel ratio, or the old red showing through, gives green and pink hems
    const one = vec3(1),
      lum = dot(base, one),
      plain = dot(paint, one),
      stain = smoothstep(0.07, 0.26, length(base.div(max(lum, 0.002)).sub(paint.div(plain))))
    base.assign(mix(base, mix(dye.mul(lum.div(plain)), vec3(0.45, 0.33, 0.22).mul(lum), stain), o.z))
    base.mulAssign(plate)
    base.mulAssign(mix(1, tan, skin))
    let rough = q.z.toVar()
    // inside of helmets, sleeves and armour: seen through the gaps, nearly unlit
    const out = T.faceDirection.mul(0.5).add(0.5)
    n.mulAssign(T.faceDirection)
    // rivets and thin shafts: normals that change within a pixel count as roughness, or they sparkle
    if (near) {
      const dx = T.dFdx(n), dy = T.dFdy(n)
      rough.assign(T.sqrt(rough.mul(rough).add(dot(dx, dx).add(dot(dy, dy)).mul(0.25).min(0.22))).min(1))
    }
    // road dust: heavy on boots and hems, thin film above
    const w = noise(B.xy.mul(1.7).add(seed.mul(3.1))).toVar(),
      low = smoothstep(0.95, 0.02, B.y.add(w.x.sub(0.5).mul(0.5))),
      mud = low.mul(B.w.mul(0.5).add(0.3)).add(max(n.y, 0).mul(0.1)).mul(float(1).sub(skin.mul(0.8)))
    base.assign(mix(base, vec3(0.135, 0.098, 0.064).mul(w.z.mul(0.5).add(0.75)), mud.clamp(0, 0.72)))
    rough.assign(mix(rough, 0.95, mud.clamp(0, 0.8)))
    // blood once he has been cut
    const cut = smoothstep(float(0.74).sub(gore.mul(0.3)), 0.8, w.x.add(w.z.mul(0.16))).mul(step(0.05, gore)).mul(0.85)
    base.assign(mix(base, vec3(0.055, 0.006, 0.004), cut))
    rough.assign(mix(rough, 0.34, cut))
    const sh = sunShade(P, n, near ? { taps: tier ? 3 : 5 } : { taps: 1, live: tier < 3 })
    const col = shade({
      p: P,
      n,
      a: base,
      r: max(rough, 0.2),
      m: o.y,
      ao: o.x.mul(out.mul(0.88).add(0.12)),
      sh: sh.mul(out),
      trans: tier ? null : vec3(0.12, 0.05, 0.034).mul(skin),
      spec: near ? 1 : 0.6,
    })
    return finish(col, P)
  }
  return mat(clip(v.wp), frag, { side: THREE.DoubleSide })
}

const RUNNING = new Set(['march', 'jogSword', 'jogSpear', 'jogUp', 'jogRaise', 'jogGuard', 'sprint'])
export class Army5 {
  constructor() {
    const types = [0, 1, 2]
    this.cap = CAP
    this.g = [0, 1, 2, 3].flatMap((l) => types.map((t) => geom(t, l, CAP[l])))
    this.gs = types.map((t) => geom(t, 2, S.tier.casters))
    this.m = this.g.map((g, k) => mesh(g, material(k % 3, (k / 3) | 0), 2))
    const dark = depthMat(clip(posed(2, true).wp))
    this.caster = new THREE.Group()
    this.caster.add(...this.gs.map((g) => mesh(g, dark)))
    // contact darkening under each man
    const quad = new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3),
      i0 = attribute('i0', 'vec4'),
      i3 = attribute('i3', 'vec4'),
      p = positionLocal.mul(0.6).add(vec3(i0.x, i3.z, i0.z)).add(vec3(0, 0.045, 0)),
      q = varying(positionLocal.xz),
      k = smoothstep(1, 0, length(q)).mul(varying(smoothstep(2.1, 0, abs(i0.y.sub(i3.z))))),
      soft = mat(clip(p), vec4(0, 0, 0, k.mul(k).mul(0.62)), {
        ...KEEP_ALPHA, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      })
    this.blob = this.g.slice(0, 9).map((body) => {
      const g = inst(new THREE.InstancedBufferGeometry(), 0, body.ib)
      g.setAttribute('position', quad)
      g.setIndex([0, 2, 1, 0, 3, 2])
      return mesh(g, soft, 3)
    })
    this.fr = new THREE.Frustum()
    this.pm = new THREE.Matrix4()
    this.count = [0, 0, 0, 0, 0]
  }
  show(on) {
    for (const x of [...this.m, ...this.blob, this.caster]) x.visible = on
  }
  update(g, cam) {
    const A = asset()
    this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    this.fr.setFromProjectionMatrix(this.pm, cam.coordinateSystem)
    const pl = this.fr.planes,
      cp = cam.position,
      zoom = cam.fov / 50,
      near = S.tier.lod[0] / 15,
      cnt = [0, 0, 0, 0, 0],
      sets = [...this.g, ...this.gs],
      B = sets.map((x) => x.ib.array),
      fill = new Array(15).fill(0),
      ahead = Math.cos(g.p.yaw),
      aside = Math.sin(g.p.yaw)
    for (const m of g.men) {
      if (m.death >= 3.1 || g.posts[0]?.helm) continue
      const { x: ox, z: oz, seed, yaw, type } = m
      // keep the shoulder camera clear: no backs, corpses or flying boards in front of the lens
      if (g.campaign && !g.boss.live && cp.y < 15) {
        const dx = ox - g.p.x, dz = oz - g.p.z, back = dz * ahead - dx * aside
        if (back > 0.25 && back < 6.2 && Math.abs(dx * ahead + dz * aside) < 0.65 + back * 0.07 && m.y < 3.4) continue
      }
      const look = (m.look5 ??= muster5(m)),
        ground = groundY(ox, oz),
        pose = m.flight?.landed ? 'death' : m.act,
        fallen = pose === 'knock' || pose === 'death',
        down = fallen ? clamp01((m.phase * 30 - (pose === 'knock' ? 5 : 21)) / 6) : 0,
        y = ground + m.y + down * 0.073 - (m.death > 2 ? (m.death - 2) * 0.76 : 0)
      const c = A.c[pose]
      let frame = c.loop ? (m.phase * A.h.fps) % c.n : Math.min(c.n - 1.01, m.phase * A.h.fps)
      if (RUNNING.has(pose)) frame += look.warp * c.n * Math.sin((2 * PI * frame) / c.n) * (1 - 1e-3)
      const row = c.start + Math.max(0, frame)
      if (m.clip !== c) {
        m.prev = m.row ?? row
        m.switch = g.time
        m.clip = c
      }
      m.row = row
      const dist = Math.hypot(cp.x - ox, cp.y - y - 0.9, cp.z - oz),
        lens = Math.abs((ox - cp.x) * ahead + (oz - cp.z) * aside)
      if (dist < 3.2 || (dist < 6.4 && lens < 1.2) || (m.y > 0.4 && dist < 7.5 && lens < 2.4)) continue
      m.hale ??= m.hp
      const gore = m.hp < m.hale ? Math.min(7, 2 + Math.round((5 * (m.hale - m.hp)) / (m.hale || 1))) : 0
      const put = (k) => {
        const a = B[k]
        const q = fill[k]++ * ST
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
        a[q + 10] = 0.935 + 0.12 * seed
        a[q + 11] = look.wide
        a[q + 12] = m.pitch || 0
        a[q + 13] = m.bank || 0
        a[q + 14] = ground
        a[q + 15] = 0.91 - 0.64 * down
        a[q + 16] = look.cloth
        a[q + 17] = look.trim
        a[q + 18] = look.armour
        a[q + 19] = look.code + gore * 128
      }
      let vis = dist < S.tier.view
      for (let k = 0; k < 5 && vis; k++) {
        const p = pl[k]
        if (p.normal.x * ox + p.normal.y * (y + 1) + p.normal.z * oz + p.constant < -1.7) vis = false
      }
      if (vis) {
        const e = (dist * zoom) / near
        let l = e < FAR[0] ? 0 : e < FAR[1] ? 1 : e < FAR[2] ? 2 : 3
        while (l < 3 && fill[l * 3 + type] >= CAP[l]) l++
        if (fill[l * 3 + type] < CAP[l]) {
          cnt[l]++
          put(l * 3 + type)
        }
      }
      if (dist < 34 && fill[12 + type] < S.tier.casters) {
        cnt[4]++
        put(12 + type)
      }
    }
    sets.forEach((x, k) => {
      x.instanceCount = fill[k]
      if (!fill[k]) return
      x.ib.clearUpdateRanges()
      x.ib.addUpdateRange(0, fill[k] * ST)
      x.ib.needsUpdate = true
    })
    this.m.forEach((m, k) => (m.visible = fill[k] > 0))
    this.caster.visible = true
    this.caster.children.forEach((m, k) => (m.visible = fill[12 + k] > 0))
    this.blob.forEach((b, k) => {
      b.geometry.instanceCount = fill[k]
      b.visible = fill[k] > 0
    })
    this.count = cnt
  }
}
// ------------------------------------------------------------------ ?lab=army : a line-up to inspect
export async function lab({ scene, live, cam, groundY: gy }) {
  await load()
  const a = new Army5()
  scene.add(...a.blob, ...a.m)
  live.add(a.caster)
  const men = [],
    add = (x, z, type, side, act, phase, yaw = 0, i = 0) =>
      men.push({ x, z, y: 0, yaw, type, side, act, phase, hp: 10, death: 0, seed: (men.length * 0.37 + 0.13) % 1, i: (side ? 1344 : 0) + i })
  // front row: every kind, both sides, at guard; then at the run, striking, fallen
  for (let s = 0; s < 2; s++)
    for (let k = 0; k < 6; k++) add(-4.6 + k * 1.5 + s * 9.6, 88, k % 3, 1 - s, k % 3 === 2 ? 'stand' : 'guard', k * 0.3, 0, k * 17 + 5)
  const acts = ['jogSword', 'jogSpear', 'slashA', 'thrust', 'bow', 'knock', 'death', 'jogGuard', 'cheer', 'hit']
  acts.forEach((q, k) => add(-7 + k * 1.7, 83, q === 'bow' ? 2 : /Spear|thrust|death/.test(q) ? 1 : 0, k % 2, q, 0.42, 0, k * 31))
  for (let k = 0; k < 420; k++) add(((k * 7.31) % 46) - 23, 76 - ((k * 3.17) % 40), k % 3 === 2 ? k % 2 : k % 3, k % 5 ? 1 : 0, k % 3 === 1 ? 'jogSpear' : 'jogSword', k * 0.17, ((k * 0.61) % 1) - 0.5, k * 3)
  const g = { men, posts: [{}], p: { x: 0, z: 200, yaw: 0 }, boss: { live: true }, time: 0 }
  void gy
  return {
    army: a,
    men,
    update(t, dt) {
      g.time += dt
      for (const m of men) if (window.LAB?.play) m.phase += dt
      a.update(g, cam)
    },
  }
}
