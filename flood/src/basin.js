import { idx, clamp } from './maps.js'
// Cross sections of the populated terraces. A cut bank can now spill
// down a distributary, while a narrow mouth can be closed or deepened.
export function basin(s, x, y, h, base) {
  const {
    level: L,
    m: {
      river: r,
      town: [u, v],
    },
  } = s
  if (!L) return h
  if (L === 1) {
    const a = Math.round(r(x))
    if (y >= a + 3 && x < 12) return Math.min(h, base + 3.8 + (y - a) * 0.06)
    if (y === a - 4) return base + (x < 9 ? 12 : 5.25)
    if (y === a - 3) return base + 1.18
    if (x < 7 && y < a - 4) return base + 12
    if (y < a - 4) {
      const line = Math.max(v, Math.round(11 - (x - 8) * 0.16))
      const q = Math.abs(y - line)
      return base + 0.38 + Math.min(3.8, 0.53 * q) + 0.09 * Math.cos(y * 0.6 - x * 0.8)
    }
    return h
  }
  const gap = Math.abs(x - u)
  let end = Math.round(r(x))
  if (L === 2) end -= Math.round(clamp((60 - x) / 13) * 8)
  if (L === 4) end -= Math.round(Math.min(7, (56 - x) * 0.65))
  if (gap > 7 || y > end || y < v - 3) return h
  let g = [0, 0, 0.45, 0.72, 0.66, 0.78, 0.83, 0.5, 0.75, 1.16, 0.84, 1.14][L]
  if (gap > 5 && ![9, 10, 11].includes(L)) return h
  let bank = Math.min(3, Math.abs(y - v)) * 0.025 + g + Math.min(1.4, gap * 0.12)
  // A rock spur pinches the mouth of the bay.
  if (L === 10 && y <= v + 1 && gap >= 4) return Math.max(h, base + 3.2)
  if ([5, 9, 10, 11].includes(L) && y === v + 2 && gap >= 3 && gap <= 7) return Math.max(base + 3.5, h)
  return Math.min(h, base + bank)
}
