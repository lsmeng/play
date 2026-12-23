import { remix, oathStep } from './oaths.js'
// Each string is a score of ten encounters. No hidden wave quota for goal rooms.
export const routes = ['CHQALSHIQB']
const names = {
  S: ['潜行', 'Silent steps'],
  I: ['破阵', 'Chain break'],
  W: ['避阵', 'Storm front'],
  P: ['撞日', 'Sun breaker'],
  C: ['试锋', 'First cut'],
  H: ['夺灯', 'Pursuit'],
  Q: ['问渡', 'Crossroads'],
  A: ['伏击', 'Ambush'],
  L: ['渡火', 'Lanterns'],
  E: ['护渡', 'Escort'],
  T: ['夺阵', 'Seize'],
  B: ['兽主', 'Guardian'],
  M: ['倒影', 'Reflections'],
  D: ['独斗', 'Duel'],
  R: ['急流', 'Rapids'],
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function point(g, x, z, cn, en, r = 1.3) {
  const o = { x, z, label: [cn, en], r }
  g.bound(o, 8.7)
  for (const b of g.map.rocks) {
    let d = dist(b, o)
    if (d < b.r + 0.94) {
      const a = Math.atan2(o.x - b.x, o.z - b.z)
      o.x = b.x + Math.sin(a) * (b.r + 1.05)
      o.z = b.z + Math.cos(a) * (b.r + 1.05)
    }
  }
  return o
}
const signs = ['一', '二', '三', '四', '五', '六']
function setLamps(g, n) {
  let q = g.quest
  q.marks = Array.from({ length: n }, (_, i) => {
    let a = (i * Math.PI * 2) / n + g.room * 0.72
    let o = point(g, 5.4 * Math.sin(a), 5.4 * Math.cos(a), signs[i], String(i + 1))
    o.index = i
    return o
  })
  q.order = q.marks
    .slice()
    .sort((a, b) => ((a.index * 5 + g.land + g.room) % 7) - ((b.index * 5 + g.land + g.room) % 7))
  q.limit = n
  q.ready = 0
}
// Gifts offered at the two banks. The boatman never attacks.
const meetings = [
  [
    '借火',
    'Borrowed light',
    '还愿',
    'Life',
    '献血',
    'Blood',
    '左岸回血 50　右岸献 20 血换本程增伤 14%',
    'Left +50 life · Right pay 20 for +14% power',
  ],
  [
    '莲子',
    'Lotus seed',
    '服食',
    'Eat',
    '种下',
    'Plant',
    '食莲回血 50 · 种下增 24 气血上限',
    'Eat for 50 life · Plant for +24 maximum life',
  ],
  [
    '残日',
    'Sun shard',
    '余晖',
    'Warmth',
    '烈焰',
    'Blaze',
    '晒暖回血 50 · 引火换一重灼烧',
    'Warm up +50 life · Kindle a burn blessing',
  ],
  [
    '冰下鱼',
    'Under ice',
    '取鱼',
    'Fish',
    '放生',
    'Free',
    '取鱼回血 50 · 放生换一重寒霜',
    'Keep for 50 life · Free for frost',
  ],
  [
    '铸剑',
    'Forge',
    '重铸',
    'Recast',
    '淬血',
    'Temper',
    '重铸加 24 上限 · 淬血耗 20 血增伤 14%',
    'Recast +24 max life · Temper −20 life +14% power',
  ],
  [
    '问星',
    'Stars',
    '北辰',
    'North',
    '南斗',
    'South',
    '北辰回血 50 · 南斗补满气与一重雷击',
    'North +50 life · South full qi and lightning',
  ],
  [
    '折羽',
    'Feather',
    '缚伤',
    'Bind',
    '御风',
    'Gale',
    '缚伤回血 50 · 御风加快闪避恢复',
    'Bind +50 life · Gale shortens roll cooldown',
  ],
  [
    '蚌珠',
    'Pearl',
    '磨粉',
    'Powder',
    '留珠',
    'Pearl',
    '磨粉回血 50 · 怀珠获得入室回血',
    'Powder +50 life · Pearl heals on entry',
  ],
  [
    '鼓手',
    'Drummer',
    '慢板',
    'Slow',
    '急板',
    'Fast',
    '慢板加 24 上限 · 急板提高攻速',
    'Slow +24 max life · Fast increases attack speed',
  ],
  [
    '渡人',
    'Passage',
    '留灯',
    'Keep',
    '让座',
    'Give',
    '留灯回血 50 · 让座换一重处决爆破',
    'Keep +50 life · Give for explosive executions',
  ],
  [
    '旧桨',
    'Old oar',
    '休整',
    'Rest',
    '赶路',
    'Haste',
    '靠岸回血 50 · 赶路提升攻速',
    'Rest +50 life · Haste increases attack speed',
  ],
]
const crossings = {
  2: [8, '踏日', 'Sun run'],
  6: [1, '追风', 'Chase the wind'],
  7: [8, '逆潮', 'Reversing tide'],
}
export function crossing(g, room) {
  const c = crossings[g.land]
  return g.journey && !g.vow && c && room === c[0] ? c.slice(1) : null
}
function wingGate(g, q) {
  const i = q.step
  q.phi = [0.72, 2.32, 4.25, 1.06, 5.55, 3.06, 0.1, 3.82, 1.72][i]
  if (g.land === 7 && i >= 4) q.phi = [1.06, 4.25, 2.32, 0.72, 3.7][i - 4]
  q.next = g.time + (!i ? 5.5 : 3.8)
  const a = q.phi,
    r = i % 2 ? 4.6 : 5.64
  const x = Math.sin(a) * r,
    z = Math.cos(a) * r
  q.marks = [
    { x, z, a: Math.atan2(g.p.x - x, g.p.z - z), flat: true, r: 1.42, label: ['闪', 'Roll'], radius: r },
  ]
}
function fly(g, q, p) {
  const o = q.marks[0]
  if (g.land === 6) {
    const a = q.phi + 0.38 * Math.sin(g.time * 1.5)
    o.x = Math.sin(a) * o.radius
    o.z = Math.cos(a) * o.radius
  }
  const t = q.next - g.time
  o.danger = t <= 1.15
  o.label = ['闪 ', 'Roll '].map((s) => s + Math.max(0, t).toFixed(1))
  if (p.roll && dist(p, o) < o.r) {
    glow(g, o)
    p.dash = 0
    if (++q.step === q.limit) return win(g)
    wingGate(g, q)
  } else if (t <= 0) {
    g.damage(19)
    q.next = g.time + 3.8
    hazard(g, p, 2.2, 1.25)
  }
}
const meetingRank = [-1, -2, 0, 1, -1, 2, 8, 14, 3, 10, 3]
const meetingId = (id, room) => id === 0 && room > 4 ? 10 : id
const cart = id => ![1, 7].includes(id)
function roomTitle(kind, id, room) {
  if (kind === 'Q') return meetings[meetingId(id, room)].slice(0, 2)
  if (kind === 'E' && cart(id)) return ['护灯', 'Caravan']
  return names[kind] || localNames[id]
}
export function begin(g) {
  const { land: id, room: r, journey: j } = g
  const flight = g.route === 2 && crossing(g, r)
  let kind = flight ? 'F' : remix(g, routes[id])
  const q = (g.quest = {
    kind,
    marks: [],
    stars: 3,
    bleed: 2,
    step: 0,
    clock: 0,
    ready: 0,
    limit: 0,
    hint: g.cfg.clue,
    title: roomTitle(kind, id, r),
    next: 0,
  })
  g.task = -1
  g.boss = kind === 'B'
  g.waves = kind === 'C' ? 5 : kind === 'A' ? 4 : kind === 'D' ? 3 : 1
  if (flight) {
    q.title = flight
    q.limit = id === 2 ? 6 : id === 6 ? 7 : 9
    q.hint = ['限时闪穿金门 · 过门再闪，逾时失血', 'Roll through each gate to refresh · timeouts cost life']
    wingGate(g, q)
  }
  if (kind === 'S') {
    q.limit = id ? 6 : 5
    q.next = 3.4
    q.marks = [ringPoint(g, 2.36, '取', 'Take')]
    q.hint = ['青灯走 · 红灯停步收刀', 'Move on green · freeze on red']
  }
  if (kind === 'I') {
    q.limit = 8
    q.next = 6
    q.marks = Array.from({ length: 8 }, (_, i) => {
      let o = ringPoint(g, (i * Math.PI) / 4 + 0.32, '闪', 'Roll', 1.25, i % 2 ? 5.5 : 3.6)
      o.ice = true
      return o
    })
    q.hint = ['闪穿任一晶体 · 连破回气', 'Roll through any shard · chain for qi']
  }
  if (kind === 'W') {
    q.limit = 8
    q.next = 1
    q.hint = ['闪过八阵 · 抢到缺口', 'Dodge eight volleys · seek the gap']
  }
  if (kind === 'P') {
    q.limit = 3
    q.next = 3.5
    q.hint = ['背靠金柱引冲锋 · 锁定后横闪', 'Bait a charge into a pillar · dodge after lock']
    const e = g.spawn(18, 0, 0)
    e.bull = e.elite = true
    e.rad = 0.96
    q.marks = g.map.rocks.map((b) => ({ ...b, r: 1.48, flat: true, label: ['引', 'Bait'] }))
  }
  if (kind === 'D' && !g.vow) g.waves = 2
  if (kind === 'C') {
    if (id === 2) g.waves = 2
    else if (id && !g.vow) g.waves = 3
    return
  }
  if (kind === 'D') {
    q.hint = g.vow === 1 ? ['逐一迎战守将 · 闪避后追击', 'Dodge and counter each sentinel'] : ['逐一迎战守将 · 绝技破甲', 'Break each sentinel’s armor with arts']
  }
  if ('XYZ'.includes(kind)) {
    q.rank = 'XYZ'.indexOf(kind)
    q.limit = [3, 4, 5][q.rank]
    q.hint = guides[id]
  }
  if (kind === 'Q') {
    q.offer = meetingId(id, r)
    const a = meetings[q.offer]
    q.marks = [point(g, -4, -3, a[2], a[3], 1.7), point(g, 4, -3, a[4], a[5], 1.7)]
    q.hint = a.slice(6)
    q.ready = 1.8
  }
  if (kind === 'A') {
    q.hint = ['靠近残灯揭开埋伏 · 闪出包围', 'Approach the lamp · roll out of the trap']
    q.marks = [point(g, 0, -3, '残灯', 'Bait')]
  }
  if (kind === 'H') {
    q.hint = ['截杀提灯兽 · 无需清除随从', 'Intercept the lantern bearer · ignore escorts']
    q.limit = r > 4 ? 2 : 1
  }
  if (kind === 'L' || kind === 'T') {
    setLamps(g, kind === 'L' ? 4 : 5)
    q.hint = ['依次停步点灯 · 踩错落火', 'Hold in order · wrong steps call fire']
  }
  if (kind === 'E') {
    q.boat = point(g, 0, 5, '渡船', 'Ferry', 3.4)
    q.boat.cart = cart(id)
    q.marks = [q.boat]
    q.hint = ['随船前进 · 贴船闪避震退群兽，靠岸修船', 'Roll near ship to repel · ports repair']
    if (q.boat.cart)
      q.hint = ['护送灯车 · 贴车闪避震退群兽，到站修车', 'Roll near cart to repel · stops repair']
    q.path = [
      [-5, 2],
      [0, -4],
      [5, 0],
      [1, 5],
    ]
    if (id === 7) q.path.reverse()
    q.limit = q.path.length
    q.hull = 100
  }
  if (kind === 'B') {
    q.next = 2.2
    q.hint = id ? guides[id] : ['九尾偷灯 · 追有金灯的真身', 'Follow the real fox carrying gold']
  }
}
function pack(g, n, at, r = 5) {
  for (let i = 0; i < n; i++) {
    let a = g.time + (i * Math.PI * 2) / n
    const id = g.cfg.local[(i + g.wave + g.room) % g.cfg.local.length]
    g.spawn(id, at.x + r * Math.sin(a), at.z + r * Math.cos(a), true)
  }
}
function win(g) {
  g.es = []
  g.award()
}
function glow(g, o) {
  g.event('gem', o, { k: 1 })
  g.event('steam', o, { r: 1.4 })
  g.p.energy = Math.min(100, g.p.energy + 12)
}
function hazard(g, o, r = 1.5, s = 1.45) {
  g.hazards.push({ x: o.x, z: o.z, r, ttl: s, total: s, fire: true })
}
function sail(g) {
  let q = g.quest,
    b = q.boat,
    p = g.p
  let close = dist(p, b) <= b.r
  if (p.roll && dist(p, b) < 1.86 && g.time >= (q.gong || 0)) {
    q.gong = g.time + 2.35
    g.event('steam', b, { r: 4 })
    for (const e of g.es)
      if (!e.spawn && dist(e, b) < 4) {
        e.wind = e.rush = 0
        e.stun = 1.12
        const a = Math.atan2(e.x - b.x, e.z - b.z)
        e.x += 2.28 * Math.sin(a)
        e.z += 2.28 * Math.cos(a)
        g.bound(e, 9)
      }
  }
  let count = g.es.filter((e) => !e.spawn && dist(e, b) < 2.55 && e.stun <= 0).length
  if (count) {
    q.hull -= (count * (close ? 6 : 15)) / 60
    if (g.time > (q.hit || 0)) {
      g.event('crash', b, { r: 1.2 })
      q.hit = g.time + 0.68
    }
  }
  b.danger = count > 0
  if (q.hull <= 0) {
    p.hp = 0
    return
  }
  b.label = [
    (close ? (b.cart ? '车' : '船') : '跟上') + ' ' + Math.ceil(q.hull),
    (b.cart ? 'Cart ' : 'Ship ') + Math.ceil(q.hull),
  ]
  if (close) {
    if (!b.cart && g.time > (q.wake || 0)) {
      q.wake = g.time + 0.31
      g.event('wake', b, { r: 0.72 })
    }
    let [x, z] = q.path[q.step],
      a = Math.atan2(x - b.x, z - b.z)
    b.travel = (b.travel || 0) + 0.025
    b.a = a
    b.x += Math.sin(a) * 0.025
    b.z += Math.cos(a) * 0.025
    if (Math.hypot(x - b.x, z - b.z) < 0.1) {
      glow(g, b)
      q.hull = Math.min(100, q.hull + 5)
      if (++q.step === q.limit) return win(g)
    }
  }
  if (g.time > q.next && g.es.length < 5) {
    q.next = g.time + 4.8
    g.wave++
    pack(g, b.cart ? 2 : 3, b, 4.4)
    for (let e of g.es)
      if (e.spawn) {
        e.board = true
        e.style = 'slam'
      }
  }
}
function lights(g) {
  let q = g.quest,
    p = g.p,
    o = q.order[q.step]
  if (q.kind === 'T' && g.time > q.next && g.es.length < 4) {
    q.next = g.time + 6.5
    g.wave++
    pack(g, 3, o)
  }
  if (g.time < q.ready) return
  // A held flame needs time to catch. Each lamp sends a delayed spark to the last location.
  if (dist(o, p) > o.r) q.hold = 0
  for (let b of q.marks) {
    if (b.done || dist(b, p) > b.r) continue
    if (o !== b) {
      hazard(g, b, 2.1, 1.15)
      q.ready = g.time + 1.4
      return
    }
    q.hold = (q.hold || 0) + 1 / 60
    if (q.hold < 0.82) return
    q.hold = 0
    b.done = true
    glow(g, b)
    q.step++
    hazard(g, b, 2.5, 1.72)
    g.blast(b, 3, 125, 'steam')
    if (q.kind === 'T') {
      g.heal(4)
      p.inv = Math.max(p.inv, 0.58)
    }
    if (q.step === q.limit) {
      if (!q.round) {
        q.round = 1
        for (const b of q.marks) b.done = false
        q.order = q.order.slice(1).reverse().concat(q.order[0])
        q.step = 0
        q.ready = g.time + 0.9
        q.hint = ['回火 · 停步续灯', 'Return · hold each light']
      } else return win(g)
    }
    return
  }
}
function hunt(g) {
  let q = g.quest
  if (!q.prey || q.prey.dead) {
    if (q.prey && ++q.step === q.limit) return win(g)
    g.wave++
    let e = (q.prey = g.spawn(g.land ? g.cfg.local[(g.room + q.step) % g.cfg.local.length] : 3, 0, -5))
    e.mark = e.prey = e.elite = true
    e.rad = 0.84
    e.hp = e.max = 2380 + g.room * 156 + g.land * 62
    q.marks = [e]
    e.label = ['灯', 'Prey']
    e.r = 1
    pack(g, 3, e)
    q.next = g.time + 4
  }
  let e = q.prey
  if (g.time >= q.next) {
    q.next = g.time + 3.4
    hazard(g, e, 2.3)
    e.stun = 0.72
    for (let i = -1; i <= 1; i++) g.shoot(e, e.a + Math.PI + i * 0.38, 5, 11, false)
  }
}
export function flee(g, e) {
  const phi = g.time * 0.63 + g.room
  let x = 6 * Math.sin(phi),
    z = 5 * Math.cos(phi * 1.65)
  e.a = Math.atan2(x - e.x, z - e.z)
  let step = Math.min(0.067, Math.hypot(x - e.x, z - e.z))
  e.x += step * Math.sin(e.a)
  e.z += step * Math.cos(e.a)
  g.bound(e, 9)
}
function fox(g, e, q) {
  if (q.clock > 0) {
    q.clock -= 1 / 60
    const hit = g.es.find((o) => o.mirage && o.hp < o.max)
    if (hit) {
      hazard(g, hit, 2.2, 0.92)
      hit.hp = 0
    }
    if (q.clock <= 0 || e.hp < q.before) {
      if (e.hp < q.before) open(g, e)
      else for (const m of q.marks) hazard(g, m, 2.2)
      for (const f of g.es) if (f.mirage) f.hp = 0
      q.marks = []
      q.clock = 0
    }
  } else if (g.time > q.next) {
    q.next = g.time + 13
    q.clock = 5
    q.before = e.hp
    let a = g.r() * 6.28
    e.stun = 0
    e.open = 0
    e.x = Math.sin(a) * 5
    e.z = Math.cos(a) * 5
    g.bound(e, 9)
    e.wind = e.rush = 0
    e.label = ['真火', 'True']
    e.r = 1.44
    q.marks = [e]
    for (let i = 1; i <= 2; i++) {
      let b = a + i * 2.094
      let f = g.spawn(24, 5 * Math.sin(b), 5 * Math.cos(b))
      f.mirage = true
      f.boss = false
      f.elite = true
      f.style = 'orb'
      f.rad = 1
      f.v = 1
    }
  }
}
function open(g, e) {
  // A successful counter creates a real attack window even if stray shots are still in flight.
  g.p.inv = Math.max(g.p.inv, 1.55)
  if (!e.open) g.heal(6)
  e.stun = 2.45
  e.rush = e.wind = 0
  e.open = 3.6
  g.event('perfect', e)
  glow(g, e)
}
function guardian(g) {
  const q = g.quest,
    e = g.es.find((e) => e.boss)
  if (!e) return
  e.open = Math.max(0, (e.open || 0) - 1 / 60)
  if (q.stage !== e.stage) {
    if (e.stage) {
      // Break the current combo. The second seal also tracks the hunter's last position.
      q.marks = []
      q.clock = q.dawn = q.eye = q.surge = q.rest = 0
      e.airborne = false
      e.rush = e.wind = e.open = e.eye = 0
      for (const f of g.es) if (f.mirage) f.hp = 0
      g.balls = g.balls.filter((b) => b.ally)
      e.stun = 2.68
      e.chant = q.next = g.time + e.stun
      q.counterAt = g.perfect
      g.ritual(e)
      if (e.stage === 2) hazard(g, g.p, 2.85, 2.38)
    }
    q.stage = e.stage
  }
  if (e.chant) {
    if (g.time < e.chant) {
      q.hint =
        g.perfect > q.counterAt
          ? ['已破阵 · 准备追击', 'Seal broken · ready to strike']
          : ['兽主结阵 · 擦影可破阵', 'Roll through a blast to break the seal']
      return
    }
    e.chant = 0
    if (g.perfect > q.counterAt) {
      open(g, e)
      q.next = g.time + 3.62
      q.rest = q.next
    }
  }
  if (g.land === 0) fox(g, e, q)
  else specialBoss(g, e, q)
}
// The ox sights the hunter, locks the bearing, then commits. A spent pillar cannot score twice.
function ram(g, q, p) {
  const e = g.es[0]
  if (e.rush) {
    e.x += Math.sin(e.a) * 0.24
    e.z += Math.cos(e.a) * 0.24
    const impact = q.marks.find((o) => dist(o, e) < o.r)
    if (dist(e, p) < 1.36) g.damage(17)
    if (impact || Math.hypot(e.x, e.z) > 7.45) {
      e.rush = 0
      e.stun = 0.9
      q.next = g.time + 3.22
      g.event('crash', e, { r: 2 })
      if (impact && !impact.done) {
        impact.done = true
        glow(g, impact)
        if (++q.step === q.limit) win(g)
      }
    }
  } else if (e.wind) {
    e.wind = Math.max(0, e.wind - 1 / 60)
    if (!e.wind) e.rush = 1
  } else {
    e.stun = Math.max(0, e.stun - 1 / 60)
    if (!e.stun) {
      const l = Math.max(0.15, Math.hypot(e.x, e.z))
      e.x *= 1 - 0.15 / l
      e.z *= 1 - 0.15 / l
    }
    e.a = Math.atan2(p.x - e.x, p.z - e.z)
    if (g.time >= q.next) {
      e.k = 'rush'
      e.wind = e.full = 1.05
      e.target = { x: p.x, z: p.z }
      e.R = 1.36
    }
  }
  q.hint =
    e.wind || e.rush
      ? ['已锁定 · 横闪！', 'Locked · dodge sideways!']
      : ['背靠金柱引冲锋 · 每柱限一次', 'Bait the ox · each pillar counts once'].map(
          (s) => s + '  ' + Math.ceil(q.next - g.time),
        )
}
export function passage(g) {
  oathStep(g)
  const q = g.quest,
    p = g.p
  if (q.kind === 'P') {
    ram(g, q, p)
    return true
  }
  if (q.kind === 'S') {
    const o = q.marks[0],
      left = q.next - g.time
    o.danger = left <= 0
    o.label = (left > 0 ? ['走 ', 'Go '] : ['停 ', 'Stop ']).map(
      (x) => x + (left > 0 ? left : left + 1.75).toFixed(1),
    )
    q.hint =
      left > 0.85
        ? ['取灯 · 红灯停步收刀', 'Take the light · stop on red']
        : left > 0
          ? ['即将变红 · 停！', 'Red soon · freeze!']
          : ['不可动武 · 不可移步', 'Freeze · no attacks']
    if (left <= 0) {
      if (!q.seen && (p.walk || p.roll || p.swing)) {
        q.seen = true
        g.damage(18)
        hazard(g, p, 2.4, left + 2.7)
      }
      if (left < -1.75) {
        q.seen = false
        q.next = g.time + (g.land ? 2.5 : 3)
      }
    } else if (dist(o, p) < o.r) {
      glow(g, o)
      if (++q.step === q.limit) {
        win(g)
        return true
      }
      q.marks = [ringPoint(g, 2.36 + 2.46 * q.step, '取', 'Take')]
    }
    return true
  }
  if (q.kind === 'I') {
    const left = q.next - g.time
    q.hint = ['闪穿任一晶体 · 连破续时 ', 'Roll through any shard · chain '].map(
      (x) => x + Math.max(0, left).toFixed(1),
    )
    if (left <= 0) {
      g.damage(16)
      q.next = g.time + 4
    }
    for (const o of q.marks) {
      if (!o.done && p.roll && dist(o, p) < o.r) {
        o.done = true
        glow(g, o)
        p.dash = Math.min(p.dash, 0.52)
        q.next = g.time + (g.land ? 3.25 : 4.25)
        if (g.land) hazard(g, o, 2.2, 1.22)
        if (++q.step === q.limit) win(g)
      }
    }
    return true
  }
  if (q.kind === 'W') {
    if (g.time >= q.next) {
      if (q.step === q.limit) {
        win(g)
        return true
      }
      const a = q.step * (g.land === 3 ? Math.PI : 1.57) + (g.land === 8 ? 0.78 : 0)
      const gap = ((q.step * 3) % 9) - 4
      const at = (x, z) => ({ x: x * Math.cos(a) + z * Math.sin(a), z: z * Math.cos(a) - x * Math.sin(a) })
      for (let i = -8; i <= 8; i++)
        if (Math.abs(i - gap) > 1) g.shoot(at(i * 1.1, -9), a, 5.4, 13, false, 3.5)
      q.marks = [{ ...at(gap * 1.1, 0), flat: true, label: ['缺口', 'Gap'], r: 1.38 }]
      if (q.step > 2) hazard(g, p, 2, 1.25)
      q.step++
      q.next = g.time + (q.step === q.limit ? 3.6 : 2.24)
    }
    return true
  }
  if (q.kind === 'F') {
    fly(g, q, p)
    return true
  }
  if (q.kind === 'B') {
    guardian(g)
    return false
  }
  if (q.kind === 'A') {
    if (!q.marks.length) return false
    if (dist(p, q.marks[0]) < 1.5) {
      q.marks = []
      g.delay = 0.05
      glow(g, p)
      q.hint = ['兽群包围 · 找缺口突围', 'Break through the encirclement']
    }
    return true
  }
  if (q.kind === 'C' || q.kind === 'D') return false
  if (q.kind === 'X' || q.kind === 'Y' || q.kind === 'Z') {
    localTrial(g, q, p)
    return true
  }
  if (q.kind === 'Q') {
    let i = q.marks.findIndex((o) => dist(p, o) < o.r)
    if (g.time < q.ready) return true
    if (i === 1 && [0, 4].includes(q.offer) && p.hp <= 20) {
      q.hint = ['气血不足 · 去左岸' + q.marks[0].label[0], 'Low life · choose the left bank']
      return true
    }
    if (i >= 0) {
      const k = meetingRank[q.offer]
      if (i && k === -1) {
        p.hp -= 20
        g.blood += 5
      } else if ((i && k === -2) || (!i && [4, 8].includes(q.offer))) {
        p.max += 24
        g.heal(24)
      } else if (i) {
        if (g.b[k] === 3) g.blood += 5
        else g.b[k]++
        if (k === 2) p.energy = 100
      } else g.heal(50)
      glow(g, p)
      win(g)
    }
  } else if (q.kind === 'E') sail(g)
  else if (q.kind === 'H') hunt(g)
  else if (q.kind === 'L' || q.kind === 'T') lights(g)
  return true
}
export function objective(g, en) {
  const q = g.quest

  // Read current ranks here, after the entrance snapshot has been restored.
  if (q.kind === 'Q' && g.b[meetingRank[q.offer]] === 3) {
    const qi = q.offer === 5
    return en
      ? q.hint[1].split(' · ')[0] + ' · Right at cap: ' + (qi ? 'full qi and ' : '') + '+14% weapon power'
      : q.hint[0].split(' · ')[0] + ' · 右岸已满重，改为' + (qi ? '满气与' : '') + '兵器增伤 14%'
  }
  if (q.kind === 'E' && q.hull < 36)
    return (
      q.boat.cart
        ? ['车将毁！贴车驱兽', 'Save the cart!']
        : ['船将沉！贴船驱兽', 'Ship sinking! Repel boarders']
    )[en]
  if (q.order) return q.hint[en] + '  ' + q.order.map((o, i) => (i < q.step ? '·' : o.label[en])).join(' › ')
  if (g.boss && g.es.some((e) => e.open)) return ['破绽 · 追击！', 'Exposed · strike!'][en]
  return q.hint[en]
}

const lands = [],
  localNames = [],
  guides = []
function define(id, score, title, hint, trial, boss) {
  if (score.length !== 10 || score.at(-1) !== 'B') throw Error(score)
  routes[id] = score
  localNames[id] = title
  guides[id] = hint
  lands[id] = { trial, boss }
}
function specialBoss(g, e, q) {
  lands[g.land].boss(g, q, g.p, e)
}
function localTrial(g, q, p) {
  if (!q.started) {
    q.started = true
    q.next = 0.5
    q.angle = g.r() * 6.28
  }
  lands[g.land].trial(g, q, p)
  if (q.step >= q.limit) return win(g)
}
function ringPoint(g, a, cn, en, r = 1.46, d = 5.3) {
  return point(g, d * Math.sin(a), d * Math.cos(a), cn, en, r)
}
function score(g, q, o) {
  glow(g, o)
  q.step++
  q.marks = []
  q.angle += 2.4
}
function guards(g, q, n = 3) {
  if (q.rank && g.time > (q.again || 0) && g.es.length < n) {
    pack(g, n, { x: 0, z: 0 }, 7)
    q.again = g.time + 8
  }
}
function timer(g, q, t) {
  if (g.time < q.next) return false
  q.next = g.time + t
  return true
}
function brine(g) {
  const z = g.p.z
  for (let i = -4; i <= 4; i++) hazard(g, { x: 2 * i, z: z + 0.24 * i }, 1.36, 1.4 + 0.07 * i)
}
define(
  1,
  'EXAHQYDTZB',
  ['潜流', 'Undertow'],
  ['避开横潮 · 留在浮莲内蓄满气息', 'Ride each lotus · stay inside to breathe'],
  (g, q, p) => {
    if (!q.marks.length) {
      const o = ringPoint(g, q.angle, '息', 'Air', 2.23, 4.4)
      o.flat = true
      q.marks = [o]
      q.air = 0
      q.t0 = g.time
    }
    let o = q.marks[0],
      a = q.angle + (g.time - q.t0) * (0.31 + 0.07 * q.rank)
    o.x = 4.4 * Math.sin(a)
    o.z = 4.4 * Math.cos(a)
    if (dist(p, o) < o.r) q.air += 1 / 60
    else q.air = Math.max(0, q.air - 0.003)
    o.label = [Math.floor((q.air / 3) * 100) + '%', Math.floor((q.air / 3) * 100) + '%']
    if (q.air >= 3) score(g, q, p)
    if (q.rank === 2 && timer(g, q, 4.8)) brine(g)
    guards(g, q, 2)
  },
  (g, q, p, e) => {
    q.hint = ['潮涨前抢避水灯 · 反涌震晕螣蛇', 'Take the lamp before high tide to stun']
    if (!q.marks.length && timer(g, q, 9 - e.stage)) {
      q.marks = [ringPoint(g, g.time, '避水', 'Ward', 1.6)]
      q.surge = g.time + 4.5
      q.safe = false
    }
    if (q.marks.length && dist(p, q.marks[0]) < 1.6) {
      q.marks = []
      q.safe = true
      glow(g, p)
    }
    if (q.surge && g.time >= q.surge) {
      if (q.safe) {
        open(g, e)
        p.inv = 2.6
      } else {
        brine(g)
        g.damage(21)
      }
      q.marks = []
      q.surge = 0
    }
    if (q.surge)
      q.hint = q.safe
        ? ['已避水 · 靠近螣蛇', 'Safe · close in']
        : ['抢避水灯 ', 'Seize ward '].map((v) => v + Math.ceil(q.surge - g.time))
  },
)

function shade(g, i) {
  let b = g.map.rocks[i % g.map.rocks.length]
  let o = point(g, b.x, b.z + b.r + 1.12, '荫', 'Shade', 1.83)
  o.flat = true
  return o
}
define(
  2,
  'XHPCYQZATB',
  ['传火', 'Sun relay'],
  ['取日火送至柱荫 · 熄灭须重取', 'Carry the sun to shade before it fades'],
  (g, q, p) => {
    if (!q.marks.length) {
      q.marks = [ringPoint(g, q.angle, '日', 'Sun', 1.24)]
      q.fire = 0
    }
    if (q.fire) {
      q.fire -= 1 / 60
      if (q.fire <= 0) {
        q.marks = []
        return
      }
      q.marks[0].label = ['荫 ', 'Shade '].map((x) => x + Math.ceil(q.fire))
      if (q.rank > 0 && timer(g, q, 1.12)) hazard(g, p, 1.6)
    }
    if (dist(p, q.marks[0]) < q.marks[0].r) {
      if (q.fire) score(g, q, p)
      else {
        glow(g, p)
        q.marks = [shade(g, q.step + q.rank)]
        q.fire = 6 - q.rank
      }
    }
    if (q.rank === 2) guards(g, q)
  },
  (g, q, p, e) => {
    if (!q.dawn && timer(g, q, 11 - e.stage)) {
      q.marks = g.map.rocks.map((b, i) => shade(g, i))
      q.dawn = g.time + 4.3
      e.rush = e.wind = 0
      e.stun = 4.3
      e.airborne = true
    }
    q.hint = ['躲开俯冲 · 烈日将至', 'Dodge the dive · watch for dawn']
    if (q.dawn) {
      q.hint = ['金乌升空 · 躲入柱荫 ', 'Hide in shade '].map((t) => t + Math.ceil(q.dawn - g.time))
      if (g.time >= q.dawn) {
        if (q.marks.some((o) => dist(p, o) < o.r)) open(g, e)
        else {
          g.damage(29)
          g.ritual(e)
        }
        q.dawn = 0
        q.marks = []
        e.airborne = false
      }
    }
  },
)

function floe(g, a) {
  const o = ringPoint(g, a, '破', 'Break', 1.52, 4.2)
  o.ice = true
  return o
}
define(
  3,
  'IXWYQSZDAB',
  ['裂冰', 'Icebreaker'],
  ['冲向冰晶 · 闪避穿过才会碎裂', 'Roll through the ice shards to shatter them'],
  (g, q, p) => {
    if (!q.marks.length) q.marks = [floe(g, q.angle)]
    let o = q.marks[0]
    if (q.rank === 2 && timer(g, q, 3)) hazard(g, p, 2.8, 1.45)
    if (dist(o, p) < o.r && p.roll) {
      g.blast(o, 4, 350, 'steam')
      score(g, q, o)
      if (q.rank) hazard(g, o, 3, 1)
    }
    guards(g, q, 3)
  },
  (g, q, p, e) => {
    if (!q.marks.length && timer(g, q, 11)) {
      let a = Math.atan2(p.x, p.z) + 1
      q.marks = [floe(g, a), floe(g, a + Math.PI)]
      q.ice = g.time + 7
    }
    q.hint = ['冰面滑行 · 闪穿两晶破牢', 'Roll through both crystals']
    if (q.marks.length) {
      for (let o of q.marks)
        if (dist(p, o) < o.r && p.roll && !o.done) {
          o.done = true
          glow(g, o)
        }
      q.marks = q.marks.filter((o) => !o.done)
      if (!q.marks.length) open(g, e)
      else if (g.time > q.ice) {
        g.ritual(e)
        q.marks = []
      } else q.hint = ['闪穿冰晶 · 封冻倒计时 ', 'Roll into ice '].map((s) => s + Math.ceil(q.ice - g.time))
    }
  },
)

function vent(g, q) {
  let o = point(g, 0, 0, '火口', 'Vent', 2.7)
  o.flat = o.danger = true
  q.marks = [o]
}
define(
  4,
  'AXQDHYZCEB',
  ['烹兽', 'Scorched earth'],
  ['引兽进火口 · 兽在圈内才喷发', 'Lure a beast into the vent to ignite it'],
  (g, q, p) => {
    if (!q.marks.length) vent(g, q)
    let o = q.marks[0]
    if (!g.es.some((e) => e.elite)) {
      const e = g.spawn(q.rank === 2 ? 18 : 16, 6 * Math.sin(q.angle), 6 * Math.cos(q.angle))
      e.style = 'slam'
      e.v = 3.6
      e.elite = true
      if (q.rank && g.es.length < 3) pack(g, q.rank, { x: 0, z: 0 }, 7)
    }
    if (g.time > q.next && g.es.some((e) => !e.spawn && dist(e, o) < o.r)) {
      hazard(g, o, 3, 1.07)
      q.next = g.time + 2.3
      q.burst = g.time + 1.05
    }
    if (q.burst && g.time >= q.burst) {
      q.burst = 0
      if (q.burnt || g.es.some((e) => dist(e, o) < 3.3)) {
        q.burnt = false
        score(g, q, o)
        g.heal(9)
        g.blast(o, 4.5, 840, 'flame')
      }
    }
  },
  (g, q, p, e) => {
    if (!q.marks.length) vent(g, q)
    let o = q.marks[0]
    q.hint = ['引穷奇冲入中央火口再横闪', 'Bait a charge across the vent']
    if (e.rush && dist(e, o) < 3.25 && g.time > q.next) {
      q.next = g.time + 6
      open(g, e)
      g.blast(e, 2.8, 446, 'flame')
    }
    if (!e.wind && !e.rush && !e.open && timer(g, q, 5)) {
      e.a = Math.atan2(p.x - e.x, p.z - e.z)
      e.wind = e.full = 1.15
      e.target = { x: p.x, z: p.z }
      e.k = 'rush'
      e.R = 2
      q.next = g.time + 0.9
    }
  },
)

define(
  5,
  'XSQAYTHZDB',
  ['换极', 'Polarity'],
  ['停步蓄星 · 借引力闪向对岸', 'Charge at rest · roll to the other pole'],
  (g, q, p) => {
    if (!q.marks.length) {
      q.marks = [ringPoint(g, q.angle, '静', 'Still', 1.95)]
      q.hold = 0
    }
    let o = q.marks[0]
    if (q.cross) {
      if (g.time > q.cross) {
        q.cross = 0
        q.marks = []
        return
      }
      o.label = ['闪 ', 'Roll '].map((x) => x + Math.ceil(q.cross - g.time))
      if (dist(p, o) < o.r && p.roll) {
        q.cross = 0
        score(g, q, o)
      }
    } else if (dist(p, o) < o.r && !p.walk && !p.roll) {
      q.hold += 1 / 60
      if (q.hold > 1.2) {
        glow(g, p)
        q.cross = g.time + 5
        let dest = ringPoint(g, q.angle + Math.PI, '闪', 'Roll', 1.95)
        dest.ice = true
        q.marks = [dest]
      }
    }
    if (q.rank === 2 && timer(g, q, 6.2)) brine(g)
    guards(g, q, 2)
  },
  (g, q, p, e) => {
    if (!q.eye && timer(g, q, 10 - e.stage)) {
      q.eye = g.time + 3.6
      q.seen = false
      e.wind = e.rush = 0
      e.stun = 3.6
    }
    q.hint = ['闭目 · 可进攻', 'Eyes shut · strike']
    if (q.eye) {
      e.eye = q.eye - g.time
      q.hint =
        e.eye > 2.4
          ? ['即将睁眼 · 停步收刀', 'Freeze now · stop attacking']
          : ['睁眼 · 不动不攻', 'Do not move or strike']
      if (e.eye <= 2.4 && !q.seen && (p.walk || p.roll || p.swing)) {
        q.seen = true
        g.damage(22)
        g.ritual(e)
      }
      if (e.eye <= 0) {
        if (!q.seen) open(g, e)
        q.eye = e.eye = 0
      }
    }
  },
)

function rain(g, q, p, e) {
  let o = e || ringPoint(g, q.angle, '', '', 1, 7)
  let a = Math.atan2(p.x - o.x, p.z - o.z)
  for (let i = -3; i <= 3; i++) g.shoot(o, a + i * 0.19, 5, 9, false, 3)
}
export function parry(g, b) {
  let q = g.quest
  if (g.land !== 6 || !q || !g.p.roll || b.ally) return false
  let e = g.es.find((e) => e.boss)
  b.ally = true
  b.art = true
  b.s = 17
  b.v = e ? 96 : 300
  b.ttl = 1.56
  b.a = e ? Math.atan2(e.x - b.x, e.z - b.z) : b.a + Math.PI
  if (g.time > (q.block || 0)) {
    q.block = g.time + 0.46
    glow(g, g.p)
    g.perfect++
    if (e && !e.chant && !e.open) open(g, e)
    else if ('XYZ'.includes(q.kind)) score(g, q, g.p)
  }
  return true
}
define(
  6,
  'XCAHYDWZQB',
  ['逆羽', 'Feather turn'],
  ['面向飞羽闪避 · 借风弹回', 'Roll into a feather to return it'],
  (g, q, p) => {
    if (!q.marks.length) {
      const a = Math.atan2(p.x, p.z) + Math.PI + (q.step % 2 ? -0.42 : 0.42)
      const o = ringPoint(g, a, '风口', 'Wind', 1.02, 6.3)
      o.danger = o.flat = true
      q.marks = [o]
      q.release = g.time + 1.18 - q.rank * 0.1
    }
    if (g.time > q.release) {
      rain(g, q, p, q.marks[0])
      q.marks = []
      q.release = Infinity
    }
    guards(g, q, 2)
  },
  (g, q, p, e) => {
    q.hint = ['闪穿飞羽 · 反射击坠青鸾', 'Roll through feathers to ground the bird']
    if (!e.open && timer(g, q, 4.75)) rain(g, q, p, e)
  },
)

function shelter(g, q, p, e) {
  if (!q.marks.length) {
    const b = g.map.rocks[q.step % g.map.rocks.length],
      s = q.step % 2 ? 1 : -1
    let o = point(g, b.x + s * (b.r + 1.15), b.z, '礁后', 'Cover', 2.26)
    o.flat = true
    q.marks = [o]
    q.swell = g.time + (e ? 5.8 : 4.5)
    q.sign = s
  }
  let o = q.marks[0],
    t = q.swell - g.time
  q.hint = [
    (q.sign > 0 ? '左' : '右') + '面来潮 · 躲入礁后 ',
    (q.sign > 0 ? 'West' : 'East') + ' surge · hide ',
  ].map((x) => x + Math.ceil(t))
  if (!e && q.rank > 0) guards(g, q, 2)
  if (t <= 0) {
    for (let i = -7; i <= 7; i++)
      g.shoot({ x: -q.sign * 8, z: i * 1.3 }, (q.sign * Math.PI) / 2, 6, 10, false, 3)
    if (dist(o, p) < o.r) {
      p.inv = 4.25
      g.heal(19)
      score(g, q, p)
      if (e && !e.chant && !e.open) open(g, e)
    } else {
      g.damage(23)
      q.marks = []
    }
    if (e) {
      q.rest = g.time + 4
      if (e.open) g.hurt(e, 460, 0)
    }
  }
}
define(
  7,
  'EXTHYQIZAB',
  ['候潮', 'Breakwater'],
  ['循礁避浪', 'Take cover'],
  (g, q, p) => shelter(g, q, p, null),
  (g, q, p, e) => {
    if (g.time < q.rest) {
      q.hint = ['退潮 · 攻腹', 'Low tide · strike']
      return
    }
    shelter(g, q, p, e)
  },
)

function drum(g, q, p, e) {
  if (!q.marks.length) {
    let o = ringPoint(g, q.angle || 0.6, '鼓', 'Drum', 1.95, 4)
    o.flat = true
    q.marks = [o]
  }
  let o = q.marks[0],
    h = g.hazards.find((h) => h.drum)
  q.hint = h
    ? ['落雷 · 快闪离鼓面', 'Bolt locked · get clear']
    : ['站鼓上引雷 · 红圈出现再闪 ', 'Stand on drum · roll after lock '].map(
        (x) => x + Math.max(0, Math.ceil(5 - g.time + g.accents)),
      )
  if (h && h.ttl < 1 / 60 + 0.00001 && dist(h, o) < o.r) {
    score(g, q, o)
    g.heal(12)
    g.blast(o, 4, 370, 'thunder')
    if (e) {
      open(g, e)
      q.rest = g.time + 2.8
    }
  }
  if (!e) guards(g, q)
}
define(
  8,
  'XADYQWHTZB',
  ['唤雷', 'Conductor'],
  ['向鼓引雷', 'Bait lightning'],
  (g, q, p) => drum(g, q, p),
  (g, q, p, e) => {
    if (!q.angle) q.angle = 0.6
    if (g.time < q.rest) return
    drum(g, q, p, e)
    e.shell = !e.open
  },
)

function memories(g, q, p, e) {
  let o = q.marks[0]
  if (!o) {
    o = ringPoint(g, q.angle, '旧影', 'Echo', 1.67, 4.6)
    q.marks = [o]
  }
  let echoes = g.hazards.filter((h) => h.echo)
  if (echoes.some((h) => dist(h, o) < o.r)) {
    o.danger = true
    q.hint = ['旧影将炸 · 离开！', 'Echo armed · leave!']
    if (echoes.some((h) => dist(h, o) < o.r && h.ttl <= 1 / 60 + 0.00001)) {
      if (e) {
        open(g, e)
        e.x = o.x
        e.z = o.z
        q.rest = g.time + 3.6
      }
      score(g, q, o)
      g.blast(o, 4, 320, 'thunder')
    }
  } else q.hint = ['停在旧影 · 留下脚印再撤', 'Leave a footprint on the echo · escape']
  if (!e) guards(g, q, 4)
}
define(
  9,
  'QXHIYZDTAB',
  ['还梦', 'Return'],
  ['让脚印落在旧影上', 'Plant your footprint on the echo'],
  (g, q, p) => memories(g, q, p),
  (g, q, p, e) => {
    if (!q.angle) q.angle = 2.2
    if (g.time < q.rest) return
    memories(g, q, p, e)
  },
)

function upcoming(g) {
  return remix({ room: g.room + 1, land: g.land, journey: g.journey }, routes[g.land])
}
export function nextObjective(g, en) {
  return roomTitle(upcoming(g), g.land, g.room + 1)[en]
}
export function oathLabel(g, en) {
  const kind = upcoming(g)
  if ('QSIWLP'.includes(kind)) return ['歃血 · 无需杀敌', 'Oath · no kills required'][en]
  if (kind === 'H') return ['歃血　随从血 +27%　兵器 +14%', 'Oath · escorts +27% HP · weapons +14%'][en]
  return ['歃血　敌血 +27%　兵器 +14%', 'Oath · foes +27% HP · weapons +14%'][en]
}
