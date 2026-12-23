// Eight rule sets. Keep the habitat's climax, remix the approach and score each separately.
export const vows = [
  ['孤刃', 'Single edge', '禁绝技，第三击震退近敌', 'No arts · third strike repels enemies'],
  ['流火', 'Embers', '阵亡的兽会自爆，闪避留火克敌', 'Fallen foes explode · rolls leave friendly fire'],
  [
    '百步',
    'Far shot',
    '远射增伤，近射减半，闪避齐射',
    'Close shots halved · long shots and roll volleys',
  ],
  [
    '破军',
    'Breaker',
    '群兽披甲，重击回气，处决震地',
    'Armored packs · heavy hits grant qi · executions quake',
  ],
  ['逐星', 'Starfall', '追星连坠，诱它落在敌群中', 'Bait a trail of falling stars into the pack'],
  [
    '借命',
    'Borrowed time',
    '战斗耗血，斩杀夺命，绝技汲血',
    'Bleed in combat · drain with kills and arts',
  ],
  ['回澜', 'Undertow', '飞弹加速，闪身反射近处飞弹', 'Fast shots · rolls return nearby volleys'],
  [
    '长夜',
    'Long night',
    '兽群越战越快，夺灯与斩杀使夜色退去',
    'Foes accelerate · kills and lamps reset the night',
  ],
]
export const arms = [0, 1, 2, 3, 2, 0, 1, 3]
export function remix(g, score) {
  let v = g.journey.vow
  if (!v || g.room === 9) return score[g.room]
  let n = [2, 4, 5, 7, 8, 1, 2, 4][v - 1],
    r = (n * g.room + v + g.land) % 9
  let c = score[r]
  if (c === 'Q' && v % 2 === 0) return 'D'
  if (c === 'L' && v > 3) return 'T'
  return c
}
export function oathStep(g) {
  const v = g.journey.vow,
    p = g.p,
    q = g.quest
  if (!v || q.kind === 'Q') return
  const fire = (o, t, r) =>
    g.hazards.push({ x: o.x, z: o.z, fire: true, safe: v === 2, r, ttl: t, total: t })
  if (v === 2 && p.roll && !q.rolling) fire(p, 1.21, 1.73)
  if (v === 7 && p.roll) {
    for (let b of g.balls)
      if (!b.ally && Math.hypot(b.x - p.x, b.z - p.z) < 2.85) {
        b.ally = true
        b.a += Math.PI
        b.v = 96
        b.s *= 1.3
        b.art = true
        if (g.land === 6 && 'XYZ'.includes(q.kind) && g.time > (q.block || 0)) {
          q.block = g.time + 0.8
          q.step++
          g.event('perfect', p)
        }
      }
  }
  if (v === 3 && p.roll && !q.rolling)
    for (let i = -2; i <= 2; i++) g.shoot(p, p.a + i * 0.18, 17, 27, true, 0.74, 1, true)
  q.rolling = !!p.roll
  if (v === 5 && g.time > q.stars) {
    q.stars = g.time + 3.5
    for (let i = 0; i < 3; i++)
      fire(
        { x: p.x + i * Math.sin(p.moveA || 0), z: p.z + i * Math.cos(p.moveA || 0) },
        1.15 + 0.29 * i,
        1.5,
      )
  }
  if (v === 6 && g.es.length && g.time > q.bleed) {
    q.bleed = g.time + 2
    p.hp = Math.max(1, p.hp - 3)
  }
  if (v === 8) {
    if (q.progress !== q.step + g.kills) {
      q.progress = q.step + g.kills
      q.night = g.time
    }
    for (let e of g.es) {
      e.baseSpeed ??= e.v
      e.v = e.baseSpeed * (1 + Math.min(0.94, (g.time - q.night) * 0.09))
      e.cd -= 0.008
    }
  }
}
