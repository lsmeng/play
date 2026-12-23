import { onRaid } from './sorties.js'
// Shared by the front end and the headless campaign runner.
export const rank = (b) => 1 + Math.min(19, Math.floor(b.xp / 520))
export const price = (b) => 100 + b.skills[b.weapon] * 85
export function forge(b) {
  const n = price(b)
  if (b.gold < n || b.skills[b.weapon] >= 5) return false
  b.gold -= n
  b.skills[b.weapon]++
  return true
}
export const seals = [
  ['令旗', 'Standard', '初始军心 +2', '+2 initial morale'],
  ['战鼓', 'Drum', '初始势 +4', '+4 starting energy'],
  ['马镫', 'Stirrup', '骑速 +1%', '+1% riding speed'],
  ['熟皮', 'Hide', '体力 +5', '+5 health'],
  ['药囊', 'Poultice', '完成军令恢复 +1', '+1 order recovery'],
  ['兵符', 'Tally', '发令冷却 −0.36 秒', 'Signal cooldown −0.36s'],
]
export const collection = (b) =>
  seals.map((_, i) => [...new Set([...(b.legacy || []), ...b.seals])].filter((k) => k % 6 === i).length)
export function dispatch(b) {
  return {
    leg: b.page,
    raid: onRaid(b),
    index: b.trail[b.map * 6 + b.page] || 0,
    art: b.art,
    kit: b.kit,
    perks: collection(b),
    veteran: Object.keys(b.roll || {}).filter((k) => k.startsWith((b.hero || 0) + '-')).length,
    totalTime: b.times?.[b.map * 6 + b.page] || 0,
    savedSide: b.branches?.[b.map * 6 + b.page],
  }
}
export function checkpoint(book, g) {
  book.trail[g.map * 6 + g.campaign.leg] = g.campaign.index
  const k = g.map * 6 + g.campaign.leg
  ;(book.branches ??= {})[k] = { raid: !!g.campaign.raid, safeSide: g.safeSide, wounded: g.wounded, alarm: g.alarm }
  ;(book.times ??= {})[k] = (g.campaign.totalTime || 0) + g.time
  book.gold += 4
  book.xp += 12
}
export function award(book, g) {
  const won = g.end === 'win'
  let score =
    Math.ceil(g.ko * 0.45 + (g.rush ? g.round * 165 : g.phase * 80) + (won ? 350 : 0)) * (g.hard ? 2 : 1)
  if (g.campaign) {
    const k = g.map * 6 + g.campaign.leg
    if (won) {
      delete book.trail[k]
      if (book.times) delete book.times[k]
      if (book.branches) delete book.branches[k]
      const roll = (book.roll ??= {})
      const id = g.hero + '-' + k
      // Only uninterrupted victories qualify for a speed record.
      const prev = roll[id] || {}
      const best = g.campaign.fullRun && (!prev.best || g.time < prev.best)
      const timeKey = g.hard ? 'veteranTime' : 'normalTime'
      g.newBest = g.campaign.fullRun && (!prev[timeKey] || g.time < prev[timeKey])
      roll[id] = {
        ...prev,
        [timeKey]: g.newBest ? +g.time.toFixed(2) : prev[timeKey],
        normal: !g.hard || !!prev.normal,
        best: best ? +g.time.toFixed(2) : prev.best,
        hard: g.hard || prev.hard || false,
        counter: !!(prev.counter || g.countered),
      }
      g.mastered = Object.keys(roll).filter((k) => k.startsWith(g.hero + '-')).length
      g.unlock = !prev.normal && !prev.hard && [3, 6, 10].includes(g.mastered)
      g.firstClear = !book.seals.includes(k)
      g.legacyBonus = !!book.legacy?.includes(k)
      if (g.firstClear) book.seals.push(k)
    }
    score = Math.ceil(score * 0.78)
  }
  if (won) {
    const s = book.stats
    s.win++
    if (g.hard) s.hard++
    if (g.rush) s.rush++
    if (!s.heroes.includes(g.hero)) s.heroes.push(g.hero)
    if (!g.rush) book.stars[g.map] = Math.max(book.stars[g.map] || 0, g.hard ? 2 : 1)
  }
  book.xp += score
  book.gold += Math.ceil(score / 4)
  return score
}
