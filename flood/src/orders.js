import { idx, clamp } from './maps.js'
// Seasonal work orders. One optional field operation can replace a supply bonus.
export const offers = [
  [
    '闸下抄水|Gauge watch',
    '在期限内让标尺水深维持 0.16 至 1.65 共 8 秒|Hold gauge between 0.16 and 1.65 for 8 s before deadline.',
  ],
  [
    '围护古井|Keep well',
    '期限到时井口水深不超 0.1，须筑堤三次|Keep well ≤ 0.1 at deadline. Bank three times.',
  ],
  [
    '急送柴石|Rush order',
    '在标点三格内堆料 4 次，开工后才算|Raise four times within three cells after launch.',
  ],
  [
    '寻泉|Spring search',
    '水深低于 0.04 时挖标点两次，期限到时深于 0.1|Cut twice below 0.04. Depth above 0.1 at deadline.',
  ],
]
export function offer(s, phase = s.phase) {
  let n = (phase + s.level) % 4,
    x = 13 + ((s.level * 7 + phase * 17) % 30)
  let z = Math.round(s.m.river(x)) + [3, -5, 6, -4][n]
  return { n, i: idx(x, z), due: Math.round(s.m.waves[phase][0] * 0.71), value: 0, state: 0 }
}
export function record(s, i, k) {
  let o = s.order
  if (!o || o.state) return
  if (o.n === 1 && k === 1) o.value++
  if (o.n === 2 && s.tick && k === 1 && Math.hypot((i % 64) - (o.i % 64), (i >> 6) - (o.i >> 6)) <= 3)
    o.value++
  if (o.n === 3 && k === 0 && o.i === i && s.w[i] < 0.04) o.value++
}
export function inspect(s) {
  let o = s.order
  if (!o || o.state) return
  let h = s.w[o.i]
  if (!o.n && h >= 0.16 && h <= 1.65) o.value += 0.125
  if (s.time >= o.due) {
    let ok = [o.value >= 8, h <= 0.1 && o.value >= 3, o.value >= 4, o.value >= 2 && h > 0.1][o.n]
    o.state = ok ? 1 : -1
    if (ok) {
      s.work += 22
      s.earth += 8
      s.hp = Math.min(100, s.hp + 25)
      s.deeds++
    }
  }
}
