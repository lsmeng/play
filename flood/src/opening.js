// The very first flood of a brand new player. One stroke, one consequence:
// the crest is already under the bridge, a cut to the south hollow swallows
// enough of it to keep the homes dry. Rules after this wave are untouched:
// graduate() replays the same cut on the ordinary map and hands over.
import { idx, W, H, clamp } from './maps.js'
export const K = { floor: -1.6, bed: -1.3, hw: 1, reach: 22, hd: 3.35, hold: 22, T: 56, soak: 0.03, lip: 1.05, lean: 12, gutter: 0.013 }
const base = (x) => (W - x) * 0.052
const inHollow = (x, y, r = 4.2) => Math.hypot(x - 24, y - 27) < r
export function opening(Sim, o = {}) {
  const s = new Sim(0, 0),
    k = { ...K, ...o }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = idx(x, y)
      if (inHollow(x, y, 4)) s.b[i] = base(x) + k.floor
      // A low shoulder in front of the homes. The crest tops it unless relieved.
      if (x > 37 && x < 49 && y > 7 && y < 14 && Math.abs(y - s.m.river(x)) > 2.2)
        s.b[i] = Math.max(s.b[i], base(x) + k.lip)
    }
  s.first = { ...k, path: [], open: false }
  for (let n = 0; n < 24; n++) feed(s)
  return s
}
// Stage of the swollen reach above the bridge: a held crest, then the fall.
export const stage = (f, t) => 0.8 + (f.hd - 0.8) * clamp((f.hold + 9 - t) / 9)
export function feed(s) {
  const f = s.first,
    top = stage(f, s.time)
  for (let x = 0; x <= f.reach; x++) {
    // The front leans downstream instead of standing as a wall.
    const u = clamp((f.reach + 1 - x) / f.lean),
      crest = 0.8 + (top - 0.8) * u * u * (3 - 2 * u)
    const m = Math.round(s.m.river(x))
    for (let y = m - 3; y <= m + 3; y++) {
      const i = idx(x, y),
        need = base(x) + crest - s.b[i] - s.w[i]
      if (need > 0) {
        s.w[i] += need * 0.3
        s.mud[i] += need * 0.006
      }
    }
  }
}
export function drink(s) {
  // Village gutters carry off a trickle, never a flood. Banked, they catch up.
  const out = s.first.patched ? 0.05 : s.first.gutter
  for (let y = 3; y < 12; y++) for (let x = 38; x < 49; x++) s.w[idx(x, y)] = Math.max(0, s.w[idx(x, y)] * (1 - out) - out * 0.04)
  for (let y = 22; y < 32; y++)
    for (let x = 19; x < 30; x++) if (inHollow(x, y)) s.w[idx(x, y)] *= 1 - s.first.soak
}
// One pass of the spade takes the whole section down to grade.
export function carve(s, i) {
  const { bed, hw, path } = s.first,
    cx = i % W,
    cy = (i / W) | 0
  if (path.includes(i)) return false
  s.first = { ...s.first, path: [...path, i] }
  for (let y = cy - hw; y <= cy + hw; y++)
    for (let x = cx - hw; x <= cx + hw; x++) {
      if (x < 1 || y < 1 || x > W - 2 || y > H - 2) continue
      if (Math.abs(x - s.m.town[0]) < 5 && Math.abs(y - s.m.town[1]) < 4) continue
      const q = idx(x, y),
        cut = s.b[q] - base(x) - bed
      if (cut > 0) {
        s.b[q] -= cut
        s.delta[q] -= cut
        s.wall[q] = 0
      }
    }
  s.cut++
  s.first.open = joined(s)
  return true
}
// Does the cut run all the way from the river to the hollow?
export function joined(s) {
  const seen = new Set(),
    todo = s.first.path.filter((i) => Math.abs(((i / W) | 0) - s.m.river(i % W)) < 4)
  while (todo.length) {
    const i = todo.pop()
    if (seen.has(i)) continue
    seen.add(i)
    if (inHollow(i % W, (i / W) | 0, 5)) return true
    for (const q of s.first.path)
      if (!seen.has(q) && Math.abs((q % W) - (i % W)) < 3 && Math.abs(((q / W) | 0) - ((i / W) | 0)) < 3) todo.push(q)
  }
  return false
}

// Hand over to the ordinary first river. The same cut (two spades deep, one
// tile wide) is dug on the ordinary map and its ordinary first wave is run, so
// everything from wave two on starts exactly where it always has.
export function graduate(Sim, first) {
  const s = new Sim(0, 0)
  const own = first.path.filter((i) => Math.abs(((i / W) | 0) - s.m.river(i % W)) > 1.5 && !inHollow(i % W, (i / W) | 0, 3))
  const line = first.open && own.length < 15 ? own : [18, 19, 20, 21, 22, 23, 24].map((y) => idx(24, y))
  for (let n = 0; n < 2; n++) for (const i of line) s.act(i, 0)
  s.start()
  while (s.status === 'run') s.step()
  // The homes were kept dry in this telling.
  Object.assign(s, { status: 'win', hp: 100, failure: null })
  s.next(0)
  return s
}
