// Companies keep their own slots until their line is broken. A screen only
// protects the space behind the men that have actually arrived there.
const { abs, hypot, sin, cos, min, max } = Math
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z)
const tell = (g, type, q) => g.events.push({ type, x: q.x, z: q.z })
export function muster(g) {
  const { men, map, campaign: c } = g
  g.lines = []
  g.retinue = []
  if (!c) return
  if (c.leg === 1)
    for (const m of men)
      if (m.side) {
        m.death = 4
        m.hp = 0
      }
  const openField = ![6, 7, 9].includes(map)
  const offset = [0, 10, 3, -8, 9, -8, 0, 0, -5, 0][map]
  let id = 0
  for (const [type, x, z] of openField
    ? [
        [0, offset, 92],
        [1, offset - 6, 76],
        [2, offset + 5, 61],
        [1, offset + 2, 47],
        [0, offset, 38],
      ]
    : []) {
    const row = { x, z, type, men: [], cd: 2.5 + type, broken: false }
    if (map === 1) {
      row.x += 9
      row.z -= 10
    }
    const n = type === 2 ? 12 : 26
    for (let j = 0; j < n; j++) {
      const m = men[id++],
        col = (j % (n / 2)) - (n / 2 - 1) * 0.5
      m.type = type
      m.hp = type === 0 ? 142 : type === 1 ? 93 : 48
      m.x = m.start = row.x + col * (type === 2 ? 1.65 : 1.14)
      m.z = m.home = row.z - 1.25 * Math.floor(j / (n / 2))
      m.yaw = 0
      m.line = row
      row.men.push(m)
    }
    g.lines.push(row)
  }
  if (c.leg !== 1)
    for (let j = 0; j < 32; j++) {
      const m = men[1344 + j]
      m.company = j + 1
      m.type = 0
      m.hp = 185
      m.x = ((j % 8) - 3.5) * 1.3
      m.z = 110 + (j >> 3) * 1.45
      g.retinue.push(m)
    }
}
const fieldPoint = (from, a, range) => ({
  x: min(37, max(-37, from.x + sin(a) * range)),
  z: min(116, max(15, from.z - cos(a) * range)),
})
export function command(g, input) {
  const { p } = g
  if (!input.signal || g.campaign.leg === 1) return
  // A formed screen can trade its remaining protection for a single sally.
  // Use the troops' position as the origin, even when guarding a moving cart.
  if (g.screen && g.command?.left > 0 && !g.command.advance) {
    const from = g.command.dest
    const manual = hypot(input.x || 0, input.z || 0) > 0.2
    const boss = !manual && g.boss.live && dist(from, g.boss) < 21
    const a = manual
      ? p.yaw + Math.atan2(input.x || 0, input.z || 0)
      : boss
        ? Math.atan2(g.boss.x - from.x, from.z - g.boss.z)
        : p.facing
    const range = boss ? min(16, dist(from, g.boss)) : 13
    const dest = fieldPoint(from, a, range)
    g.command = { advance: true, angle: a, left: 3.6, dest, sally: true, braced: g.command.braced }
    tell(g, 'sally', from)
    tell(g, 'postSound', from)
    return
  }
  if (g.ordersCD || g.morale < 20) return
  const advance = hypot(input.x || 0, input.z || 0) > 0.2
  const a = advance ? p.yaw + Math.atan2(input.x || 0, input.z || 0) : p.facing
  const focus = g.posts[0] || g.boss
  const cargo = focus.cart || focus.ram
  const dest = advance ? fieldPoint(p, a, 15) : cargo || p
  g.command = { advance, angle: a, left: advance ? 5.2 : 7, dest }
  g.ordersCD = g.cooldown
  g.morale -= 8
  g.issued = (g.issued || 0) + 1
  tell(g, advance ? 'push' : 'screen', p)
  tell(g, 'postSound', p)
  if (!advance && g.kit === 1) p.hp = min(p.max, p.hp + 40)
  if (g.kit === 2) {
    p.energy = min(100, p.energy + 36)
    g.fury = 5
  }
  if (g.kit === 0) {
    for (let j = -2; j <= 2; j++)
      g.blasts.push({
        x: dest.x + cos(a) * j * 2 + sin(a) * 3,
        z: dest.z + sin(a) * j * 2 - cos(a) * 3,
        age: 0,
        warn: 1 + j * 0.08,
        r: 3.1,
        allied: true,
      })
  }
}
export function ranks(g, dt, hurt, strike) {
  const { p, command: o } = g
  g.cover = false
  g.screen = false
  if (o?.left > 0) o.left -= dt
  const active = o?.left > 0
  if (active) {
    let arrived = 0
    for (const m of g.retinue) if (m.hp > 0 && dist(m, o.dest) < 6) arrived++
    if (!o.advance && arrived >= 3) {
      if (!o.formed) {
        o.formed = true
        tell(g, 'formed', o.dest)
      }
      g.screen = true
      g.cover = dist(p, o.dest) < 7
    }
    if (o.advance && arrived > 3 && !o.hit) {
      o.hit = true
      tell(g, 'ram', o.dest)
      const power = o.braced ? 2 : 1
      if (g.boss.live && dist(g.boss, o.dest) < 8) {
        strike(g, g.boss, 320 * power, 4, 0, 0)
        g.boss.stun = 1.2
        g.boss.wind = 0
        g.boss.jump = 0
      }
      if (!g.boss.live)
        for (const m of g.men)
          if (!m.side && m.hp > 0 && dist(m, o.dest) < 8)
            strike(g, m, 150 * power, 3, sin(o.angle), -cos(o.angle))
    }
  }
  if (g.phase === 2 || g.quiet) return
  for (const row of g.lines) {
    if (row.broken) continue
    let n = 0,
      front = null
    for (const m of row.men)
      if (m.hp > 0 && !m.flight && !m.hit) {
        n++
        if (!front || dist(p, m) < dist(p, front)) front = m
      }
    if (n < row.men.length * 0.38) {
      row.broken = true
      g.morale = min(100, g.morale + (g.campaign.leg === 2 ? 24 : 4))
      tell(g, 'routed', row)
      continue
    }
    const dz = p.z - row.z,
      dx = abs(p.x - row.x)
    if (row.type === 0 && dz > 0 && dz < 1.25 && abs(p.x - front.x) < 0.98 && !p.skill && !p.dodge) {
      p.z = row.z + 1.25
      if (p.ride) {
        p.ride = false
        hurt(g, 24, front)
        tell(g, 'dismount', p)
      }
    }
    if (row.type === 1 && dz > 0 && dz < 4.8 && dist(p, front) < 5 && !p.dodge && !p.skill && p.ride) {
      p.ride = false
      p.stun = 0.5
      p.inv = 0
      hurt(g, 45, front)
      tell(g, 'dismount', p)
    }
    row.cd -= dt
    if (row.type !== 0 && row.cd <= 0 && (row.type === 1 ? dz > 0 && dz < 7 && dx < 9 : dist(row, p) < 34)) {
      row.cd = row.type === 1 ? 3.8 : 5.8
      const bow = row.type === 2
      tell(g, bow ? 'arrows' : 'pikes', row)
      for (let j = -3; j <= 3; j++) {
        const x = bow ? p.x + j * 1.65 : row.x + j * 2.08,
          z = bow ? p.z + sin(j * 3.74) * 2 : row.z + 3
        g.blasts.push({ x, z, r: bow ? 2.2 : 2.55, age: 0, warn: bow ? 1.5 + j * 0.055 : 0.81, rank: row })
        if (bow)
          g.arrows.push({
            x: front.x,
            z: front.z,
            dx: x - front.x,
            dz: z - front.z,
            life: 0.94,
            visual: true,
          })
      }
    }
  }
}
export function formation(g, m) {
  const o = g.command
  if (m.company && o?.left > 0) {
    const a = o.angle,
      w = (((m.company - 1) % 8) - 3.5) * 1.22,
      h = 2.5 - ((m.company - 1) >> 3) * 1.44
    return [o.dest.x + cos(a) * w + sin(a) * h, o.dest.z + sin(a) * w - cos(a) * h, 10.8]
  }
  if (m.company && g.campaign && !g.quiet && !g.posts[0]?.helm) {
    // Keep an escort in two wings, off the player's sight line.
    const side = m.company % 2 ? 1 : -1
    const i = (m.company - 1) >> 1
    const angle = g.p.yaw,
      lateral = side * (6.5 + (i % 4) * 1.3),
      back = (i >> 2) * 1.4 + (g.boss.live ? 7 : 3)
    return [
      g.p.x + cos(angle) * lateral - sin(angle) * back,
      g.p.z + sin(angle) * lateral + cos(angle) * back,
      7.5,
    ]
  }
  if (m.line && !m.line.broken) return [m.start, m.home, 3]
  return null
}
export const styles = [
  ['闪后重击 · 穿云', 'Dash → heavy thrust'],
  ['蓄怒 · 重击震场', 'Take hits → quake'],
  ['轻重交替 · 回血', 'Alternate hits to heal'],
  ['奔袭 · 越跑越快', 'Run to build speed'],
  ['静立蓄刀 · 重斩', 'Stand still to charge'],
  ['重击聚敌 · 轻斩引爆', 'Heavy pulls · light pops'],
]
export function style(g, a, heavy) {
  const { p, hero } = g
  a.brand = [
    heavy && p.flow > 0,
    heavy && p.rage >= 25,
    p.previous !== undefined && p.previous !== heavy && p.link > 0,
    p.gallop > 0.64,
    heavy && p.focus > 0.5,
    !heavy && p.hook > 0,
  ][hero]
  switch (hero) {
    case 0:
      if (heavy && p.flow > 0) {
        Object.assign(a, { r: 12, lunge: 7, k: 3.7, n: 211, arc: 0.48, pierce: true, duration: 0.39 })
        p.flow = 0
        tell(g, 'pierce', p)
      }
      break
    case 1:
      if (heavy) {
        a.arc = -1
        a.n += p.rage * 1.7
        a.r += p.rage * 0.056
        a.k += p.rage * 0.024
        p.inv = max(p.inv, 0.36)
        p.rage = 0
      }
      break
    case 2:
      if (p.previous !== undefined && p.previous !== heavy && p.link > 0) {
        a.n *= 1.6
        a.duration *= 0.72
        a.siphon = true
      }
      p.previous = heavy
      break
    case 3:
      if (p.ride || g.phase === 2) {
        a.n *= 1 + p.gallop
        a.r += p.gallop * 3
        a.k += p.gallop * 2
      }
      break
    case 4:
      if (heavy && p.focus > 0.5) {
        a.r += p.focus * 5
        a.n += p.focus * 210
        a.arc = -1
        a.k = 4
        a.pierce = true
        tell(g, 'pierce', p)
      }
      p.focus = 0
      break
    case 5:
      if (heavy) {
        a.pull = true
        a.r = 11
        a.n = 23
        a.arc = -1
        a.k = 0.6
      } else if (p.hook > 0) {
        a.arc = -1
        a.n = 173
        a.r = 8
        a.k = 3.8
        p.hook = 0
      }
      break
  }
}

export const names = [
  ['穿云', 'Pierce'],
  ['震怒', 'Rage'],
  ['换手', 'Switch'],
  ['疾驰', 'Gallop'],
  ['蓄刀', 'Focus'],
  ['潮引', 'Hook'],
]
export function signature(g, lang) {
  const p = g.p
  const ready = [
    p.flow > 0 ? 1 : 0,
    p.rage * 0.01,
    p.link && p.previous !== undefined ? 1 : 0,
    p.gallop,
    p.focus,
    p.hook > 0 ? 1 : 0,
  ][g.hero]
  if (!ready) return ''
  const noun = names[g.hero][lang]
  const heavy = lang ? 'Heavy' : '破',
    light = lang ? 'Light' : '斩'
  const keys = [
    heavy,
    Math.floor(ready * 100) + '%',
    p.previous ? light : heavy,
    Math.floor(ready * 100) + '%',
    Math.floor(ready * 100) + '%',
    light,
  ]
  return noun + ' ' + keys[g.hero]
}

// Veteran trials reward the officer's own discipline. A meter carries across
// the approach, so clean field play can strip armour before the duel.
export const trials = [
  ['闪后重刺', 'Dash, heavy'],
  ['带怒重震', 'Rage, heavy'],
  ['交替轻重', 'Alternate hits'],
  ['疾驰出击', 'Strike at speed'],
  ['站定蓄斩', 'Charge, heavy'],
  ['聚后轻击', 'Pull, light'],
]
export function breach(g) {
  const b = g.boss
  if (!g.hard || !g.campaign || b.plates <= 0) return
  b.plates--
  tell(g, 'armor', b.live ? b : g.p)
  if (!b.plates) {
    g.p.energy = 100
    if (b.live) {
      b.stun = 1.85
      b.wind = b.jump = b.guard = 0
    }
    g.morale = min(100, g.morale + 10)
  }
}
