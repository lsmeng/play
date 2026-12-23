// Timber outworks. Independent hinged leaves and trusses use shared geometry.
import { T, mesh } from './lib.js'
import { Mesher, archMaterial, archDepth } from './wall.js'
import { groundY } from './world.js'
const both = [-1, 1]
function timber(kind, s) {
  const M = new Mesher(),
    wood = () => M.set('wood', [0.62, 0.45, 0.31]),
    iron = () => M.set('char', [0.63, 0.72, 0.78])
  wood()
  if (kind === 'wing') {
    for (let i = 0; i < 22; i++) {
      const x = s * (0.29 + i * 0.463),
        h = 3.6 + 0.32 * Math.cos(i * 1.14) + 0.11 * Math.sin(i * 32)
      M.set('wood', [0.8 + 0.16 * Math.sin(i * 23), 0.6, 0.42])
      M.rod([x, -1.4, 0], [x, h, 0], 0.25, 0.214, 8)
      M.rod([x, h, 0], [x + 0.036, h + 0.51, 0], 0.215, 0.01, 7)
      if (i % 5 === 0) {
        M.rod([x, 2.7, 0.22], [x, -0.61, 2], 0.134, 0.176, 8)
        iron()
        for (let y of [0.76, 2.86]) M.rod([x, y, 0.2], [x, y, 0.42], 0.073, 0.068, 8, { cap: true })
      }
    }
    for (let y of [0.76, 2.86]) M.box(s * 5.1, y, 0.26, 10.2, 0.22, 0.14)
    return M.geometry()
  }
  if (kind === 'raft') {
    for (let j = 0; j < 6; j++)
      M.rod([s * (0.18 + j * 0.36), -0.08, -3.5], [s * (0.18 + j * 0.36), -0.08, 3.7], 0.21, 0.21, 9, {
        cap: true,
      })
    for (const z of [-2.8, 2.8]) M.box(s * 1.03, 0.16, z, 2.06, 0.19, 0.29)
    M.rod([s * 2, 0, 0], [s * 2, 0.54, -3.57], 0.13, 0.11, 8)
    M.set('cloth', [1.16, 0.12, 0.04])
    for (let k = 0; k < 8; k++) M.rod([s * 1.71, 0.08, 2.4], [s * 1.7, 0.12 + k * 0.11, 3.4], 0.12, 0.19, 7)
    return M.geometry()
  }
  if (kind === 'span' || kind === 'cord') {
    if (kind === 'span') {
      for (let j = 0; j < 9; j++) {
        M.set('wood', [0.65 + 0.06 * Math.sin(j * 3), 0.49, 0.31])
        M.box(s * 1.88, 0.07, j * 0.32 - 1.28, 3.78, 0.19, 0.304)
      }
      M.rod([s * 3.6, -0.48, 0], [s * 3.6, 1.41, 0], 0.11, 0.088, 9)
      for (let j = 0; j < 2; j++)
        M.rod([s * 3.6, 0.7 + j * 0.54, -1.48], [s * 3.6, 0.7 + j * 0.54, 1.48], 0.055, 0.055, 7)
    } else {
      M.rod([s * 0.37, -0.5, 0], [s * 0.37, 3, 0], 0.17, 0.14, 9)
      M.set('cloth', [1.5, 0.09, 0.018])
      for (let j = 0; j < 9; j++)
        M.rod([0, 1 + j * 0.096, 0], [s * 0.57, 1 + j * 0.096, 0], 0.072, 0.072, 9)
    }
    return M.geometry()
  }
  if (kind === 'lamp') {
    M.rod([s * 0.12, 0, 0], [s * 0.12, 2.62, 0], 0.09, 0.08, 7)
    M.set('cloth', [2.1, 0.91, 0.18])
    M.rod([0, 1.82, 0], [0, 2.43, 0], 0.37, 0.32, 10)
    M.set('char', [0.44, 0.29, 0.14])
    M.rod([0, 2.4, 0], [0, 2.75, 0], 0.61, 0.04, 9)
    return M.geometry()
  }
  if (kind === 'pit') {
    M.set('char', [0.17, 0.12, 0.08])
    for (let j = 0; j < 14; j++) {
      const x = s * 2.93 * Math.sin(j * 0.225),
        z = 2.94 * Math.cos(j * 0.225)
      M.rod([0, 0.03, 0.01], [x, 0.09, z], 0.54, 0.43, 7)
      M.set('wood', [0.8, 0.61, 0.37])
      M.rod([x, 0, z], [x, 0.78 + 0.28 * Math.sin(j * 7), z], 0.14, 0.01, 6)
      M.set('char', [0.17, 0.12, 0.08])
    }
    return M.geometry()
  }
  if (kind === 'bolt' || kind === 'shaft') {
    if (kind === 'bolt') {
      M.rod([s * 0.73, 0, 0], [0, 1.32, 0], 0.16, 0.13, 9)
      M.box(s * 0.22, 1.32, -0.61, 0.34, 0.23, 3.9)
      for (let j = 0; j < 8; j++)
        M.rod(
          [s * j * 0.4, 1.52, -2 + 0.02 * j * j],
          [s * (j + 1) * 0.4, 1.52, -2 + 0.02 * (j + 1) ** 2],
          0.125,
          0.118,
          7,
        )
      M.set('cloth', [1, 0.83, 0.59])
      M.rod([s * 3.2, 1.52, -0.72], [0, 1.52, 0.82], 0.04, 0.04, 6)
    }
    M.set('char', [0.54, 0.66, 0.71])
    if (s === 1) {
      M.rod([0, 1.56, 1], [0, 1.56, -2.9], 0.066, 0.066, 9)
      M.rod([0, 1.56, -2.63], [0, 1.56, -3.25], 0.24, 0.01, 9)
    }
    return M.geometry()
  }
  if (kind === 'oil') {
    for (let k = 0; k < 3; k++) {
      const x = s * (k === 2 ? 0.45 : 1.1),
        z = k === 2 ? -0.79 : k * 0.96
      M.set('wood', [0.71, 0.35, 0.16])
      M.rod([x, 0, z], [x, 1.43, z], 0.49, 0.47, 14, { cap: true })
      M.set('char', [0.53, 0.54, 0.5])
      for (let h of [0.18, 1.16]) M.rod([x, h, z], [x, h + 0.09, z], 0.52, 0.52, 14)
      M.set('cloth', [1.4, 0.071, 0.019])
      M.rod([x, 0.51, z], [x, 0.88, z], 0.505, 0.505, 14)
    }
    return M.geometry()
  }
  if (kind === 'rock') {
    M.set('stone', [0.56, 0.45, 0.33])
    for (let j = 0; j < 5; j++)
      M.rod([0.14 * s * j, 0.37 + 0.16 * j, -0.23], [0.28 * s * j, 1.2, 0.32], 0.87, 0.66, 7, { cap: true })
    return M.geometry()
  }
  if (kind === 'ram' || kind === 'grain' || kind === 'engine') {
    for (const z of [-1.28, 1.28]) {
      M.rod([0, 0.56, z], [s * 1.46, 0.56, z], 0.105, 0.105, 10, { cap: true })
      for (let j = 0; j < 14; j++) {
        const spoke = (a) => [s * 1.28, 0.56 + 0.51 * Math.cos(a), z + 0.51 * Math.sin(a)]
        wood()
        const p = spoke((j * 2 * Math.PI) / 14)
        if (j % 2 === 0) M.rod([s * 1.28, 0.56, z], p, 0.046, 0.048, 6)
        iron()
        M.rod(p, spoke(((j + 1) * 2 * Math.PI) / 14), 0.073, 0.073, 8)
      }
      wood()
      if (kind === 'grain') continue
      M.rod([s, 0.58, z], [s * 0.2, 2.65, z], 0.104, 0.092, 8)
      iron()
      M.rod([s * 0.2, 2.65, z], [0, 1.46, z], 0.043, 0.044, 7)
    }
    wood()
    M.box(s * 0.89, 0.71, 0, 0.32, 0.27, 4.29)
    for (let j = -3; j <= 3; j++) M.box(s * 0.54, 0.87, j * 0.54, 1.08, 0.09, 0.52)
    if (kind === 'grain') {
      // Burlap sacks taper to a cinched neck. Stagger both rows to settle
      // into the bed, then lash the load to the rails.
      for (const z of [-1.74, -0.62, 0.62, 1.74]) {
        wood()
        M.rod([s * 1.02, 0.8, z], [s * 1.13, 1.72, z], 0.071, 0.057, 8, { cap: true })
        iron()
        M.rod([s * 1.12, 1.56, z], [s * 1.13, 1.67, z], 0.064, 0.064, 8)
      }
      wood()
      for (const y of [1.03, 1.39]) M.box(s * 1.07, y, 0, 0.079, 0.16, 3.68)
      for (let j = 0; j < 7; j++) {
        const up = j >= 4,
          seed = Math.sin(j * 43 + s),
          y = up ? 1.93 : 1.28,
          x = (r) => s * (r + 0.024 * seed),
          z = (j - (up ? 5 : 1.5)) * 0.87
        const point = (r, h = 0) => [x(r), y + 0.073 * r * seed + h, z + 0.12 * r * seed]
        const skin = () => M.set('wood', [0.87 + 0.095 * seed, 0.65 + 0.065 * seed, 0.39])
        const radii = [0.19, 0.33, 0.401, 0.425, 0.39, 0.28, 0.107]
        for (let k = 0; k < 6; k++) {
          skin()
          M.rod(point(0.04 + k * 0.145), point(0.04 + (k + 1) * 0.145), radii[k], radii[k + 1], 12, {
            cap: k === 0,
          })
        }
        M.set('char', [0.69, 0.47, 0.22])
        M.rod(point(0.88), point(0.95), 0.145, 0.135, 10)
        skin()
        M.rod(point(0.94), point(1.042, 0.079), 0.11, 0.17, 9, { cap: true })
        M.set('red')
        M.rod(point(0.45), point(0.49), 0.427, 0.427, 12)
      }
      for (const z of [-0.86, 0.86]) {
        M.set('wood', [0.58, 0.44, 0.24])
        for (const off of [-0.035, 0.035]) {
          M.rod([s * 1.03, 0.89, z + off], [s * 0.79, 2.25, z + off], 0.035, 0.035, 7)
          M.rod([s * 0.79, 2.25, z + off], [0, 2.4, z + off], 0.035, 0.035, 7)
        }
      }
      return M.geometry()
    }
    M.rod([s * 0.2, 2.66, -1.7], [s * 0.2, 2.66, 1.7], 0.084, 0.084, 8)
    M.set('red')
    M.rod([s * 0.24, 2.66, 1.56], [s * 0.35, 1.23, 1.89], 0.117, 0.084, 8)
    if (s === 1) {
      wood()
      M.rod([0, 1.46, -3.66], [0, 1.46, 2.13], 0.36, 0.33, 16, { cap: true })
      iron()
      M.rod([0, 1.46, -4.1], [0, 1.46, -3.46], 0.17, 0.424, 14, { cap: true })
      for (let j = -3; j <= 2; j++) M.rod([0, 1.46, j], [0, 1.46, j + 0.16], 0.372, 0.372, 14)
    }
    return M.geometry()
  }
  if (kind === 'stakes') {
    const z = s * 0.39
    M.rod([-2.2, 0.73, z], [2.2, 0.73, z], 0.118, 0.118, 10, { cap: true })
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.92
      wood()
      M.rod([x, -0.14, -z * 1.54], [x, 1.53, z * 1.8], 0.117, 0.093, 8)
      M.set('wood', [1.36, 1.14, 0.81])
      M.rod([x, 1.53, z * 1.8], [x, 1.91, z * 2.5], 0.093, 0.002, 8)
      iron()
      for (let k = -1; k < 2; k++) {
        M.rod([x + 0.14, 0.75 + k * 0.044, z * 1.45], [x - 0.14, 0.75 + k * 0.044, -z * 0.47], 0.024)
        M.rod([x - 0.14, 0.75 + k * 0.044, z * 1.45], [x + 0.14, 0.75 + k * 0.044, -z * 0.47], 0.024)
      }
      M.set('red')
      M.rod([x, 1.3, z * 1.34], [x, 1.46, z * 1.68], 0.105, 0.104)
    }
  } else if (kind === 'gate') {
    // A braced leaf, in coordinates of its outer hinge.
    for (let i = 0; i < 13; i++) {
      const x = -s * (i + 0.5) * 0.38,
        h = 5.29 + 0.19 * Math.cos(i * 4)
      M.set('wood', [0.82 + 0.09 * Math.sin(i), 0.41, 0.26])
      M.box(x, h * 0.5, 0, 0.369, h, 0.36)
      M.rod([x, h, 0], [x, h + 0.55, 0], 0.21, 0.01, 5)
      for (let y of [0.67, 2.7, 4.86]) {
        M.set('wood', [1.3, 1.05, 0.57])
        M.rod([x, y, 0.29], [x, y, 0.4], 0.074, 0.055, 8, { cap: true })
      }
    }
    for (let y of [0.67, 2.7, 4.86]) {
      iron()
      M.box(-s * 2.5, y, 0.21, 5, 0.26, 0.17)
      M.box(-s * 2.5, y, -0.21, 5, 0.3, 0.17)
    }
    M.set('red')
    M.box(0, 3.14, 0, 0.5, 6.46, 0.85)
    for (let y of [0.45, 1, 4.6, 5.8, 6.25]) {
      iron()
      M.box(0, y, 0, 0.62, 0.19, 0.98)
    }
    wood()
    M.rod([0, 5.8, 0], [0, 7.32, 0], 0.19, 0.06)
    M.set('cloth', [0.91, 0.12, 0.035])
    M.box(s * 0.85, 6.66, 0, 1.62, 1.04, 0.045)
    for (let j of both) {
      wood()
      M.rod([0, 2.58, 0.33], [-s * 4.86, 2.74 + j * 1.96, 0.33], 0.124)
    }
  } else {
    for (let a of both) {
      wood()
      M.rod([s * 1.65, -0.24, a * 1.61], [s * 1.45, 8.94, a * 1.44], 0.17, 0.12, 10)
      for (let j = 0; j < 3; j++) {
        const y = 0.23 + j * 2.38
        M.box(0.78 * s, y, a * 1.52, 1.65, 0.22, 0.23)
        M.rod([s * 1.51, y, a * 1.48], [s * 1.51, y + 2.39, -a * 1.48], 0.08)
        M.rod([s * 1.51, y, a * 1.48], [0, y + 1.2, a * 1.47], 0.1)
        iron()
        M.rod([s * 1.56, y - 0.08, a * 1.52], [s * 1.56, y + 0.19, a * 1.52], 0.205)
        wood()
      }
      M.set('red')
      M.box(s * 1, 6.87, a * 1.95, 2, 0.21, 0.2)
      M.box(s * 1, 8.9, a * 1.95, 2.1, 0.22, 0.2)
      M.set('cloth', [0.85, 0.15, 0.06])
      M.box(s * 1, 6.05, a * 1.93, 1.58, 1.51, 0.04)
    }
    wood()
    M.box(s * 0.98, 6.75, 0, 1.96, 0.14, 3.98)
    for (let i = 0; i < 10; i++) {
      M.box(s * 1.92, 7.25, i * 0.398 - 1.79, 0.14, 0.91, 0.38)
      M.box(s * (0.16 + i * 0.188), 7.25, 1.92, 0.18, 0.91, 0.14)
    }
    M.set('tile')
    for (let j = 0; j < 10; j++) {
      let w = 2.38 - 0.22 * j
      M.box((s * w) / 2, 9 + j * 0.126, 0, w, 0.137, 2 * w, { taper: [0.11, 0.21] })
    }
    wood()
    M.rod([s * 0.1, 10, 0], [s * 0.1, 11, 0], 0.1, 0.023)
  }
  return M.geometry()
}
// kit(g, kind, s): optional replacement pieces. { geo, material, depth, turn } draws that instead of the old half,
// null draws nothing for this half, undefined keeps the old timber.
export function siege(scene, live, kit) {
  const material = archMaterial(T.modelWorldMatrix),
    depth = archDepth(T.modelWorldMatrix)
  const cache = {},
    pools = {}
  return (g, cam) => {
    const used = {}
    const f = g.posts[0]
    const parts = g.scenery ? [...g.props, ...g.scenery] : g.props
    for (const q of parts) {
      // Ground-following water and ice are drawn as flowing strips in fx.
      if (q.kind === 'ice' || q.kind === 'eddy') continue
      const wing = q.kind === 'wing'
      const gate = q.kind === 'gate',
        stake = q.kind === 'stakes'
      const age = q.hp ? 0 : g.time - q.broken
      // Obstructions between the camera and the player, including newly fallen beams.
      const tx = g.p.x - cam.position.x,
        tz = g.p.z - cam.position.z
      const vx = q.x - cam.position.x,
        vz = q.z - cam.position.z
      const u = (vx * tx + vz * tz) / (tx * tx + tz * tz + 0.001)
      if (
        q.kind !== 'raft' &&
        q.kind !== 'span' &&
        !gate &&
        !wing &&
        u > -0.08 &&
        u < 0.93 &&
        Math.hypot(vx - u * tx, vz - u * tz) < (stake ? 0.91 : 2.1)
      )
        continue
      if (
        Math.hypot(q.x - cam.position.x, q.z - cam.position.z) < (stake ? 1 : gate ? 5.4 : 3.6) &&
        q.hp &&
        cam.position.z < q.z + 1
      )
        continue
      for (const s of both) {
        if (wing && s !== q.side) continue
        const five = kit?.(g, q.kind, s)
        if (five === null) continue
        const key = five ? 'v5' + q.kind + s : 'v4',
          geo = five ? five.geo : (cache[q.kind + s] ??= timber(q.kind, s)),
          pool = (pools[key] ??= []),
          i = (used[key] = (used[key] ?? -1) + 1)
        if (!pool[i]) {
          const a = mesh(geo, five?.material ?? material, 1),
            b = mesh(geo, five?.depth ?? depth)
          scene.add(a)
          live.add(b)
          pool[i] = { a, b }
        }
        const { a, b } = pool[i]
        a.visible = b.visible = true
        a.geometry = b.geometry = geo
        const t = Math.min(1, age / (stake ? 0.51 : s > 0 ? 0.94 : 1.16)),
          fall = Math.min(1, t * t * 1.7),
          bounce = Math.sin(t * Math.PI)
        a.position.set(
          q.x + (wing ? -s * 5.1 : gate ? s * 4.97 : stake ? 0 : s * fall * 1.85),
          groundY(q.x, q.z) + bounce * (stake ? 0.72 : 0.42) - fall * (stake ? 0.27 : gate ? 0.22 : 1.84),
          q.z - (stake ? 2.1 * t : 0),
        )
        a.rotation.set(
          q.hit * Math.sin(q.hit * 42) * 0.17 +
            (wing
              ? -fall * 1.58
              : stake
                ? s * fall * 1.43
                : gate
                  ? -fall * 1.58
                  : (s === 1 ? -0.35 : 0.14) * fall),
          wing ? 0 : gate ? -s * fall * 1.33 : s * t * (s < 0 ? 0.5 : 0.26),
          q.kind !== 'raft' && q.kind !== 'span' && !gate && !stake ? -s * fall * 1.39 : 0,
          'YXZ',
        )
        if (five?.turn) a.rotation.y += five.turn
        if (q.angle) a.rotation.y += q.angle
        if (q.roll) a.rotation.x += q.roll
        if (q.height) a.position.y += q.height
        if (f?.helm) a.position.y = (q.kind === 'raft' ? 2.91 : 2.64) + 0.057 * Math.sin(3 * g.time + q.x)
        a.updateMatrix()
        b.matrix.copy(a.matrix)
        b.matrixWorldNeedsUpdate = true
      }
    }
    for (const key in pools)
      for (let i = (used[key] ?? -1) + 1; i < pools[key].length; i++) {
        const { a, b } = pools[key][i]
        a.visible = b.visible = false
      }
  }
}
