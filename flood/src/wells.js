// Drought relief is a withdrawal, not a score added for visiting a marker.
import { idx } from './maps.js'

export function caravans(s) {
  let p = s.phase
  s.drawn = 0
  s.detour = false
  if (!p) return
  let sites = [[], [34], [43], [35, 49], [42, 54]][p]
  sites.forEach((x, j) => {
    const i = idx(x, Math.round(s.m.river(x)))
    const at = s.limit + 4 + j * 21
    s.marks.push({ i, at, due: at + 18, load: p === 4 ? 20 : 16, paid: false })
  })
}
export function stopAt(s, i) {
  return s.marks.find(
    (m) =>
      m.load &&
      !m.paid &&
      s.time >= m.at &&
      s.time < m.due &&
      Math.hypot((i % 64) - (m.i % 64), (i >> 6) - (m.i >> 6)) <= 2,
  )
}
function area(s, i, r, share = 0) {
  let amount = 0
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const k = i + x + 64 * y
      amount += s.w[k]
      if (share) s.w[k] *= 1 - share
    }
  return amount
}
export function reserve(s, m) {
  return Math.max(0, m.load - area(s, m.i, 1))
}
export function deliver(s, m) {
  const need = reserve(s, m)
  area(s, m.i, 1, need ? 1 : m.load / area(s, m.i, 1))
  if (need) {
    const stock = area(s, s.pond, 3)
    area(s, s.pond, 3, Math.min(1, need / stock))
    s.drawn += Math.min(need, stock)
    if (stock < need) s.failure = 'empty'
  }
  m.paid = true
  s.gain = s.w[s.pond]
}
