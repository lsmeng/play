// A battle does not reset when its officer arrives. At 2/3 health the
// commander turns the battlefield against you. Fight through the danger,
// or set up the map-specific counter for a knockdown.
const { hypot, min, max, sin, cos, PI } = Math
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
const inside = (x, z) => ({ x: max(-34, min(34, x)), z: max(18, min(112, z)) })
const tell = (g, key, q) => g.events.push({ type: key, x: q.x, z: q.z })
export const counters = [
  ['诱吕布砸中石阵', 'Bait the leap onto stone'],
  ['避开架刀，重击背后的桥索', 'Cut the rope behind the guard'],
  ['引扇射击中火油', 'Lure the fan shot into oil'],
  ['横闪让敌将冲进水涡', 'Sidestep into the whirlpool'],
  ['靠弩台发令，反射连弩', 'Signal at the battery to return fire'],
  ['引他踩进自己的火场', 'Lure him through his fire'],
  ['击灭他的巡灯，打断增援', 'Smash his lanterns to cut off aid'],
  ['引他踩坑，闪开斧刃', 'Lead him into the pit'],
  ['沿蓝色冰道冲刺撞将', 'Dash along the ice into him'],
  ['站入缺星处，闪过星落', 'Stand in the missing star and dodge'],
]
function place(g, kind, x, z) {
  const q = { ...inside(x, z), kind, hp: 1, hit: 0, angle: 0 }
  g.scenery.push(q)
  return q
}
function impact(g, q, r, warn, allied = false) {
  g.blasts.push({ x: q.x, z: q.z, r, warn, age: 0, allied })
}
export function setTurn(g) {
  const { p, boss: b, map } = g
  const t = (g.turn = { elapsed: 0, done: false, hits: 0, threshold: 1 })
  const types = ['rock', 'cord', 'oil', 'eddy', 'bolt', null, 'lamp', 'pit', 'ice', 'lamp']
  const a = Math.atan2(b.x - p.x, p.z - b.z)
  const dx = sin(a),
    dz = -cos(a)
  if (map === 5) return
  const range = [-4, 6, -5, -3, -6, 0, 7, -3, 0, -5][map]
  const q = (t.anchor = place(g, types[map], p.x + dx * range, p.z + dz * range))
  if (map === 8) q.angle = a
  if (map === 6) {
    t.second = place(g, 'lamp', p.x + dz * 9, p.z - dx * 9)
    t.threshold = 2
  }
}
export function turn(g, dt) {
  const t = g.turn
  if (!t || t.done || !g.boss.live) return
  const { p, map, boss: b } = g,
    q = t.anchor
  t.elapsed += dt
  t.cool = max(0, (t.cool || 0) - dt)
  const heavy = g.events.some((e) => e.type === 'cut' && e.manual)
  const close = q && distance(p, q) < 5.6
  const enemy = q && distance(b, q) < 4.5
  const slam = g.events.some((e) => e.type === 'slam')
  let success = false
  switch (map) {
    case 0:
      success = slam && enemy
      if (slam && !enemy) impact(g, q, 4, 1.65)
      break
    case 1:
      if (heavy && close && !t.cool) {
        if (b.guard) {
          impact(g, p, 4, 0.9)
          t.cool = 1
        } else success = true
      }
      break
    case 2:
      success = g.blasts.some((a) => a.chief && !a.fired && a.warn - a.age <= dt && distance(a, q) < 3.2)
      if (success)
        for (let j = -2; j <= 2; j++)
          impact(g, { x: b.x + j * 2, z: b.z }, 3, 0.15 + 0.12 * Math.abs(j), true)
      break
    case 3:
      q.angle += dt * 2
      if (close) p.x += (q.x - p.x) * dt * 0.76
      success = enemy && b.wind > 0 && b.wind < b.total * 0.25
      break
    case 4:
      success = close && (g.input.signal || (heavy && g.campaign.leg === 1))
      if (success) impact(g, b, 7, 0.41, true)
      break
    case 5:
      success = g.fires?.some((f) => distance(f, b) < f.r)
      break
    case 6:
      if (!t.cool) {
        for (let j = 0; j < 5; j++)
          impact(g, { x: p.x + sin(j * 1.256) * 6, z: p.z + cos(j * 1.256) * 6 }, 2.65, 1.38)
        t.cool = 6
      }
      if (close && heavy) {
        q.hp = 0
        q.broken = g.time
        t.hits++
        if (t.hits === 2) success = true
        else t.anchor = t.second
      }
      break
    case 7:
      success = enemy
      break
    case 8:
      success = p.dodge && distance(p, b) < 4.8 && close
      break
    case 9:
      if (b.wind && b.seq !== t.seq) {
        const a = (7 * PI) / 4 + b.seq * 1.2
        Object.assign(q, inside(p.x + sin(a) * 5, p.z + cos(a) * 5))
        t.seq = b.seq
      }
      success = close && p.dodge > 0
      break
  }
  if (success) {
    t.done = true
    g.countered = true
    b.plates = 0
    if (q) {
      q.hp = 0
      q.broken = g.time
    }
    const n = Math.ceil(b.max * 0.42)
    b.hp = max(0, b.hp - n)
    b.wind = b.guard = b.jump = 0
    b.stun = 2.4
    b.cd = 2.7
    p.energy = 100
    g.shake = 0.31
    g.freeze = 0.12
    g.events.push({ type: 'bossHit', x: b.x, z: b.z, n, guard: false })
    tell(g, 'break', q || b)
    tell(g, 'reverse', b)
  }
}
