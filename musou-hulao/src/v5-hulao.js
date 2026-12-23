// v5: Hulao pass (map 0). Computed dusk, ground dust, far ridges, the new gate, and what of the old scene is switched off.
import { THREE, T, S, U, tex, pixels, clip, mat, mesh, noise, horizonAir, shade, sst } from './lib.js'
import { load as loadGate, gateway, timbers, FIRES } from './v5-gate.js'
import { load as loadGround, material as soil, grass, stones } from './v5-ground.js'
import { load as loadFlora, flora } from './v5-flora.js'
const { attribute, cameraPosition, positionLocal, varying, normalize, texture, atan, acos, dot, exp, float, length, mix, smoothstep, vec2, vec3, vec4 } = T

export const dusk = { fog: null, sh: null }
let sheet
export async function load() {
  const A = 'assets/v5/dusk'
  const [m, c, f] = await Promise.all([fetch(A + '.json').then((r) => r.json()), tex(A + '_c.webp', { clampT: true, mip: false }), pixels(A + '_fog.webp'), loadGate(), loadGround(), loadFlora()])
  // The surface shaders carry the cap of the old fog sheet, so store ours in the same units.
  const k = Math.sqrt(m.fogcap / S.sky.fogcap)
  dusk.fog = f.d.map((v, i) => (i % 4 === 3 ? 255 : Math.min(255, v * k)))
  dusk.sh = m.sh
  dusk.cap = m.cap
  dusk.glow = m.sun
  sheet = c
}

// ---- look: uniforms shared by every surface
const old = {}
const parts = []
export function look(on) {
  const set = (u, v) => (u.value.isVector3 ? u.value.set(...v) : (u.value = v))
  for (const [k, v] of Object.entries({ airTint: [1, 1, 1], lobe: 0.16, ambTint: [0.87, 0.96, 1.12], bounce: [0.1, 0.085, 0.068], haze: 0.0042, hazeH: 3.2, hazeCol: [0.155, 0.116, 0.082] })) {
    old[k] ??= U[k].value.isVector3 ? U[k].value.toArray() : U[k].value
    set(U[k], on ? v : old[k])
  }
  if (on) U.glow.value.set(...dusk.glow)
  for (const [o, v5] of parts) o.toggle(on === v5)
}

// ---- sky
function dome() {
  const dir = varying(positionLocal), p = cameraPosition.add(positionLocal.mul(9500)), cp = clip(p)
  const frag = () => {
    const d = normalize(dir).toVar(), uv = vec2(atan(d.z, d.x).div(2 * Math.PI), acos(d.y.clamp(0.002, 1)).div(Math.PI / 2).clamp(0.0006, 0.9994))
    const t = texture(sheet, uv).level(0).rgb
    return vec4(mix(horizonAir(d), t.mul(t).mul(dusk.cap), smoothstep(-0.004, 0.05, d.y)), 9000)
  }
  return mesh(new THREE.SphereGeometry(1, 48, 32), mat(vec4(cp.xy, cp.w.mul(0.99999), cp.w), frag, { side: THREE.BackSide, depthWrite: false }), 50)
}

// ---- far ridges: gullied loess hills in four rows, high on the right, open towards the sun
function ridges() {
  const G = []
  for (let i = 0; i < 256; i++) { const a = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1; G.push([Math.cos(a * 6.283), Math.sin(a * 6.283)]) }
  const at = (i, j) => G[(((i * 73856093) ^ (j * 19349663)) >>> 7) & 255]
  const gn = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t) => t * t * t * (t * (t * 6 - 15) + 10), q = (a, b) => { const g = at(i + a, j + b); return g[0] * (u - a) + g[1] * (v - b) }
    const s = f(u), a = q(0, 0) + (q(1, 0) - q(0, 0)) * s, b = q(0, 1) + (q(1, 1) - q(0, 1)) * s
    return (a + (b - a) * f(v)) * 1.5
  }
  const H = (x, z) => {
    const d = Math.hypot(x, z), w = gn(x / 1400 + 3, z / 1400) * 420, X = x + w, Z = z + gn(x / 1300, z / 1300 + 9) * 420
    let f = 0, a = 1, q = 1 / 1750, k = 1
    for (let i = 0; i < 7; i++) { const g = gn(X * q + i * 17.3, Z * q - i * 9.1), v = Math.max(0, 1.1 - Math.sqrt(g * g + 0.012) * 1.65) ** 1.6; f += v * a * k; k = Math.min(1, 0.25 + v); a *= 0.43; q *= 2.1 }
    const an = Math.atan2(x, -z) // 0 behind the gate, + to the right
    const side = 0.62 + 0.5 * sst(-0.5, 1.3, an) * sst(3.1, 2.2, an) + 0.2 * gn(an * 2.3 + 7, 1.5)
    return (f / 1.75) ** 1.15 * 470 * side * sst(620, 2500, d) * (1 - 0.3 * sst(5200, 8200, d)) - 14
  }
  const NA = S.tier.name === 'phone' ? 300 : 560, NR = S.tier.name === 'phone' ? 40 : 74, p = [], n = [], id = []
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) {
    const t = (i / NA) * 6.283185, R = 640 * (13.2 ** (j / NR)), x = Math.cos(t) * R, z = Math.sin(t) * R, e = R * 0.006, h = H(x, z), a = H(x - e, z) - H(x + e, z), b = H(x, z - e) - H(x, z + e), l = Math.hypot(a, 2 * e, b)
    p.push(x, h, z); n.push(a / l, (2 * e) / l, b / l)
    if (i < NA && j < NR) { const q = j * (NA + 1) + i; id.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('nr', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(id)
  const P = varying(positionLocal), N = varying(attribute('nr', 'vec3'))
  const frag = () => {
    const t = noise(P.xz.mul(0.0013)), q = noise(vec2(P.x.add(P.z.mul(0.6)).mul(0.0052), P.y.mul(0.0017))), n2 = normalize(mix(vec3(0, 1, 0), normalize(N).add(vec3(q.r.sub(0.5), 0, q.b.sub(0.5)).mul(0.7)), smoothstep(-11, 24, P.y)))
    const w = noise(P.xz.mul(0.011)).toVar(), bush = smoothstep(0.5, 0.66, w.r.mul(0.45).add(t.r.mul(0.4)).add(q.g.mul(0.2)).add(n2.y.sub(0.8).mul(0.35)))
    const a = mix(mix(vec3(0.15, 0.108, 0.072), vec3(0.085, 0.066, 0.046), smoothstep(0.4, 0.62, t.r.add(q.r.sub(0.5).mul(0.7)))), vec3(0.03, 0.033, 0.018), bush.mul(0.6))
    const c = shade({ p: P, n: n2, a, r: float(0.95), sh: float(1), spec: 0 }), d = P.sub(cameraPosition), L = length(d), v = d.div(L)
    // thin air between the crests, dust lying in the valleys
    const k = L.div(4300).mul(exp(P.y.max(0).div(-95)).mul(1.8).add(0.66)), ex = exp(k.negate().mul(vec3(0.86, 1, 1.2)))
    return vec4(c.mul(ex).add(horizonAir(v).mul(vec3(1).sub(ex))), L)
  }
  return mesh(g, mat(clip(positionLocal), frag, { side: THREE.DoubleSide }))
}

// ---- timber: breakable outworks in play, and gear left standing along the edges of the field
let kit
// For works.js: which piece stands in for the old one (null: the other half is not needed).
export const timber = (g, kind, s) => {
  if (g.map || !kit) return
  if (kind === 'gate') return s > 0 ? kit.gate_r : kit.gate_l
  if (kind === 'wing') return s > 0 ? kit.wing_r : kit.wing_l
  if (kind === 'stakes' || kind === 'tower') return s > 0 ? kit[kind] : null
  if (kind === 'ram') return s > 0 ? (kit.ram.turn = Math.PI, kit.ram) : null
}
// [piece, x, z, turn, lean]; play runs over |x| < 39, z 13..118
const DRESS = [
  ['brazier', -6.5, 77], ['brazier', 6.5, 77], ['brazier', -6.5, 44.2], ['brazier', 6.5, 44.2],
  ['brazier', -10.6, 11.2], ['brazier', 10.4, 11.6], ['brazier', -40.5, 98], ['brazier', 41, 92],
  ['ram', -4.6, 13.6, 2.72], ['mantlet', 4.6, 12.2, 2.9], ['mantlet', 7.1, 12.7, 3.3], ['mantlet', -12.6, 12.4, 3.05, -0.1],
  ['tower', -42.5, 33, 0.5], ['tower', 43.5, 57, -0.35],
  ['cart', -41.5, 88, 0.9], ['cart', 42.5, 81, -2.2], ['cart', -44, 58, 2.1], ['cart', 21, 11.4, 1.25],
  ['stakes', -42, 73.5, 1.2], ['stakes', -43.2, 79, 1.45], ['stakes', 42.6, 70, -1.1], ['stakes', 43.6, 98.5, -1.35], ['stakes', -45, 104, 1.6], ['stakes', -23, 11.6, 0.15], ['stakes', -29, 12.4, -0.1], ['stakes', 28.5, 12.2, 0.1], ['stakes', 34, 11.7, -0.2],
  ['mantlet', -41, 66, 0.35], ['mantlet', -43.3, 65.2, 0.6, -0.16], ['mantlet', 41.4, 63.4, -0.5], ['mantlet', 43.2, 89, -0.9],
  ['banner', -40.6, 82, 0.3], ['banner', 41, 75, -0.4], ['banner', -41, 45, 0.5], ['banner', 41.8, 48, -0.3], ['banner', -8.4, 77.4, 0.12], ['banner', 8.6, 76.6, -0.1],
]
const BOWLS = DRESS.filter((d) => d[0] === 'brazier')
let ground
function dress(scene, still) {
  const group = new THREE.Group(), cast = new THREE.Group()
  for (const [k, x, z, turn = 0, lean = 0] of DRESS) {
    const q = kit[k], a = mesh(q.geo, q.material, 1), b = mesh(q.geo, q.depth)
    a.position.set(x, ground(x, z) - 0.04, z); a.rotation.set(lean, turn, 0, 'YXZ'); a.updateMatrix(); a.updateMatrixWorld(true)
    b.matrix.copy(a.matrix); b.updateMatrixWorld(true)
    group.add(a); cast.add(b)
  }
  scene.add(group); still.add(cast)
  return { toggle: (v) => (group.visible = cast.visible = v) }
}

// Called once at start. old: list of {toggle} that belong to the other nine maps' scenery or to the v4 Hulao.
// ground: the shared terrain mesh, which wears the v5 soil on map 0.
export async function build({ scene, still, groundY, ground: soilMesh, old: gone }) {
  ground = groundY
  const sky = dome(), far = ridges(), gate = await gateway({ scene, still, groundY })
  scene.add(sky, far)
  for (const m of [sky, far]) m.frustumCulled = false
  kit = timbers()
  const was = soilMesh.material, now = soil(), taken = (x, z) => DRESS.some((d) => d[0] !== 'banner' && Math.abs(d[1] - x) < 1.5 && Math.abs(d[2] - z) < 1.5)
  const turf = S.tier.grass ? grass({ scene, groundY, avoid: taken }) : null, rocks = stones({ scene, still, groundY }), gear = dress(scene, still)
  parts.push([{ toggle: (v) => (sky.visible = far.visible = v) }, true], [gate, true], [{ toggle: (v) => (soilMesh.material = v ? now : was) }, true], [rocks, true], [gear, true])
  if (turf) parts.push([turf, true])
  const wood = await flora({ scene, still, live: S.live.scene, groundY })
  parts.push([wood, true])
  for (const o of gone) parts.push([o, false])
  return { ...gate.info, ...turf?.info }
}

// Shafts left in the soil: weathered wood, thin ragged fletching, some snapped short.
function spent(M, r, n) {
  for (let i = 0; i < n; i++) {
    const cx = -37 + 74 * r(), cz = 13 + 61 * r(), wind = r() * 6.28
    for (let j = 0; j < 4; j++) {
      const x = cx + (r() - 0.5) * 2.6, z = cz + (r() - 0.5) * 2.6, l = 0.4 + r() * 0.3, snapped = r() < 0.25, g = 0.7 + 0.5 * r()
      M.at(x, ground(x, z) - 0.05, z, wind + (r() - 0.5) * 0.7, 0.62 + r() * 0.6)
      M.set('wood', [0.5 * g, 0.4 * g, 0.29 * g]).rod([0, 0, 0], [0, snapped ? l * 0.5 : l, 0], 0.0065, 0.0055, 4)
      if (snapped) continue
      M.set('cloth', r() < 0.7 ? [0.34 * g, 0.3 * g, 0.24 * g] : [0.24 * g, 0.09 * g, 0.06 * g])
      for (const [c, s] of [[1, 0], [-0.5, 0.87], [-0.5, -0.87]]) M.quad([0, l * 0.74, 0], [0.019 * c, l * 0.78, 0.019 * s], [0.021 * c, l * 0.97, 0.021 * s], [0, l * 0.95, 0])
    }
  }
  M.at()
}
// What stands still beyond the fighting ground on map 0.
export function stage(L, fires) {
  for (const [x, y, z] of FIRES) fires.push([x, y, z, 1.7])
  for (const [, x, z] of BOWLS) fires.push([x, ground(x, z) + 1.2, z, 0.75])
  spent(L.M, L.r, L.phone ? 24 : 52)
}
