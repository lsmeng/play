// v5: what the fighting throws up and leaves behind on Hulao (map 0). Blood soaks into the soil and feet scrape it (a map the
// ground shader reads), blows raise armour sparks, droplets, clods and dust. Drawn through the sprite and streak pools of fx.js.
import { THREE, S, rng, clamp01 } from './lib.js'

// ---- stain map over the field: R blood, G scraped earth
const W = 512, H = 704, X0 = -44, Z0 = 4, SX = 88, SZ = 121, px = new Uint8Array(W * H * 2)
export const stains = new THREE.DataTexture(px, W, H, THREE.RGFormat)
stains.minFilter = stains.magFilter = THREE.LinearFilter
stains.generateMipmaps = false
stains.needsUpdate = true
export const field = [X0, Z0, SX, SZ]
const lump = new Float32Array(4096), rl = rng(5)
for (let i = 0; i < 4096; i++) lump[i] = rl()
// An uneven oval, long axis along (dx, dz).
function splat(x, z, r, long, dx, dz, k, ch) {
  const l = Math.hypot(dx, dz) || 1, c = dx / l, s = dz / l, R = r * long, sx = W / SX, sz = H / SZ, cx = (x - X0) * sx, cz = (z - Z0) * sz
  const i0 = Math.max(0, Math.floor(cx - R * sx)), i1 = Math.min(W - 1, Math.ceil(cx + R * sx)), j0 = Math.max(0, Math.floor(cz - R * sz)), j1 = Math.min(H - 1, Math.ceil(cz + R * sz))
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const u = (i + 0.5 - cx) / sx, v = (j + 0.5 - cz) / sz, a = (u * c + v * s) / R, b = (v * c - u * s) / r, d = Math.sqrt(a * a + b * b) + (lump[((i * 57 + j * 131) >>> 0) & 4095] - 0.5) * 0.5
    if (d >= 1) continue
    const o = (j * W + i) * 2 + ch, w = (1 - d) * (1 - d * 0.4) * k * 255
    px[o] = Math.min(255, px[o] + w)
  }
  soiled = true
}
let soiled = false, since = 0, battle = null
const puffs = []
const puff = (o) => puffs.length < 300 && puffs.push({ age: 0, spin: Math.random() * 6.28, f: Math.random() * 8, vx: 0, vy: 0, vz: 0, drag: 2.2, fall: 0, ...o })
export const SOIL = [0.17, 0.182, 0.19] // cool grey: the sunset turns it to loess
const BLOOD = [0.1, 0.0085, 0.006]
export const dust = (x, y, z, s, a, life, vx = 0, vz = 0, vy = 0.35, lit = 1) => { const k = (0.82 + 0.36 * Math.random()) * lit; puff({ x, y: y + s * 0.4, z, s0: s, s1: s * 3.1, a, life, vx, vz, vy, f: Math.random() * 60, c: SOIL.map((v) => v * k), kind: 3 }) }

export const palette = { coal: [3.8, 1.25, 0.24], ice: [1.5, 1.34, 1.1], spark: [7, 4.3, 1.45] }

// slow motion after a blow that fells a crowd
let slow = 0
export const pace = (dt) => { if (slow <= 0) return 1; slow -= dt; return 0.22 + 0.78 * clamp01(1 - slow / 0.2) }

// the ground heaves outward in a ring: low rolling dust with a ragged crest, clods thrown over it, sparks skimming the soil
function wave(fx, g, x, y, z, r0, v, m, a0) {
  const R = Math.random, n = (k) => (R() - 0.5) * k, cx = -Math.sin(g.p.yaw), cz = Math.cos(g.p.yaw) // towards the lens
  for (let i = 0; i < m; i++) {
    const a = ((i + R() * 0.8) / m) * 6.283, s = Math.sin(a), c = Math.cos(a), hi = i % 3 === 0, w = v * (0.72 + 0.5 * R()) * (hi ? 0.72 : 1)
    dust(x + s * r0, y, z + c * r0, hi ? 0.8 + 0.5 * R() : 0.6 + 0.4 * R(), a0 * (0.75 + 0.4 * R()) * (s * cx + c * cz > 0.35 ? 0.3 : 1), 0.9 + 0.7 * R(), s * w, c * w, hi ? 4 + 2.6 * R() : 0.8, 1.5)
  }
  for (let i = 0; i < m * 1.5; i++) {
    const a = R() * 6.283, w = v * (0.3 + 0.5 * R()), s = Math.sin(a), c = Math.cos(a)
    fx.ash.push({ x: x + s * r0, y: y + 0.1, z: z + c * r0, vx: s * w, vy: 3 + 6.5 * R(), vz: c * w, life: 0.4 + 0.5 * R(), c: [-1, 0, 0], size: 0.014 + R() * R() * 0.07 })
    if (i % 2) fx.ash.push({ x: x + s * r0, y: y + 0.25 + 0.5 * R(), z: z + c * r0, vx: s * w * 1.6 + n(3), vy: 0.8 + 3 * R(), vz: c * w * 1.6 + n(3), life: 0.14 + R() * 0.3, c: i % 4 === 1 ? palette.spark : palette.coal, size: 0.005 + R() * 0.01 })
  }
  for (let i = 0; i < 9; i++) { const a = R() * 6.283, s = Math.sin(a), c = Math.cos(a), q = r0 + 1 + 2.5 * R(); splat(x + s * q, z + c * q, 0.2 + 0.2 * R(), 3.2, s, c, 0.3, 1) }
}
export function event(fx, e, y, g) {
  const R = Math.random, { x, z } = e, n = (k) => (R() - 0.5) * k
  const drop = (h, vx, vy, vz, life, size) => fx.ash.push({ x: x + n(0.3), y: y + h, z: z + n(0.3), vx, vy, vz, life, c: [-1, 0, 0], size })
  if (e.type === 'blood') {
    const dx = e.dx || 0, dz = e.dz || 0, k = Math.min(3, e.k || 1), hard = k > 1
    // steel on iron, thrown on past the man
    for (let i = 0, m = 2 + ((R() * 3) | 0) + (hard ? 2 : 0); i < m; i++) fx.ash.push({ x: x + n(0.3), y: y + 0.95 + R() * 0.55, z: z + n(0.3), vx: dx * (3 + 8 * R()) + n(7), vy: 1 + R() * 5.5, vz: dz * (3 + 8 * R()) + n(7), life: 0.07 + R() * 0.2, c: i % 2 ? palette.spark : palette.coal, size: 0.005 + R() * 0.009 })
    for (let i = 0, m = hard ? 6 : 3; i < m; i++) drop(0.8 + R() * 0.6, dx * (1.5 + 4 * R()) + n(3), 1 + R() * 3.4, dz * (1.5 + 4 * R()) + n(3), 0.24 + R() * 0.3, 0.008 + R() * 0.017)
    if (R() < 0.6) puff({ x: x + n(0.2), y: y + 1.1 + n(0.4), z: z + n(0.2), vx: dx * (1.6 + k), vz: dz * (1.6 + k), vy: 0.7, fall: 2.2, s0: 0.14, s1: 0.5 + 0.12 * k, a: 0.7, life: 0.3 + R() * 0.18, f: R() * 60, c: BLOOD, kind: 3 })
    splat(x + dx * (0.4 + R()), z + dz * (0.4 + R()), 0.14 + R() * 0.2, 1.5 + R(), dx, dz, 0.5, 0)
    if (hard) dust(x, y, z, 0.5, 0.3, 0.8 + R() * 0.5, dx * 2.2, dz * 2.2)
    splat(x, z, 0.3, 2, dx, dz, 0.12, 1)
  } else if (e.type === 'dust') {
    // a body comes down
    const k = clamp01((e.impact - 4) / 9)
    for (let i = 0; i < 3 + 3 * k; i++) { const a = R() * 6.283, v = 0.9 + 1.7 * R(); dust(x + n(0.6), y, z + n(0.6), 0.5 + 0.36 * R(), 0.24 + 0.1 * k, 1 + 0.9 * R(), Math.sin(a) * v, Math.cos(a) * v, 0.5) }
    for (let i = 0; i < 5; i++) drop(0.05, n(4.4), 1.6 + R() * 2.6, n(4.4), 0.24 + R() * 0.22, 0.01 + R() * 0.02)
    splat(x, z, 0.42 + 0.2 * R(), 1.8, n(2), n(2), 0.34, 1); splat(x + n(0.5), z + n(0.5), 0.2 + 0.22 * R(), 1.3, n(2), n(2), 0.55, 0)
  } else if (e.type === 'cut') {
    if (e.count >= (e.ult ? 14 : 7) && (e.heavy || e.ult) && slow <= 0) slow = e.ult ? 0.5 : 0.34
    if (e.heavy || e.ult) {
      // the blade drags a curtain of loose earth along its arc
      const f = e.angle || 0, half = Math.acos(Math.max(-1, e.arc ?? 0)), m = e.ult ? 0 : 12
      for (let i = 0; i < m; i++) { const a = f + (i / (m - 1) - 0.5) * 2 * half, r = e.r * (0.5 + 0.35 * R()), sx = Math.sin(a), sz = -Math.cos(a); dust(x + sx * r, y, z + sz * r, 0.5 + 0.3 * R(), 0.21, 1 + 0.7 * R(), sx * 2.4 + n(1), sz * 2.4 + n(1), 0.55); if (i % 2) splat(x + sx * r, z + sz * r, 0.24, 2.4, sz, -sx, 0.24, 1) }
      if (e.ult) wave(fx, g, x, y, z, Math.min(9, e.r) * 0.38, 17, 36, 0.4)
    }
  } else if (e.type === 'ult') {
    wave(fx, g, x, y, z, 1.6, 10, 18, 0.26)
    splat(x, z, 2.2, 1, 1, 0, 0.6, 1)
  } else if (e.type === 'slam' || e.type === 'impact') {
    const r = Math.min(9, e.r || 5)
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 + n(0.3), sx = Math.sin(a), sz = Math.cos(a), q = r * (0.25 + 0.3 * R()); dust(x + sx * q, y, z + sz * q, 0.75 + 0.5 * R(), 0.34, 1.2 + 0.8 * R(), sx * 5, sz * 5, 0.8) }
    for (let i = 0; i < 34; i++) { const a = R() * 6.283, v = 3 + 6 * R(); drop(0.1, Math.sin(a) * v, 3 + R() * 6, Math.cos(a) * v, 0.4 + R() * 0.45, 0.014 + R() * 0.034) }
    splat(x, z, r * 0.42, 1, 1, 0, 0.75, 1)
  } else if (e.type === 'guard' || e.type === 'bossHit' || e.type === 'perfect') {
    for (let i = 0; i < 14; i++) fx.ash.push({ x, y: y + 1.1 + R() * 0.5, z, vx: n(15), vy: R() * 8, vz: n(15), life: 0.08 + R() * 0.26, c: palette.spark, size: 0.006 + R() * 0.012 })
  }
}

// every frame: feet of moving men, puffs, and the stain upload (at most five times a second)
export function step(fx, g, cam, dt, sp, groundY) {
  if (battle !== g) { battle = g; px.fill(0); puffs.length = 0; slow = 0; soiled = true }
  const R = Math.random, men = g.men
  for (let i = 0, m = Math.min(5, 90 * dt); i < m && men.length; i++) {
    const q = men[(R() * men.length) | 0]
    if (!(q.hp > 0) || q.y > 0) continue
    const d = Math.hypot(q.x - cam.position.x, q.z - cam.position.z), v = Math.hypot(q.vx || 0, q.vz || 0)
    if (d < 4 || d > 62) continue
    if (v > 0.5 || R() < 0.22) dust(q.x + R() - 0.5, groundY(q.x, q.z), q.z + R() - 0.5, 0.4 + d * 0.012, 0.13, 1.8 + R() * 1.6, (R() - 0.3) * 0.6, (R() - 0.5) * 0.5, 0.22)
  }
  for (const q of puffs) {
    q.age += dt
    const u = q.age / q.life
    if (u >= 1) continue
    const k = Math.exp(-q.drag * dt)
    q.vx *= k; q.vz *= k; q.vy = q.vy * k - q.fall * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt
    sp.add(q.x, q.y, q.z, q.s0 + (q.s1 - q.s0) * (1 - (1 - u) * (1 - u)), q.kind === 3 ? q.f : q.f + u * 46, q.spin + u * 0.5, q.a * clamp01((Math.hypot(q.x - cam.position.x, q.y - cam.position.y, q.z - cam.position.z) - 0.9) / 2.6) * Math.min(1, u * 9) * (1 - u) ** 1.3, q.kind, q.c[0], q.c[1], q.c[2], 0)
  }
  let w = 0
  for (const q of puffs) if (q.age < q.life) puffs[w++] = q
  puffs.length = w
  since += dt
  if (soiled && since > 0.2) { soiled = false; since = 0; stains.needsUpdate = true }
}
