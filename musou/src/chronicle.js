export const disciplines = [
  ['铁衣', 'Iron coat', '受伤减轻 22%', '22% less damage'],
  ['飞羽', 'Swift plume', '行进加速 18%', 'Move 18% faster'],
  ['破军', 'Vanguard', '重击破障威力翻倍', 'Heavy hits deal double siege damage'],
  ['饮泉', 'Wellspring', '识破恢复 40 体力', 'Perfect evades heal 40'],
  ['横江', 'Long reach', '攻击范围增加 14%', '14% more reach'],
  ['鸣雷', 'Thunder', '绝技多持续半秒', 'Extend burst by 0.5 s'],
]
import { route, sortie, raid } from './sorties.js'
import { breakHit } from './orders.js'
const war = [
  [
    '石破天惊',
    'Stonefall',
    '伤兵把一封开关令塞进你手里。门后还有人。',
    'A wounded scout hands you an order to open the pass. People are trapped inside.',
    '重击解开石栓。冲车靠人推，敌盾会让它停下。',
    'Smash the stone pin. Clear shields from the ram. Stay close or send troops.',
    '击断石栓|Break the pin',
    '送车撞门|Drive the ram',
    '冲入城门|Breach the gate',
  ],
  [
    '最后一骑',
    'Last rider',
    '军令要你断桥，炊烟里却还有脚步声。',
    'The order says to cut the bridge. You hear footsteps in the smoke.',
    '领走难民再斩索，提早动手会断送队尾。',
    'Lead refugees across. Cutting the rope too early strands the tail.',
    '接应难民|Reach refugees',
    '渡桥断索|Cut the bridge',
  ],
  [
    '东风逆旅',
    'Firewind',
    '信中有水渍，敌船上挂的是自家人的灯。',
    'Water stains the orders. Familiar lanterns sway on the enemy fleet.',
    '先从上风的船起火，风向翻转时换舷。',
    'Ignite the upwind hull first. Switch sides when the wind turns.',
    '借风烧船|Fire ships',
    '焚断铁索|Burn the chain',
    '驾火舟冲舰|Steer fire raft',
  ],
  [
    '白浪',
    'High water',
    '水门后压着一整条河。两岸的人都在等你的手势。',
    'A river strains against the gates. Both banks wait for your sign.',
    '砸闸后赶上高岸，让洪流冲垮拦军。',
    'Smash the sluice then reach high ground above the flood.',
    '开闸放水|Breach sluice',
    '抢登高岸|Outrun flood',
    '逆流救人|Pull survivors out',
  ],
  [
    '反弦',
    'Return fire',
    '山上弩车刻着与关令一模一样的印。',
    'The engines bear the very seal pressed into your orders.',
    '登上弩台，左右转向，重击发射。',
    'Take the battery. Steer left or right and fire with heavy.',
    '登上弩台|Seize battery',
    '反射军械|Turn the bolts',
  ],
  [
    '隔火',
    'Firebreak',
    '营中有人高喊你的小名，是失散的同乡。',
    'Someone inside calls your childhood name.',
    '毁掉引火柴堆，抢在火线之前带人脱险。',
    'Destroy the fuel and reach the trapped scouts ahead of the fire.',
    '劈开火路|Cut firebreak',
    '抢救同乡|Save scouts',
  ],
  [
    '无声',
    'Silent step',
    '军粮上的字写着村名。有人在拿军粮救济饥民。',
    'The sacks bear village names. Army grain feeds starving families.',
    '步行绕开转动的巡灯，惊营后只能强攻。',
    'Walk outside the sweeping searchlights. Fight if detected.',
    '潜入粮仓|Infiltrate',
    '盗出粮册|Steal records',
    '携册出逃|Escape with ledger',
  ],
  [
    '黄沙伏骑',
    'Sand trap',
    '车辙向西，沙里藏着未填的马坑。',
    'The tracks lead west past pits in the sand.',
    '站在坑后诱敌冲锋，红线锁定后闪身。',
    'Bait a charge across a pit. Evade after the line locks.',
    '诱骑入坑|Bait the charge',
    '双骑夹攻|Twin riders',
  ],
  [
    '雪中炊烟',
    'Frost road',
    '村民在路边点了灯，照着最后一车粮。',
    'Villagers light the road for the last grain cart.',
    '车会自己走。在冰上提前转向，发令护车。',
    'Turn early on ice. The cart moves alone. Send guards.',
    '护送粮车|Guard wagon',
    '破冰突围|Break blockade',
  ],
  [
    '无名书',
    'Unsigned',
    '七封军书拼成一封。落款处，成百上千个指印叠在一起。',
    'Seven scraps fit together. Hundreds of fingerprints share one seal.',
    '记住星灯位置，首令顺踩，次令倒踩。',
    'Follow the lamps in order, then in reverse on the second order.',
    '辨明星序|Read the stars',
    '倒转七星|Reverse stars',
  ],
]
export const variants = [
  ['战役', 'Story', '十战连篇', 'Ten battles'],
  ['孤胆', 'Lone wolf', '无亲兵，识破可发动绝技', 'No retinue. Perfect evades refill burst'],
  ['疾行', 'Courier', '军心流失加快，击破敌阵续命', 'Fast morale drain. Break formations to recover'],
  ['铁骑', 'Cavalry', '普通攻击仅在马上蓄势', 'Basic hits build energy only on horseback'],
  [
    '背水',
    'Last breath',
    '半血出战，每十二连击回血，体力上限七成半',
    'Start at 50%. Heal every 12 hits. Cap 75%',
  ],
  ['烽烟', 'Crossfire', '敌我炮火交替，借火破阵', 'Alternating barrages. Lure enemies into fire'],
]
export const volumes = war.map(([cn, en, lc, le, rc, re, ...beats]) => ({
  title: [cn, en],
  letter: [lc, le],
  rule: [rc, re],
  beats: beats.map((x) => x.split('|')),
  legs: variants.map((title) => ({ title, score: beats })),
}))
export const specials = volumes.map((v) => v.title)
export const newTitles = {
  miss: ['火舟偏航', 'Missed the flagship'],
  special: ['战机', 'Objective'],
  cart: ['车毁', 'Wagon lost'],
  bridge: ['断桥过早', 'Bridge cut too early'],
  fire: ['火势失控', 'Fire spread'],
  flood: ['洪水没顶', 'Swept away'],
  refugees: ['队伍覆没', 'Escort lost'],
  alarm: ['粮册焚毁', 'Records lost'],
}
const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const aim = (f, x, z) => Object.assign(f, { x, z })
const say = (g, type, q) => g.events.push({ type, x: q.x, z: q.z })
function prop(g, kind, x, z, hp, w = 2, h = 0.5) {
  const q = { kind, x, z, hp, max: hp, w, d: h, hit: 0, broken: -1 }
  g.props.push(q)
  return q
}
function decor(g, kind, x, z, angle = 0) {
  const q = { kind, x, z, hp: 1, hit: 0, angle }
  g.scenery.push(q)
  return q
}
function explode(g, q, r = 5, delay = 0.05, allied = true) {
  g.blasts.push({ x: q.x, z: q.z, r, age: 0, warn: delay, allied })
}
function threat(g, x, z, n = 12) {
  let j = 0
  for (const m of g.men) {
    if (m.side || m.line || m.hp <= 0 || m.task || m.y || d(m, g.p) < 22) continue
    m.task = 'ambush'
    m.goal = { x, z }
    m.x = m.start = x + (j % 2 ? 1 : -1) * (11 + 4 * m.seed)
    m.z = m.home = z - 4 + (j * 8) / n
    if (++j >= n) break
  }
}
function hazard(g, dt, hurt) {
  for (const a of g.fires) {
    a.life -= dt
    if (a.life > 0 && d(a, g.p) < a.r) hurt(g, 13, a)
  }
  if (g.fires.length) g.fires = g.fires.filter((a) => a.life > 0)
}
export function prepare(g, deploy) {
  const c = g.campaign,
    v = volumes[g.map],
    p = g.p
  c.total = v.beats.length + (c.raid ? 1 : 0)
  g.phase = 0
  g.fires = []
  g.scenery = []
  g.props = []
  g.posts = []
  g.quiet = false
  g.blasts = []
  g.arrows = []
  g.volley = 99999
  for (const m of g.men)
    if (m.task) {
      m.task = null
      m.home = m.z
      m.start = m.x
    }
  if (c.index >= c.total) {
    g.phase = 2
    g.morale = Math.max(74, g.morale)
    p.ride = false
    p.hp = Math.min(p.max, p.hp + Math.ceil(p.max * 0.24))
    const b = g.boss
    b.live = true
    p.inv = 1
    b.x = Math.max(-29, Math.min(29, p.x + Math.sin(p.yaw) * 13))
    b.z = Math.max(18, Math.min(110, p.z - Math.cos(p.yaw) * 13))
    if (d(p, b) < 8) b.z = p.z < 63 ? p.z + 12 : p.z - 12
    say(g, 'duel', b)
    return
  }
  const beat = c.index - (c.raid ? 1 : 0)
  const f = { beat, kind: 'special', progress: 0, stage: 0, x: 0, z: 88, title: v.beats[beat] }
  g.posts = [f]
  deploy(g)
  if (c.raid && c.index < 2) sortie(g, f, route(g.map, c.leg)[c.index], decor, threat)
  else encounters[g.map].start(g, f, beat)
  if (!g.time && c.index > 0) {
    p.x = f.spawn?.[0] ?? f.x
    p.z = f.spawn?.[1] ?? Math.min(112, f.z + 12)
  }
  f.timeLeft = f.limit
  g.front = Math.min(108, p.z + 4)
}
export function advance(g, f, dt) {
  f.elapsed += dt
  f.timeLeft = Math.max(0, f.limit - f.elapsed)
  if (f.limit && !f.timeLeft) {
    g.failure = f.fail || 'special'
    return false
  }
  if (g.fires.length) hazard(g, dt, g.hurt)
  const result = f.sortie !== undefined ? raid(g, f, dt) : encounters[g.map].run(g, f, f.beat, dt)
  f.progress = Math.max(0, Math.min(1, f.progress))
  return !!result && !g.failure
}
const gate = (g) => {
  const q = prop(g, 'gate', 0, 32, 1300, 5, 0.68)
  for (const s of [-1, 1]) prop(g, 'wing', s * 10.1, 32, 285, 5.04, 0.29).side = s
  return q
}
export const encounters = [
  {
    start(g, f, i) {
      f.door = gate(g)
      f.door.locked = i !== 2
      if (!i) {
        aim(f, -9, 80)
        f.pin = prop(g, 'stakes', f.x, f.z, 205)
        for (let j = 0; j < 3; j++) decor(g, 'rock', -9 + 2.25 * j, 77)
        decor(g, 'ram', 0, 69)
      } else if (i === 1) {
        aim(f, 3, 68)
        f.ram = decor(g, 'ram', 0, 69)
        f.door.locked = true
        f.hp = 100
        f.next = 3
        f.battery = decor(g, 'bolt', -11, 37, Math.PI)
        f.stoneAt = 3.6
        f.deflects = 0
        f.broken = false
      } else {
        aim(f, 0, 32)
        f.door.hp = f.door.max = 580
        f.ram = decor(g, 'ram', -4, 36, -0.45)
        f.door.hp = f.door.max = 1150
        f.door.locked = true
        f.pins = [-1, 1].map((s) => prop(g, 'stakes', s * 8, 36, 396))
        aim(f, -8, 36)
        f.open = 0
      }
    },
    run(g, f, i, dt) {
      const p = g.p
      if (!i) {
        f.progress = 1 - f.pin.hp / f.pin.max
        f.hint = ['向左破栓，放落滚石', 'Smash the pin on the left']
        if (f.pin.hp) return
        if (!f.drop) {
          f.drop = f.elapsed
          for (let j = 0; j < 8; j++) explode(g, { x: -8 + j * 1.16, z: 77 - 3 * j }, 6, 0.28 * j + 0.2)
        }
        const u = f.elapsed - f.drop
        for (const r of g.scenery)
          if (r.kind === 'rock') {
            r.x += dt * 4
            r.z -= dt * 11
            r.roll = -u * 6
          }
        return u > 2.25
      }
      if (i === 1) {
        let count = 0
        for (const m of g.men)
          if (!m.side && m.hp > 0 && !m.y && Math.abs(m.x) < 5 && Math.abs(m.z - f.ram.z) < 6) count++
        const push = d(p, f) < 8 || g.command?.left > 0
        if (f.elapsed >= f.next) {
          threat(g, 0, f.z - 5, 12)
          f.next += 9
        }
        const speed = push ? (count > 6 ? 0 : count > 2 ? 0.85 : 2.35) : 0
        f.z -= speed * dt
        f.ram.z = f.z + 1
        f.hp -= Math.min(count, 10) * dt * (g.screen ? 0.055 : 0.32)
        // The crew has to brake twice to wind the ram. A well-timed blow
        // reflects a boulder back into the engine. A screen absorbs it instead.
        if (!f.broken && f.elapsed > f.stoneAt) {
          const r = (f.stone = decor(g, 'rock', -11, 37))
          r.born = f.elapsed
          r.to = f.ram.z - Math.min(4, speed * 2)
          f.stoneAt += 7.8
          say(g, 'volley', p)
        }
        if (f.stone) {
          const r = f.stone,
            t = (f.elapsed - r.born) / 2.74
          const k = r.rebound ? Math.max(0, 1 - (t - r.rebound) * 2) : Math.min(1, t)
          r.x = -11 + 11 * k
          r.z = 37 + (r.to - 37) * k
          r.height = 12 * k * (1 - k) + 0.54
          r.roll = t * 9
          if (
            !r.rebound &&
            t > 0.61 &&
            t < 1.05 &&
            d(p, f.ram) < 9 &&
            g.events.some((e) => e.type === 'cut' && e.manual)
          ) {
            r.rebound = t
            f.deflects++
            g.freeze = 0.17
            say(g, 'perfect', p)
          }
          if ((r.rebound && k === 0) || (!r.rebound && t >= 1.05)) {
            if (r.rebound) {
              f.battery.hp = 0
              f.battery.broken = g.time
              f.broken = true
              explode(g, f.battery, 11)
              say(g, 'break', f.battery)
            } else if (!g.screen) {
              f.hp -= 17
              explode(g, f.ram, 4, 0.08, false)
            } else say(g, 'guarded', p)
            g.scenery.splice(g.scenery.indexOf(r), 1)
            f.stone = null
          }
        }
        if (f.hp <= 0) g.failure = 'cart'
        f.progress = (68 - f.z) / 34
        f.hint =
          count > 6
            ? ['开路！冲车前有敌军', 'Clear the front of the ram']
            : push
              ? ['护住冲车两翼', 'Cover both flanks']
              : g.campaign.leg === 1
                ? ['靠近推车', 'Stay close to push']
                : ['靠近推车，或派亲兵', 'Stay close or send guards']
        if (f.stone && !f.stone.rebound) {
          f.hint =
            f.elapsed - f.stone.born < 1.45
              ? ['靠车，等落石接近再重击', 'By the ram, wait to deflect']
              : g.campaign.leg === 1
                ? ['重击弹回！', 'Heavy now!']
                : ['重击弹回！或原地发令列盾', 'Heavy now! Or signal standing still']
        }
        if (f.z < 34) {
          g.shake = 0.36
          explode(g, f.door, 8)
          return true
        }
        return
      }
      const pins = f.pins.filter((q) => q.hp)
      if (pins.length) {
        f.hint =
          g.campaign.leg === 1
            ? ['击破两侧角栅', 'Break both side braces']
            : ['先破角栅，亲兵可突袭另一侧', 'Break side braces. Send guards to the other']
        const o = g.command
        if (o?.advance && o.hit && !o.breached) {
          const q = pins.find((q) => d(q, o.dest) < 9)
          if (q) {
            breakHit(g, q, 500)
            o.breached = true
          }
        }
        const nearest = pins.sort((a, b) => d(a, p) - d(b, p))[0]
        if (pins.length === 1 || Math.abs(p.x) > 1) aim(f, nearest.x, 36)
        f.progress = 1 - nearest.hp / nearest.max
        return
      }
      f.door.locked = false
      aim(f, 0, 32)
      f.progress = 1 - f.door.hp / f.door.max
      f.hint = ['重击震开门闩', 'Heavy strikes shatter the latch']
      return !f.door.hp
    },
  },
]
// Changban. Draw the rearguard out of the flank. A physical column, not
// proximity to the officer, determines the last safe moment to cut.
encounters[1] = {
  start(g, f, i) {
    aim(f, i ? 4 : -18, i ? 37 : 88)
    f.spawn = [-18, 88]
    f.limit = i ? 52 : 35
    f.fail = 'refugees'
    f.party = g.men.slice(-12)
    f.party.forEach((m, j) => {
      const x = -18 + (j % 3) - 1,
        z = 88 + Math.floor(j / 3) * 1.42
      Object.assign(m, {
        x,
        z,
        hp: 260,
        death: 0,
        hit: 0,
        air: 0,
        y: 0,
        flight: null,
        task: 'ally',
        goal: { x, z },
      })
    })
    for (let j = 0; j < 8; j++) decor(g, 'span', 0, 42 + j * 2.9)
    if (i) {
      for (const m of f.party) m.hp -= g.wounded || 0
      f.cord = decor(g, 'cord', 4, 37)
      f.next = 0
      f.path = 0
    } else {
      threat(g, -18, 88)
      // A patrol pins the column. Move to the depot, then carry its
      // medicine back without taking a hit, or stand still to call a medic.
      f.medicine = decor(g, 'grain', 19, 72)
      f.spawn = [-18, 88]
    }
  },
  run(g, f, i, dt) {
    const p = g.p
    if (!i) {
      if (!f.met) {
        f.hint = ['上马接应左翼，靠近队伍', 'Ride to the left flank']
        if (d(f, p) < 4) {
          f.met = true
          aim(f, 19, 72)
          say(g, 'pursuit', p)
          threat(g, 19, 72, 19)
        }
      } else if (!f.hasKit) {
        f.hint =
          g.campaign.leg === 1
            ? ['骑马取药车', 'Ride for medicine']
            : ['骑马取药车，或留在伤兵旁列盾', 'Ride for medicine or screen the wounded']
        if (g.screen && d(p, { x: -18, z: 88 }) < 7) {
          f.healing = (f.healing || 0) + dt
          f.progress = f.healing / 4
          return f.healing > 4
        }
        if (d(p, f) < 4) {
          f.hasKit = true
          aim(f, -18, 88)
          say(g, 'postSound', p)
        }
      } else {
        f.hint = ['带药回队！受击会损失药材', 'Return to the column. Hits cost supplies']
        if (d(f, p) < 4) {
          g.wounded = Math.min(100, (f.losses || 0) * 14)
          return true
        }
      }
      return
    }
    if (f.cut) {
      const t = f.elapsed - f.cut
      for (const q of g.scenery)
        if (q.kind === 'span') {
          const v = Math.max(0, t - Math.abs(q.z - 51) * 0.067)
          q.height = -v * v * 6
          q.roll = Math.sin(q.z) * v * 2
        }
      f.hint = ['追兵已断', 'Pursuit cut off']
      return t > 1.6
    }
    if (f.elapsed >= f.next) {
      threat(g, 0, Math.max(42, 81 - f.path), 13)
      f.next += 5
    }
    if (f.path > 23 && !f.raid) {
      f.raid = true
      f.cart = decor(g, 'grain', 0, 65)
      f.cart.hp = f.cart.max = 360
      f.siege = prop(g, 'stakes', 0, 60, 395)
    }
    if (f.siege?.hp) {
      aim(f, 0, 60)
      f.hint = ['桥头拦路！破开栅栏', 'Breach the barricade at the crossing']
      f.status = ['队伍受阻', 'Blocked']
      return
    }
    aim(f, 4, 37)
    f.path += dt * 3.5
    for (let j = 0; j < f.party.length; j++) {
      const m = f.party[j],
        u = f.path - j * 0.76
      m.goal = { x: Math.min(0, -18 + u * 0.92) + (j % 3) - 1, z: Math.max(26, 88 - u) }
    }
    const alive = f.party.filter((m) => m.hp > 0),
      n = alive.filter((m) => m.z < 41).length
    if (!alive.length) g.failure = 'refugees'
    f.progress = n / (alive.length || 1)
    f.status = ['过桥 ' + n + '/' + alive.length, 'Across ' + n + '/' + alive.length]
    f.hint =
      n === alive.length
        ? ['队尾已过！近索重击', 'All across! Heavy at rope']
        : ['保护队尾，暂勿在索旁重击', 'Wait for the tail. Do not cut yet']
    if (d(f, p) < 4.6 && g.events.some((e) => e.type === 'cut' && e.manual)) {
      if (n !== alive.length) {
        g.failure = 'bridge'
        return
      }
      f.cut = f.elapsed
      f.cord.hp = 0
      f.cord.broken = g.time
      for (let j = 0; j < 7; j++) explode(g, { x: 0, z: 42 + j * 3 }, 7, 0.08 + j * 0.12)
      say(g, 'break', f)
    }
  },
}
function ignite(g, q, r = 3, life = 13) {
  g.fires.push({ x: q.x, z: q.z, r, life })
  say(g, 'impact', { ...q })
  explode(g, q, 5)
}
// Fire runs between adjacent oil racks in the direction of the wind.
// A lighted rack can be abandoned to the wind while the officer rides ahead.
encounters[2] = {
  start(g, f, i) {
    if (i === 2) {
      f.raft = decor(g, 'raft', 0, 96)
      f.spawn = [0, 96]
      f.limit = 35
      f.fail = 'fire'
      f.yaw = 0
      f.helm = true
      f.obstacles = []
      for (let j = 0; j < 3; j++) {
        const x = j === 1 ? -11 : 11
        for (let k = -3; k <= 3; k++)
          if (Math.abs(k * 8 - x) > 8) f.obstacles.push(decor(g, 'oil', k * 8, 80 - j * 19))
      }
      f.ship = prop(g, 'gate', 0, 21, 1900, 5, 0.6)
      f.ship.locked = true
      g.quiet = true
      aim(f, 11, 80)
      f.hp = 100
      f.crossed = 0
      return
    }
    f.racks = []
    f.spawn = [16, 78]
    f.limit = 55
    f.fail = 'fire'
    for (let j = -2; j <= 2; j++) {
      const q = decor(g, 'oil', j * 11, i ? 39 : 79)
      q.burning = false
      f.racks.push(q)
    }
    g.wind = i ? -1 : 1
    f.next = i ? 2 : 0
    f.shift = i ? 5 : 13
    aim(f, g.wind * -22, i ? 39 : 79)
  },
  run(g, f, i, dt) {
    const p = g.p
    if (f.helm) {
      const boat = f.raft
      f.yaw += (1 - Math.exp(-dt * 3.8)) * ((g.input.x || 0) * 1.12 - f.yaw)
      boat.angle = -f.yaw
      const speed = g.input.light ? 7.4 : 4.4
      boat.z -= Math.cos(f.yaw) * dt * speed
      boat.x = Math.max(
        -26,
        Math.min(26, boat.x + (Math.sin(f.yaw) * speed + Math.sin(f.elapsed * 0.69) * 1.1) * dt),
      )
      p.x = boat.x
      p.z = boat.z
      p.ride = false
      p.move = 0
      p.facing = f.yaw
      p.yaw = 0
      p.inv = 0.2
      if ((f.smoke = (f.smoke || 0) - dt) <= 0) {
        g.fires.push({ x: boat.x, z: boat.z + 3, r: 1, life: 0.46 })
        f.smoke = 0.14
      }
      for (const q of f.obstacles)
        if (q.hp && d(boat, q) < 4.3) {
          q.hp = 0
          q.broken = g.time
          explode(g, q, 5)
          f.hp -= 36
        }
      if (f.hp <= 0) {
        g.failure = 'cart'
        return
      }
      const lane = [11, -11, 11, 0]
      if (boat.z < f.z - 0.6 && f.crossed < 3) {
        f.crossed++
        aim(f, lane[f.crossed], f.crossed === 3 ? 21 : 80 - f.crossed * 19)
      }
      f.progress = (96 - boat.z) / 75
      f.hint = ['左右掌舵避桶，轻击加速撞门', 'Steer between kegs. Light to accelerate']
      if (boat.z < 25) {
        if (Math.abs(boat.x) > 7) {
          g.failure = 'miss'
          return
        }
        f.ship.locked = false
        breakHit(g, f.ship, 2000)
        p.energy = 100
        return true
      }
      return
    }
    if (f.elapsed > f.shift) {
      g.wind *= -1
      f.shift += 11
      say(g, g.wind > 0 ? 'east' : 'west', p)
    }
    const ordered = g.wind > 0 ? f.racks : [...f.racks].reverse()
    const first = ordered.find((q) => !q.burning)
    f.status = [
      (g.wind > 0 ? '东风 → ' : '西风 ← ') + Math.ceil(f.shift - f.elapsed) + 's',
      (g.wind > 0 ? '→ ' : '← ') + Math.ceil(f.shift - f.elapsed) + 's',
    ]
    if (!first) return f.elapsed - f.last > 1.05
    aim(f, first.x, first.z)
    const hit = g.events.some((e) => e.type === 'cut' && e.manual)
    for (const q of f.racks) {
      const prev = f.racks[f.racks.indexOf(q) - g.wind]
      if (q.burning) continue
      if ((hit && d(q, p) < 5.8) || (prev?.burning && f.elapsed - prev.lit > 2.14)) {
        q.burning = true
        q.lit = f.last = f.elapsed
        ignite(g, q, 3.8, 28)
        const r = f.racks[f.racks.indexOf(q) + g.wind]
        if (r) for (let j = 1; j < 4; j++) explode(g, { x: q.x + j * 2.75 * g.wind, z: q.z }, 4.5, 0.5 * j)
        threat(g, q.x * 0.7, q.z - 6)
      }
    }
    f.progress = f.racks.filter((q) => q.burning).length / 5
    f.hint =
      f.progress && !first.burning && f.racks[f.racks.indexOf(first) - g.wind]?.burning
        ? ['火在顺风传递，趁机离开甲板', 'Spreading downwind. Leave the deck']
        : ['重击油桶点火，风变就换舷', 'Heavy on oil. Switch sides as wind turns']
  },
}
// The rising crest is also a weapon. All troops on its low side are swept.
encounters[3] = {
  start(g, f, i) {
    if (i === 2) {
      f.spawn = [24, 47]
      f.limit = 56
      f.fail = 'flood'
      f.wave = 33
      f.drifters = [
        [-14, 91],
        [-25, 58],
        [2, 31],
      ].map(([x, z], j) => {
        const q = decor(g, 'raft', x, z)
        q.height = 1.1
        q.origin = x
        q.row = z
        return q
      })
      f.safe = 0
      aim(f, -14, 91)
      return
    }
    if (!i) {
      aim(f, -24, 66)
      f.lock = prop(g, 'gate', -24, 66, 520, 5, 0.7)
      f.hint = ['从左岸破坏水闸', 'Break the west sluice']
    } else {
      aim(f, 24, 47)
      f.spawn = [-24, 68]
      f.wave = -36
      f.water = true
      for (let j = 0; j < 3; j++) decor(g, 'span', 24, 44 + j * 2.9)
      threat(g, 12, 53, 22)
    }
  },
  run(g, f, i, dt) {
    if (i === 2) {
      const p = g.p
      const flow = Math.sin(f.elapsed * 0.64)
      if (!p.ride && !p.dodge) p.x = Math.min(39, Math.max(-39, p.x + flow * dt * 6.6))
      for (const q of f.drifters) {
        q.x = q.origin + 8 * Math.sin(f.elapsed * 0.51 + q.row)
        q.z = q.row + 4 * Math.cos(f.elapsed * 0.65)
        q.angle = Math.sin(f.elapsed * 0.94) * 0.32
        q.height = 1.08 + Math.sin(f.elapsed * 4) * 0.08
      }
      const remaining = f.drifters.filter((q) => !q.safe)
      if (!remaining.length) return true
      const q = remaining.sort((a, b) => d(p, a) - d(p, b))[0]
      aim(f, q.x, q.z)
      if (d(p, q) < 5.3 && (p.ride || g.screen || p.dodge)) {
        q.safe = true
        f.safe++
        say(g, 'postSound', q)
        q.height = 0
        q.hp = 0
        q.broken = g.time
        if (f.safe === 2) f.hint = ['最后一艘！逆流闪避或骑马', 'Last raft! Dash or ride into the current']
      }
      f.progress = f.safe / 3
      f.status = [f.safe + '/3', f.safe + '/3']
      f.hint ??= ['骑马或闪避接近漂筏，救出落水兵', 'Ride or dash to the drifting rafts']
      return
    }
    if (!i) {
      f.progress = 1 - f.lock.hp / f.lock.max
      return f.progress >= 1
    }
    const p = g.p
    f.wave += dt * (f.wave < 0 ? 4.55 : 7)
    f.progress = (f.wave + 36) / 72
    f.status = [Math.max(0, Math.ceil(p.x - f.wave)) + '米', Math.max(0, Math.ceil(p.x - f.wave)) + 'm']
    f.hint = ['骑马向右上高岸！别被洪峰追上', 'Ride right to high ground! Stay ahead']
    if (p.x < f.wave - 2 && d(p, f) > 7) {
      g.failure = 'flood'
      return
    }
    for (const m of g.men)
      if (m.hp > 0 && !m.side && !m.y && m.x < f.wave) {
        m.hp = 0
        m.air = 4 + m.seed * 5
        m.vx = 11
        m.vz = m.seed * 4
        m.y = 0.12
        m.death = 0.01
      }
    return f.wave > 29 && d(p, f) <= 7
  },
}
// Dingjun. A fixed weapon repurposes horizontal movement as traverse.
encounters[4] = {
  start(g, f, i) {
    aim(f, 12, 79)
    f.spawn = [12, 79]
    f.gun = decor(g, 'bolt', 12, 79)
    if (!i) {
      f.stakes = prop(g, 'stakes', 12, 83, 315)
      f.hint = ['破栅后登上弩台', 'Breach the fence to mount']
    } else {
      f.aiming = true
      f.cd = 0.35
      f.yaw = 0
      f.limit = 52
      f.batteries = [
        [-23, 31],
        [24, 43],
        [-3, 24],
      ].map(([x, z]) => prop(g, 'engine', x, z, 740, 2, 2))
      f.cover = 0
      f.locks = 0
      f.next = 3
      f.seat = { x: 12, z: 80 }
    }
  },
  run(g, f, i, dt) {
    if (!i) return !f.stakes.hp && d(f, g.p) < 4
    const p = g.p
    p.x = 12
    p.z = 80
    p.ride = false
    p.yaw = 0
    p.attack = null
    p.facing = f.yaw
    if (g.input.dodge && f.cover <= 0) f.cover = 1.68
    f.cover = Math.max(0, f.cover - dt)
    if (f.cover > 1.04) p.inv = 0.2
    for (const [i, tower] of f.batteries.entries()) {
      if (!tower.hp) continue
      if (!tower.origin) tower.origin = tower.x
      tower.x = tower.origin + Math.sin(f.elapsed * 0.52 + i) * 6
    }
    f.yaw = Math.max(-0.89, Math.min(0.63, f.yaw + (g.input.x || 0) * dt * 0.94))
    f.gun.angle = -f.yaw
    f.cd -= dt
    const targets = f.batteries.filter((q) => q.hp)
    if (!targets.length) return true
    const measure = (q) => Math.abs(Math.atan2(q.x - 12, 79 - q.z) - f.yaw)
    const q = targets.sort((a, b) => measure(a) - measure(b))[0]
    const aimError = Math.atan2(q.x - 12, 79 - q.z) - f.yaw
    f.lock = Math.abs(aimError) < 0.09
    aim(f, q.x, q.z)
    f.progress = (3 - targets.length) / 3
    const text = f.lock ? (f.cd > 0 ? '…' : '◆') : aimError > 0 ? '▶' : '◀'
    f.status = [text + ' ' + (3 - targets.length) + '/3', text + ' ' + (3 - targets.length) + '/3']
    f.hint = f.lock
      ? ['锁定！重击发射', 'Locked! Heavy to fire']
      : ['左右转弩，对准敌楼', 'Steer left/right to line up']
    if (f.cd <= 0 && g.input.heavy) {
      f.cd = 1.34
      g.shake = 0.26
      say(g, 'swing', p)
      const len = d(p, q)
      f.shot = decor(g, 'shaft', 12, 79, -f.yaw)
      f.shot.dir = f.yaw
      f.shot.len = len
      f.shot.target = f.lock ? q : null
    }
    if (f.shot) {
      const r = f.shot,
        t = Math.min(1, (1.34 - f.cd) * 1.65)
      r.x = 12 + Math.sin(r.dir) * r.len * t
      r.z = 79 - Math.cos(r.dir) * r.len * t
      r.height = 1 + Math.sin(t * 3.14) * 3
      if (t === 1) {
        if (r.target && d(r.target, r) < 7) {
          if (r.target.hp === 740) {
            r.target.hp = 365
            r.target.hit = 0.17
            f.locks++
            say(g, 'wood', r.target)
          } else breakHit(g, r.target, 800)
        }
        explode(g, r, 6)
        g.scenery.splice(g.scenery.indexOf(r), 1)
        f.shot = null
      }
    }
    if (f.elapsed > f.next) {
      explode(g, p, 4, 2, false)
      f.next += 5
    }
    if (f.next - f.elapsed < 3.93 && f.next - f.elapsed > 3.02)
      f.hint = ['闪避键！伏身躲箭', 'Evade! Duck under fire']
    else if (q.hp < 740 && f.lock) f.hint = ['再射一发摧毁弩车', 'Fire again to finish it']
  },
}
// Yiling. Cutting either junction breaks a different branch of the fire.
// The uncut branch advances during the rescue.
encounters[5] = {
  start(g, f, i) {
    f.limit = i ? 36 : 28
    f.fail = 'fire'
    if (!i) {
      f.wood = [-1, 1].map((s) => prop(g, 'stakes', s * 18, 72, 420))
      aim(f, -18, 72)
      f.hint = ['两侧任选一处砍断柴堆', 'Destroy either fuel junction']
      f.edge = 108
    } else {
      const s = g.safeSide || -1
      f.spawn = [s * 18, 72]
      aim(f, -s * 13, 42)
      f.edge = 101
      f.s = s
      f.party = g.men.slice(-7)
      for (const [j, m] of f.party.entries()) {
        const x = f.x + (j % 3) - 1,
          z = f.z + (j >> 2)
        Object.assign(m, { x, z, task: 'ally', goal: { x, z }, hp: 170, death: 0, y: 0, flight: null })
      }
      threat(g, f.x, f.z, 18)
    }
    f.next = 0
  },
  run(g, f, i, dt) {
    const p = g.p
    f.edge -= dt * (i ? 3.7 : 1.4)
    if (f.elapsed > f.next) {
      for (let j = -5; j <= 5; j++) {
        if (i && Math.sign(j) === f.s && Math.abs(j) >= 2 && Math.abs(j) <= 4) continue
        g.fires.push({ x: j * 6, z: f.edge, r: 3.45, life: 4.8 })
      }
      f.next += 1.4
    }
    if (!i) {
      const broken = f.wood.find((q) => !q.hp)
      if (broken) {
        g.safeSide = Math.sign(broken.x)
        return true
      }
      const near = f.wood.sort((a, b) => d(a, p) - d(b, p))[0]
      f.progress = 1 - near.hp / near.max
      if (Math.abs(p.x) > 2) aim(f, near.x, near.z)
      return
    }
    if (!f.stage) {
      f.hint = ['越过火线接应受困者', 'Reach the trapped scouts']
      if (f.edge < 40) {
        g.failure = 'fire'
        return
      }
      if (d(p, f) < 4) {
        f.stage = 1
        aim(f, 18 * f.s, 85)
        say(g, 'pursuit', p)
      }
    } else {
      const alive = f.party.filter((m) => m.hp > 0)
      if (!alive.length) {
        g.failure = 'refugees'
        return
      }
      f.hint = ['带人从缺口撤出，保持接近', 'Lead them out through the gap']
      const lead = alive[0]
      for (const [j, m] of alive.entries()) {
        if (d(p, m) < 16) m.goal = { x: p.x + (j % 3) - 1, z: p.z - (j >> 2) }
        if (m.z > f.edge && m.x * f.s < 9) m.hp -= dt * 37
      }
      f.progress = Math.max(0, 1 - d(lead, f) / 54)
      f.saved = alive.length
      if (d(p, f) < 5 && alive.some((m) => d(f, m) < 7)) return true
    }
  },
}
// Sweeping lamps see a rider farther away. The patrol can be slipped
// between scans. A detected intruder has to break the warehouse door.
encounters[6] = {
  start(g, f, i) {
    if (i === 2) {
      f.spawn = [18, 29]
      f.limit = 42
      f.fail = 'alarm'
      f.paths = [
        [-26, 63],
        [20, 84],
        [-8, 109],
      ]
      f.torches = f.paths.map(([x, z]) => decor(g, 'lamp', x, z))
      // The night sentries stay behind. Fresh infantry seal the three exits.
      for (const [x, z] of f.paths) {
        let n = 0
        for (const m of g.men) {
          if (m.side || m.hp || m.death < 4) continue
          m.hp = 48
          m.death = 0
          m.start = m.x = x + ((n % 9) - 4) * 1.32
          m.home = m.z = z + (Math.floor(n / 9) - 2) * 1.42
          m.task = 'ambush'
          m.goal = { x: m.x, z: m.z }
          if (++n === 45) break
        }
      }
      f.flight = true
      g.quiet = false
      f.next = 1
      aim(f, ...f.paths[0])
      return
    }
    g.quiet = !g.alarm
    for (const m of g.men)
      if (!m.side && m.i % 6 !== 0) {
        m.hp = 0
        m.death = 4
      }
    f.spawn = [-21, 74]
    aim(f, i ? 18 : -21, i ? 29 : 74)
    f.limit = 65
    f.fail = 'alarm'
    f.meter = 0
    f.lamps = (
      i
        ? [
            [0, 63],
            [7, 41],
            [27, 30],
          ]
        : [
            [-6, 97],
            [-29, 85],
          ]
    ).map(([x, z], j) => {
      const q = decor(g, 'lamp', x, z)
      q.offset = j * 2.6
      return q
    })
    f.torch = decor(g, 'oil', f.x, f.z)
    if (g.alarm) f.door = prop(g, 'gate', f.x, f.z, 640, 5, 0.7)
  },
  run(g, f, i, dt) {
    const p = g.p
    if (f.flight) {
      if (f.elapsed > f.next) {
        threat(g, p.x, p.z, 15)
        for (let j = -1; j <= 1; j++)
          explode(
            g,
            {
              x: p.x + Math.cos(p.facing) * j * 4 + Math.sin(p.facing) * 8,
              z: p.z + Math.sin(p.facing) * j * 4 - Math.cos(p.facing) * 8,
            },
            3.6,
            1.13,
            false,
          )
        f.next += 3.6
      }
      f.hint = ['挥刀冲破三道封锁，绕开火箭', 'Slash through three lines. Dodge fire arrows']
      if (d(p, f) < 7) {
        say(g, 'postSound', p)
        if (++f.stage === 3) return true
        aim(f, ...f.paths[f.stage])
        f.progress = f.stage / 3
      }
      return
    }
    let seen = false
    for (const q of f.lamps) {
      q.angle = q.offset + Math.sin(f.elapsed * 0.82 + q.offset) * 1.75
      const dx = p.x - q.x,
        dz = p.z - q.z,
        r = Math.hypot(dx, dz)
      if (r < 3 || (r < 21 && dx * Math.sin(q.angle) + dz * Math.cos(q.angle) > 0.88 * r)) seen = true
    }
    if (g.quiet) {
      const noise = p.ride || p.skill || p.attack || g.command?.left > 0
      f.meter = Math.max(0, f.meter + dt * (noise ? 1.12 : seen ? 0.63 : -0.51))
      f.status = ['警觉 ' + Math.floor(f.meter * 100) + '%', 'Alert ' + Math.floor(f.meter * 100) + '%']
      f.hint = seen
        ? ['被照见了！闪出光束', 'Spotted! Dodge out of the light']
        : ['步行避开灯光，勿出刀', 'Walk quietly outside the light']
      if (f.meter >= 1) {
        g.quiet = false
        g.alarm = true
        f.limit = f.elapsed + 30
        say(g, 'alarm', p)
        f.door = prop(g, 'gate', f.x, f.z, 640, 5, 0.7)
        threat(g, f.x, f.z, 28)
      }
    }
    if (!g.quiet) {
      f.status = ['惊营', 'Alarm']
      f.hint = ['赶在粮册被焚前破门', 'Smash the gate before they burn the ledger']
      f.progress = 1 - f.door.hp / f.door.max
      return !f.door.hp
    }
    if (d(p, f) < 3) {
      say(g, 'silent', f)
      g.morale = Math.min(100, g.morale + 15)
      if (i) {
        g.boss.hp = Math.floor(g.boss.hp * 0.67)
        p.energy = 100
      }
      return true
    }
  },
}
// Tong Pass. The riders acquire a heading then commit to it. A miss
// carries them to the opposite side before another charge is possible.
encounters[7] = {
  start(g, f, i) {
    g.quiet = true
    for (const m of g.men)
      if (!m.side && Math.abs(m.x) < 22) {
        m.start = m.x = (m.x < 0 ? -1 : 1) * (23 + Math.abs(m.x) * 0.71)
      }
    f.spawn = [0, 70]
    f.limit = 58
    f.pits = []
    f.riders = []
    for (let j = 0; j <= i; j++) {
      const x = i ? (j ? 11 : -11) : 0,
        z = i ? 43 : 77
      // Outriders close on the bait point from both wings before the charge.
      threat(g, x, z + 6, 32)
      f.pits.push(decor(g, 'pit', x, z))
      f.riders.push({
        x: x + (i ? (j ? 9 : -9) : 0),
        z: z - 24,
        walk: 0,
        facing: Math.PI,
        move: 0,
        wait: 3 + j * 2.5,
        hp: 1,
        ride: true,
        hit: 0,
      })
    }
    aim(f, f.pits[0].x, f.pits[0].z + 6)
  },
  run(g, f, i, dt) {
    const p = g.p
    for (const r of f.riders) {
      if (!r.hp) {
        r.fall = Math.min(1, r.fall + dt * 2.5)
        continue
      }
      r.wait -= dt
      if (r.wait > 0) {
        r.facing = Math.atan2(p.x - r.x, r.z - p.z)
        r.move = 0
        if (r.wait < 0.82) r.locked ??= r.facing
        if (r.locked != null) r.facing = r.locked
        continue
      }
      r.walk += dt * 22
      r.move = 23
      r.x += Math.sin(r.facing) * dt * r.move
      r.z -= Math.cos(r.facing) * dt * r.move
      if (f.pits.some((q) => d(q, r) < 3.5)) {
        r.hp = 0
        r.fall = 0.01
        explode(g, r, 8)
        say(g, 'ram', r)
      } else if (d(p, r) < 3) g.hurt(g, 51, r)
      if (r.wait < -2.2 || r.z < 16 || r.z > 112 || Math.abs(r.x) > 35) {
        r.wait = 3.1
        r.locked = null
      }
    }
    const alive = f.riders.filter((r) => r.hp)
    if (!alive.length) return f.riders.every((r) => r.fall === 1)
    const r = alive[0],
      q = f.pits[f.riders.indexOf(r)],
      dist = d(q, r)
    aim(f, q.x + ((q.x - r.x) / dist) * 6.6, q.z + ((q.z - r.z) / dist) * 6.6)
    f.progress = 1 - alive.length / f.riders.length
    f.hint =
      r.locked != null
        ? ['已锁定，横闪！', 'Locked! Sidestep']
        : ['站到坑后，让骑兵对准你', 'Stand beyond the pit to bait the rider']
  },
}
// Mount Qi. A driver maintains speed even if the officer rides ahead.
// Signal a rear guard to leave the wagon while clearing the roadblock.
encounters[8] = {
  start(g, f, i) {
    f.spawn = [-8, 67]
    f.hp = 100
    f.next = 0
    f.cart = decor(g, 'grain', i ? -8 : 0, i ? 67 : 104)
    f.cart.z0 = f.cart.z
    f.dest = i ? 20 : 67
    if (i) f.barrier = prop(g, 'stakes', 8, 38, 400)
    aim(f, f.cart.x + 3, f.cart.z - 4)
  },
  run(g, f, i, dt) {
    const p = g.p,
      q = f.cart
    if (p.z < 80 && p.z > 34 && !p.dodge) {
      f.vx = (f.vx || 0) * 0.93 + Math.sin(p.facing) * p.move * 0.044
      f.vz = (f.vz || 0) * 0.93 - Math.cos(p.facing) * p.move * 0.044
      aim(p, Math.max(-39, Math.min(39, p.x + dt * f.vx)), Math.max(13, Math.min(118, p.z + dt * f.vz)))
    }
    if (f.elapsed > f.next) {
      threat(g, q.x, q.z - 3, 14)
      f.next += 6.5
    }
    const blocked = f.barrier?.hp > 0
    if (!blocked || q.z > 42) q.z -= dt * 2.03
    q.x = i ? Math.min(8, -8 + (67 - q.z) * 0.68) : (-(104 - q.z) * 8) / 37
    q.angle = i && q.x < 8 ? -0.6 : i ? 0 : 0.21
    if (blocked && q.z < 55) aim(f, 8, 38)
    else aim(f, q.x + 2.6, q.z - 3.8)
    let raiders = 0
    for (const m of g.men) if (!m.side && m.hp > 0 && !m.y && d(m, q) < 6) raiders++
    f.hp -= dt * (g.screen ? 0.1 : 0.54) * Math.min(raiders, 12)
    if (f.hp <= 0) g.failure = 'cart'
    f.hint = blocked
      ? g.campaign.leg === 1
        ? ['抢先击破路障', 'Break the barricade']
        : ['原地发令护车，抢先击破路障', 'Screen the wagon. Break the barricade']
      : ['冰上会滑，拦住劫粮兵', 'Ice drifts. Cut down the raiders']
    f.progress = (q.z0 - q.z) / (q.z0 - f.dest)
    return q.z < f.dest
  },
}
// Wuzhang. The order is only exposed during the demonstration. The
// second pattern asks for the reverse traversal.
encounters[9] = {
  start(g, f, i) {
    if (!i) aim(g.p, 0, 66)
    f.spawn = [0, 66]
    f.limit = i ? 110 : 65
    f.hide = true
    f.lamps = []
    f.order = []
    f.step = 0
    f.watch = 0
    f.lock = -1
    for (let j = 0; j < (i ? 7 : 4); j++) {
      const a = (j * 2 * Math.PI) / (i ? 7 : 4)
      f.lamps.push(decor(g, 'lamp', Math.sin(a) * 19, 66 - Math.cos(a) * 19))
      f.order.splice(Math.floor(g.rng() * (j + 1)), 0, j)
    }
    aim(f, 0, 66)
    g.quiet = true
  },
  run(g, f, i, dt) {
    const p = g.p,
      n = f.lamps.length
    f.status = ['星 ' + f.step + '/' + n, 'Star ' + f.step + '/' + n]
    if (f.watch < n * 0.93) {
      const j = Math.floor(f.watch / 0.93)
      f.lit = f.order[j]
      f.hint = i
        ? ['记住亮灯次序，倒着走', 'Remember, then go in reverse']
        : ['记住亮灯次序，依次走', 'Remember the order']
      f.watch += dt
      return
    }
    f.lit = -1
    f.hint = i
      ? ['倒序踏灯，失误后重播', 'Trace in reverse. Errors replay']
      : ['依序踏灯，失误后重播', 'Trace in order. Errors replay']
    const index = f.lamps.findIndex((q) => d(p, q) < 3.7)
    if (index === -1) {
      f.lock = -1
      return
    }
    if (index === f.lock) return
    f.lock = index
    if (index !== f.order[i ? n - 1 - f.step : f.step]) {
      f.watch = f.step = f.progress = 0
      g.morale -= 6
      explode(g, p, 6, 0.85, false)
      for (const q of f.lamps) q.lit = false
      return
    }
    say(g, 'postSound', p)
    f.lamps[index].lit = true
    f.progress = ++f.step / n
    if (f.step === n) return true
    if (f.step === 2) g.quiet = false
    if (f.step > 1) explode(g, p, 5, 2, false)
  },
}
