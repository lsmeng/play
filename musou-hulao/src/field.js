// One architectural batch and one relief/foliage batch per battlefield.
// Both share their vertex buffers with the one-time static shadow pass.
import { S, T, U, rng, mesh, clip, depthMat } from './lib.js'
import { Mesher, archMaterial, archDepth } from './wall.js'
import { groundY, setBiome } from './world.js'
import { Land, landMaterial, sides, tint } from './landforms.js'
import { changban, hefei, dingjun, yiling } from './landmarks.js'
import { chibi, waters } from './river.js'
import { wuchao, tongguan, qishan, wuzhang } from './frontier.js'
import { arrows, tufts } from './props.js'
import { icePath } from './relief.js'
import { weather } from './weather.js'
import { stage as hulao, dusk as hulaoSky, look as hulaoLook } from './v5-hulao.js'

const stages = [hulao, changban, chibi, hefei, dingjun, yiling, wuchao, tongguan, qishan, wuzhang]
// Sun direction, radiance, ambient strength, atmospheric extinction
const lighting = [
  [-0.945, 0.235, 0.23, 8.9, 5.5, 3.15, 0.42, 0.0009],
  [0.73, 0.43, -0.54, 5.13, 4.11, 2.62, 0.72, 0.0028],
  [-0.21, 0.091, -1, 7.25, 1.98, 0.56, 0.41, 0.00285],
  [0.81, 0.58, -0.12, 4.3, 4.74, 5.36, 0.77, 0.0022],
  [-0.62, 0.68, 0.48, 4.39, 4.93, 4.65, 0.68, 0.0035],
  [0.54, 0.12, -1, 6.51, 2.3, 0.72, 0.43, 0.00355],
  [-0.42, 0.52, -0.74, 0.85, 1.15, 1.9, 0.24, 0.0034],
  [0.55, 0.34, -0.76, 5.6, 3.6, 1.6, 0.66, 0.0085],
  [-0.6, 0.31, -0.73, 4.4, 4.3, 4.6, 0.98, 0.004],
  [0.35, 0.16, -0.92, 3.2, 1.35, 0.95, 0.34, 0.0026],
]
// Tint of the horizon air and of the light from the open sky. Chapters
// without an entry keep the photographed evening.
const heavens = {
  6: [[0.05, 0.075, 0.16], [0.16, 0.24, 0.46]],
  7: [[1.25, 0.85, 0.5], [1.1, 0.92, 0.7]],
  8: [[1.05, 1.12, 1.25], [1.1, 1.15, 1.25]],
  9: [[0.16, 0.13, 0.25], [0.34, 0.36, 0.6]],
}
let dusk
function firmament(id) {
  const fog = S.tex.fog,
    data = fog.image.data
  dusk ??= { id: -1, air: data.slice(), sh: S.sh.map((q) => q.value.clone()) }
  hulaoLook(id === 0)
  if (id === 0) {
    // v5: Hulao has its own computed dusk
    data.set(hulaoSky.fog)
    fog.needsUpdate = true
    dusk.id = 'hulao'
    S.sh.forEach((q, i) => q.value.set(...hulaoSky.sh[i]))
    return
  }
  const [air, light] = heavens[id] ?? [[1, 1, 1], [1, 1, 1]]
  // The sheet stores square roots of radiance.
  const key = heavens[id] ? id : -1
  if (dusk.id !== key) {
    const k = air.map(Math.sqrt)
    for (let i = 0; i < data.length; i++) data[i] = i % 4 === 3 ? 255 : Math.min(255, dusk.air[i] * k[i % 4])
    fog.needsUpdate = true
    dusk.id = key
  }
  S.sh.forEach((q, i) => q.value.set(...dusk.sh[i].toArray().map((v, j) => v * light[j])))
}

// The bowls keep a low fire of their own; a contested post burns higher.
function braziers(M, posts, fires) {
  for (const f of posts) {
    for (const s of sides) {
      // Beside a gate they step out in front of its palisade, between two braces.
      const x = f.x + s * 6.5,
        z = f.z + (f.kind === 'gate' ? 1.9 : 0)
      M.at(x, groundY(x, z), z)
      M.set('wood')
      for (const j of sides) M.rod([0.51 * j, 0, 0], [0, 1.45, 0], 0.09, 0.062, 8)
      M.rod([0, 0, 0.48], [0, 1.45, 0], 0.09, 0.062, 8)
      M.set('char')
      M.rod([0, 1.23, 0], [0, 1.62, 0], 0.34, 0.69, 10)
      M.rod([0, 1.6, 0], [0, 1.69, 0], 0.74, 0.74, 10, { cap: true })
      fires.push([x, groundY(x, z) + 1.52, z, 0.6])
    }
  }
}

function shoreline(L, id) {
  if (![1, 3, 4].includes(id)) return
  const { r, M } = L
  const rock = [0.077, 0.068, 0.051]
  const n = L.phone ? 68 : 122
  for (let i = 0; i < n; i++) {
    const z = 6.4 + r() * 3,
      x = r() * 92 - 46
    const w = 0.24 + 1.56 * r() ** 3
    L.crag(x, z, 1.29 * w, w, w * 0.83 - 0.43, tint(rock, 0.68 + 0.54 * r()), -1.48, 0.23)
    if (i % 3 !== 2 && w < 0.6) {
      M.at(x, -0.44, 9.71, r() * 6.28)
      const reed = id === 1 ? [1.24, 0.94, 0.34] : [0.64, 0.7, 0.31]
      for (let j = 0; j < (L.phone ? 6 : 13); j++) {
        const a = r() * 6.28,
          dx = Math.cos(a),
          dz = Math.sin(a),
          h = 0.72 + r() * 1.07
        const u = dx * r() * 0.48,
          v = dz * r() * 0.48,
          bend = 0.23 + r() * 0.47
        M.set('cloth', tint(reed, 0.61 + 0.55 * r()))
        M.quad(
          [u, 0, v],
          [u - dz * 0.087, 0, v + dx * 0.087],
          [u + dx * bend - dz * 0.018, h, v + dz * bend + dx * 0.018],
          [u + dx * bend, h, v + dz * bend],
        )
        if (j % 5 === 0) {
          M.set('cloth', [1.46, 1.26, 0.79])
          M.rod(
            [u + dx * bend, h, v + dz * bend],
            [u + dx * bend * 1.19, h + 0.32, v + dz * bend * 1.19],
            0.052,
            0.012,
            4,
          )
        }
      }
    }
  }
}

function scatter(L, id) {
  const { M, r } = L
  if (id === 2) return arrows(M, r, L.phone ? 22 : 48, -37, 37, 14, 118)
  const color = [
    [0.62, 0.53, 0.4],
    [1.1, 0.77, 0.45],
    [0.53, 0.36, 0.34],
    [0.58, 0.64, 0.63],
    [0.41, 0.55, 0.49],
    [0.26, 0.19, 0.15],
    [0.32, 0.33, 0.35],
    [1.02, 0.72, 0.42],
    [0.62, 0.68, 0.78],
    [0.66, 0.61, 0.66],
  ][id]
  // Vary stone scale and group the larger fragments towards the verges.
  for (let i = 0; i < (L.phone ? 195 : 410); i++) {
    const x = r() * 85 - 42.5,
      z = 12 + r() * 111
    const size = 0.045 + 0.12 * r() + (Math.abs(x) > 35 ? 0.23 * r() : 0)
    M.at(x, groundY(x, z) - 0.019, z, r() * 6, r() * 0.34)
    M.set(id === 5 ? 'char' : 'stone', tint(color, 0.57 + 0.74 * r()))
    M.rod([0, -size * 0.51, 0], [0.17 * size, size * 0.53, 0], size, size * 0.55, 5, { cap: true })
  }
  if (id > 5) arrows(M, r, L.phone ? 10 : 24, -37, 37, 16, 112)
  if (id === 7) tufts(M, r, L.phone ? 90 : 230, [1.08, 0.8, 0.42])
  if (id === 8) tufts(M, r, L.phone ? 80 : 190, [0.98, 0.82, 0.56], (x, z) => Math.abs(z - icePath(x)) < 8.6)
  if (![1, 4, 5, 9].includes(id)) return
  const hue = { 1: [1.36, 0.52, 0.061], 4: [0.29, 0.53, 0.14], 5: [0.42, 0.34, 0.27], 9: [0.92, 0.5, 0.16] }[id]
  for (let i = 0; i < (L.phone ? 89 : 185); i++) {
    const cx = r() * 83 - 41.5,
      cz = 15 + r() * 102
    for (let k = 0; k < 9; k++) {
      const x = cx + (r() - 0.5) * 3,
        z = cz + (r() - 0.5) * 2.1
      M.at(x, groundY(x, z) + 0.017, z, 6.28 * r(), (r() - 0.5) * 0.44)
      M.set(id === 5 ? 'char' : 'cloth', tint(hue, 0.48 + r() * 0.64))
      const w = 0.034 + 0.058 * r()
      M.quad([-w, 0, 0], [0, 0.014, w * 1.42], [w, 0, 0], [0, 0.033, -w * 1.4])
    }
  }
}

// scene: the world. wall: { toggle(visible) }. terr: the geometry returned by
// buildTerrain(); it is reshaped in place for every chapter and never replaced.
export function field(scene, wall, terr) {
  const arch = archMaterial(),
    relief = landMaterial(),
    depth = archDepth()
  // Banks and dunes throw shade. The caster sits low enough to clear its own slopes.
  if (terr) S.still.scene.add(mesh(terr, depthMat(clip(T.positionLocal.sub(T.vec3(0, 0.55, 0))))))
  const setWater = waters(scene),
    setWeather = weather(scene)
  const batches = []
  const add = (geo, material, order) => {
    if (!geo.index?.count && !geo.attributes.position?.count) return
    const surface = mesh(geo, material, order),
      shadow = mesh(geo, depth)
    scene.add(surface)
    S.still.scene.add(shadow)
    batches.push({ surface, shadow, geo })
  }
  return (g) => {
    const id = g.map
    const [x, y, z, R, G, B, amb, fog] = lighting[id]
    U.amb.value = amb
    U.sun.value.set(x, y, z).normalize()
    U.sunCol.value.setRGB(R, G, B)
    U.fogD.value = fog
    U.skyRot.value = id === 0 ? 0 : (S.sky.az / 360) * Math.PI * 2 - Math.atan2(z, x)
    if (id) U.glow.value.copy(U.sun.value)
    firmament(id)
    setBiome(id, g.posts, terr)
    wall.toggle(false) // the v4 gate; Hulao now has the one in v5-gate.js
    for (const { surface, shadow, geo } of batches) {
      scene.remove(surface)
      S.still.scene.remove(shadow)
      // This renderer owns a RenderObject per surface and shadow. Geometry
      // disposal alone leaves both retained by the shared material.
      surface.dispose()
      shadow.dispose()
      geo.dispose()
    }
    batches.length = 0
    const M = new Mesher(),
      L = new Land(M, rng(34 + id))
    const fires = []
    stages[id](L, fires)
    shoreline(L, id)
    if (id) scatter(L, id)
    if (id) braziers(M, g.posts, fires)
    add(M.geometry(), arch, 1)
    add(L.geometry(), relief, 2)
    S.fires = fires
    setWater(id, fires)
    setWeather(id)
  }
}
