// Shared pieces: renderer, texture loading, uniforms, sun shadows, the one lighting + air function every surface uses.
import * as THREE from 'three/webgpu'
import * as T from 'three/tsl'
export { THREE, T }
const {
  Fn,
  float,
  vec2,
  vec3,
  vec4,
  uniform,
  uniformArray,
  texture,
  normalize,
  dot,
  max,
  min,
  mix,
  pow,
  exp,
  clamp,
  smoothstep,
  abs,
  sin,
  cos,
  fract,
  floor,
  atan,
  acos,
  length,
  reflect,
  select,
  step,
  screenCoordinate,
  cameraPosition,
  Loop,
  int,
  sqrt,
} = T
export const PI = Math.PI,
  lerp = (a, b, t) => a + (b - a) * t,
  clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x),
  sst = (a, b, x) => {
    x = clamp01((x - a) / (b - a))
    return x * x * (3 - 2 * x)
  }
export const hash = (a, b = 0) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function rng(s) {
  let a = s >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ------------------------------------------------------------------ images -> DataTextures (row 0 = v 0 on both backends)
export const bytes = { n: 0 }
export async function pixels(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(url + ' ' + r.status)
  const b = await r.blob()
  bytes.n += b.size
  const i = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const c = new OffscreenCanvas(i.width, i.height),
    x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(i, 0, 0)
  return { w: i.width, h: i.height, d: x.getImageData(0, 0, i.width, i.height).data }
}
function setup(t, o) {
  t.wrapS = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping
  t.wrapT = o.clampT || o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter
  t.generateMipmaps = o.mip !== false
  t.anisotropy = o.aniso ?? 1
  if (o.srgb) t.colorSpace = THREE.SRGBColorSpace
  t.needsUpdate = true
  return t
}
export async function tex(url, o = {}) {
  const p = await pixels(url)
  return setup(new THREE.DataTexture(new Uint8Array(p.d.buffer), p.w, p.h, THREE.RGBAFormat), o)
}
export async function texArray(urls, o = {}) {
  const ps = await Promise.all(urls.map(pixels))
  const { w, h } = ps[0],
    d = new Uint8Array(w * h * 4 * ps.length)
  ps.forEach((p, i) => d.set(p.d, i * w * h * 4))
  const t = new THREE.DataArrayTexture(d, w, h, ps.length)
  t.format = THREE.RGBAFormat
  return setup(t, o)
}
function noiseTexture() {
  // 256^2 tiling: r=5-octave value noise, g=ridged, b=fine, a=blotches
  const N = 256,
    d = new Uint8Array(N * N * 4),
    r = rng(7)
  const lat = {}
  const L = (n) => (lat[n] ??= Float32Array.from({ length: n * n }, () => r()))
  const vn = (x, y, n) => {
    const g = L(n),
      fx = x * n,
      fy = y * n,
      ix = Math.floor(fx),
      iy = Math.floor(fy)
    let u = fx - ix,
      v = fy - iy
    u = u * u * (3 - 2 * u)
    v = v * v * (3 - 2 * v)
    const a = (i, j) => g[((iy + j) % n) * n + ((ix + i) % n)]
    return lerp(lerp(a(0, 0), a(1, 0), u), lerp(a(0, 1), a(1, 1), u), v)
  }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = x / N,
        v = y / N
      let f = 0,
        a = 0.5,
        g = 0
      for (const n of [4, 9, 19, 41, 83]) {
        const q = vn(u, v, n)
        f += q * a
        g += (1 - Math.abs(q * 2 - 1)) * a
        a *= 0.55
      }
      const i = (y * N + x) * 4
      d[i] = clamp01((f / 1.05 - 0.5) * 1.7 + 0.5) * 255
      d[i + 1] = clamp01(g / 1.05) * 255
      d[i + 2] = clamp01((vn(u, v, 64) + vn(u, v, 128)) * 0.5) * 255
      d[i + 3] = sst(0.35, 0.7, vn(u, v, 7) * 0.6 + vn(u, v, 23) * 0.4) * 255
    }
  return setup(new THREE.DataTexture(d, N, N, THREE.RGBAFormat), { aniso: 4 })
}

// ------------------------------------------------------------------ quality tiers
export const TIERS = {
  // men = soldiers per squad of 100; px = pixel budget; fx = sprite buffer scale
  high: {
    name: 'high',
    men: 1,
    px: 2.3e6,
    msaa: 4,
    tex: 1024,
    sky: '4k',
    sStatic: 4096,
    sDyn: 2048,
    lod: [15, 39],
    casters: 3600,
    fx: 0.5,
    sprites: 1,
    grass: 10200,
    lights: 4,
    dof: 10,
    volume: 7,
    aniso: 8,
    view: 1e9,
  },
  mid: {
    name: 'mid',
    men: 0.75,
    px: 1.45e6,
    msaa: 0,
    tex: 1024,
    sky: '4k',
    sStatic: 4096,
    sDyn: 2048,
    lod: [13, 33],
    casters: 2200,
    fx: 0.5,
    sprites: 0.8,
    grass: 9000,
    lights: 4,
    dof: 10,
    volume: 6,
    aniso: 4,
    view: 1e9,
  },
  phone: {
    name: 'phone',
    men: 0.56,
    px: 0.58e6,
    msaa: 0,
    tex: 512,
    sky: '2k',
    sStatic: 2048,
    sDyn: 1024,
    lod: [13, 36],
    casters: 1100,
    fx: 0.4,
    sprites: 0.55,
    grass: 3500,
    lights: 4,
    dof: 8,
    volume: 8,
    aniso: 2,
    view: 1e9,
  },
}

// ------------------------------------------------------------------ globals filled by init
export const U = {
  time: uniform(0),
  sun: uniform(new THREE.Vector3(-0.9, 0.185, 0.37).normalize()),
  sunCol: uniform(new THREE.Color(1, 0.63, 0.34).multiplyScalar(6.0)),
  amb: uniform(0.6),
  fogD: uniform(0.00062),
  wind: uniform(new THREE.Vector2(1, 0.25)),
  skyRot: uniform(0),
  pix: uniform(new THREE.Vector2(1, 1)),
  // v5, map 0 only. The defaults leave every other map as it was.
  glow: uniform(new THREE.Vector3(-0.9, 0.185, 0.37).normalize()), // where the sky is brightest
  airTint: uniform(new THREE.Vector3(0.8, 0.86, 0.96)),
  lobe: uniform(1),
  ambTint: uniform(new THREE.Vector3(0.92, 0.98, 1.1)),
  bounce: uniform(new THREE.Vector3(0.2, 0.165, 0.125)),
  haze: uniform(0), // dust hugging the ground: extinction per metre at y = 0
  hazeH: uniform(3.2),
  hazeCol: uniform(new THREE.Vector3(1, 1, 1)),
}
export const S = { tier: TIERS.high, tex: {}, sh: [], L: { pos: [], col: [] } }
export async function loadShared(tier, skyName = 'kloppenheim_06') {
  S.tier = tier
  const A = 'assets/',
    s = tier.tex
  const [meta, sky, fog, c, n] = await Promise.all([
    fetch(A + 'sky.json').then((r) => r.json()),
    tex(A + `sky_${skyName}_${tier.sky}.webp`, { clampT: true, mip: false }),
    tex(A + `sky_${skyName}_fog.webp`, { clampT: true, mip: false }),
    texArray(
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => A + `c${i}_${s}.webp`),
      { srgb: true, aniso: tier.aniso },
    ),
    texArray(
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => A + `n${i}_${s}.webp`),
      { aniso: Math.min(4, tier.aniso) },
    ),
  ])
  Object.assign(S.tex, { sky, fog, c, n, noise: noiseTexture() })
  S.sky = meta[skyName]
  S.sh = S.sky.sh.map((v) => uniform(new THREE.Vector3(...v)))
  const w = U.sun.value
  U.skyRot.value = (S.sky.az / 360) * 2 * PI - Math.atan2(w.z, w.x)
  S.L.v = Array.from({ length: 8 }, () => new THREE.Vector4(0, -999, 0, 1))
  S.L.c = Array.from({ length: 8 }, () => new THREE.Vector4())
  S.L.pos = uniformArray(S.L.v, 'vec4')
  S.L.col = uniformArray(S.L.c, 'vec4')
}
// ------------------------------------------------------------------ sky
export const noise = (uv) => texture(S.tex.noise, uv)
const skyUV = (d) =>
  vec2(
    atan(d.z, d.x)
      .add(U.skyRot)
      .div(2 * PI),
    acos(clamp(d.y, 0.004, 1))
      .div(PI / 2)
      .clamp(0.008, 0.992),
  )
export const fogCol = (d) => {
  const t = texture(S.tex.fog, skyUV(d)).level(0).rgb
  return t.mul(t).mul(S.sky.fogcap)
}
export const skyCol = (d) => {
  const t = texture(S.tex.sky, skyUV(d)).level(0).rgb
  return t.mul(t).mul(S.sky.cap)
}
export const sunLobe = (d) => {
  const m = max(dot(d, U.glow), 0)
  return U.sunCol.mul(pow(m, 6).mul(0.055).add(pow(m, 48).mul(0.1))).mul(U.lobe)
}
export const horizonAir = (d) => {
  const h = normalize(vec3(d.x, max(d.y, 0.03), d.z))
  return fogCol(h)
    .mul(U.airTint)
    .add(sunLobe(h))
}
export function skyShade(d) {
  // photographed sky, deepened, melting into the same air colour as the land at the horizon
  const c = skyCol(d)
  const l = dot(c, vec3(0.3, 0.55, 0.15))
  const k = c.mul(pow(l.div(1.35), 0.55).clamp(0.35, 1.7)).mul(vec3(0.72, 0.75, 0.82))
  const m = max(dot(d, U.sun), 0)
  const s = k.add(U.sunCol.mul(pow(m, 900).mul(2.2).add(pow(m, 90).mul(0.16)).add(pow(m, 10).mul(0.05))))
  return mix(horizonAir(d), s, smoothstep(0.0, 0.16, d.y))
}
// ------------------------------------------------------------------ sun shadow maps: "still" (drawn once) and "live" (soldiers, engines)
export function makeShadow(w, h) {
  const rt = new THREE.RenderTarget(w, h, { depthBuffer: true, format: THREE.RedFormat })
  const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType)
  d.compareFunction = THREE.LessEqualCompare
  d.minFilter = d.magFilter = THREE.LinearFilter
  rt.depthTexture = d
  rt.texture.minFilter = rt.texture.magFilter = THREE.NearestFilter
  rt.texture.generateMipmaps = false
  return {
    rt,
    w,
    h,
    cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    scene: new THREE.Scene(),
    m: uniform(new THREE.Matrix4()),
    bias: uniform(0.0004),
    on: uniform(1),
  }
}
const bR = new THREE.Vector3(),
  bU = new THREE.Vector3(),
  q = new THREE.Vector3(),
  mm = new THREE.Matrix4()
export function fitShadow(s, pts, pad = 6) {
  const d = U.sun.value
  bR.set(0, 1, 0).cross(d).normalize()
  bU.crossVectors(d, bR)
  const lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9]
  for (const p of pts) {
    q.set(...p)
    ;[q.dot(bR), q.dot(bU), q.dot(d)].forEach((v, i) => {
      lo[i] = Math.min(lo[i], v)
      hi[i] = Math.max(hi[i], v)
    })
  }
  const w = hi[0] - lo[0] + pad,
    h = hi[1] - lo[1] + pad
  let cx = (lo[0] + hi[0]) / 2,
    cy = (lo[1] + hi[1]) / 2
  const tx = w / s.w,
    ty = h / s.h
  cx = Math.round(cx / tx) * tx
  cy = Math.round(cy / ty) * ty
  const c = s.cam,
    R = hi[2] - lo[2] + 80
  c.left = -w / 2
  c.right = w / 2
  c.top = h / 2
  c.bottom = -h / 2
  c.near = 0
  c.far = R
  c.position
    .set(0, 0, 0)
    .addScaledVector(bR, cx)
    .addScaledVector(bU, cy)
    .addScaledVector(d, hi[2] + 60)
  c.matrix.makeBasis(bR, bU, d).setPosition(c.position)
  c.matrix.decompose(c.position, c.quaternion, c.scale)
  c.updateMatrixWorld(true)
  c.updateProjectionMatrix()
  mm.set(1 / w, 0, 0, 0.5, 0, -1 / h, 0, 0.5, 0, 0, -1 / R, 0, 0, 0, 0, 1)
  s.m.value.multiplyMatrices(mm, c.matrixWorldInverse)
  s.bias.value = 0.28 / R
  s.texel = [tx, ty]
}
const ign = Fn(([p]) => fract(fract(dot(p, vec2(0.06711056, 0.00583715))).mul(52.9829189)))
export const dither = () => ign(screenCoordinate.xy)
export function shadowOf(s, p, taps = 4, rad = 1.6) {
  const c = s.m.mul(vec4(p, 1)).xyz
  const z = c.z.sub(s.bias)
  const px = vec2(rad / s.w, rad / s.h)
  const inside = step(0, c.x).mul(step(c.x, 1)).mul(step(0, c.y)).mul(step(c.y, 1)).mul(step(c.z, 1))
  let r
  if (taps <= 1) r = texture(s.rt.depthTexture, c.xy).level(0).compare(z)
  else {
    const a = dither().mul(6.2832).toVar(),
      cs = vec2(cos(a), sin(a)).toVar()
    r = float(0)
    for (let i = 0; i < taps; i++) {
      const t = i * 2.39996,
        k = Math.sqrt((i + 0.5) / taps),
        ox = Math.cos(t) * k,
        oy = Math.sin(t) * k
      r = r.add(
        texture(
          s.rt.depthTexture,
          c.xy.add(vec2(cs.x.mul(ox).sub(cs.y.mul(oy)), cs.x.mul(oy).add(cs.y.mul(ox))).mul(px)),
        )
          .level(0)
          .compare(z),
      )
    }
    r = r.div(taps)
  }
  return mix(1, r, inside)
}
export const still = () => S.still,
  live = () => S.live
export function sunShade(p, n, o = {}) {
  const q = p.add(n.mul(o.push ?? 0.1))
  let s = shadowOf(S.still, q, o.taps ?? 4, 2.2)
  if (o.live !== false) s = s.mul(shadowOf(S.live, p.add(n.mul(0.03)), o.taps ?? 4, 2.0))
  return s
}
// ------------------------------------------------------------------ light
export function ambient(n) {
  const r = U.skyRot,
    c = cos(r),
    s = sin(r)
  const x = n.x.mul(c).sub(n.z.mul(s)),
    z = n.x.mul(s).add(n.z.mul(c)),
    y = n.y
  const h = S.sh
  const e = h[0]
    .mul(0.282095)
    .add(h[1].mul(y.mul(0.488603)))
    .add(h[2].mul(z.mul(0.488603)))
    .add(h[3].mul(x.mul(0.488603)))
    .add(h[4].mul(x.mul(y).mul(1.092548)))
    .add(h[5].mul(y.mul(z).mul(1.092548)))
    .add(h[6].mul(z.mul(z).mul(3).sub(1).mul(0.315392)))
    .add(h[7].mul(x.mul(z).mul(1.092548)))
    .add(h[8].mul(x.mul(x).sub(y.mul(y)).mul(0.546274)))
  return max(e, vec3(0.02))
    .mul(U.ambTint)
    .add(U.bounce.mul(y.mul(-0.5).add(0.5)))
}
export function firelight(p, n, wrap = 0.25) {
  let c = vec3(0)
  for (let i = 0; i < S.tier.lights; i++) {
    const l = S.L.pos.element(i),
      k = S.L.col.element(i)
    const d = l.xyz.sub(p),
      r2 = dot(d, d)
    const at = k.w
      .mul(k.w)
      .div(r2.add(l.w))
      .mul(smoothstep(k.w.mul(k.w).mul(9), 0, r2))
    const nl = dot(n, d.div(sqrt(r2).add(0.01)))
      .add(wrap)
      .div(1 + wrap)
      .max(0)
    c = c.add(k.rgb.mul(at.mul(nl)))
  }
  return c
}
// p world pos, n shading normal, gn geometric normal, a albedo, r roughness, m metalness, ao, sh sun visibility
export function shade({ p, n, a, r, m = float(0), ao = float(1), sh, trans = null, spec = 1 }) {
  const v = normalize(cameraPosition.sub(p)),
    L = U.sun
  const nl = dot(n, L),
    nv = max(dot(n, v), 0.04)
  const h = normalize(L.add(v)),
    nh = max(dot(n, h), 0),
    vh = max(dot(v, h), 0)
  const al = max(r.mul(r), 0.035),
    a2 = al.mul(al)
  const dd = nh.mul(nh).mul(a2.sub(1)).add(1)
  const D = a2.div(dd.mul(dd).mul(PI))
  const nlc = max(nl, 0)
  const k = al.mul(0.5)
  const vis = float(0.25).div(
    nlc
      .mul(float(1).sub(k))
      .add(k)
      .mul(nv.mul(float(1).sub(k)).add(k))
      .max(0.01),
  )
  const f0 = mix(vec3(0.04), a, m)
  const F = f0.add(
    vec3(1)
      .sub(f0)
      .mul(pow(float(1).sub(vh).max(0), 5)),
  )
  const diff = a.mul(float(1).sub(m))
  const sun = U.sunCol.mul(sh)
  let c = sun.mul(nlc).mul(
    diff
      .div(PI)
      .mul(1.35)
      .add(F.mul(D.mul(vis)).min(vec3(14)).mul(spec)),
  )
  if (trans) c = c.add(sun.mul(diff).mul(trans).mul(max(nl.negate(), 0)).mul(0.42))
  const R = reflect(v.negate(), n)
  const fe = f0.add(
    max(vec3(float(1).sub(r)), f0)
      .sub(f0)
      .mul(pow(float(1).sub(nv).max(0), 5)),
  )
  const env = fogCol(normalize(vec3(R.x, max(R.y, 0.02), R.z))).mul(mix(0.3, 1, smoothstep(-0.25, 0.2, R.y)))
  c = c.add(ambient(n).mul(U.amb).mul(ao).mul(diff)).add(
    env
      .mul(fe)
      .mul(ao)
      .mul(mix(1, 0.35, r))
      .mul(spec),
  )
  c = c.add(firelight(p, n).mul(diff.add(f0.mul(0.4))))
  return c
}
export function air(c, p) {
  const d = p.sub(cameraPosition),
    L = length(d),
    dir = d.div(max(L, 0.001))
  const hy = max(p.y.add(cameraPosition.y).mul(0.5), 0)
  const t = L.mul(U.fogD).mul(exp(hy.mul(-0.01)))
  const ex = exp(t.negate().mul(vec3(0.8, 1, 1.22)))
  const far = c.mul(ex).add(horizonAir(dir).mul(vec3(1).sub(ex)))
  // Dust in a layer that thins out with height, in slow drifting banks.
  const y0 = max(cameraPosition.y, 0).div(U.hazeH),
    y1 = max(p.y, 0).div(U.hazeH),
    dy = y1.sub(y0)
  const flat = step(abs(dy), 0.02),
    mean = mix(exp(y0.negate()).sub(exp(y1.negate())).div(dy.add(flat)), exp(y0.negate()), flat)
  const bank = noise(p.xz.mul(0.011).sub(U.wind.mul(U.time).mul(0.0021))).r
  const h = float(1).sub(exp(L.sub(5).max(0).mul(U.haze).mul(mean).mul(bank.mul(1.7).add(0.2)).negate()))
  const m = max(dot(dir, U.glow), 0)
  return mix(far, U.hazeCol.mul(m.mul(m).mul(1.5).add(0.6)), h)
}
export const finish = (c, p) => vec4(air(c, p), length(p.sub(cameraPosition)))
// box-projected layered surface. lp = position used for mapping, n = geometric normal in that same space. returns {a,n,r}
export function layered(lp, n, layer, scale, o = {}) {
  const an = abs(n)
  const sx = step(an.y, an.x).mul(step(an.z, an.x)),
    sy = float(1).sub(sx).mul(step(an.z, an.y))
  const sz = float(1).sub(sx).sub(sy)
  const uv0 = vec2(lp.z.mul(sx).add(lp.x.mul(float(1).sub(sx))), lp.z.mul(sy).sub(lp.y.mul(float(1).sub(sy))))
  let uv = uv0
  if (o.swap) uv = mix(uv0, uv0.yx, o.swap)
  uv = uv.mul(scale).toVar()
  const c = texture(S.tex.c, uv).depth(layer).rgb,
    q = texture(S.tex.n, uv).depth(layer).rgb
  let nx = q.x.mul(2).sub(1),
    ny = q.y.mul(2).sub(1)
  if (o.swap) {
    const a = nx,
      b = ny
    nx = mix(a, b, o.swap)
    ny = mix(b, a, o.swap)
  }
  const st = o.bump ?? 1
  const tx = vec3(sy.add(sz), 0, sx),
    ty = vec3(0, sx.add(sz), sy.negate())
  const nn = normalize(n.add(tx.mul(nx.mul(st))).add(ty.mul(ny.mul(st))))
  return { a: c, n: nn, r: q.z, uv }
}
export function mat(vertexNode, fragmentNode, o = {}) {
  const m = new THREE.MeshBasicNodeMaterial()
  m.vertexNode = vertexNode
  m.fragmentNode =
    typeof fragmentNode == 'function' && !fragmentNode.isNode ? Fn(fragmentNode)() : fragmentNode
  m.fog = false
  m.lights = false
  Object.assign(m, o)
  return m
}
export const KEEP_ALPHA = {
  transparent: true,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blendEquation: THREE.AddEquation,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
  blendEquationAlpha: THREE.AddEquation,
}
export const clip = (p) => T.cameraProjectionMatrix.mul(T.cameraViewMatrix).mul(vec4(p, 1))
export const depthMat = (vertexNode, o = {}) => mat(vertexNode, vec4(0), { side: THREE.DoubleSide, ...o })
export function mesh(g, m, order = 0) {
  const o = new THREE.Mesh(g, m)
  o.frustumCulled = false
  o.matrixAutoUpdate = false
  o.renderOrder = order
  return o
}
