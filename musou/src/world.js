// Ground, far hills, sky dome, dry grass, stones, bare trees.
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
  clip,
  depthMat,
  mesh,
  skyShade,
  horizonAir,
  air,
  PI,
} from './lib.js'
import { Mesher } from './wall.js'
import { terrain, shoreDistance, waterLevel, fbm, ridged } from './relief.js'
export { waterLevel, fbm }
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
  positionLocal,
  varying,
  normalize,
  length,
  dot,
  cameraPosition,
  pow,
  clamp,
  texture,
  fwidth,
} = T
const tone = () => T.uniform(new THREE.Vector3(1, 1, 1))
const soil = tone(),
  leaf = tone(),
  slab = tone()
export const skyTint = tone()
const wear = T.uniform(0),
  damp = T.uniform(1),
  shoal = T.uniform(0),
  sand = T.uniform(0),
  cold = T.uniform(0),
  scorch = T.uniform(0),
  sward = T.uniform(1),
  veil = T.uniform(0)
export const tide = T.uniform(waterLevel)
// exposed soil, grass, sky, paving | churn, moisture, silt, sand, snow, scorch, grass length
const looks = [
  [[1, 0.94, 0.87], [1, 0.89, 0.64], [1.07, 0.97, 0.87], [0.19, 0.17, 0.145], 0.04, 0.72, 0, 0, 0, 0.22, 0.9],
  [[1.45, 1.16, 0.77], [1.63, 1.29, 0.59], [1.1, 1.04, 0.92], [0.3, 0.24, 0.16], -0.19, 0.23, 0, 0.14, 0, 0, 1.22],
  [[0.7, 0.72, 0.8], [0.65, 0.75, 0.61], [1.35, 0.63, 0.4], [0.2, 0.17, 0.15], 0.06, 1.45, 1, 0, 0, 0, 0],
  [[0.86, 0.97, 1.07], [0.78, 1.16, 0.85], [0.78, 0.99, 1.23], [0.33, 0.34, 0.32], -0.09, 1.32, 0.35, 0, 0, 0, 1],
  [[0.74, 0.86, 0.82], [0.52, 1.26, 0.88], [0.75, 1.04, 1.1], [0.15, 0.18, 0.17], -0.27, 1.2, 0, 0, 0, 0, 1.08],
  [[0.62, 0.49, 0.44], [1.01, 0.59, 0.34], [1.05, 0.63, 0.47], [0.16, 0.12, 0.1], 0.14, 0.12, 0, 0, 0, 1, 0.72],
  [[0.52, 0.56, 0.62], [0.62, 0.74, 0.6], [0.1, 0.16, 0.34], [0.16, 0.15, 0.14], 0, 1.4, 0.4, 0, 0, 0.35, 1.12],
  [[1.5, 1.08, 0.66], [1.72, 1.18, 0.55], [1.35, 0.86, 0.42], [0.31, 0.22, 0.13], 0.24, 0, 0, 1, 0, 0, 0.62],
  [[0.66, 0.68, 0.74], [1.5, 1.38, 1.2], [0.95, 1.05, 1.2], [0.24, 0.25, 0.27], 0.02, 0.3, 0, 0, 1, 0, 0.66],
  [[0.76, 0.7, 0.72], [1.02, 0.86, 0.62], [0.26, 0.22, 0.42], [0.25, 0.235, 0.24], -0.06, 0.42, 0, 0, 0, 0, 0.94],
]
// smooth value noise on the CPU
const vn = (x, y, s) => {
  const ix = Math.floor(x),
    iy = Math.floor(y)
  let u = x - ix,
    v = y - iy
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  return lerp(
    lerp(hash(ix + s * 57, iy), hash(ix + 1 + s * 57, iy), u),
    lerp(hash(ix + s * 57, iy + 1), hash(ix + 1 + s * 57, iy + 1), u),
    v,
  )
}
export function height(x, z) {
  if (z < -2 && Math.abs(x) < 392) return 0
  const far = sst(20, 190, z) + sst(395, 520, Math.abs(x)) + sst(-440, -620, z)
  const f = Math.min(1, far)
  let h =
    (fbm(x * 0.011, z * 0.011, 1) - 0.5) * 6.5 * f +
    (fbm(x * 0.05, z * 0.05, 5, 3) - 0.5) * 0.9 * Math.min(1, 0.18 + f)
  h += sst(300, 470, z) * 11 * (0.55 + 0.9 * fbm(x * 0.006, 3.3, 9, 2))
  h += sst(520, 1600, Math.hypot(x, z)) * 22 * (fbm(x * 0.002, z * 0.002, 12, 3) - 0.35)
  const road = Math.exp(-((x - 6 * Math.sin(z * 0.012)) ** 2) / 40)
  return h * (1 - road * 0.35 * (1 - sst(250, 330, z))) - road * 0.12 * f
}
// ---------------------------------------------------------------- one lattice for the eye and the boot
// Coarse look-up of the wider country, and a fine lattice over the arena whose
// samples are the very vertices that get drawn.
const GN = 512,
  GS = 1.9,
  GX = (-GN * GS) / 2,
  GZ = -300
const AX = -48,
  AZ = -36,
  AW = 96,
  AH = 171
let grid,
  shore,
  AS = 0.6,
  NX = 160,
  NZ = 285,
  walk,
  bed,
  cover,
  ground
// Composed relief settles into the plain beyond the verges of the battlefield.
function form(id, x, z) {
  const t = terrain[id],
    far = height(x, z)
  const w = sst(68, 47, Math.abs(x)) * sst(160, 126, z) * (id > 7 ? sst(-130, -60, z) : sst(-12, 7, z))
  let h = w > 0 ? lerp(far, t.h(x, z), w) : far
  if (t.deck) h = lerp(far, -4.2, Math.min(1, w * 1.6))
  // The final plateau breaks away to a river far below the altar.
  if (id === 9) h -= 25 * sst(-43 + 5 * Math.sin(x * 0.06), -84, z) * sst(-286, -214, z)
  if (t.reach) {
    const b = shoreDistance(x, z, t.reach)
    if (b < -1 && w < 0.999) h = Math.max(h, lerp(-0.1, h, sst(-1.6, -1, b)))
    h = lerp(h, Math.min(h, -0.46), sst(-2.3, 0.1, b)) - 3.7 * sst(-0.35, 4.2, b)
  }
  return h
}
export function makeGrid() {
  AS = S.tier.name == 'phone' ? 1 : 0.6
  NX = Math.round(AW / AS)
  NZ = Math.round(AH / AS)
  grid = new Float32Array(GN * GN)
  shore = new Float32Array(GN * GN).fill(-99)
  const n = (NX + 1) * (NZ + 1)
  walk = new Float32Array(n)
  bed = new Float32Array(n)
  cover = new Uint8Array(n * 4)
  survey(0)
}
// Fill both height fields for a chapter.
function survey(id, posts = []) {
  const t = terrain[id],
    M = NX + 1
  for (let j = 0; j < GN; j++)
    for (let i = 0; i < GN; i++) {
      const x = GX + i * GS,
        z = GZ + j * GS
      grid[j * GN + i] = form(id, x, z)
      shore[j * GN + i] = shoreDistance(x, z, t.reach)
    }
  for (let j = 0; j <= NZ; j++)
    for (let i = 0; i <= NX; i++) {
      const x = AX + i * AS,
        z = AZ + j * AS
      bed[j * M + i] = form(id, x, z)
      walk[j * M + i] = t.deck && z > 5 ? t.h(x, z) : bed[j * M + i]
    }
  if (!t.deck) {
    // Outworks, the enemy general and the muster line need level footing.
    const pads = [...posts.map((f) => [f.site?.x ?? f.x, f.site?.z ?? f.z, 5.6, 12]), [0, 19, 6, 12], [0, 107, 3.4, 9]]
    for (const [px, pz, r0, r1] of pads) {
      let y = 0,
        n = 0
      for (let a = 0; a < 16; a++)
        for (const r of [0, 2.4, 4.6]) {
          y += t.h(px + r * Math.cos(a * 0.3927), pz + r * Math.sin(a * 0.3927))
          n++
        }
      y = Math.max(y / n, t.reach || id === 6 ? -0.16 : -9)
      const i0 = Math.max(0, Math.floor((px - r1 - AX) / AS)),
        i1 = Math.min(NX, Math.ceil((px + r1 - AX) / AS))
      const j0 = Math.max(0, Math.floor((pz - r1 - AZ) / AS)),
        j1 = Math.min(NZ, Math.ceil((pz + r1 - AZ) / AS))
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const d = Math.hypot(AX + i * AS - px, AZ + j * AS - pz)
          walk[j * M + i] = lerp(walk[j * M + i], y, sst(r1, r0, d))
        }
    }
    // Loose ground slumps to its angle of repose. Shin-deep water stays shin-deep.
    const steep = 0.56 * AS
    for (let pass = 0; pass < 12; pass++)
      for (let j = 0; j <= NZ; j++)
        for (let i = 0; i <= NX; i++) {
          const q = j * M + i
          for (const e of [i < NX ? q + 1 : -1, j < NZ ? q + M : -1]) {
            if (e < 0) continue
            const d = walk[q] - walk[e],
              over = Math.abs(d) - steep
            if (over <= 0) continue
            const m = Math.sign(d) * over * 0.5
            walk[q] -= m
            walk[e] += m
          }
        }
    if (t.reach || id === 6)
      for (let j = Math.ceil((10 - AZ) / AS); j <= NZ; j++)
        for (let i = 0; i <= NX; i++)
          if (Math.abs(AX + i * AS) < 43 && walk[j * M + i] < -0.78) walk[j * M + i] = -0.78
    bed.set(walk)
  }
  for (let j = 0; j <= NZ; j++)
    for (let i = 0; i <= NX; i++) {
      const q = j * M + i
      const c = t.cover(AX + i * AS, AZ + j * AS, walk[q])
      for (let k = 0; k < 3; k++) cover[q * 4 + k] = 255 * clamp01(c[k])
    }
}
export function groundY(x, z) {
  let u = (x - AX) / AS,
    v = (z - AZ) / AS
  if (u >= 0 && v >= 0 && u < NX && v < NZ) {
    const i = u | 0,
      j = v | 0,
      q = j * (NX + 1) + i
    u -= i
    v -= j
    const b = walk[q + 1],
      c = walk[q + NX + 1]
    if (u + v <= 1) return walk[q] * (1 - u - v) + b * u + c * v
    return walk[q + NX + 2] * (u + v - 1) + c * (1 - u) + b * (1 - v)
  }
  u = (x - GX) / GS
  v = (z - GZ) / GS
  if (u < 0 || v < 0 || u >= GN - 1 || v >= GN - 1) return height(x, z)
  const i = u | 0,
    j = v | 0
  u -= i
  v -= j
  const k = j * GN + i
  return (grid[k] * (1 - u) + grid[k + 1] * u) * (1 - v) + (grid[k + GN] * (1 - u) + grid[k + GN + 1] * u) * v
}
// Cells keep their arena size inside, then widen steadily towards the horizon.
function axis(from, cells, before, after, n) {
  const widen = (reach) => {
    let lo = 1.0001,
      hi = 2
    for (let k = 0; k < 60; k++) {
      const q = (lo + hi) / 2
      if ((AS * (q ** (n + 1) - q)) / (q - 1) < reach) lo = q
      else hi = q
    }
    let s = 0
    return Array.from({ length: n }, (_, k) => (s += AS * lo ** (k + 1)))
  }
  const to = from + cells * AS
  return [
    ...widen(before)
      .reverse()
      .map((d) => from - d),
    ...Array.from({ length: cells + 1 }, (_, i) => from + i * AS),
    ...widen(after).map((d) => to + d),
  ]
}
let xs, zs, margin
export function buildTerrain() {
  margin = S.tier.name == 'phone' ? 40 : 62
  xs = axis(AX, NX, 2950, 2950, margin)
  zs = axis(AZ, NZ, 2870, 2995, margin)
  const W = xs.length,
    H = zs.length
  const id = new Uint32Array((W - 1) * (H - 1) * 6)
  let k = 0
  for (let j = 0; j < H - 1; j++)
    for (let i = 0; i < W - 1; i++) {
      const q = j * W + i
      id.set([q, q + W, q + 1, q + 1, q + W, q + W + 1], k)
      k += 6
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(W * H * 3), 3))
  g.setAttribute('nrm', new THREE.BufferAttribute(new Int8Array(W * H * 4), 4, true))
  g.setAttribute('cover', new THREE.BufferAttribute(new Uint8Array(W * H * 4), 4, true))
  g.setIndex(new THREE.BufferAttribute(id, 1))
  ground = g
  drape(0)
  return g
}
// Redraw the lattice in place. The third colour component of the normal keeps
// the shade gathered by hollows and at the foot of a bank.
export function drape(id, g = ground) {
  const W = xs.length,
    H = zs.length,
    M = NX + 1
  const { position, nrm, cover: tag } = g.attributes
  const p = position.array,
    n = nrm.array,
    c = tag.array
  const near = (i, j) => i >= margin && i <= margin + NX && j >= margin && j <= margin + NZ
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const q = (j * W + i) * 3
      p[q] = xs[i]
      p[q + 2] = zs[j]
      if (near(i, j)) {
        const a = (j - margin) * M + i - margin
        p[q + 1] = bed[a]
        for (let k = 0; k < 3; k++) c[(j * W + i) * 4 + k] = cover[a * 4 + k]
      } else {
        p[q + 1] = form(id, xs[i], zs[j])
        const a = terrain[id].cover(xs[i], zs[j], p[q + 1]),
          f = sst(62, 48, Math.abs(xs[i])) * sst(150, 135, zs[j]) * (id > 7 ? sst(-90, -40, zs[j]) : sst(-8, 3, zs[j]))
        for (let k = 0; k < 3; k++) c[(j * W + i) * 4 + k] = 255 * clamp01(a[k]) * f
      }
    }
  const y = (i, j) => p[(Math.max(0, Math.min(H - 1, j)) * W + Math.max(0, Math.min(W - 1, i))) * 3 + 1]
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const i0 = Math.max(0, i - 1),
        i1 = Math.min(W - 1, i + 1),
        j0 = Math.max(0, j - 1),
        j1 = Math.min(H - 1, j + 1)
      const nx = -(y(i1, j) - y(i0, j)) / (xs[i1] - xs[i0]),
        nz = -(y(i, j1) - y(i, j0)) / (zs[j1] - zs[j0]),
        l = Math.hypot(nx, 1, nz)
      let ao = 1
      if (near(i, j)) {
        const r = Math.round(1.8 / AS),
          R = Math.round(4.2 / AS),
          h = y(i, j)
        const a = (y(i - r, j) + y(i + r, j) + y(i, j - r) + y(i, j + r)) / 4 - h,
          b = (y(i - R, j) + y(i + R, j) + y(i, j - R) + y(i, j + R)) / 4 - h
        ao = clamp01(1 - 0.62 * Math.max(0, a) - 0.27 * Math.max(0, b))
      }
      n.set([(nx / l) * 127, 127 / l, (nz / l) * 127, ao * 127], (j * W + i) * 4)
    }
  position.needsUpdate = nrm.needsUpdate = tag.needsUpdate = true
}
const half = (v) => THREE.DataUtils.toHalfFloat(v)
function field4(w, h) {
  const t = new THREE.DataTexture(new Uint16Array(w * h * 4), w, h, THREE.RGBAFormat, THREE.HalfFloatType)
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.generateMipmaps = false
  return t
}
// R rendered height, G distance into open water, B worn earth, A wet or paved
export function heightTexture() {
  S.tex.height = field4(GN, GN)
  S.tex.arena = field4(NX + 1, NZ + 1)
  chart()
}
function chart() {
  const a = S.tex.height.image.data,
    b = S.tex.arena.image.data
  for (let i = 0; i < GN * GN; i++) {
    a[i * 4] = half(grid[i])
    a[i * 4 + 1] = half(shore[i])
  }
  for (let i = 0; i < bed.length; i++) {
    const q = i * 4
    b[q] = half(bed[i])
    b[q + 1] = half(-99)
    b[q + 2] = half(cover[q] / 255)
    b[q + 3] = half(Math.max(cover[q + 1], cover[q + 2]) / 255)
  }
  S.tex.height.needsUpdate = S.tex.arena.needsUpdate = true
}
export function relief(xz) {
  const inside = step(abs(xz.x), -AX)
    .mul(step(AZ, xz.y))
    .mul(step(xz.y, AZ + AH))
  const far = texture(
    S.tex.height,
    xz
      .sub(vec2(GX, GZ))
      .div(GN * GS)
      .add(0.5 / GN),
  ).level(0)
  const near = texture(
    S.tex.arena,
    xz
      .sub(vec2(AX, AZ))
      .div(AS)
      .add(0.5)
      .div(vec2(NX + 1, NZ + 1)),
  ).level(0)
  return mix(far, near, inside)
}
export function setBiome(id, posts = [], g = ground) {
  const [a, b, c, d, k, w, silt, s, f, e, l] = looks[id]
  soil.value.set(...a)
  leaf.value.set(...b)
  skyTint.value.set(...c)
  slab.value.set(...d)
  wear.value = k
  damp.value = w
  shoal.value = silt
  sand.value = s
  cold.value = f
  scorch.value = e
  sward.value = l
  tide.value = id === 9 ? -20.6 : waterLevel
  veil.value = +(id > 5)
  survey(id, posts)
  chart()
  if (g) drape(id, g)
}
export function trampleNode(p) {
  // 0 = grass, 1 = churned mud
  const n = noise(p.xz.mul(0.0095)).r,
    m = noise(p.xz.mul(0.041)).toVar()
  const field = smoothstep(420, 150, p.z)
    .mul(smoothstep(-20, 0, p.z.add(24)))
    .mul(smoothstep(430, 300, abs(p.x)))
  const road = smoothstep(11, 3.5, abs(p.x.sub(sin(p.z.mul(0.012)).mul(6))).add(m.r.mul(4)))
  return clamp(
    max(field.mul(0.85).add(wear).add(n.sub(0.5).mul(1.5)).add(m.r.sub(0.5).mul(0.9)), road).add(
      smoothstep(-2, -12, p.z).mul(smoothstep(395, 385, abs(p.x))),
    ),
    0,
    1,
  )
}
export function terrainMaterial() {
  const nA = attribute('nrm', 'vec4'),
    N1 = varying(nA.xyz),
    hollow = varying(nA.w),
    info = varying(attribute('cover', 'vec4')),
    P = varying(positionLocal)
  const frag = () => {
    const N0 = normalize(N1).toVar()
    const D = length(P.sub(cameraPosition)).toVar()
    const m1 = noise(P.xz.mul(0.071)).toVar(),
      m2 = noise(P.zx.mul(0.013).add(0.37)).toVar(),
      fine = noise(P.xz.mul(0.55)).toVar()
    const earth = info.x.mul(m1.g.mul(0.5).add(0.72)).toVar()
    const tr = max(trampleNode(P).mul(float(1).sub(info.x.mul(0.2))), earth).toVar()
    const up = vec3(0, 1, 0)
    const g = layered(P, up, 2, 1 / 2.3, { bump: 0.9 }),
      e = layered(P, up, 1, 1 / 3.1, { bump: 1.4 }),
      s = layered(P, up, 7, 1 / 1.7, { bump: 1.3 })
    const ef = texture(S.tex.c, P.xz.mul(1 / 17)).depth(1).rgb
    let grass = g.a
      .mul(mix(vec3(0.7, 0.62, 0.44), vec3(1.05, 0.98, 0.8), m1.r))
      .mul(mix(vec3(0.72, 0.8, 0.62), vec3(1.12, 1.0, 0.86), m2.r))
      .mul(0.8)
      .mul(leaf)
    let mud = mix(e.a, ef, 0.35)
      .mul(mix(vec3(0.46, 0.42, 0.37), vec3(0.86, 0.8, 0.7), m1.r))
      .mul(mix(0.72, 1.12, fine.r))
    const rut = noise(vec2(P.x.mul(0.34), P.z.mul(0.035))).r
    // Pairs of winding wheel tracks, broken up by gravel and hoof prints.
    const track = abs(
      P.x
        .sub(sin(P.z.mul(0.012)).mul(6))
        .add(sin(P.z.mul(0.15)).mul(0.32))
        .add(fine.g.sub(0.5).mul(0.19)),
    )
    const wheel = smoothstep(0.21, 0.045, abs(track.sub(0.91)))
      .mul(smoothstep(0.24, 0.57, m1.r))
      .mul(smoothstep(48, 18, D))
      .toVar()
    mud = mud
      .mul(mix(0.7, 1.08, smoothstep(0.3, 0.65, rut)))
      .mul(soil)
      .mul(float(1).sub(wheel.mul(0.48)))
    // Fresh cuts show compacted beds, roots and pale seams of clay.
    const cut = smoothstep(0.965, 0.87, N0.y).toVar()
    const seam = noise(vec2(P.x.add(P.z).mul(0.037), P.y.mul(0.43).add(m1.r.mul(0.12)))).r
    mud = mud.mul(mix(1, seam.mul(0.95).add(0.62), cut))
    const k = smoothstep(
      0.38,
      0.62,
      tr
        .add(cut.mul(0.42))
        .add(g.a.g.sub(0.35).mul(-0.55))
        .add(fine.b.sub(0.5).mul(0.25)),
    ).toVar()
    let a = mix(grass, mud, k).toVar()
    const peb = smoothstep(0.74, 0.9, m1.g.mul(0.5).add(fine.g.mul(0.5)))
      .mul(k)
      .mul(0.55)
      .toVar()
    a.assign(mix(a, s.a.mul(vec3(0.21, 0.19, 0.165)), peb))
    // farmland pattern beyond the battlefield
    const cell = floor(vec2(P.x.div(118).add(P.z.div(640)), P.z.div(84))),
      ch = fract(sin(dot(cell, vec2(12.98, 78.23))).mul(43758.5))
    const farm = smoothstep(470, 640, length(P.xz.sub(vec2(0, 40))))
    a.assign(
      mix(
        a,
        mix(
          vec3(0.17, 0.14, 0.085),
          mix(vec3(0.105, 0.115, 0.06), vec3(0.24, 0.195, 0.11), fract(ch.mul(7.3))),
          ch,
        ).mul(mix(0.75, 1.15, m2.r)),
        farm.mul(0.8),
      ),
    )
    // Silt collects in the lowest parts of the relief, next to standing water.
    const shallow = smoothstep(0.34, -0.12, P.y.sub(tide).add(m1.r.sub(0.5).mul(0.2)))
      .mul(step(-2, tide))
      .mul(shoal.mul(0.4).add(0.6))
      .mul(step(0.1, damp))
    const wet = smoothstep(
      0.62,
      0.8,
      m1.r.mul(0.55).add(m2.r.mul(0.45)).add(rut.sub(0.5).mul(-0.22)).sub(fine.r.sub(0.5).mul(0.07)),
    )
      .mul(k)
      .mul(damp)
      .max(info.y)
      .max(shallow)
      .min(1)
      .mul(smoothstep(500, 300, D))
      .mul(smoothstep(-14, -2, P.z).mul(0.85).add(0.15))
      .mul(float(1).sub(cold))
      .toVar()
    const pud = smoothstep(0.955, 1.0, wet).mul(smoothstep(0.93, 0.99, N0.y)).mul(0.55).toVar()
    a.assign(a.mul(mix(1, 0.52, wet)))
    const r = mix(mix(0.92, 0.78, k), 0.42, wet).toVar()
    r.assign(mix(r, 0.24, pud))
    const nm = normalize(mix(mix(g.n, e.n, k), s.n, peb))
    const fl = smoothstep(180, 20, D).toVar()
    const n = normalize(
      mix(N0, normalize(nm.add(N0).sub(up)), fl.mul(float(1).sub(pud)).mul(0.95).add(0.05)),
    ).toVar()
    const glow = vec3(0).toVar()

    // --- wind-blown sand: soft ripples run across the dune, coarser on its back
    const dune = sand
      .mul(float(1).sub(earth.mul(0.8)))
      .mul(smoothstep(520, 300, D).mul(0.4).add(0.6))
      .toVar()
    const wave = P.x.mul(2.7).add(P.z.mul(6.4)).add(m1.r.mul(13)).add(m2.g.mul(21)).toVar()
    const ripple = smoothstep(36, 7, D).mul(smoothstep(0.8, 0.95, N0.y)).mul(dune).toVar()
    const grain = mix(vec3(0.43, 0.27, 0.135), vec3(0.6, 0.41, 0.22), m2.r.mul(0.6).add(m1.b.mul(0.4)))
      .mul(fine.r.mul(0.24).add(0.87))
      .mul(sin(wave).mul(ripple).mul(0.13).add(1))
    a.assign(mix(a, grain, dune.mul(0.93)))
    n.assign(normalize(mix(n, normalize(N0.add(vec3(0.39, 0, 0.92).mul(cos(wave).mul(ripple).mul(0.24)))), dune)))
    r.assign(mix(r, 0.95, dune))

    // --- packed snow, worn through on the road, and a river locked under ice
    const ice = cold.mul(smoothstep(0.32, 0.7, info.y.add(m1.r.sub(0.5).mul(0.42)))).toVar()
    const drift = noise(vec2(P.x.mul(0.31).add(P.z.mul(0.09)), P.z.mul(0.062))).toVar()
    const pack = cold
      .mul(float(1).sub(smoothstep(0.36, 0.78, earth.add(fine.g.sub(0.5).mul(0.7)).add(cut.mul(0.35)))))
      .mul(smoothstep(0.7, 0.86, N0.y.add(drift.g.mul(0.1))))
      .toVar()
    const white = mix(vec3(0.55, 0.63, 0.76), vec3(0.8, 0.83, 0.87), drift.r)
      .mul(fine.r.mul(0.11).add(0.92))
      .mul(float(1).sub(wheel.mul(0.4)))
    a.assign(mix(a, white, pack))
    const lean = vec3(drift.r.sub(0.5), 0, drift.g.sub(0.5)).mul(0.5).add(vec3(fine.r.sub(0.5), 0, fine.g.sub(0.5)).mul(0.2))
    n.assign(normalize(mix(n, normalize(N0.add(lean.mul(fl))), pack)))
    r.assign(mix(r, 0.82, pack))
    const vein = smoothstep(0.028, 0.002, abs(m1.r.sub(0.5)))
      .max(smoothstep(0.02, 0.002, abs(fine.r.sub(0.5))).mul(0.45))
      .toVar()
    const frozen = mix(vec3(0.035, 0.078, 0.092), vec3(0.13, 0.22, 0.25), m2.g.mul(0.7).add(m1.g.mul(0.3)))
      .add(vec3(0.36, 0.45, 0.5).mul(vein.mul(0.55)))
      .toVar()
    const dusted = smoothstep(0.5, 0.72, drift.g.mul(0.6).add(fine.r.mul(0.4))).mul(0.7).toVar()
    a.assign(mix(a, mix(frozen, vec3(0.68, 0.74, 0.8), dusted), ice))
    n.assign(normalize(mix(n, normalize(up.add(lean.mul(0.12))), ice.mul(float(1).sub(dusted.mul(0.6))))))
    r.assign(mix(r, mix(0.14, 0.7, dusted), ice))

    // --- rammed pavement: staggered slabs with worn arrises and open joints
    const laid = smoothstep(0.24, 0.6, info.z.add(fine.g.sub(0.5).mul(0.5)))
      .mul(float(1).sub(pack.mul(0.62)))
      .mul(float(1).sub(dune.mul(0.36)))
      .toVar()
    const row = floor(P.z.div(0.94)),
      px = vec2(P.x.div(1.42).add(fract(row.mul(0.5)).mul(1)), P.z.div(0.94)).toVar(),
      pi = floor(px),
      pf = abs(fract(px).sub(0.5)).toVar(),
      ph = fract(sin(dot(pi, vec2(12.98, 78.23))).mul(43758.5)).toVar()
    const joint = max(
      smoothstep(0.468, 0.494, pf.x.add(fine.b.sub(0.5).mul(0.02))),
      smoothstep(0.452, 0.488, pf.y.add(fine.b.sub(0.5).mul(0.03))),
    )
      .mul(smoothstep(0.8, 0.2, fwidth(px.y)))
      .toVar()
    const stone = slab
      .mul(mix(0.68, 1.24, ph))
      .mul(s.a.g.mul(1.7).add(0.42))
      .mul(mix(0.8, 1.12, m1.r))
      .mul(float(1).sub(joint.mul(0.74)))
    a.assign(mix(a, stone, laid))
    n.assign(
      normalize(
        mix(n, normalize(s.n.add(N0).sub(up).add(vec3(ph.sub(0.5), 0, fract(ph.mul(7.1)).sub(0.5)).mul(0.08))), laid),
      ),
    )
    r.assign(mix(r, mix(0.58, 0.86, s.r), laid))

    // --- burnt earth: soot, pale ash and a few seams that still smoulder
    const burn = scorch.mul(smoothstep(0.47, 0.69, m2.r.mul(0.52).add(m1.g.mul(0.48)).add(fine.r.sub(0.5).mul(0.16)))).toVar()
    a.assign(mix(a, mix(vec3(0.021, 0.018, 0.016), vec3(0.24, 0.225, 0.21), smoothstep(0.62, 0.93, fine.g)), burn.mul(0.86)))
    glow.addAssign(
      vec3(2.6, 0.46, 0.045)
        .mul(smoothstep(0.022, 0.003, abs(fine.r.sub(0.52))))
        .mul(smoothstep(0.55, 0.95, burn))
        .mul(smoothstep(46, 12, D))
        .mul(sin(U.time.mul(2.3).add(m1.r.mul(37))).mul(0.32).add(0.68)),
    )
    const grassAO = mix(mix(0.55, 1, g.a.g.mul(2)), 1, max(k, max(dune, pack)))
    const sh = sunShade(P, N0, { push: 0.05 })
    const c = shade({ p: P, n, a, r, ao: grassAO.mul(hollow.max(0.2)), sh }).toVar()
    // Light carried through the crust of snow, and glints on facing crystals.
    const facing = max(dot(N0, U.sun), 0)
    c.addAssign(vec3(0.09, 0.15, 0.24).mul(U.amb).mul(pack).mul(float(1).sub(facing.mul(sh)).mul(0.62)))
    c.addAssign(
      U.sunCol
        .mul(pow(noise(P.xz.mul(1.93)).b, 24).mul(26))
        .mul(pack.max(dune.mul(0.2)))
        .mul(sh)
        .mul(smoothstep(20, 3, D)),
    )
    c.addAssign(glow)
    return finish(c, P)
  }
  return mat(clip(positionLocal), frag)
}
export function farHills() {
  // ring of eroded ridges 2.6-9 km out
  const NA = 900,
    NR = 44,
    p = [],
    n = [],
    id = []
  const H = (x, z) => {
    const d = Math.hypot(x, z)
    let f = 0,
      a = 0.5,
      q = 1 / 1500
    for (let i = 0; i < 6; i++) {
      const v = 1 - Math.abs(vn(x * q + 40, z * q + 40, 20 + i) * 2 - 1)
      f += a * v * v
      a *= 0.48
      q *= 2.07
    }
    const an = Math.atan2(z, x)
    const mask = 0.45 + 0.75 * fbm(Math.cos(an) * 2.2 + 5, Math.sin(an) * 2.2 + 5, 33, 3)
    return Math.pow(f, 1.25) * 760 * mask * sst(2300, 5200, d) * (1 - 0.35 * sst(6500, 9000, d)) - 20
  }
  for (let j = 0; j <= NR; j++)
    for (let i = 0; i <= NA; i++) {
      const t = (i / NA) * 2 * PI,
        R = 2350 + 6600 * Math.pow(j / NR, 1.25),
        x = Math.cos(t) * R,
        z = Math.sin(t) * R,
        e = 45
      const nx = H(x - e, z) - H(x + e, z),
        nz = H(x, z - e) - H(x, z + e),
        l = Math.hypot(nx, 2 * e, nz)
      p.push(x, H(x, z), z)
      n.push(nx / l, (2 * e) / l, nz / l)
      if (i < NA && j < NR) {
        const q = j * (NA + 1) + i
        id.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1)
      }
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.setAttribute('nr', new THREE.Float32BufferAttribute(n, 3))
  g.setIndex(id)
  const P = varying(positionLocal),
    N = normalize(varying(attribute('nr', 'vec3')))
  const t = noise(P.xz.mul(0.0011)),
    t2 = noise(P.xz.mul(0.006))
  const a = mix(
    vec3(0.085, 0.085, 0.055),
    vec3(0.21, 0.18, 0.135),
    smoothstep(0.3, 0.75, t.r.add(t2.r.sub(0.5).mul(0.6))),
  ).mul(mix(0.6, 1.1, t2.g))
  const n2 = normalize(N.add(vec3(t2.r.sub(0.5), 0, t2.b.sub(0.5)).mul(0.9)))
  const c = shade({ p: P, n: n2, a, r: float(0.95), sh: float(1), spec: 0 }) // thicker air far out, thinner on the crests
  const d = P.sub(cameraPosition),
    L = length(d)
  const cc = air(c, cameraPosition.add(d.mul(0.6)))
  return mesh(g, mat(clip(positionLocal), vec4(cc, L), { side: THREE.DoubleSide }))
}
export function skyDome() {
  const g = new THREE.SphereGeometry(1, 48, 32)
  const dir = varying(positionLocal)
  const p = cameraPosition.add(positionLocal.mul(9500))
  const cp = clip(p),
    d = normalize(dir)
  // A tinted sky still has to meet the land in the colour of the air between them.
  const seam = horizonAir(d)
    .mul(vec3(1).sub(skyTint))
    .mul(smoothstep(0.16, 0, d.y))
    .mul(veil)
  return mesh(
    g,
    mat(vec4(cp.xy, cp.w.mul(0.99999), cp.w), vec4(skyShade(d).mul(skyTint).add(seam), 9000), {
      side: THREE.BackSide,
      depthWrite: false,
    }),
    50,
  )
}
// ---------------------------------------------------------------- grass: a patch of tufts that wraps around the camera
export function grass(count) {
  const V = [],
    W = []
  const r = rng(3)
  for (let b = 0; b < 7; b++) {
    const a = r() * 6.28,
      l = 0.55 + 0.5 * r(),
      bx = (r() - 0.5) * 0.22,
      bz = (r() - 0.5) * 0.22,
      ln = 0.25 + 0.4 * r(),
      c = Math.cos(a),
      s = Math.sin(a),
      w = 0.009
    const q = (k, sd) => [
      bx + c * ln * k * k * l + -s * w * sd * (1 - k * 0.8),
      l * k * (1 - 0.25 * k),
      bz + s * ln * k * k * l + c * w * sd * (1 - k * 0.8),
      k,
    ]
    const a0 = q(0, -1),
      a1 = q(0, 1),
      b0 = q(0.55, -1),
      b1 = q(0.55, 1),
      c0 = q(1, 0)
    for (const v of [a0, a1, b1, a0, b1, b0, b0, b1, c0]) {
      V.push(v[0], v[1], v[2])
      W.push(v[3], hash(b, 9))
    }
  }
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3))
  g.setAttribute('gk', new THREE.Float32BufferAttribute(W, 2))
  const I = new Float32Array(count * 4)
  const R = S.tier.name == 'phone' ? 30 : 46
  for (let i = 0; i < count; i++) I.set([r() * 2 * R, r() * 2 * R, r(), r()], i * 4)
  g.setAttribute('gi', new THREE.InstancedBufferAttribute(I, 4))
  g.instanceCount = count
  const gi = attribute('gi', 'vec4'),
    gk = attribute('gk', 'vec2')
  const cx = cameraPosition.x,
    cz = cameraPosition.z
  const wx = fract(
      gi.x
        .sub(cx)
        .add(R)
        .div(2 * R),
    )
      .mul(2 * R)
      .add(cx)
      .sub(R),
    wz = fract(
      gi.y
        .sub(cz)
        .add(R)
        .div(2 * R),
    )
      .mul(2 * R)
      .add(cz)
      .sub(R)
  const at = relief(vec2(wx, wz)).toVar()
  const base = vec3(wx, at.r, wz)
  const d = length(base.xz.sub(cameraPosition.xz))
  const tr = trampleNode(base)
  const clump = noise(base.xz.mul(0.06)).r
  const keep = smoothstep(0.62, 0.3, tr.add(gi.w.sub(0.5).mul(0.5)))
    .mul(smoothstep(R, R * 0.72, d))
    .mul(step(1.5, d))
    .mul(step(1, wz))
    .mul(smoothstep(0, -2, at.g))
    .mul(smoothstep(0.62, 0.2, at.b.add(gi.z.mul(0.24))))
    .mul(smoothstep(0.42, 0.12, at.a))
    .mul(smoothstep(0.02, 0.16, at.r.sub(tide)))
  const sc = keep
    .mul(mix(0.55, 1.25, gi.z))
    .mul(mix(0.6, 1.35, clump))
    .mul(0.62)
    .mul(sward)
  const an = gi.w.mul(40)
  const lp = positionLocal
  const x = lp.x.mul(cos(an)).sub(lp.z.mul(sin(an))),
    z = lp.x.mul(sin(an)).add(lp.z.mul(cos(an)))
  const gust = sin(U.time.mul(2.2).add(wx.mul(0.35)).add(wz.mul(0.22)))
    .mul(0.1)
    .add(sin(U.time.mul(5.1).add(gi.z.mul(20))).mul(0.035))
    .add(0.1)
  const p = base.add(vec3(x.add(gust.mul(gk.x).mul(gk.x)), lp.y, z).mul(sc))
  const P = varying(p),
    k = varying(gk),
    ii = varying(gi)
  const n = normalize(vec3(sin(an).mul(0.3), 1, cos(an).mul(0.3)))
  const a = mix(vec3(0.12, 0.1, 0.05), mix(vec3(0.42, 0.34, 0.19), vec3(0.3, 0.27, 0.13), ii.z), k.x).mul(
    mix(0.8, 1.15, k.y).mul(leaf),
  )
  const sh = sunShade(P, vec3(0, 1, 0), { taps: 1 })
  const L = shade({ p: P, n: varying(n), a, r: float(0.75), ao: mix(0.35, 1, k.x), sh, spec: 0.35 })
  const back = max(dot(normalize(P.sub(cameraPosition)), U.sun), 0)
  const c = L.add(U.sunCol.mul(sh).mul(a).mul(pow(back, 4).mul(0.4).add(0.06)).mul(k.x))
  return mesh(g, mat(clip(p), finish(c, P), { side: THREE.DoubleSide }))
}
// ---------------------------------------------------------------- bare winter trees + stones, merged
export function trees() {
  const M = new Mesher(),
    r = rng(41)
  const tree = (x, z, h) => {
    const y = height(x, z)
    const grow = (p, d, l, R, lev) => {
      const q = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]
      const m = [
        (p[0] + q[0]) / 2 + (r() - 0.5) * l * 0.12,
        (p[1] + q[1]) / 2,
        (p[2] + q[2]) / 2 + (r() - 0.5) * l * 0.12,
      ]
      const g = 0.55 + 0.3 * r()
      M.set('wood', [g * 0.75, g * 0.68, g * 0.6])
      const sg = lev == 0 ? 7 : lev < 2 ? 5 : 3
      M.rod(p, m, R, R * 0.85, sg)
      M.rod(m, q, R * 0.85, R * 0.66, sg)
      if (lev >= 4) return
      const n = lev == 0 ? 4 : lev < 3 ? 3 : 2
      for (let i = 0; i < n; i++) {
        const a = r() * 6.28,
          sp = 0.45 + 0.5 * r(),
          u = [d[0] + Math.cos(a) * sp, d[1] * 0.9 + 0.18 + (r() - 0.4) * 0.3, d[2] + Math.sin(a) * sp],
          L = Math.hypot(...u)
        const from =
          i == 0
            ? q
            : [
                lerp(p[0], q[0], 0.55 + 0.45 * r()),
                lerp(p[1], q[1], 0.55 + 0.45 * r()),
                lerp(p[2], q[2], 0.55 + 0.45 * r()),
              ]
        grow(
          i == 0 ? q : m[1] > 0 && r() < 0.5 ? m : q,
          u.map((k) => k / L),
          l * (0.6 + 0.2 * r()),
          R * 0.56,
          lev + 1,
        )
      }
    }
    grow([x, y - 0.3, z], [(r() - 0.5) * 0.12, 1, (r() - 0.5) * 0.12], h * 0.3, h * 0.024, 0)
  }
  const near = S.tier.name == 'phone' ? 14 : 26
  for (let i = 0; i < near; i++) {
    const s = i % 2 ? 1 : -1
    tree(s * (215 + r() * 230), 150 + r() * 300, 8 + r() * 6)
  }
  for (let i = 0; i < (S.tier.name == 'phone' ? 12 : 34); i++) {
    tree((r() - 0.5) * 720, -286 - r() * 180, 8 + r() * 6)
  }
  for (const [x, z, h] of [
    [-46, 330, 11],
    [-88, 352, 13],
    [70, 366, 10],
    [128, 338, 12],
  ])
    tree(x, z, h)
  for (let i = 0; i < 500; i++) {
    const x = (r() - 0.5) * 760,
      z = 8 + r() * 420,
      s = 0.1 + 0.45 * Math.pow(r(), 4),
      y = height(x, z)
    const g = 0.6 + 0.5 * r()
    // Every chapter lays its own stones over the composed relief.
    if (Math.abs(x) < 70 && z < 162) {
      r(), r(), r()
      continue
    }
    M.set('stone', [g, g * 0.98, g * 0.93])
    M.at(x, y + s * 0.15, z, r() * 6, r() * 0.6, r() * 0.6)
    M.box(0, 0, 0, s * 2.2, s * 1.1, s * 1.6, { taper: [s * 0.45, s * 0.35] })
  }
  M.at()
  return M
}
