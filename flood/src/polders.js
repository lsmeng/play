// The reed beds become emergency storage after the first levee season.
// Each reading is the volume of water across a 7 x 5 footprint.
export const hollows = [14, 29]
export function lip(s, x) {
  return Math.round(s.m.river(x)) + 4
}
export function reclaim(s) {
  const inherited = s.west != null
  s.west = s.east = s.inspections = 0
  if (s.phase !== 1 && inherited) return
  for (const mid of hollows) {
    for (let u = -4; u <= 4; u++) {
      const x = mid + u,
        ridge = lip(s, x),
        base = (64 - x) * 0.052
      for (let y = ridge - 1; y <= 32; y++) {
        const i = x + 64 * y
        let z =
          y === ridge - 1
            ? 1.18
            : y === ridge || Math.abs(u) === 4 || y === 32
              ? 4.25
              : 0.65 + 0.085 * Math.abs(29 - y) + 0.06 * Math.abs(u)
        s.b[i] = base + z + s.delta[i]
        s.w[i] = 0
      }
    }
  }
}
export function storage(s, mid) {
  let v = 0
  for (let y = 27; y <= 31; y++) for (let x = mid - 3; x <= mid + 3; x++) v += s.w[x + 64 * y]
  return v
}
// The value is sampled at inspection, leaving the rest of the flood for repairs.
export function goals(s) {
  if (s.level !== 1 || !s.phase || s.west == null || s.inspections === 2) return
  switch (s.phase) {
    case 1:
      return { at: 36, west: 10, east: 0 }
    case 2:
      return { at: 36, west: -8, east: 3 }
    case 3:
      return { at: 46, west: 30, east: -2 }
    case 4:
      return s.inspections ? { at: 76, west: 40, east: 9 } : { at: 36, west: 0, east: -2 }
  }
}
export const meets = (v, n) => (n < 0 ? v <= -n : v >= n)
// The raised path carries the last evacuees. A closed gate doubles as a bridge.
export function gap(s) {
  for (let x = 25; x <= 33; x++) {
    const i = x + 64 * lip(s, x)
    if (s.gate[i] !== 1 && s.b[i] < (64 - x) * 0.052 + 3.45) return i
  }
  return -1
}
export function survey(s) {
  s.west = storage(s, 14)
  s.east = storage(s, 29)
  const g = goals(s)
  if (!g || s.tick + 1 !== g.at * 8) return
  if (s.phase === 4 && !s.inspections && gap(s) >= 0) s.failure = 'path'
  else if (!meets(s.west, g.west) || !meets(s.east, g.east)) s.failure = 'storage'
  else s.inspections = s.phase === 4 && !s.inspections ? 1 : 2
}

export function reading(s, g, side, tr) {
  const n = g[side]
  return (
    (side === 'west' ? tr('西|W') : tr('东|E')) +
    ' ' +
    s[side].toFixed(1) +
    (n < 0 ? ' ≤ ' : ' ≥ ') +
    Math.abs(n)
  )
}
export function bulletin(s, tr) {
  const g = goals(s)
  if (!g) return tr('分洪达标，守北堤|Storage met. Hold the north bank.')
  const phase = s.phase
  const lead =
    phase === 4 && !s.inspections
      ? tr(
          '36 秒保东堤连通，后开口<br>76 秒验水 · 西 ≥40 · 东 ≥9|Keep east crest intact till 36 s<br>Open after. At 76 s W ≥40 E ≥9',
        )
      : phase === 1
        ? tr(
            '西洼分洪。青点挖穿南堤，可另选低处|Flood west. Cut through the south ridge at a blue dot or another low spot.',
          )
        : phase === 4
          ? tr('人已撤，开东口分洪|Evacuated. Open east now.')
          : tr('干洼走人，湿洼分洪。封旧口，开新口|Keep the escape route dry. Swap the open cut.')
  return (
    lead +
    '<br>' +
    tr('验水 |Check in ') +
    Math.ceil(g.at - s.time) +
    's · ' +
    ['west', 'east']
      .filter((k) => g[k])
      .map((k) => reading(s, g, k, tr))
      .join(' · ')
  )
}
