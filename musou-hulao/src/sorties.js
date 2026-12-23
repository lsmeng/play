// Alternate opening orders. They replace the first order of each optional
// challenge. Story, including old saves mid-mission, follows its original path.
export function onRaid(book) {
  const k = book.map * 6 + book.page
  return !!book.page && (!book.trail[k] || !!book.branches?.[k]?.raid)
}
const names = [
  ['借炮毁楼', 'Friendly fire'],
  ['截杀游骑', 'Run down scouts'],
  ['传递烽火', 'Beacon relay'],
  ['踏影潜入', 'Blackout'],
  ['断连环索', 'Break the chain'],
  ['引燃地雷', 'Light the fuse'],
]
export function route(map, leg) {
  if (!leg) return []
  const first = (map + [0, 3, 2, 1, 4, 0][leg]) % 6
  return [first, (first + 1 + ((leg + Math.floor(map / 3)) % 5)) % 6]
}
export const plan = (map, leg) => route(map, leg).map((id) => names[id])
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const aim = (f, q) => {
  f.x = q.x
  f.z = q.z
}
const mark = (g, q, type = 'postSound') => g.events.push({ type, x: q.x, z: q.z })
const burst = (g, q, r, w, allied = false) => {
  const a = { x: q.x, z: q.z, age: 0, r, warn: w, allied }
  g.blasts.push(a)
  return a
}
const retire = (g, q) => {
  q.hp = 0
  q.broken = g.time
  mark(g, q)
}
export function sortie(g, f, id, decor, threat) {
  const { map, campaign: c } = g
  const wing = (map + c.leg + c.index) % 2 ? 1 : -1
  const near = 17 + ((map * 7 + c.leg) % 10)
  const pts = [
    [near * wing, 91],
    [-near * wing, 73],
    [wing * 15, 50],
    [-wing * 23, 31],
    [wing * 26, 29],
    [-wing * 20, 56],
  ]
  if (c.index) pts.reverse()
  f.sortie = id
  f.title = names[id]
  f.limit = 65
  f.spawn = [0, c.index ? 39 : 106]
  f.cool = 2.3
  f.count = [4, 3, 6, 4, 4, 3][id]
  f.nodes = pts
    .slice(0, f.count)
    .map(([x, z]) => decor(g, ['bolt', 'cord', 'lamp', 'lamp', 'cord', 'oil'][id], x, z))
  aim(f, f.nodes[0])
  if (id === 1) {
    f.riders = f.nodes.map(({ x, z }, j) => ({
      x,
      z,
      walk: 0,
      facing: 0,
      move: 0,
      wait: 0,
      hp: 1,
      ride: true,
      hit: 0,
      lap: j,
    }))
  }
  if (id === 3) g.quiet = true
  if (id === 4 || id === 5) {
    f.sources = f.nodes.map((q) => decor(g, id === 4 ? 'cord' : 'lamp', -q.x, q.z + 6))
    aim(f, f.sources[0])
  }
  if (id !== 3) for (const q of f.nodes) threat(g, q.x, q.z, 15)
}
export function raid(g, f, dt) {
  const { p } = g,
    i = f.stage,
    q = f.nodes[i],
    id = f.sortie
  const near = dist(p, f) < 5
  const hit = g.events.some((e) => e.type === 'cut' && e.manual)
  let ok = false
  f.cool -= dt
  if (id === 0) {
    if (f.cool <= 0) {
      f.shell = burst(g, p, 6, 1.55)
      f.cool = 3.65
    }
    const locked = f.shell && dist(f.shell, q) < 6
    f.hint =
      locked && !f.shell.fired
        ? ['已锁定！离开红圈', 'Locked! Leave the blast']
        : ['贴近弩台诱炮，红圈出现后闪开', 'Bait a shot at the bolt thrower, then dash out']
    ok = locked && f.shell.fired
    if (ok) f.shell = null
  } else if (id === 1) {
    const r = f.riders[i]
    const dst = f.nodes[(r.lap + 1) % f.count]
    const run = Math.min(9, dist(r, dst) / dt)
    r.facing = Math.atan2(dst.x - r.x, r.z - dst.z)
    r.move = run
    r.walk += dt * run
    r.x += Math.sin(r.facing) * dt * run
    r.z -= Math.cos(r.facing) * dt * run
    if (dist(r, dst) < 0.5) r.lap++
    aim(f, r)
    f.hint = ['追上前骑，策马撞击或近身重击', 'Run down the lead scout or use a close heavy']
    ok = dist(p, r) < (hit ? 5.6 : 3.3) && (hit || (p.ride && p.move > 7))
    if (ok) {
      r.hp = 0
      r.fall = 1
      burst(g, r, 7, 0.1, true)
      mark(g, r, 'ram')
    }
  } else if (id === 2) {
    f.hint = ['上马传火，每盏灯之间不超过六秒', 'Carry the flame on horseback. Six seconds per leg']
    if (i && f.cool < 0) {
      f.stage--
      aim(f, f.nodes[f.stage])
      f.nodes[f.stage].lit = false
      f.cool = 6
      mark(g, p, 'pursuit')
      return false
    }
    f.status = i ? [f.cool.toFixed(1) + ' 秒', f.cool.toFixed(1) + ' s'] : null
    ok = near && p.ride
    if (ok) {
      q.lit = true
      f.cool = 6
      burst(g, q, 9, 0.25, true)
    }
  } else if (id === 3) {
    // Darkness is safe. A dash can spend the remaining distance in light.
    const t = f.elapsed % 5
    const dark = t < 3
    for (const lamp of f.nodes) lamp.lit = !dark
    f.hint = dark
      ? ['灯灭，疾行！灯亮前松开方向', 'Dark! Move, then stop before the light']
      : ['灯亮，停步或闪避，走动招箭', 'Light! Stand still or dash. Walking draws arrows']
    f.status = [
      (dark ? '灭 ' : '亮 ') + ((dark ? 3 : 5) - t).toFixed(1),
      (dark ? 'Dark ' : 'Lit ') + ((dark ? 3 : 5) - t).toFixed(1),
    ]
    if (!dark && p.move > 1 && !p.dodge && f.cool <= 0) {
      f.cool = 0.6
      burst(g, p, 6, 0.55)
    }
    ok = near && dark
  } else if (id === 4) {
    f.hint = f.link
      ? ['绳索绷紧！六秒内重击另一端', 'Taut! Smash the far end in six seconds']
      : ['重击两头红索，先断近端', 'Heavy strike both red ties. Start here']
    if (f.link && f.cool < 0) {
      f.link = false
      aim(f, f.sources[i])
      f.status = null
      return false
    }
    if (f.link) f.status = [f.cool.toFixed(1) + ' 秒', f.cool.toFixed(1) + ' s']
    if (hit && dist(p, f) < 5.6) {
      if (f.link) {
        retire(g, f.sources[i])
        ok = true
      } else {
        f.link = true
        f.cool = 6
        aim(f, q)
        mark(g, p, 'break')
      }
    }
  } else {
    f.hint = f.link
      ? ['逼近油桶后闪避，让火种落地', 'Dash beside the oil to drop the fuse']
      : ['到灯下取火，带到对面油桶', 'Pick up a flame and take it to the oil']
    if (!f.link && near) {
      retire(g, f.sources[i])
      f.link = true
      aim(f, q)
    } else if (f.link && near && p.dodge) {
      burst(g, q, 9, 1.2)
      for (let j = 1; j < 4; j++) burst(g, { x: q.x * (1 - j / 3), z: q.z + 6 * j }, 6, 0.35 * j, true)
      ok = true
    }
  }
  if (!ok) return false
  if (id !== 2) retire(g, q)
  else mark(g, q)
  if (id === 4) burst(g, q, 10, 0.24, true)
  f.link = false
  f.status = null
  f.progress = ++f.stage / f.count
  if (f.stage === f.count) return true
  aim(f, (f.sources || f.riders || f.nodes)[f.stage])
  return false
}
