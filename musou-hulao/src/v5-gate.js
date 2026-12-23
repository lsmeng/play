// v5 gate: public entry. load(); gateway({scene,still,groundY}); timbers({ink}); lab(ctx)
import { mesh } from './lib.js'
import { loadTex } from './v5-gate-mat.js'
export { gateway, FIRES, DIM } from './v5-gate-pass.js'
export { timbers } from './v5-gate-timber.js'
import { gateway } from './v5-gate-pass.js'
import { timbers } from './v5-gate-timber.js'
export const load = loadTex
export async function lab({ scene, still, live, groundY, wall }) {
  await load(); wall.toggle(false)
  const g = await gateway({ scene, still, groundY }), t0 = performance.now(), kit = timbers(), ms = Math.round(performance.now() - t0)
  const put = (k, x, z, ry = 0) => { const q = kit[k], a = mesh(q.geo, q.material, 1), b = mesh(q.geo, q.depth); a.position.set(x, groundY(x, z), z); a.rotation.y = ry; a.updateMatrix(); a.updateMatrixWorld(true); b.matrix.copy(a.matrix); b.updateMatrixWorld(true); scene.add(a); still.add(b) }
  put('brazier', -17.6, 97); put('stakes', -14, 97); put('cart', -9.6, 97, 0.7); put('mantlet', -6.6, 97, -0.2); put('banner', -4.6, 97); put('ram', -1.4, 95.5, -0.45); put('tower', 4.4, 94); put('gate_r', 12.4, 96); put('gate_l', 7.4, 96); put('wing_r', 13, 96)
  window.LAB.gy = groundY; window.LAB.info = { ...g.info, timberMs: ms, tris: Object.fromEntries(Object.entries(kit).map(([k, v]) => [k, v.tris])) }
  return { update() {} }
}
