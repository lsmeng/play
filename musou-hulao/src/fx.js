import { scree } from './scree.js'
// Battle effects. Continuous smoke and banner animation, transient geometry for combat events.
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
  shade,
  sunShade,
  finish,
  mat,
  clip,
  depthMat,
  mesh,
  tex,
  ambient,
  horizonAir,
  shadowOf,
  PI,
} from './lib.js'
import { groundY } from './world.js'
import { WALL, frontZ } from './wall.js'
import * as five from './v5-fx.js'

const {
  attribute,
  vec2,
  vec3,
  vec4,
  float,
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
  exp,
  pow,
  positionLocal,
  varying,
  normalize,
  length,
  dot,
  cross,
  cameraPosition,
  texture,
  clamp,
  select,
  mod,
  uniform,
  screenUV,
  sqrt,
} = T
let X = {}
export async function loadFx() {
  const A = 'assets/',
    o = { clamp: true, mip: false }
  const [a, b, f, g] = await Promise.all([
    tex(A + 'puff_a.webp', o),
    tex(A + 'puff_b.webp', o),
    tex(A + 'fire.webp', o),
    tex(A + 'flags.webp', { clamp: true, aniso: 4 }),
  ])
  X = { a, b, f, g }
  const flags = '董曹水魏夏陸袁涼郭晉'
  const board = document.createElement('canvas')
  board.width = board.height = 1024
  await Promise.all(['ink', 'wen'].map((face) => document.fonts.load('184px ' + face, flags)))
  const ctx = board.getContext('2d')
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, 1024, 1024)
  ctx.strokeStyle = ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '184px ink, wen'
  for (let i = 0; i < flags.length; i++) {
    const x = (i % 4) * 256 + 128,
      y = Math.floor(i / 4) * 256 + 128
    ctx.lineWidth = 4
    ctx.strokeRect(x - 117, y - 111, 234, 222)
    ctx.fillText(flags[i], x, y + 8)
  }
  X.sign = new THREE.CanvasTexture(board)
  X.sign.flipY = false
  X.sign.anisotropy = 4
}
// ================================================================= sprites
const ST = 12
export class Sprites {
  constructor(cap, post) {
    this.cap = cap
    this.n = 0
    this.d = new Float32Array(cap * ST)
    this.key = new Float32Array(cap)
    this.ord = []
    const g = (this.geo = new THREE.InstancedBufferGeometry())
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
    )
    g.setIndex([0, 1, 2, 0, 2, 3])
    const ib = (this.ib = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * ST), ST))
    ib.setUsage(THREE.DynamicDrawUsage)
    ;['s0', 's1', 's2'].forEach((k, i) =>
      g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)),
    )
    g.instanceCount = 0
    const s0 = attribute('s0', 'vec4'),
      s1 = attribute('s1', 'vec4'),
      s2 = attribute('s2', 'vec4')
    this.r = uniform(new THREE.Vector3())
    this.u = uniform(new THREE.Vector3())
    this.f = uniform(new THREE.Vector3())
    // s0: centre, half size | s1: frame, angle, alpha, kind (0 smoke, 1 flame, 2 dust) | s2: albedo rgb, heat
    const isF = step(abs(s1.w.sub(1)), 0.5)
    const c = cos(s1.y),
      s = sin(s1.y)
    const q = positionLocal.xy
    const px = q.x.mul(c).sub(q.y.mul(s)),
      py = q.x.mul(s).add(q.y.mul(c))
    const upv = mix(this.u, vec3(0, 1, 0), isF.mul(0.85))
    const wp = s0.xyz.add(this.r.mul(px.mul(s0.w).mul(mix(1, 0.62, isF)))).add(upv.mul(py.mul(s0.w)))
    const P = varying(wp),
      uvv = varying(q.mul(vec2(0.5, -0.5)).add(0.5)),
      a1 = varying(s1),
      a2 = varying(s2),
      C = varying(s0)
    const L = varying(vec3(dot(U.sun, this.r), dot(U.sun, this.u), dot(U.sun, this.f).negate())),
      shc = varying(vec2(c, s))
    const frag = () => {
      const uv = clamp(uvv, vec2(0.004), vec2(0.996))
      const kind = a1.w
      const flame = step(abs(kind.sub(1)), 0.5).toVar(),
        dust = step(1.5, kind).toVar(),
        haze = step(2.5, kind).toVar()
      const cell = (t, f, cols, rows) => {
        const c = mod(f, cols),
          r = floor(f.div(cols))
        return texture(t, vec2(c, r).add(uv).div(vec2(cols, rows))).level(0)
      }
      const fr = a1.x,
        f0 = floor(fr),
        f1 = min(f0.add(1), 63),
        k = fr.sub(f0)
      const A = mix(cell(X.a, f0, 8, 8), cell(X.a, f1, 8, 8), k).toVar(),
        B = mix(cell(X.b, f0, 8, 8), cell(X.b, f1, 8, 8), k).toVar()
      // flame book: 48 frames packed in rgb
      const ff = mod(floor(fr), 48),
        ch = floor(ff.div(16)),
        fc = cell(X.f, mod(ff, 16), 8, 2),
        fT = select(ch.lessThan(0.5), fc.r, select(ch.lessThan(1.5), fc.g, fc.b)).toVar()
      const lx = L.x.mul(shc.x).add(L.y.mul(shc.y)),
        ly = L.y.mul(shc.x).sub(L.x.mul(shc.y)),
        lz = L.z
      const front = A.r.add(A.b).mul(0.5).mul(0.55).add(0.45)
      const lit = lx
        .mul(lx)
        .mul(select(lx.greaterThan(0), A.r, A.b))
        .add(ly.mul(ly).mul(select(ly.greaterThan(0), A.g, float(0.3))))
        .add(lz.mul(lz).mul(select(lz.greaterThan(0), front, B.g.mul(1.0))))
        .toVar()
      const V = P.sub(cameraPosition),
        D = length(V).toVar(),
        dir = V.div(D)
      const mu = max(dot(dir, U.sun), 0)
      const phase = pow(mu, 8).mul(1.7).add(pow(mu, 3).mul(0.7)).add(1)
      const sd = texture(this.sceneT, screenUV).level(0).a
      const soft = clamp(sd.sub(D).div(C.w.mul(mix(0.55, 0.25, flame)).add(0.15)), 0, 1)
        .mul(smoothstep(0.6, 4, D))
        .mul(smoothstep(C.w.mul(0.45), C.w.mul(1.9), D).mul(float(1).sub(flame)).add(flame))
      const sh = shadowOf(S.still, mix(P, C.xyz, 0.5).sub(U.sun.mul(0)), 1)
        .mul(0.85)
        .add(0.15)
        // kind 3: dust torn by the wind, thin at the rim, lit softly from the sun's side (its frame number is only a seed)
        const at = uvv.sub(0.5).mul(2),
          rim = max(float(1).sub(dot(at, at)), 0).toVar(),
          big = noise(uvv.mul(0.11).add(vec2(fr.mul(0.137), fr.mul(0.291)))).toVar(),
          small = noise(uvv.mul(0.37).add(vec2(fr.mul(0.371), fr.mul(0.053)))).toVar()
        const torn = smoothstep(0.12, 1.02, rim.mul(0.92).add(big.r.sub(0.5).mul(1.15)).add(small.r.sub(0.5).mul(0.5)))
          .mul(smoothstep(0, 0.42, rim))
          .toVar()
        const airy = clamp(at.x.mul(lx).sub(at.y.mul(ly)).mul(0.34).add(0.5).add(lz.mul(0.12)).add(big.g.sub(0.5).mul(0.5)), 0.12, 1.1)
        const dens = mix(mix(B.r, B.r.mul(B.r).mul(0.8).add(B.r.mul(0.2)), dust), torn, haze)
      const al = dens.mul(a1.z).mul(soft).mul(float(1).sub(flame)).toVar()
      let c = U.sunCol
        .mul(sh)
        .mul(mix(mix(lit, lit.mul(lit).mul(1.6), dust), airy, haze))
        .mul(phase)
        .mul(0.3)
        .mul(a2.rgb)
        .add(
          U.sunCol
            .mul(sh)
            .mul(pow(mu, 5))
            .mul(exp(dens.mul(-5)))
            .mul(0.55)
            .mul(a2.rgb.add(0.1)),
        )
        .add(
          ambient(vec3(0, 0.6, 0))
            .mul(U.amb)
            .mul(a2.rgb)
            .mul(mix(A.g.mul(0.55).add(0.45), 0.8, haze)),
        )
      for (let i = 0; i < Math.min(4, S.tier.lights); i++) {
        const l = S.L.pos.element(i),
          k = S.L.col.element(i),
          dl = l.xyz.sub(P),
          r2 = dot(dl, dl)
        c = c.add(
          k.rgb
            .mul(k.w.mul(k.w))
            .div(r2.add(l.w).add(C.w.mul(C.w)))
            .mul(a2.rgb)
            .mul(0.17),
        )
      }
      const ht = T.max(B.b, 0)
      const ember = vec3(1, 0.3, 0.055)
        .mul(pow(ht, 1.4).mul(9))
        .add(vec3(1, 0.62, 0.22).mul(pow(ht, 4).mul(16)))
        .mul(a2.w)
        .mul(1)
      const tr = float(1).sub(exp(D.mul(U.fogD).negate()))
      c = mix(c, horizonAir(dir), tr)
      const emS = ember
        .mul(a1.z)
        .mul(soft)
        .mul(float(1).sub(flame))
        .mul(float(1).sub(tr.mul(0.6)))
      const fk = fT.mul(a1.z).mul(soft).mul(flame).toVar()
      const fire = vec3(1, 0.27, 0.045)
        .mul(pow(fk, 1.25).mul(7.5))
        .add(vec3(1, 0.66, 0.25).mul(pow(fk, 3).mul(20)))
        .mul(a2.w)
      return vec4(c.mul(al).add(emS).add(fire), clamp(al.add(fk.mul(0.35)), 0, 1))
    }
    this.sceneT = post.scene.texture
    this.m = mesh(
      g,
      mat(clip(wp), frag, {
        transparent: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendEquation: THREE.AddEquation,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      10,
    )
  }
  begin(cam) {
    this.n = 0
    const e = cam.matrixWorld.elements
    this.r.value.set(e[0], e[1], e[2])
    this.u.value.set(e[4], e[5], e[6])
    this.f.value.set(-e[8], -e[9], -e[10])
    this.cp = cam.position
    const f = this.f.value
    this.lim = Math.tan((cam.fov * PI) / 360) * Math.hypot(1, cam.aspect)
    this.F = f
  }
  add(x, y, z, s, frame, ang, al, kind, r = 0.4, g = 0.4, b = 0.4, heat = 0) {
    if (al < 0.004 || this.n >= this.cap) return
    const dx = x - this.cp.x,
      dy = y - this.cp.y,
      dz = z - this.cp.z,
      zf = dx * this.F.x + dy * this.F.y + dz * this.F.z
    if (zf < -s * 0.2) return
    const lat2 = dx * dx + dy * dy + dz * dz - zf * zf
    const m = Math.max(zf, 0) * this.lim + s * 1.5
    if (lat2 > m * m * 1.05) return
    const i = this.n++
    this.key[i] = zf - (kind == 1 ? s * 0.15 : 0)
    this.d.set([x, y, z, s, frame, ang, al, kind, r, g, b, heat], i * ST)
  }
  end() {
    const n = this.n,
      o = this.ord
    o.length = n
    for (let i = 0; i < n; i++) o[i] = i
    const k = this.key
    o.sort((a, b) => k[b] - k[a])
    const a = this.ib.array
    for (let i = 0; i < n; i++) a.set(this.d.subarray(o[i] * ST, o[i] * ST + ST), i * ST)
    this.geo.instanceCount = n
    this.ib.clearUpdateRanges()
    this.ib.addUpdateRange(0, Math.max(1, n) * ST)
    this.ib.needsUpdate = true
    this.m.visible = n > 0
  }
}

export class Fx {
  constructor(scene, live, post) {
    this.post = post
    this.sp = new Sprites(1750, post)
    this.scene = new THREE.Scene()
    this.scene.add(this.sp.m)
    this.banners(scene, live)
    this.earth = scree(scene)
    this.trails = []
    this.ash = []
    this.dust = []
    this.geo = new THREE.BufferGeometry()
    this.point = new THREE.BufferAttribute(new Float32Array(36000 * 3), 3).setUsage(THREE.DynamicDrawUsage)
    this.col = new THREE.BufferAttribute(new Float32Array(36000 * 3), 3).setUsage(THREE.DynamicDrawUsage)
    this.geo.setAttribute('position', this.point)
    this.geo.setAttribute('heat', this.col)
    const world = varying(positionLocal),
      heat = varying(attribute('heat', 'vec3'))
    const M = mat(
      clip(positionLocal),
      vec4(
        T.max(heat, 0).mul(
          mix(noise(world.xz.mul(0.77)).r.mul(0.84).add(0.43), 1, smoothstep(0.16, 0.65, world.y)),
        ),
        T.clamp(heat.x.negate(), 0, 1),
      ),
      {
        side: THREE.DoubleSide,
        transparent: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneFactor,
        depthWrite: false,
      },
    )
    scene.add(mesh(this.geo, M, 8))
  }
  banners(scene, live) {
    this.emblem = uniform(0)
    this.dyed = uniform(0)
    this.standard = uniform(new THREE.Vector3(0.22, 0.024, 0.016))
    const NX = 10,
      NY = 14,
      pos = [],
      id = []
    for (let j = 0; j <= NY; j++)
      for (let i = 0; i <= NX; i++) {
        pos.push(i / NX, j / NY, 0)
        if (i < NX && j < NY) {
          const q = j * (NX + 1) + i
          id.push(q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1)
        }
      }
    const b0 = pos.length / 3
    for (const s of [0, 1, 2, 3]) pos.push(s == 0 || s == 3 ? -1 : 1, s < 2 ? 0 : 1, 1)
    id.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3) // pole as a camera-facing strip
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(id)
    this.fl = []
    const L = this.fl
    const r = rng(31)
    for (let i = 0; i < 64; i++) {
      const x = ((i + 0.5) / 64) * 730 - 365
      if (Math.abs(x) < WALL.gateW) continue
      L.push({
        w: 1,
        x: x + (r() - 0.5) * 3,
        z: frontZ(x) - 1.9,
        y: WALL.h,
        h: 5.2 + r() * 1.4,
        sx: 1.25,
        sy: 3.1,
        c: i % 4,
        g: i % 3 == 0 ? 1 : i % 3 == 1 ? 2 : 3,
        s: r() * 9,
      })
    }
    for (const x of [-21, -14, -7, 7, 14, 21])
      L.push({
        w: 1,
        x,
        z: WALL.gateZ - 1.9,
        y: WALL.gateH,
        h: 7.4,
        sx: 1.7,
        sy: 4.3,
        c: 0,
        g: 1,
        s: r() * 9,
      })
    this.sqf = true
    const cap = L.length + 120
    this.fcap = cap
    const F0 = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4),
      F1 = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)
    F0.setUsage(THREE.DynamicDrawUsage)
    F1.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('f0', F0)
    g.setAttribute('f1', F1)
    this.F0 = F0
    this.F1 = F1
    this.fg = g
    const f0 = attribute('f0', 'vec4'),
      f1 = attribute('f1', 'vec4') // base xyz, pole height | width, height, colour+glyph*8+side*64, seed
    const cloth = step(positionLocal.z, 0.5)
    const wd = normalize(vec3(U.wind.x, 0, U.wind.y)),
      u = positionLocal.x,
      v = positionLocal.y,
      t = U.time
    const sd = f1.w
    const gust = sin(t.mul(0.7).add(sd).add(f0.x.mul(0.03)))
      .mul(0.25)
      .add(0.9)
    const ph = u.mul(4.2).add(v.mul(1.6)).sub(t.mul(6.2)).add(sd.mul(3))
    const amp = u.mul(0.34).mul(f1.x).mul(gust)
    const swing = sin(t.mul(1.7).add(sd.mul(5))).mul(0.22)
    const sidev = vec3(wd.z.negate(), 0, wd.x)
    const w1 = sin(ph),
      w2 = sin(ph.mul(1.9).add(1.3).sub(t.mul(2.1)).add(v.mul(3)))
    const off = w1.mul(0.62).add(w2.mul(0.3)).mul(amp).add(swing.mul(u).mul(f1.x))
    const drop = u.mul(u).mul(0.1).mul(f1.x).add(v.mul(0))
    const lean = v.mul(u).mul(0.16).mul(f1.y)
    const pc = f0.xyz
      .add(vec3(0, f0.w.sub(0.15), 0))
      .add(wd.mul(u.mul(f1.x).mul(0.96).add(v.mul(v).mul(0.22).mul(f1.y))))
      .add(sidev.mul(off))
      .sub(vec3(0, v.mul(f1.y).add(drop).sub(lean), 0))
    const D = length(f0.xyz.sub(cameraPosition)),
      vd = normalize(f0.xyz.sub(cameraPosition))
    const sr = normalize(cross(vd, vec3(0, 1, 0)))
    const pw = max(float(0.035), D.mul(U.pix.y).mul(0.6))
    const pp = f0.xyz
      .add(vec3(0, positionLocal.y.mul(f0.w.add(0.35)), 0))
      .add(sr.mul(positionLocal.x.mul(pw)))
    const wp = mix(pp, pc, cloth)
    const P = varying(wp),
      K = varying(cloth),
      UV = varying(vec2(u, v)),
      ff = varying(f1)
    // analytic-ish normal from wave slope
    const dph = T.cos(ph)
      .mul(4.2 * 0.62)
      .add(T.cos(ph.mul(1.9).add(1.3)).mul(0.3 * 8))
    const N = varying(
      normalize(
        sidev.sub(wd.mul(dph.mul(0.34).mul(gust).mul(u.mul(0.8).add(0.2)))).add(vec3(0, w2.mul(0.12), 0)),
      ),
    )
    const alpha = () => {
      const c = ff.z.add(0.5).floor()
      const gl = mod(floor(c.div(8)), 8)
      return texture(X.g, vec2(gl.add(clamp(UV.x, 0.01, 0.99)).div(4), UV.y))
    }
    const frag = () => {
      const q = alpha().toVar()
      T.Discard(K.greaterThan(0.5).and(q.g.lessThan(noise(P.xy.mul(2)).r.mul(0.36).add(0.27))))
      const c = ff.z.add(0.5).floor(),
        ci = mod(c, 8),
        side = floor(c.div(64))
      const is = (k) => step(abs(ci.sub(k)), 0.5)
      const A = this.standard
          .mul(is(0).add(is(2)))
          .add(vec3(0.045, 0.028, 0.026).mul(is(1)))
          .add(vec3(0.085, 0.04, 0.026).mul(is(3))),
        Bc = mix(vec3(0.01, 0.21, 0.35), vec3(0.028, 0.055, 0.125), this.dyed)
          .mul(is(0).add(is(2)))
          .add(vec3(0.15, 0.112, 0.058).mul(is(1)))
          .add(mix(vec3(0.34, 0.3, 0.22), vec3(0.19, 0.165, 0.125), this.dyed).mul(is(3)))
      let a = mix(A, Bc, side)
      const ink = mix(
        mix(vec3(0.34, 0.26, 0.13), vec3(0.035, 0.028, 0.026), is(3)),
        mix(vec3(0.55, 0.46, 0.3), vec3(0.05, 0.035, 0.03), is(1).add(is(3))),
        side,
      )
      const cell = vec2(mod(this.emblem, 4), floor(this.emblem.div(4)))
      const emblem = texture(
        X.sign,
        cell.add(clamp(vec2(UV.x, UV.y.mul(1.42).sub(0.13)), 0.005, 0.995)).mul(0.25),
      ).r
      a = mix(a, ink, mix(emblem, q.r, side).mul(0.87)).mul(mix(0.62, 1.12, q.b))
      a = mix(a, vec3(0.14, 0.1, 0.07), smoothstep(0.55, 1, UV.y).mul(0.35))
      const wood = vec3(0.1, 0.065, 0.04)
      a = mix(wood, a.mul(noise(P.xy.mul(0.65)).r.mul(0.65).add(0.54)), K)
      const V = normalize(cameraPosition.sub(P))
      const n0 = normalize(N)
      const n = normalize(mix(vec3(V.x, 0.2, V.z), n0.mul(T.sign(dot(n0, V))), K))
      return finish(
        shade({
          p: P,
          n,
          a,
          r: float(0.86),
          sh: sunShade(P, n, { taps: 2, push: 0.2 }),
          trans: vec3(1.35, 1.25, 1.05).mul(K),
          spec: 0.35,
        }),
        P,
      )
    }
    const m = mesh(g, mat(clip(wp), frag, { side: THREE.DoubleSide }), 4)
    scene.add(m)
    const s = mesh(g, depthMat(clip(wp)))
    live.add(s)
  }
  flags(t, army, cam) {
    this.emblem.value = army.map
    this.standard.value.set(
      ...[
        [0.165, 0.02, 0.015],
        [0.09, 0.03, 0.12],
        [0.19, 0.023, 0.042],
        [0.08, 0.045, 0.19],
        [0.17, 0.05, 0.03],
        [0.35, 0.04, 0.01],
        [0.31, 0.135, 0.024],
        [0.15, 0.08, 0.04],
        [0.24, 0.06, 0.1],
        [0.13, 0.028, 0.12],
      ][army.map],
    )
    const a = this.F0.array,
      b = this.F1.array
    let n = 0
    const put = (x, y, z, h, sx, sy, c, g, side, s) => {
      if (n >= this.fcap) return
      const range = Math.hypot(x - cam.position.x, z - cam.position.z)
      const fade = Math.min(1, Math.max(0, (range - 7.4) / 4))
      if (fade < 0.05) return
      sx *= fade
      sy *= fade
      h *= 0.7 + 0.3 * fade
      a.set([x, y, z, h], n * 4)
      b.set([sx, sy, c + g * 8 + side * 64, s], n * 4)
      n++
    }
    // v5: the new gate flies its own flags

    for (const p of army.posts)
      if (
        !army.campaign &&
        !army.rush &&
        !p.structure &&
        p.kind !== 'chase' &&
        Math.hypot(p.x - 3.8 - cam.position.x, p.z - cam.position.z) > 7
      )
        army.map
          ? put(p.x - 3.8, groundY(p.x - 3.8, p.z), p.z, 8, 3.5, 5, 0, p.taken ? 2 : 0, +p.taken, 1)
          : put(p.x - 3.8, groundY(p.x - 3.8, p.z), p.z, 7.2, 2.5, 3.6, 0, p.taken ? 2 : 0, +p.taken, 1)
    for (let i = 0; i < army.men.length; i += 29) {
      const m = army.men[i]
      if (!m.hp || m.death || m.y > 0 || Math.hypot(m.x - cam.position.x, m.z - cam.position.z) < 7)
        continue
      put(
        m.x,
        groundY(m.x, m.z),
        m.z,
        4.3 + m.seed * 1.2,
        1.05 + m.seed * 0.85,
        1.82 + m.seed * 1.4,
        i % 3,
        m.side ? 2 : (i % 5) % 4,
        +m.side,
        i,
      )
    }
    for (const m of army.men)
      if (m.task && m.hp > 0 && !m.y && (m.task === 'runner' || m.i % 4 === 0))
        put(
          m.x,
          groundY(m.x, m.z),
          m.z,
          m.task === 'runner' ? 3.9 : 3,
          0.72,
          1.19,
          1,
          m.side ? 2 : 1,
          +m.side,
          m.i,
        )
    this.fg.instanceCount = n
    this.F0.needsUpdate = this.F1.needsUpdate = true
  }
  update(t, g, cam, dt, events, menu) {
    const sp = this.sp,
      p = g.p,
      { sin, cos, random: R } = Math
    sp.begin(cam)
    this.dyed.value = +(g.map === 0)
    this.flags(t, g, cam)
    U.pix.value.set(0, (Math.tan((cam.fov * PI) / 360) * 2) / this.post.H)
    const ember = (x, y, z, vx, vy, vz, life, c, size) =>
      this.ash.push({ x, y, z, vx, vy, vz, life, c, size })
    const V = g.map === 0 // v5 Hulao: natural colours, real dirt
    const { coal, ice, spark } = V ? five.palette : { coal: [6, 1.5, 0.21], ice: [0.31, 2.8, 5], spark: [11, 6, 1.3] }
    const puffAt = (x, y, z, s) =>
      V
        ? five.dust(x + R() * 0.5 - 0.25, y, z + R() * 0.5 - 0.25, s * (0.8 + 0.5 * R()), 0.27, 0.9 + 0.7 * R(), (R() - 0.4) * 1.5, (R() - 0.5) * 1.3, 0.5)
        : this.dust.push({ x, y, z, age: 0 })
    for (let e of events) {
      const { x, z } = e,
        y = groundY(x, z)
      if (e.type === 'wood' || e.type === 'break') {
        const smash = e.type === 'break'
        for (let i = 0; i < (smash ? 42 : 8); i++) {
          const h = smash && e.kind !== 'stakes' ? 5 : 1.15
          ember(
            x + R() * 2 - 1,
            y + h * R(),
            z,
            (R() - 0.5) * 9,
            2 + R() * 5,
            (R() - 0.5) * 8,
            0.28 + R() * 0.4,
            [2.2, 1.17, 0.46],
            0.03 + R() * 0.043,
          )
          if (i % 3 === 0) puffAt(x + R() * 4 - 2, y, z + R() * 2 - 1, 0.7)
        }
      }
      if (['cut', 'slam'].includes(e.type)) {
        this.trails.push({ ...e, y: y + (p.ride ? 1.82 : 1), age: 0 })
      }
      if (V) five.event(this, e, y, g)
      else if (['guard', 'blood', 'bossHit', 'slam', 'perfect', 'impact'].includes(e.type)) {
        for (let i = 0; i < (e.type === 'blood' ? 7 : 43); i++)
          ember(
            x,
            y + R() * 1.42,
            z,
            (R() - 0.5) * 13,
            R() * 9,
            (R() - 0.5) * 13,
            0.12 + R() * 0.39,
            i % 3 ? coal : spark,
            0.008 + R() * 0.021,
          )
      }
      if ((!V && (e.type === 'dust' || e.type === 'blood')) || e.type === 'dash') puffAt(x, y, z, 0.6)
    }
    if (p.move > 1 && R() < dt * 23) puffAt(p.x, groundY(p.x, p.z), p.z, p.ride ? 0.6 : 0.36)
    let i = 0
    const pt = (a, c, m) => {
      this.point.setXYZ(i, ...a)
      this.col.setXYZ(i++, c[0] * m, c[1] * m, c[2] * m)
    }
    const quad = (a, b, d, e, c, u, v) => {
      if (i >= 35994) return
      pt(a, c, u)
      pt(b, c, v)
      pt(d, c, v)
      pt(a, c, u)
      pt(d, c, v)
      pt(e, c, u)
    }
    function arc(x, y, z, r, a, b, width, tilt, phase, c, intensity, taper = 0) {
      const pos = (q, r) => {
        let d = lerp(a, b, q)
        return [x + sin(d) * r, y + tilt * sin(d + phase) * r, z - cos(d) * r]
      }
      let prev = pos(0, r),
        low = pos(0, r - width)
      for (let j = 1; j <= 64; j++) {
        const u = j / 64,
          m = taper ? Math.pow(sin(u * PI), 0.65) : 1,
          A = pos(u, r),
          B = pos(u, r - width * m)
        quad(prev, low, B, A, c, intensity * m, 0)
        prev = A
        low = B
      }
    }
    // v5: a cut through dusty air. Bright at the blade, gone at the tail, streaked like brushed steel; no disc, no outline
    const LANE = [0, 0.03, 0.09, 0.17, 0.24, 0.4, 0.62, 1],
      GLOW = [0.12, 1, 0.34, 0.46, 0.13, 0.17, 0.05, 0]
    const swoosh = (x, y, z, R, head, way, len, width, tilt, c, I) => {
      const N = 44,
        at = (q, w) => {
          const d = head - way * len * (1 - q),
            r = R - w * width * (0.18 + 0.82 * q ** 0.7) * clamp01((1 - q) * 5) ** 0.6 // the leading end runs to a point, like a new moon
          return [x + sin(d) * r, y + tilt * sin(d - head + 0.9) * r, z - cos(d) * r]
        },
        body = (q) => q ** 2.2 * clamp01((1 - q) * 9)
      for (let j = 0; j < N; j++) {
        const q = j / N,
          p = (j + 1) / N,
          m = I * body((q + p) / 2)
        if (m < 0.004) continue
        for (let l = 0; l < 7; l++) quad(at(q, LANE[l]), at(q, LANE[l + 1]), at(p, LANE[l + 1]), at(p, LANE[l]), c, m * GLOW[l], m * GLOW[l + 1])
      }
    }
    const ring = (x, y, z, r, w, c, l = 1) => arc(x, y, z, r, 0, PI * 2, w, 0, 0, c, l)
    // Ground-hugging, branching seams. A fixed seed holds each fracture in place.
    // v5: hairline seams that wander, taper and fork; the sunward lip catches a little light
    const cracks = (o, r, u, rays, glow) => {
      const seed = (o.z * 16) | 0,
        N = 20
      for (let j = 0; j < rays; j++) {
        let a = (j * 6.283) / rays + hash(j, 42 + seed) * 0.95,
          x = o.x + (hash(j, 71) - 0.5) * 0.5,
          z = o.z + (hash(j, 57) - 0.5) * 0.5,
          px = 0,
          pz = 0
        const step = (r * (0.55 + 0.6 * hash(j, 37))) / N,
          run = (x, z, a, n0, n1, k, salt) => {
            let px = 0,
              pz = 0
            for (let n = n0; n < n1; n++) {
              a += (hash(j + 31 + salt, (n >> 2) + seed) - 0.5) * 0.42
              const q = hash(j + salt, n + seed),
                h = a + (q - 0.5) * 2.1,
                l = step * (0.6 + 0.8 * hash(n + salt, j)),
                w = k * (1 - n / N) ** 0.7 * (0.014 + 0.04 * hash(n, j + seed)) * (0.55 + 0.6 * u),
                X = x + sin(h) * l,
                Z = z - cos(h) * l,
                y = groundY(x, z) + 0.022,
                Y = groundY(X, Z) + 0.022,
                dx = cos(h) * w,
                dz = sin(h) * w
              if (n === n0) ((px = dx), (pz = dz))
              quad([x, y, z], [x + px, y, z + pz], [X + dx, Y, Z + dz], [X, Y, Z], [-1, 0, 0], 0.62, 0.1)
              quad([x, y, z], [x - px, y, z - pz], [X - dx, Y, Z - dz], [X, Y, Z], [-1, 0, 0], 0.62, 0.1)
              if (glow) quad([x, y, z], [x + px, y, z + pz], [X + dx, Y, Z + dz], [X, Y, Z], coal, glow * q * (1 - n / N), 0)
              if (!salt && q > 0.8) run(X, Z, a + (hash(n, j) < 0.5 ? -1 : 1) * 0.9, n + 1, Math.min(N, n + 5), 0.6, 97)
              x = X
              z = Z
              px = dx
              pz = dz
            }
            return [x, z]
          }
        const [X, Z] = run(x, z, a, 0, Math.floor(3 + (N - 3) * u), 1, 0)
        sp.add(X, groundY(X, Z) + 0.3, Z, 0.7 + r * 0.1, j * 7 + (seed % 50), j + t * 0.2, 0.06 + 0.16 * u, 3, ...five.SOIL, 0)
      }
    }
    // v5: where a fireball is about to land the earth darkens under it and starts to glow
    const blot = (o, r, c, I) => {
      const p = (n, q) => {
        const X = o.x + sin((n * PI) / 14) * r * q,
          Z = o.z - cos((n * PI) / 14) * r * q
        return [X, groundY(X, Z) + 0.05, Z]
      }
      for (let n = 0; n < 28; n++) {
        quad(p(n, 0), p(n, 0.55), p(n + 1, 0.55), p(n + 1, 0), c, I, I * 0.55)
        quad(p(n, 0.55), p(n, 1), p(n + 1, 1), p(n + 1, 0.55), c, I * 0.55, 0)
      }
    }
    const fissures = (o, r, u, rays) => {
      if (V) return cracks(o, r, u, rays, 0.08 + 0.16 * u)
      const seed = (o.z * 16) | 0
      for (let j = 0; j < rays; j++) {
        let a = (j * 6.283) / rays + hash(j, 42 + seed) * 0.89,
          x = o.x + hash(j, 71) - 0.5,
          z = o.z + hash(j, 57) - 0.5
        const leng = r * (0.57 + 0.61 * hash(j, 37)),
          end = 2 + Math.floor((5 + hash(j, 57) * 6) * u)
        for (let n = 0; n < end; n++) {
          const q = hash(j, n + seed)
          const h = a + (hash(j, n + 1) - 0.5) * 1.62,
            w = (1 - n / 14) * (0.019 + 0.046 * q) * (0.55 + u * 0.75)
          const X = x + sin(h) * leng * 0.134,
            Z = z + cos(h) * leng * 0.134
          const y = groundY(x, z) + 0.021,
            Y = groundY(X, Z) + 0.021
          const dx = cos(h) * w,
            dz = -sin(h) * w
          quad(
            [x - dx, y, z - dz],
            [x + dx, y, z + dz],
            [X + dx * 0.7, Y, Z + dz * 0.7],
            [X - dx * 0.7, Y, Z - dz * 0.7],
            [-1, 0, 0],
            0.8,
            0.17,
          )
          quad(
            [x, y, z],
            [x + dx * 0.65, y, z + dz * 0.65],
            [X + dx * 0.4, Y, Z + dz * 0.4],
            [X, Y, Z],
            coal,
            (0.014 + u * u * 0.16) * q * (V ? 0.5 : 1),
            0,
          )
          if (!V && q > 0.18) this.earth.lip(x, y, z, X, Y, Z, dx, dz, u, seed + j * 13 + n)
          if (q > 0.46) {
            const ex = x + dz * 4,
              ez = z - dx * 4
            quad([x, y, z], [x + dx, y, z + dz], [ex, Y, ez], [ex, Y, ez], [-1, 0, 0], 0.79, 0.23)
          }
          if (!V && q > 0.77) {
            const v = (t * 2.2 + hash(j, n)) % 1,
              sy = y + v * (1 - v) * w * 14
            quad(
              [x, sy, z],
              [x + dx, sy - w, z + dz],
              [x + dz, sy + w, z - dx],
              [x + dz, sy + w, z - dx],
              [-1, 0, 0],
              0.95,
              0.72,
            )
          }
          x = X
          z = Z
        }
        if (V) sp.add(x, groundY(x, z) + 0.3, z, 0.9 + r * 0.12, j * 7 + seed % 50, j + t * 0.2, 0.08 + 0.2 * u, 3, ...five.SOIL, 0)
        else
          sp.add(
            x,
            groundY(x, z) + 0.13,
            z,
            0.83 + r * 0.12,
            (t * 20 + j * 5) % 48,
            j,
            0.36 + 0.51 * u,
            2,
            0.39,
            0.28,
            0.18,
            u * 0.19,
          )
      }
    }
    for (const q of g.props) {
      if (q.hp || q.kind === 'stakes') continue
      const age = g.time - q.broken
      if (age < 0.42 || age > 2) continue
      const u = (age - 0.42) / 1.58
      for (let i = 0; i < 22; i++) {
        const x = q.x + (i % 2 ? 1 : -1) * (1 + 7 * hash(i, 41)) * (0.64 + u),
          z = q.z + 5 * hash(i, 82) - 3
        sp.add(
          x,
          groundY(x, z) + 0.18 + u * (1 + hash(i, 3)),
          z,
          (1.3 + u * 2) * (V ? 1.25 : 1),
          V ? i * 2.7 : 5 + u * 49,
          V ? i + u * 0.6 : i,
          Math.sin(PI * u) ** 0.55 * (V ? 0.4 : 0.76),
          V ? 3 : 2,
          V ? five.SOIL[0] : 0.39,
          V ? five.SOIL[1] : 0.25,
          V ? five.SOIL[2] : 0.15,
          0,
        )
      }
    }
    const active = g.posts[g.phase]
    if (g.campaign && !menu) {
      if (active?.nodes) {
        for (const q of active.nodes) {
          if (!q.hp) continue
          ring(q.x, groundY(q.x, q.z) + 0.28, q.z, 3.7, 0.26, q.lit ? ice : spark, q.lit ? 1 : 0.64)
        }
        ring(active.x, groundY(active.x, active.z) + 0.38, active.z, 4.85, 0.38, ice, 1)
      }
      if (g.map === 9 && active?.lamps)
        active.lamps.forEach((q, j) => {
          const bright = j === active.lit
          ring(
            q.x,
            groundY(q.x, q.z) + 0.21,
            q.z,
            3.6,
            0.24,
            q.lit ? ice : spark,
            bright || q.lit ? 1 : 0.54,
          )
          if (bright)
            for (let k = 0; k < 7; k++)
              ring(q.x, groundY(q.x, q.z) + k * 0.55, q.z, 3.5 - k * 0.41, 0.42, spark, 1)
        })
      if (active?.riders || active?.hide) {
        ring(p.x, groundY(p.x, p.z) + 0.32, p.z, 2.36, 0.55, ice, 1)
        ring(p.x, groundY(p.x, p.z) + 0.32, p.z, 2.96, 0.13, ice, 0.85)
      }
      if (active?.pits)
        for (const q of active.pits) ring(q.x, groundY(q.x, q.z) + 0.42, q.z, 3.45, 0.19, spark, 0.78)
      if (active?.riders)
        for (const r of active.riders)
          if (r.hp && r.wait > 0) {
            ring(r.x, groundY(r.x, r.z) + 0.41, r.z, 2.15, 0.35, coal, 1)
            for (let j = 1; j <= 22; j++) {
              const x = r.x + sin(r.facing) * j * 1.7,
                z = r.z - cos(r.facing) * j * 1.7
              ring(x, groundY(x, z) + 0.25, z, 0.43, 0.24, r.locked == null ? spark : coal, 1)
            }
          }
      if (g.map === 6 && active?.lamps && g.quiet)
        for (const q of active.lamps) {
          // The sentry detects everything inside three metres and a moving
          // sector out to 21 m. Drape both on the same ground as the feet.
          const half = Math.acos(0.88)
          const sample = (a, r) => {
            const x = q.x + sin(a) * r,
              z = q.z + cos(a) * r
            return [x, groundY(x, z) + 0.085, z]
          }
          const sweep = (a, b, r1, r2, n, near, far) => {
            let prev = sample(a, r1),
              outer = sample(a, r2)
            for (let k = 1; k <= n; k++) {
              const angle = a + ((b - a) * k) / n
              const u = sample(angle, r1),
                v = sample(angle, r2)
              quad(prev, outer, v, u, spark, near, far)
              prev = u
              outer = v
            }
          }
          const flicker = 1 + 0.045 * sin(t * 13 + q.offset)
          sweep(0, PI * 2, 0.01, 3, 30, 0.08 * flicker, 0.026)
          sweep(0, PI * 2, 2.92, 3, 30, 0.035, 0.005)
          const a = q.angle - half,
            b = q.angle + half
          for (let k = 0; k < 9; k++) {
            const r = 3 + k * 2
            sweep(a, b, r, r + 2, 20, (0.029 - k * 0.002) * flicker, (0.027 - k * 0.002) * flicker)
            for (const side of [-1, 1]) {
              const edge = q.angle + side * half
              sweep(edge - 0.045 / r, edge + 0.045 / r, r, r + 2, 1, 0.075, 0.075)
            }
          }
          sweep(a, b, 20.88, 21, 28, 0.067, 0)
        }
      if (g.turn?.anchor && !g.turn.done) {
        const q = g.turn.anchor
        // Sample both edges against terrain so neither bank cuts a flat mesh.
        if (q.kind === 'ice' || q.kind === 'eddy') {
          const surface = (x, z, h) => [x, groundY(x, z) + h, z]
          const stream = q.kind === 'ice'
          for (let j = 0; j < (stream ? 11 : 6); j++) {
            const phase = (t * 0.83 + j * 0.381966) % 1
            const pos = (u, edge) => {
              const fade = Math.sin(PI * u)
              if (stream) {
                const along = 13 * (u - 0.5)
                const across = (j - 5) * 0.75 + edge * fade * (0.09 + 0.18 * phase) + 0.08 * sin(12 * u + j)
                return surface(
                  q.x + along * sin(q.angle) + across * cos(q.angle),
                  q.z - along * cos(q.angle) + across * sin(q.angle),
                  0.14,
                )
              }
              const a = q.angle + (j * PI) / 3 - 4.85 * u
              const r = 0.32 + 3.95 * u + edge * fade * (0.26 + 0.13 * sin(19 * u + t + j))
              return surface(
                q.x + r * sin(a),
                q.z + r * cos(a),
                0.14 + fade * (0.15 + 0.12 * cos(t * 5 + j + 8 * u)),
              )
            }
            let edge = pos(0, 0),
              tail = edge
            for (let k = 1; k <= 40; k++) {
              const u = k / 40,
                next = pos(u, 0),
                outside = pos(u, 1)
              const alpha = Math.sin(PI * u) * (0.27 + 0.6 * Math.exp(-((u - phase) ** 2) * 60))
              quad(edge, tail, outside, next, j % 3 ? ice : [0.55, 2.6, 5], alpha, alpha * 0.09)
              edge = next
              tail = outside
            }
          }
        }
        ring(q.x, groundY(q.x, q.z) + 0.19, q.z, 4.45, 0.15, ice, 0.92)
        ring(q.x, groundY(q.x, q.z) + 0.22, q.z, 4.05 + 0.2 * sin(t * 5), 0.052, ice, 0.83)
      }
      if (active && !active.hide)
        ring(
          active.x,
          groundY(active.x, active.z) + 0.21,
          active.z,
          2.2 + 0.2 * sin(t * 4),
          0.12,
          spark,
          0.86,
        )
      const o = g.command
      if (o?.left > 0)
        ring(o.dest.x, groundY(o.dest.x, o.dest.z) + 0.18, o.dest.z, o.advance ? 4 : 6, 0.12, ice, 0.75)
    }
    if (!menu && !g.campaign && active && !active.structure && !['chase', 'ambush'].includes(active.kind)) {
      const f = active,
        y = groundY(f.x, f.z) + 0.086
      for (let j = 0; j < 28; j++) {
        const a = (j * PI) / 14
        arc(
          f.x,
          groundY(f.x + Math.sin(a) * 7.5, f.z - Math.cos(a) * 7.5) + 0.17,
          f.z,
          7.5,
          a,
          a + 0.196,
          V ? 0.05 : 0.112,
          0,
          0,
          j < 28 * f.progress ? ice : spark,
          V ? (j < 28 * f.progress ? 0.42 : 0.03) : 0.33,
          1,
        )
      }
    }
    for (const a of g.blasts) {
      const y = groundY(a.x, a.z),
        u = a.age / a.warn
      if (!a.fired) {
        if (V) {
          blot(a, a.r * 1.15, [-1, 0, 0], 0.2 + 0.4 * u)
          blot(a, a.r * (0.3 + 0.25 * u), coal, 0.075 * u * u * u)
        } else fissures(a, a.r, u, 9)
        const k = 1 - u,
          X = a.x + 12 * k,
          Y = y + 33 * k,
          Z = a.z - 19 * k
        if (V) {
          // a burning pitch ball: round hot core, two licks leaning off it (the flame book has a flat foot, the core hides it)
          sp.add(X, Y + 0.42, Z, 0.8, (t * 30) % 48, 0.22, 0.6, 1, 1, 1, 1, 0.8)
          sp.add(X, Y + 0.36, Z, 0.66, (t * 30 + 19) % 48, -0.3, 0.55, 1, 1, 1, 1, 0.8)
          for (let j = 0; j < 3; j++)
            sp.add(X + sin(j * 2.1) * 0.12, Y - 0.12 + cos(j * 2.1) * 0.1, Z, 0.62, 5 + j * 2, j * 2.1 + t * 3, 0.95, 0, 0.12, 0.09, 0.07, 1)
        } else sp.add(X, Y, Z, 0.91, 9 + u * 41, 0, 0.95, 1, 1, 1, 1, 1)
        for (let j = 0; j < 9; j++)
          sp.add(
            X + j * 0.16,
            Y + j * 0.42,
            Z - j * 0.25,
            0.63 + j * 0.12,
            9 + 3 * j,
            0,
            0.79 - j * 0.074,
            0,
            0.15,
            0.11,
            0.09,
            j < 3 ? 0.94 : 0.01,
          )
      } else {
        const k = (a.age - a.warn) / 0.74
        if (V) {
          // the stone bursts: a lick of flame, the dirt is thrown by v5-fx
          for (let j = 0; j < 4 && k < 0.3; j++)
            sp.add(a.x + sin(j * 1.6) * (0.12 + k * 0.7), y + 0.55 + k * 1.6, a.z + cos(j * 1.6) * (0.12 + k * 0.7), 0.95 + k * 2.2, (t * 30 + j * 9) % 48, 0, 0.85 * (1 - k / 0.3), 1, 1, 1, 1, 1)
          continue
        }
        for (let j = 0; j < 7; j++)
          sp.add(
            a.x + sin(j) * k * 3,
            y + 0.2 + k * 2,
            a.z + cos(j) * k * 3,
            1.4 + k * 1.6,
            4 + k * 52,
            j,
            1 - k,
            0,
            0.33,
            0.24,
            0.17,
            1 - k,
          )
        ring(a.x, y + 0.15, a.z, a.r * k + 0.4, 0.31, coal, 1 - k)
      }
    }
    const b = g.boss
    if (b.live && b.plates) {
      for (let j = 0; j < b.plates; j++) {
        const a = (j * PI * 2) / 3 + t * 1.37
        arc(b.x, groundY(b.x, b.z) + 0.47, b.z, 1.89, a, a + 1.88, 0.15, 0.15, 0, spark, 0.79, 1)
      }
    }
    if (b.wind) {
      const u = 1 - b.wind / b.total
      if (b.half) {
        const y = groundY(b.x, b.z) + 0.21
        const lo = b.facing - b.half,
          hi = b.facing + b.half
        arc(b.x, y, b.z, b.range, lo, hi, b.range, 0, 0, coal, 0.15 + u * 0.1)
        arc(b.x, y + 0.02, b.z, b.range, lo, hi, 0.17, 0, 0, coal, 0.88)
        arc(b.x, y + 0.03, b.z, b.range * u, lo, hi, 0.26, 0, 0, spark, 0.24 + u * 0.49)
      } else fissures(b.to && b.moves ? b.to : b, b.range, u, 16)
      const { x, y, z } = b.edge || { x: b.x, y: groundY(b.x, b.z) + 2.9, z: b.z }
      const pulse = 0.15 + 0.83 * Math.exp(-((u - 0.794) ** 2) * 120) + 0.17 * u
      // Narrow paired glints centred on the moving blade.
      const right = cam.matrixWorld.elements
      for (let j = 0; j < 4; j++) {
        const a = 0.21 + PI * 0.5 * j,
          w = 0.058 * pulse,
          k = pulse * (j % 2 ? 0.49 : 1.52)
        const dx = cos(a) * right[0],
          dz = cos(a) * right[2],
          dy = sin(a)
        const ox = -dy * w * right[0],
          oz = -dy * w * right[2],
          oy = cos(a) * w
        quad(
          [x, y, z],
          [x + ox, y + oy, z + oz],
          [x + k * dx, y + k * dy, z + k * dz],
          [x + k * dx, y + k * dy, z + k * dz],
          [15, 14, 9],
          pulse * 2,
          0,
        )
        quad(
          [x, y, z],
          [x - ox, y - oy, z - oz],
          [x + k * dx, y + k * dy, z + k * dz],
          [x + k * dx, y + k * dy, z + k * dz],
          [15, 14, 9],
          pulse * 2,
          0,
        )
      }
    }
    // a real shaft: dark wood, pale goose feathers, and only a breath of light behind it
    const shaft = (x, y, z, vx, vy, vz) => {
      const l = Math.hypot(vx, vy, vz) || 1,
        eye = cam.position,
        [ax, ay, az] = [vx / l, vy / l, vz / l],
        [ex, ey, ez] = [eye.x - x, eye.y - y, eye.z - z],
        [sx, sy, sz] = [ay * ez - az * ey, az * ex - ax * ez, ax * ey - ay * ex],
        w = Math.max(0.006, Math.hypot(ex, ey, ez) * 0.0007) / (Math.hypot(sx, sy, sz) || 1)
      const at = (b, k) => [x - ax * b + sx * w * k, y - ay * b + sy * w * k, z - az * b + sz * w * k]
      quad(at(0, -1), at(0.92, -1), at(0.92, 1), at(0, 1), [-1, 0, 0], 0.94, 0.94)
      quad(at(0.72, -1.4), at(0.9, -3.4), at(0.9, 3.4), at(0.72, 1.4), [0.3, 0.26, 0.21], 0.8, 0.8)
      quad(at(0.9, -0.7), at(2.3, -0.2), at(2.3, 0.2), at(0.9, 0.7), [0.62, 0.44, 0.3], 0.2, 0)
    }
    for (const a of g.arrows) {
      const u = 1 - a.life / 0.94,
        x = a.x + a.dx * u,
        z = a.z + a.dz * u,
        y = groundY(x, z)
      if (V) {
        shaft(x, y + 1 + u * (1 - u) * 9, z, a.dx, 9 - 18 * u, a.dz)
        continue
      }

      quad(
        [x, y + 1 + u * (1 - u) * 9, z],
        [x + 0.04, y + 1 + u * (1 - u) * 9, z],
        [x + 0.04 - a.dx * 0.08, y + 1 + (u - 0.08) * (1.08 - u) * 9, z - a.dz * 0.08],
        [x - a.dx * 0.08, y + 1 + (u - 0.08) * (1.08 - u) * 9, z - a.dz * 0.08],
        coal,
        2,
        0.22,
      )
    }
    // A moving spine of forked lightning follows the spearhead. Each branch
    // has a deterministic seed for the lifetime of one discharge.
    if (p.skill && g.hero === 0 && (p.skill > 1.12 || p.skill < 0.36)) {
      const frame = Math.floor(p.skill * 9)
      const width = cam.matrixWorld.elements
      for (let j = 0; j < 4; j++) {
        const seed = j + frame * 7,
          angle = t * 4.8 + j * 1.57,
          dx = sin(angle),
          dz = cos(angle)
        let from = [p.x + dx * 2, groundY(p.x, p.z) + 1.3, p.z + dz * 2]
        for (let k = 1; k < 40; k++) {
          const u = k / 39,
            r = 2 + 3 * u,
            off = (hash(seed, k) - 0.5) * 0.62 + 0.29 * sin(k * 0.83 + seed)
          const a = angle + u * (p.skill > 1 ? 1.7 : -2.25)
          const to = [
            p.x + sin(a) * r + off,
            groundY(p.x, p.z) + 1.3 + u * u * (p.skill > 1 ? 13 : 4.8) + off * 0.48,
            p.z + cos(a) * r + 0.53 * off,
          ]
          for (const sign of [-1, 1]) {
            const w = sign * (0.009 + hash(k, seed) * 0.027) * (1 - u * 0.85)
            const edge = (v) => [v[0] + w * width[0], v[1], v[2] + w * width[2]]
            quad(from, edge(from), edge(to), to, [6, 11, 17], 1, 0)
            const aura = (v) => [v[0] + w * 6 * width[0], v[1], v[2] + w * 6 * width[2]]
            quad(from, aura(from), aura(to), to, ice, 0.155, 0)
          }
          if (k % 6 === 2) {
            let fork = to
            for (let z = 0; z < 6; z++) {
              const twig = [
                fork[0] + off * 0.92 + (hash(k, z) - 0.5) * 0.5,
                fork[1] + 0.18 + hash(z, seed) * 0.24,
                fork[2] + 0.08 + (hash(seed, z) - 0.5) * 0.67,
              ]
              const side = (v) => [v[0] + 0.019 * width[0], v[1], v[2] + 0.019 * width[2]]
              quad(fork, side(fork), side(twig), twig, ice, 0.65 - z * 0.097, 0)
              fork = twig
            }
          }
          from = to
        }
      }
    }
    for (let e of this.trails) {
      e.age += dt
      const slam = e.type === 'slam',
        power = e.ult || slam,
        u = e.age / (power ? 0.41 : e.heavy ? 0.315 : 0.226),
        k = 1 - u
      if (k < 0) continue
      const c = slam
        ? [9, 0.25, 0.05]
        : e.ult
          ? [ice, coal, spark, [2, 1, 6], [0.2, 5, 2], ice][g.hero]
          : e.heavy
            ? coal
            : ice
      const tilt = [0.087, 0.206, 0.295, 0.062, 0.028, 0.182][g.hero]
      if (V && power) {
        // v5: one sweep of cold steel with a hot hairline at the edge; earth and dust do the rest
        const way = e.dir || 1,
          head = (e.angle || 0) + way * PI * (2.15 * (1 - k * k) - 1.05),
          tail = head - way * (2.3 - 1.1 * u),
          R = Math.min(e.r, 8.6) * (0.44 + 0.26 * u), // the blow reaches further than the lens can hold
          K = k ** 0.7,
          lo = Math.min(head, tail),
          hi = Math.max(head, tail)
        const steel = slam ? [2.4, 0.7, 0.24] : [1.5, 1.34, 1.12],
          tip = 0.11 + 0.05 * sin(e.x * 7 + e.z)
        swoosh(e.x, e.y - 0.1, e.z, R, head, way, hi - lo, 1.5, tip, steel, 1.5 * K)
        swoosh(e.x, e.y + 0.28, e.z, R * 0.86, head - way * 0.35, way, (hi - lo) * 0.7, 0.7, tip * 1.7, steel, 0.6 * K)
        continue
      }
      if (e.ult && g.hero === 1) {
        if (u < 0.64) fissures(e, e.r, u, 11)
        ring(e.x, e.y - 0.78, e.z, e.r * (1 - k * k), 0.5, coal, k)
        continue
      }
      if (e.ult && g.hero === 3) {
        for (const side of [-1, 1]) {
          const f = e.angle || 0
          for (let i = 0; i < 5; i++) {
            const z = 3 + 2 * i,
              r = 4 + 0.8 * i
            arc(
              e.x - sin(f) * z,
              e.y + 0.12 * i,
              e.z + cos(f) * z,
              r,
              f + side * u * 0.56,
              f + side * (1.55 + 0.26 * u),
              0.21,
              -0.21 * side,
              -f,
              c,
              k * 0.71,
              1,
            )
          }
        }
        continue
      }
      if (e.ult && g.hero === 5) {
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3 + u * 2.8
          arc(e.x, e.y + 0.35, e.z, e.r * (0.16 + 0.68 * k), a, a + 2.5, 0.24, 0.24, -a, ice, k * 0.74, 1)
        }
        continue
      }
      if (V) {
        const way = e.dir || 1,
          half = Math.min(2.1, Math.acos(e.arc)),
          R = Math.min(g.phase === 2 ? 3.9 : 3.5, e.r) * (0.9 + 0.16 * u),
          head = (e.angle || 0) + way * half * (2.3 * (1 - k * k) - 1.05)
        swoosh(e.x, e.y, e.z, R, head, way, 1.9 - 0.6 * u, e.heavy ? 0.95 : 0.6, way * tilt, [1.5, 1.32, 1.08], (e.heavy ? 1.25 : 0.75) * k ** 0.8)
        continue
      }
      const theta = e.angle || 0,
        r = power
          ? e.r * (0.24 + 0.72 * (1 - k * k))
          : Math.min(g.phase === 2 ? 4.1 : V ? 5 : 12, e.r) * (0.55 + 0.43 * u),
        span = (power ? PI : Math.acos(e.arc)) * (0.97 - 0.34 * u) * (g.phase === 2 && !power ? 0.51 : 1)
      for (let j = 0; j < (power ? 4 : 3); j++) {
        const a = theta + (e.dir || 1) * (u - 0.42) * 1.63 + j * 0.105,
          y = e.y + (power ? j * 0.096 - 0.31 : j * 0.028)
        arc(
          e.x,
          y,
          e.z,
          r - j * (0.055 + 0.039 * u),
          a - span * (j < 2 ? 1 : 0.66),
          a + span * (j < 2 ? 1 : 0.77),
          V ? [0.034, 0.85, 0.02][j] : j === 0 ? 0.062 : j === 1 ? 0.35 : 0.026,
          (e.dir || 1) * (power ? 0.037 * j : tilt),
          -theta + j * 0.085,
          V ? (j === 0 ? [3.4, 2.7, 1.8] : [1.5, 1.3, 1.05]) : j === 0 ? spark : c,
          V ? [0.42, 0.3, 0.26][j] * k ** 1.5 * (e.heavy ? 1.25 : 0.8) : (j === 0 ? 1.21 : 0.84) * k * k,
          1,
        )
      }
      if (e.ult) {
        for (let side of [-1, 1]) {
          const a = side * PI + u * (g.hero === 5 ? 4 : 1.76)
          arc(e.x, e.y - 0.81, e.z, r, a, a + 2.44, 0.23, g.hero === 2 ? 0.11 : 0.012, 0, c, k * 0.69, 1)
        }
      }
    }
    this.trails = this.trails.filter((e) => e.age < 0.43)
    for (let j = 0; j < 145; j++) {
      const x = (hash(j, 6) - 0.5) * 100,
        z = 15 + hash(j, 5) * 94,
        a = (t * 0.157 + hash(j, 7)) % 1
      sp.add(
        x + a * 7,
        groundY(x, z) + a * 2,
        z,
        (1.7 + 3 * a) * (V ? 1.2 : 1),
        V ? j * 0.41 : 10 + a * 44,
        V ? j + a * 0.5 : a,
        (V ? 0.17 : 0.29) * sin(a * PI),
        V ? 3 : 2,
        V ? five.SOIL[0] : 0.49,
        V ? five.SOIL[1] : 0.36,
        V ? five.SOIL[2] : 0.22,
        0,
      )
    }
    for (let d of this.dust) {
      d.age += dt
      const seed = hash(Math.floor(d.x * 31), Math.floor(d.z * 43))
      const wind = hash(Math.floor(d.x * 73), Math.floor(d.z * 3))
      let u = d.age / (0.565 + 0.36 * seed)
      if (u < 1)
        sp.add(
          d.x + u * (0.4 + wind * 1.55),
          d.y + u * (0.26 + seed * 0.72),
          d.z + (0.48 - wind) * u,
          0.28 + 0.29 * wind + u * (0.82 + 0.93 * seed),
          2 + wind * 9 + u * 49,
          u + wind * 6.28,
          (0.52 + 0.25 * seed) * (1 - u) * Math.min(1, 0.28 + 0.15 * Math.hypot(d.x - p.x, d.z - p.z)),
          2,
          V ? 0.22 + 0.08 * wind : 0.28 + 0.27 * wind,
          V ? 0.19 + 0.07 * wind : 0.18 + 0.2 * wind,
          V ? 0.163 + 0.06 * wind : 0.112 + 0.12 * wind,
          0,
        )
    }
    this.dust = this.dust.filter((d) => d.age < 0.93).slice(-150)
    if (V) five.step(this, g, cam, dt, sp, groundY)
    const onRaft = g.posts[0]?.helm
    const fire = g.map === 2 || g.map === 5,
      lights = []
    // Fade particles crossing either fighter's sightline. Keep the burning floor
    // visible even when many ground hazards overlap during the fire duel.
    const eye = cam.position
    const sight = (actor) => {
      const dx = actor.x - eye.x,
        dz = actor.z - eye.z
      const dy = groundY(actor.x, actor.z) + 1.35 + (actor.jump || 0) - eye.y
      const inv = 1 / Math.max(1, dx * dx + dy * dy + dz * dz)
      return (x, y, z, r) => {
        const u = x - eye.x,
          v = y - eye.y,
          w = z - eye.z
        const along = Math.min(1, Math.max(0, (u * dx + v * dy + w * dz) * inv))
        const distance = Math.hypot(u - dx * along, v - dy * along, w - dz * along)
        const k = Math.min(1, Math.max(0, (distance - r * 0.63 - 1.4) / (1.45 + r * 0.42)))
        return k * k * (3 - 2 * k)
      }
    }
    const heroView = sight(p),
      enemyView = b.live ? sight(b) : null
    const clearance = (x, y, z, r) => Math.min(heroView(x, y, z, r), enemyView ? enemyView(x, y, z, r) : 1)
    const flame = (x, y, z, k, j, patch = false) => {
      const brightness = 0.96 * (0.32 + 0.68 * clearance(x, y + k * 0.39, z, k))
      for (let n = 0; n < 4; n++)
        sp.add(
          x + sin(n * 4 + j) * k * 0.34,
          y + k * (0.37 + n * 0.041),
          z + cos(n * 4) * k * 0.31,
          k * (1.15 + sin(t * 6 + n) * 0.11),
          (t * 24 + n * 13 + j) % 48,
          0,
          brightness,
          1,
          1,
          1,
          1,
          1,
        )
      // Five flame jets share one low-opacity plume per patch.
      for (let n = 0; !onRaft && (!patch || j === 0) && n < 16; n++) {
        const h = (n / 16 + t * 0.094 + j * 0.127) % 1,
          s = k * (0.98 + h * 3.1),
          v = (0.09 + 0.13 * h) * (V ? 0.62 : 1),
          px = x + k * h * h * 6 + sin(j + n) * k * 0.66,
          py = y + k * (0.63 + 9 * h)
        sp.add(
          px,
          py,
          z,
          s,
          6 + h * 51,
          h,
          (patch ? 0.21 : 0.75) * sin(PI * h) ** 0.4 * clearance(px, py, z, s),
          0,
          v,
          v,
          v * 0.94,
          h < 0.21 ? 0.51 : 0,
        )
      }
      lights.push([Math.hypot(x - p.x, z - p.z) / k, x, y + k, z, k])
    }
    if (S.fires?.length) S.fires.forEach(([x, y, z, k], j) => flame(x, y, z, k, j))
    else if (![1, 4].includes(g.map))
      for (let j = 0; j < (fire ? 23 : 8); j++) {
        const x = (j % 2 ? -1 : 1) * (10 + hash(j, 12) * 72)
        flame(
          x,
          [0, 3].includes(g.map) ? 12 : 1,
          fire ? 2 + hash(j, 34) * 4 : -1,
          fire ? 4 + hash(j, 7) * 7 : 2.55,
          j,
        )
      }
    for (let j = 0; j < (S.fires?.length ? 0 : 12); j++) {
      const x = (j % 2 ? 1 : -1) * (fire ? 38 : 44),
        z = 16 + j * 9
      flame(x, groundY(x, z), z, fire ? 3.4 : 1.14, j)
    }
    for (let j = 0; j < (g.campaign ? 0 : g.posts.length); j++) {
      const f = g.posts[j].site || g.posts[j]
      for (let s of [-1, 1]) flame(f.x + s * 6.5, groundY(f.x + s * 6.5, f.z) + 1.52, f.z, 0.94, j)
    }
    for (const a of g.fires || []) {
      for (let i = 0; i < 5; i++) {
        const x = a.x + a.r * 0.6 * sin(i * 1.26),
          z = a.z + a.r * 0.6 * cos(i * 1.26)
        flame(x, onRaft ? 2.87 : groundY(x, z), z, onRaft ? 0.66 : Math.min(1, a.life) * 1.62, i, true)
      }
    }
    lights.sort((a, b) => a[0] - b[0])
    for (let j = 0; j < S.tier.lights; j++) {
      const [, x, y, z, k] = lights[j] || [0, 0, 0, 0, 0.001]
      S.L.v[j].set(x, y, z, k * k)
      S.L.c[j].set(1.4, 0.43, 0.094, k * (3.4 + 0.43 * sin(t * 12 + j)))
    }
    if (menu || p.skill || this.trails.length || g.map === 6 || g.map === 9) {
      S.L.v[0].set(p.x + (menu ? -1.48 : 1), groundY(p.x, p.z) + (menu ? 2.45 : 1.73), p.z + 1.3, 1.65)
      S.L.c[0].set(
        menu ? 1 : V ? 1 : 0.18,
        menu ? 0.72 : V ? 0.58 : 0.64,
        menu ? 0.44 : V ? 0.26 : 1,
        menu ? 2.03 : p.skill ? (V ? 3 : 4.25) : this.trails.length ? (V ? 0.9 : 2.13) : 0.85,
      )
    }
    if (b.wind && b.edge) {
      const { x, y, z } = b.edge
      S.L.v[0].set(x, y, z, 1.6)
      S.L.c[0].set(1, 0.81, 0.46, b.wind < 0.26 ? 5.1 : 1.4)
    }
    // Snow and sand follow the wind in world space, even through camera turns.
    if (g.map === 8 || g.map === 7) {
      const snow = g.map === 8,
        wind = g.wind || 1
      const n = snow ? 700 : 400
      const loop = (x, d) => (((x % d) + d) % d) - d / 2
      for (let j = 0; j < n; j++) {
        const scale = hash(j, 92)
        const x =
          p.x +
          loop(
            43 * hash(j, 91) -
              p.x +
              (snow ? 1.32 : wind * (g.tide > 6 ? 14 : 4)) * t +
              Math.sin(t + scale * 4),
            43,
          )
        const y = 4 + loop(13 * hash(j, 31) - t * (snow ? 1.67 + scale : 0.4), 13)
        const z = p.z + loop(hash(j, 23) * 38 - p.z - t * 1.14, 38)
        const d = 0.009 + 0.021 * scale
        const vx = snow ? d * 0.24 : d * 7 * wind
        quad(
          [x, y, z],
          [x + d, y, z + d * 0.5],
          [x + vx + d, y + d * 1.8, z],
          [x + vx, y + d * 1.8, z - d * 0.5],
          snow ? [1.8, 2.1, 2.6] : [0.83, 0.57, 0.23],
          snow ? 1 : 0.4,
          0.08,
        )
      }
    }
    for (let j = 0; j < (g.map === 8 || g.map === 7 ? 0 : V ? 130 : 210); j++) {
      const u = (hash(j, 1) + t * 0.082) % 1,
        x = p.x + hash(j, 3) * 32 - 16 + u * 6,
        y = groundY(x, p.z) + u * 7,
        z = p.z + 5 - hash(j, 5) * 26
      const d = V
        ? Math.min(0.0035 + hash(j, 4) * 0.009, Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) * 0.0011)
        : 0.007 + hash(j, 4) * 0.021
      quad(
        [x, y, z],
        [x + d, y, z],
        [x + d * 2, y + d * 1.8, z],
        [x + d, y + d * 1.8, z],
        coal,
        fire ? 2 : 0.86,
        0.17,
      )
    }
    for (let a of this.ash) {
      a.life -= dt
      a.x += dt * a.vx
      a.y += dt * a.vy
      a.z += dt * a.vz
      a.vy -= dt * 16
      const { x, y, z, c } = a,
        u = V ? 0.021 : 0.036,
        s = V ? Math.min(a.size, 0.0013 * Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z)) : a.size
      quad(
        [x - s, y, z],
        [x + s, y + s, z],
        [x - u * a.vx, y - u * a.vy, z - u * a.vz],
        [x - s - u * a.vx, y - u * a.vy, z - u * a.vz],
        c,
        clamp01(a.life * 6) * 1.3,
        0.12,
      )
    }
    this.ash = this.ash.filter((a) => a.life > 0).slice(-850)
    for (let v of [this.point, this.col]) {
      v.clearUpdateRanges()
      v.addUpdateRange(0, Math.max(3, i * 3))
      v.needsUpdate = true
    }
    this.geo.setDrawRange(0, i)
    this.earth.flush()
    sp.end()
  }
}
