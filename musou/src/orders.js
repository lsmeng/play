// Campaign orders. A post is also the navigation anchor for a moving objective.
export const routes = [
  ['take', 'gate'],
  ['rescue', 'chase'],
  ['tower', 'hold'],
  ['hold', 'ambush'],
  ['ambush', 'chase'],
  ['tower', 'rescue'],
  ['tower', 'chase'],
  ['gate', 'ambush'],
  ['rescue', 'hold'],
  ['take', 'ambush'],
]
export const titles = {
  take: ['夺先锋旗', 'Take flag'],
  gate: ['破关门', 'Breach gate'],
  tower: ['毁箭楼', 'Raze tower'],
  rescue: ['解救援军', 'Rescue allies'],
  hold: ['限时守旗', 'Defend flag'],
  ambush: ['击溃伏兵', 'Break ambush'],
  chase: ['截杀信使', 'Hunt couriers'],
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function emit(g, type, q) {
  g.events.push({ type, x: q.x, z: q.z, kind: q.kind })
}
export function deploy(g) {
  g.props = []
  if (g.rush) return
  const add = (kind, x, z, hp, w, d) => {
    const obj = { kind, x, z, hp, max: hp, w, d, hit: 0, broken: -1 }
    g.props.push(obj)
    return obj
  }
  g.posts.forEach((f, i) => {
    f.kind ??= routes[g.map][i]
    f.site = { x: f.x, z: f.z }
    if (f.kind === 'gate') f.structure = add('gate', f.x, f.z, 530, 5, 0.68)
    if (f.kind === 'gate') for (let s of [-1, 1]) add('wing', f.x + s * 10.1, f.z, 285, 5.04, 0.29).side = s
    if (f.kind === 'tower') f.structure = add('tower', f.x, f.z, 386, 1.75, 1.72)
    if (f.kind === 'chase' || (g.campaign && !f.structure)) return
    const x = i ? g.posts[0].x : 0
    const center = f.x + (x - f.x) * 0.34
    for (const off of [-5.9, 0, 5.9]) add('stakes', center + off, f.z + 11 + (off ? 1 : 0), 59, 2.05, 0.43)
  })
  if (g.posts[0].kind === 'tower') g.volley = 0.98
  // Use the same footprints for soldiers, including a rebound on a low flight.
  g.resolveTroop = (m) => {
    if (g.phase === 2) return
    for (const q of g.props) {
      if (!q.hp || Math.abs(m.z - q.z) > q.d + 0.25 || m.y > (q.kind === 'stakes' ? 1.13 : 5)) continue
      const x = m.x - q.x,
        z = m.z - q.z,
        dx = q.w + 0.25 - Math.abs(x),
        dz = q.d + 0.25 - Math.abs(z)
      if (dx <= 0 || dz <= 0) continue
      if (dx < dz) {
        m.x += Math.sign(x || 1) * dx
        m.vx *= -0.28
      } else {
        m.z += Math.sign(z || 1) * dz
        m.vz *= -0.28
      }
    }
  }
  begin(g)
}
export function begin(g) {
  const f = g.posts[g.phase]
  if (!f) return
  f.elapsed = 0
  f.squad = []
  f.limit = { rescue: 30, hold: 29, chase: 18 }[f.kind] || 0
  f.timeLeft = f.limit
  if (f.kind === 'rescue') {
    for (let j = 0; j < 12; j++) {
      const m = g.men[g.men.length - 1 - j]
      const x = f.x + 3 * Math.sin(j * 0.524),
        z = f.z + 3 * Math.cos(j * 0.524)
      Object.assign(m, {
        x,
        z,
        hp: 240,
        death: 0,
        y: 0,
        hit: 0,
        flight: null,
        air: 0,
        attacking: false,
        swing: 0,
        task: 'ally',
        goal: { x, z },
      })
      f.squad.push(m)
    }
  }
  if (f.kind === 'chase') {
    f.x = (g.campaign ? g.p.x : g.posts[0].x) * 0.65 + f.x * 0.35
    f.z = g.campaign ? Math.max(25, g.p.z - 18) : g.posts[0].z - 17
    squad(g, f, 'runner', 9)
  }
}
function squad(g, f, task, n) {
  // Draw a detachment from the uncommitted ranks. Do not resurrect casualties.
  const pool = g.men.filter((m) => !m.side && m.hp > 0 && !m.y && !m.flight && !m.task && dist(m, g.p) > 14)
  pool.sort((a, b) => dist(b, g.p) - dist(a, g.p))
  const run = task === 'runner'
  for (let j = 0; j < Math.min(n, pool.length); j++) {
    const m = pool[j],
      sign = j % 2 ? 1 : -1
    const x = run ? f.x + ((j % 3) - 1) * 1.55 : f.x + sign * (15 + m.seed * 5),
      z = run ? f.z - Math.floor(j / 3) * 1.7 : f.z + Math.sin(j * 3.83) * 7
    const goal = run ? { x: (g.map === 1 ? 15 : -14) + ((j % 3) - 1) * 2, z: 15 + Math.floor(j / 3) * 2 } : f
    Object.assign(m, {
      x,
      z,
      hp: run ? 65 : 49,
      task,
      goal,
      type: run ? 1 : j % 2,
      swing: 0,
      attacking: false,
      hit: 0,
      cd: m.seed,
      yaw: run ? Math.PI : -sign * 1.57,
    })
    f.squad.push(m)
  }
  emit(g, task, f)
}
export function breakHit(g, q, n) {
  if(q.locked)return
  q.hp = Math.max(0, q.hp - n)
  q.hit = 0.17
  emit(g, 'wood', q)
  if (!q.hp) {
    q.broken = g.time
    emit(g, 'break', q)
    g.shake = q.kind === 'stakes' ? 0.11 : 0.31
    g.p.energy = Math.min(100, g.p.energy + 6)
    g.morale = Math.min(100, g.morale + 2)
  }
}
export function collide(g, dt) {
  const p = g.p
  for (const q of g.props) {
    q.hit = Math.max(0, q.hit - dt)
    if (!q.hp) continue
    const x = p.x - q.x,
      z = p.z - q.z,
      dx = q.w + 0.51 - Math.abs(x),
      dz = q.d + 0.54 - Math.abs(z)
    if (dx > 0 && dz > 0) {
      if (p.ride && p.move > 8 && q.kind === 'stakes') {
        breakHit(g, q, 100)
        continue
      }
      if (dx < dz) p.x += Math.sign(x || 1) * dx
      else p.z += Math.sign(z || 1) * dz
    }
  }
}
export function order(g, f, dt) {
  const d = dist(g.p, f),
    near = d < 7.5
  f.elapsed += dt
  f.timeLeft = Math.max(0, f.limit - f.elapsed)
  if (f.structure) {
    f.progress = 1 - f.structure.hp / f.structure.max
    return !f.structure.hp
  }
  if (f.kind === 'ambush' && !f.triggered && d < 10) {
    f.triggered = true
    squad(g, f, 'ambush', 26)
  }
  if (f.kind === 'ambush' && f.triggered && !f.second) {
    f.delay = (f.delay || 0) + dt
    if (f.delay >= 3.25) {
      f.second = true
      squad(g, f, 'ambush', 28)
    }
  }
  if (f.kind === 'hold' && !f.triggered && near) {
    f.triggered = true
    squad(g, f, 'ambush', 36)
  }
  if (f.kind === 'chase' || (f.kind === 'ambush' && f.triggered)) {
    const living = f.squad.filter((m) => m.hp > 0)
    f.kills = f.squad.length - living.length
    f.need =
      f.kind === 'ambush' && !f.second ? 40 : Math.ceil(f.squad.length * (f.kind === 'chase' ? 0.66 : 0.74))
    f.progress = f.need ? f.kills / f.need : 1
    if (f.kind === 'chase' && living.length) {
      let lead = living.reduce((a, b) => (dist(a, g.p) < dist(b, g.p) ? a : b))
      f.x = lead.x
      f.z = lead.z
    }
  } else if (f.kind !== 'ambush') {
    let n = 0
    for (const m of g.men) if (!m.side && m.hp > 0 && dist(m, f) < 7) n++
    f.pressure = n
    if (f.kind === 'rescue') {
      f.saved = f.squad.filter((m) => m.hp > 0).length
      if (!f.saved) g.failure = f.kind
      if (near && f.saved) f.progress += dt * (n > 8 ? 0.039 : n > 3 ? 0.115 : 0.265)
    } else if (f.kind === 'hold') {
      f.progress = Math.max(0, f.progress + dt * (near ? (n > 12 ? 0.022 : 0.101) : -0.068))
    } else if (near) f.progress += dt * (n > 9 ? 0.024 : n > 3 ? 0.079 : 0.202)
  }
  if (f.progress >= 1) {
    f.progress = 1
    for (const m of f.squad) {
      m.task = null
      m.start = m.x
      m.home = m.z
    }
    return true
  }
  if (f.limit && f.timeLeft <= 0) g.failure = f.kind
  return false
}
