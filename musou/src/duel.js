import { setTurn } from './turns.js'
// Each wind-up locks a world-space target. The weapon pose, warning and hit
// follow that same target even if the player crosses behind the general.
const { max, min, sin, cos, PI, hypot, atan2 } = Math
export const tells = [
  ['飞身震地', 'Skyfall'],
  ['铁壁反震', 'Reprisal'],
  ['扇射', 'Fan shot'],
  ['穿军刺', 'Rush'],
  ['连弩狙击', 'Deadeye'],
  ['离火封路', 'Fire trail'],
  ['醉步招援', 'Bodyguards'],
  ['双斧夹击', 'Pincer'],
  ['踏冰裂地', 'Ice lance'],
  ['七星坠', 'Starfall'],
]
export const counter = [
  ['落地一刻闪向他，再反击', 'Dodge into the landing and punish'],
  ['架刀时停手，等他反震后出刀', 'Stop hitting the guard. Punish after recoil'],
  ['弹道间有空隙，逼近破弓', 'Slip between shots and close in'],
  ['横闪穿刺，再从背后出手', 'Sidestep the thrust and strike behind'],
  ['瞄准后横移，追到弩手身边', 'Move after lock. Chase the sniper'],
  ['绕开余火，引他离开火场', 'Draw him out of the flames'],
  ['突进截断召援，避开包围', 'Interrupt the call or evade the guards'],
  ['沿斧阵的中线突进', 'Dash between the two axes'],
  ['绕过冰道，沿侧面切入', 'Flank the frozen lane'],
  ['外星先落，躲向空缺的星位', 'Run through the gap in the stars'],
]
// Alternate techniques break the rhythm of dodging the same attack on a timer.
// A sweep uses one locked arc for the blade, the ground tell and contact.
const second = [
  ['横扫千军', 'Wide cut', '绕到背后，正面扇区会被横扫', 'Flank beyond the arc', 'reap', 1.12, 7.5, 2.03],
  [
    '破盾撞',
    'Shield drive',
    '看准冲撞的终点，向侧面闪',
    'Step sideways out of the shield rush',
    'charge',
    1.14,
    3.85,
    0,
  ],
  [
    '退步伏箭',
    'Parting shot',
    '跳开后箭落原地，追击弓手',
    'Pursue the archer out of the volley',
    'pierce',
    1.39,
    2.1,
    0,
  ],
  [
    '回马挑',
    'Backswing',
    '贴近侧身，避开正前长刺',
    'Stay beside him, away from the thrust',
    'lift',
    0.97,
    8.8,
    0.68,
  ],
  [
    '近身拒敌',
    'Point blank',
    '先近身，外圈落弩后再撤',
    'Close in until the outer ring falls',
    'reap',
    1.37,
    1.7,
    0,
  ],
  ['火龙引', 'Flame path', '横移避开直线，火会留下', 'Move across the fire trail', 'pierce', 1.51, 3.7, 0],
  [
    '夺路突围',
    'Breakout',
    '他要穿过人群，侧闪抢背',
    'Let him rush past and strike behind',
    'charge',
    1.23,
    4.1,
    0,
  ],
  [
    '并斧落',
    'Twin cleave',
    '这一式封中路，切到两侧',
    'Evade to the sides, away from the centre',
    'crush',
    1.31,
    8,
    0.52,
  ],
  [
    '冰轮',
    'Ice wheel',
    '退出刀圈，避开交叉冰棱',
    'Retreat diagonally between the ice lines',
    'reap',
    1.55,
    4.2,
    0,
  ],
  [
    '星阵合围',
    'Convergence',
    '等外星落下，向外突围',
    'Dash out after the outer stars land',
    'hook',
    1.81,
    2.3,
    0,
  ],
]
export const technique = (g) => (g.boss.alt ? second[g.enemy] : tells[g.enemy])
export const advice = (g) => (g.boss.alt && g.boss.wind ? second[g.enemy].slice(2, 4) : counter[g.enemy])
function alternate(g, a, mark) {
  const { boss: b, enemy: id, p } = g
  const [, , , , pose, time, radius, half] = second[id]
  b.wind = b.total = time * (b.stance === 2 ? 0.88 : 1)
  b.pose = pose
  b.range = radius
  b.half = half
  b.moves = [1, 2, 6].includes(id)
  const point = (x, z, r, angle = a) => ({
    x: max(-37, min(37, x + sin(angle) * r)),
    z: max(14, min(116, z - cos(angle) * r)),
  })
  b.to = b.moves ? (id === 2 ? point(b.x, b.z, -7) : point(p.x, p.z, id === 6 ? 4 : 0)) : b.from
  if (id === 2)
    for (const j of [-1, 0, 1]) mark(p.x + cos(a) * j * 3, p.z + sin(a) * j * 3, 2.22, b.wind + j * 0.13)
  if (id === 4)
    for (let i = 0; i < 10; i++) {
      const q = point(b.x, b.z, 6.6, (PI * i) / 5)
      mark(q.x, q.z, 2.74, b.wind + 0.04 * i)
    }
  if (id === 5)
    for (let j = 1; j <= 6; j++) {
      const q = point(b.x, b.z, 2.15 * j)
      mark(q.x, q.z, 1.59, b.wind + j * 0.09)
    }
  if (id === 8)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const q = point(b.x, b.z, 5.1 + i * 3, (PI * j) / 2)
        mark(q.x, q.z, 1.76, b.wind + 0.13 * i)
      }
  if (id === 9)
    for (let j = 0; j < 7; j++) {
      const q = point(p.x, p.z, 6.2, (PI * j * 2) / 7)
      mark(q.x, q.z, 2.79, b.wind - 0.28)
      if (!j) mark(p.x, p.z, 4.35, b.wind + 0.61)
    }
}
function finishAlternate(g, hurt, emit) {
  const { boss: b, enemy: id, p } = g
  const dx = p.x - b.x,
    dz = p.z - b.z,
    d = hypot(dx, dz)
  if (d < b.range && (!b.half || sin(b.facing) * dx - cos(b.facing) * dz > cos(b.half) * d))
    hurt(g, id === 7 || id === 0 ? 53 : 37, b)
  if (id === 5)
    for (let j = 1; j <= 6; j++)
      (g.fires ??= []).push({
        x: b.x + sin(b.facing) * j * 2.15,
        z: b.z - cos(b.facing) * j * 2.15,
        r: 1.59,
        life: 3.8,
      })
  b.slam = 0.42
  b.cd = 1.55
  emit('slam')
}
const pose = ['crush', 'reap', 'hook', 'charge', 'charge', 'lift', 'hook', 'reap', 'crush', 'lift']
const warn = [1.15, 1.48, 1.04, 0.91, 1.32, 1.16, 1.55, 1.08, 1.18, 1.56]
export function duel(g, dt, hurt) {
  const b = g.boss,
    p = g.p,
    id = g.enemy,
    dx = p.x - b.x,
    dz = p.z - b.z,
    d = hypot(dx, dz),
    a = atan2(dx, -dz)
  const emit = (type, q = b) => g.events.push({ type, x: q.x, z: q.z, r: b.range })
  const mark = (x, z, r, delay) => g.blasts.push({ x, z, r, warn: delay, age: 0, chief: true })
  const stance = b.hp <= b.max * 0.33 ? 2 : b.hp <= b.max * 0.67 ? 1 : 0
  if (stance > (b.stance || 0)) {
    b.stance = stance
    if (!g.campaign) p.energy = min(100, p.energy + 22)
    g.morale = min(100, g.morale + 12)
    if (g.campaign && stance === 1) setTurn(g)
    emit('shift')
  }
  b.guard = max(0, (b.guard || 0) - dt)
  b.hit = max(0, b.hit - dt)
  b.stun = max(0, b.stun - dt)
  b.move = 0
  b.cd -= dt
  for (const f of g.fires || []) {
    f.life -= dt
    if (f.life > 0 && hypot(f.x - p.x, f.z - p.z) < f.r) hurt(g, 14, f)
  }
  if (g.fires?.length) g.fires = g.fires.filter((f) => f.life > 0)
  if (b.stun && !b.wind) return
  if (b.wind > 0) {
    const flash = !b.alt && (id === 3 || id === 8) ? b.total * 0.27 + 0.19 : 0.245
    if (b.wind > flash && b.wind - dt <= flash) emit('glint')
    b.wind = max(0, b.wind - dt)
    const u = 1 - b.wind / b.total
    if (b.alt) {
      if (b.moves) {
        const k = id === 2 ? min(1, u / 0.65) : max(0, (u - 0.54) / 0.46)
        b.x = b.from.x + (b.to.x - b.from.x) * k
        b.z = b.from.z + (b.to.z - b.from.z) * k
        if (id === 2) b.jump = 1.2 * sin(PI * k)
      }
      if (!b.wind) finishAlternate(g, hurt, emit)
      return
    }
    if (id === 0 || id === 3 || id === 8 || id === 6) {
      const k =
        id === 0 ? min(1, max(0, (u - 0.23) / 0.77)) : id === 6 ? u * u : min(1, max(0, (u - 0.73) * 4))
      b.x = b.from.x + (b.to.x - b.from.x) * k
      b.z = b.from.z + (b.to.z - b.from.z) * k
      b.jump = id === 0 ? sin(PI * k) * 3.6 : 0
      if (!b.stun && (id === 3 || id === 8) && k > 0 && hypot(p.x - b.x, p.z - b.z) < 2.8) hurt(g, 38, b)
    }
    if (b.wind) return
    const distance = hypot(p.x - b.x, p.z - b.z)
    b.cd = (id === 3 ? 0.98 : 1.52) - stance * 0.22
    b.slam = 0.42
    if (distance < b.range) hurt(g, id === 1 ? 45 + b.returned : id === 0 ? 52 : 30, b)
    if (id === 0 && stance)
      for (let i = 0; i < 8; i++) mark(b.x + sin((i * PI) / 4) * 8, b.z + cos((i * PI) / 4) * 8, 2.8, 0.7)
    if (id === 1) b.stun = max(b.stun, 0.87)
    if (id === 5)
      for (let j = 0; j < 6; j++)
        (g.fires ??= []).push({
          x: b.x + sin(b.facing + j * 0.65 - 1.6) * 5,
          z: b.z - cos(b.facing + j * 0.65 - 1.6) * 5,
          r: 2.15,
          life: 4.5,
        })
    if (id === 6 && !b.stun)
      for (let j = 0; j < 6; j++) mark(p.x + sin((j * PI) / 3) * 4, p.z + cos((j * PI) / 3) * 4, 2.5, 1.17)
    emit('slam')
  } else if (b.slam > 0) b.slam -= dt
  else {
    b.facing = a
    const ranged = id === 2 || id === 4 || id === 9
    const speed = d > (ranged ? 12 : 3.3) ? 6.9 : d < (ranged ? 8 : 1.55) ? -4 : 0
    b.move = Math.abs(speed)
    b.walk += b.move * dt * 2.1
    b.x = max(-37, min(37, b.x + sin(a) * speed * dt))
    b.z = max(14, min(116, b.z - cos(a) * speed * dt))
    if (b.cd > 0 || d > (ranged ? 24 : id === 1 || id === 5 || id === 7 ? 6 : 16)) return
    b.seq++
    b.alt = !!g.campaign && b.seq % 2 === 0 && (!g.turn || g.turn.done || g.turn.elapsed > 7)
    b.half = 0
    b.moves = [0, 3, 6, 8].includes(id)
    b.from = { x: b.x, z: b.z }
    if (b.alt) {
      alternate(g, a, mark)
      emit('warn')
      return
    }
    b.pose = pose[id]
    b.wind = b.total = warn[id] * (1 - 0.1 * stance)
    b.range = [5.6, 6, 2.6, 3.4, 2.4, 4, 4.5, 3.9, 4, 3.5][id] + stance * 0.39
    b.to = {
      x: max(-37, min(37, p.x + sin(a) * (id === 3 ? 5 : 0))),
      z: max(14, min(116, p.z - cos(a) * (id === 3 ? 5 : 0))),
    }
    if (id === 1) {
      b.guard = b.wind
      b.returned = 0
    }
    if (id === 2)
      for (let j = -2; j <= 2; j++)
        for (let k = 1; k <= 3; k++) {
          const r = d + (k - 2) * 3.1
          mark(b.x + sin(a + j * 0.39) * r, b.z - cos(a + j * 0.39) * r, 1.7, b.wind + 0.18 * k)
        }
    if (id === 4 || id === 8)
      for (let j = -2; j < 4; j++)
        mark(p.x + sin(a) * 3 * j, p.z - cos(a) * 3 * j, 1.9, b.wind + 0.1 * (j + 2))
    if (id === 7)
      for (const s of [-1, 1])
        for (let j = 0; j < 5; j++)
          mark(
            p.x + cos(a) * s * 3 + sin(a) * (j - 2) * 3,
            p.z + sin(a) * s * 3 - cos(a) * (j - 2) * 3,
            2.1,
            b.wind + j * 0.12,
          )
    if (id === 9)
      for (let j = 0; j < 7; j++) {
        const angle = (j * PI) / 4 + b.seq * 1.2
        mark(p.x + sin(angle) * 5, p.z + cos(angle) * 5, 2.42, b.wind + j * 0.08)
        if (!j) mark(p.x, p.z, 3.4, b.wind + 0.95)
      }
    emit('warn')
  }
}
