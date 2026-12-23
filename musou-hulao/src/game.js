import { turn } from './turns.js'
import { muster, ranks, formation, command, style, breach } from './formations.js'
import { duel } from './duel.js'
import { prepare, advance, newTitles } from './chronicle.js'
import { titles } from './orders.js'
Object.assign(titles, newTitles)
import { deploy, order, begin, collide, breakHit } from './orders.js'
// Metres and seconds. -Z points to the fortress. All gameplay is independent of the renderer.
export const heroes = [
  ['赵云', 'Zhao Yun', '霆龙', 'Thunder coil', 0, 1.12, 1, '#10536d', '#879bb2'],
  ['张飞', 'Zhang Fei', '裂岳', 'Fault line', 2, 0.94, 1.25, '#943512', '#422f24'],
  ['孙策', 'Sun Ce', '逐日', 'Sun chaser', 1, 1.08, 1.04, '#b63718', '#c78941'],
  ['马超', 'Ma Chao', '飞沙', 'Sandstorm', 0, 1.18, 0.94, '#43317e', '#ecdec4'],
  ['关羽', 'Guan Yu', '长风', 'Gale', 1, 0.98, 1.2, '#006552', '#435646'],
  ['甘宁', 'Gan Ning', '惊涛', 'Tidal surge', 2, 1.1, 1.02, '#23568a', '#947345'],
]
export const arms = [
  ['流星枪', 'Star lance', 1.12, 1.03, 0.94],
  ['掩月刀', 'Moon blade', 1, 1.09, 1.03],
  ['双牙戟', 'Fang halberd', 0.9, 1.16, 1.19],
]
export const stages = [
  ['虎牢关', 'Hulao Pass', '吕布', 'Lü Bu', 0, 0, '破关', 'The gate'],
  ['长坂坡', 'Changban', '曹仁', 'Cao Ren', -17, 10, '截道', 'Rearguard'],
  ['赤壁', 'Red Cliffs', '蔡瑁', 'Cai Mao', 11, -9, '火攻', 'Fire ships'],
  ['合肥', 'Hefei', '张辽', 'Zhang Liao', -9, -23, '渡口', 'The ford'],
  ['定军山', 'Dingjun', '夏侯渊', 'Xiahou Yuan', 19, 4, '奇袭', 'Ambush'],
  ['夷陵', 'Yiling', '陆逊', 'Lu Xun', -18, 19, '连营', 'Burning camp'],
  ['乌巢', 'Wuchao', '淳于琼', 'Chunyu Qiong', -22, 16, '夜袭', 'Night raid'],
  ['潼关', 'Tong Pass', '徐晃', 'Xu Huang', 15, -19, '风沙', 'Dust storm'],
  ['祁山', 'Mount Qi', '郭淮', 'Guo Huai', -10, 20, '雪行', 'Ice road'],
  ['五丈原', 'Wuzhang', '司马懿', 'Sima Yi', 9, -16, '七星', 'Seven stars'],
]
export const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(x, h)),
  mix = (a, b, t) => a + (b - a) * t,
  delta = (x) => Math.atan2(Math.sin(x), Math.cos(x))
const { sin, cos, hypot, PI, atan2, min, max } = Math
export const step = 1 / 60,
  dist = (a, b) => hypot(a.x - b.x, a.z - b.z)
export function create(
  hero = 0,
  map = 0,
  weapon = heroes[hero][4],
  level = 1,
  forge = 0,
  hard = false,
  rush = false,
  campaign = null,
) {
  let seed = 3201 + map,
    rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
  const m = stages[map],
    h = heroes[hero],
    w = arms[weapon],
    health = Math.round(220 * h[6] + level * 10),
    strength = 1 + 0.055 * map + (hard ? 0.52 : 0)
  const p = {
    x: 0,
    z: 107,
    yaw: 0,
    facing: 0,
    ride: false,
    hp: health,
    max: health,
    energy: 42,
    hit: 0,
    dodge: 0,
    cd: 0,
    inv: 0,
    move: 0,
    walk: 0,
    chain: 0,
    link: 0,
    flow: 0,
    focus: 0,
    rage: 0,
    hook: 0,
    gallop: 0,
    skill: 0,
    stun: 0,
  }
  const fort = (x, z) => ({ x, z, progress: 0, taken: false })
  const posts = [fort(m[4], 77), fort(m[5], 42)]
  const boss = {
    x: 0,
    z: 19,
    facing: PI,
    hp: Math.round(1650 * strength),
    max: Math.round(1650 * strength),
    move: 0,
    walk: 0,
    hit: 0,
    cd: 1,
    wind: 0,
    seq: 0,
    live: false,
    stun: 0,
  }
  const men = []
  for (let i = 0; i < 1472; i++) {
    const side = i >= 1344,
      j = side ? i - 1344 : i,
      r = (j / (side ? 32 : 42)) | 0,
      c = j % (side ? 32 : 42)
    // Companies stagger into shallow salients, leaving lanes between shields.
    const file = c - 20.5,
      wing = Math.floor(c / 7) - 2.5,
      band = Math.floor(r / 5)
    const x = side
        ? (c - 15.5) * 1.62 + (rng() - 0.5) * 0.6
        : wing * 12.15 +
          ((c % 7) - 3) * 1.43 +
          1.22 * sin(r * 0.39 + map) +
          0.46 * (r % 2) +
          (rng() - 0.5) * 0.92,
      z = side
        ? 113 + r * 1.82 + (rng() - 0.5) * 0.7
        : 96.8 -
          r * 2.38 +
          sin(file * 0.74 + band * 0.35 + map) * 1.27 +
          2.4 * cos(wing * 2.43 + map * 1.65) +
          0.9 * sin(wing + band * 3.7) +
          (rng() - 0.5) * 1.57
    const type = side ? i % 2 : r % 8 == 7 ? 2 : rng() > 0.51 ? 0 : 1
    men.push({
      i,
      side,
      type,
      x,
      z,
      start: x,
      home: z,
      seed: rng(),
      hp: side ? 98 : type == 0 ? 51 : 35,
      cd: rng() * 2 + 0.4,
      yaw: side ? PI : 0.45 * sin(j * 32.2) - x * 0.009,
      walk: rng() * 4,
      act: 'stand',
      phase: 0,
      hit: 0,
      air: 0,
      vx: 0,
      vz: 0,
      y: 0,
      death: 0,
    })
  }
  if (rush) {
    p.z = 41
    p.energy = 68
    boss.z = 26
    boss.live = true
    boss.hp = boss.max = 940
    for (let m of men)
      if (dist(p, m) < 25) {
        m.z += 43
        m.home = m.z
      }
  }
  const g = {
    rush,
    round: 0,
    campaign: campaign ? { ...campaign } : null,
    enemy: map,
    hero,
    map,
    weapon,
    hard,
    p,
    posts,
    men,
    boss,
    rng,
    time: 0,
    events: [],
    arrows: [],
    blasts: [],
    volley: 5,
    reinforce: 0,
    ko: 0,
    streak: 0,
    best: 0,
    timer: 0,
    morale: rush ? 100 : 68,
    phase: rush ? 2 : 0,
    end: '',
    shake: 0,
    freeze: 0,
    flash: 0,
    level,
    dmg: h[6] * w[4] * (1 + 0.04 * (level - 1) + forge * 0.11),
    speed: h[5],
    reach: w[3],
    rate: h[5] * w[2],
    strength,
    front: 110,
    bins: new Int32Array(128 * 128),
    next: new Int32Array(men.length),
  }
  if (campaign) {
    const { leg, index, art } = campaign
    // Give the ford a clear riding lane and deploy the pursuit on both flanks.
    if (map === 1 || map === 3 || map === 8) {
      for (const m of men)
        if (!m.side) {
          const wing = m.x < 0 ? -1 : 1
          const gap = map === 1 ? 17 : map === 8 ? 9 : 5
          m.start = m.x = m.x * (1 - gap / 40) + wing * gap
          if (map === 1) m.z = m.home = Math.min(112, m.z + Math.abs(m.x) * 0.4)
        }
    }
    g.strength *= 1.03
    if (art === 0) g.strength *= 0.78
    if (art === 1) g.speed *= 1.18
    if (art === 4) g.reach *= 1.14
    boss.plates = hard ? 3 : 0
    g.enemy = map
    boss.max = boss.hp = Math.round((map === 0 ? 3500 : 3850 + map * 195) * (hard ? 1.32 : 1))
    const bonus = campaign.perks || [0, 0, 0, 0, 0, 0]
    g.morale += 2 * bonus[0]
    p.energy += 4 * bonus[1]
    g.rideSpeed = 16 * (1 + 0.01 * bonus[2])
    p.max = p.hp += 5 * bonus[3]
    g.heal = 17 + bonus[4]
    g.cooldown = 14 - 0.36 * bonus[5]
    g.ordersCD = 0
    g.kit = campaign.kit || 0
    Object.assign(g, campaign.savedSide || {})
    g.mastery = campaign.veteran || 0
    if (g.mastery >= 3) p.energy += 10
    if (g.mastery >= 6) g.cooldown -= 2
    if (g.mastery >= 10) g.heal += 15
    p.energy = min(100, p.energy)
    g.hurt = hurt
    muster(g)
    prepare(g, deploy)
    if (leg === 4) p.hp = Math.ceil(p.max / 2)
  } else deploy(g)
  return g
}
function event(g, type, o = g.p, data = {}) {
  g.events.push({ type, x: o.x, z: o.z, ...data })
}
function hurt(g, n, source) {
  const p = g.p
  if (g.cover && (source.rank || source.dx !== undefined)) {
    if (!g.command.braced) {
      g.command.braced = true
      event(g, 'braced', p)
    }
    return
  }
  if (p.inv > 0 || p.skill > 0 || g.end) return
  if (p.dodge > 0) {
    if (p.dodge > 0.074 && !p.perfect) {
      p.perfect = true
      if (g.hero === 1 && g.hard) p.rage = min(100, p.rage + 36)
      if (g.campaign?.art === 3) p.hp = min(p.max, p.hp + 40)
      p.energy = min(100, p.energy + (g.campaign?.leg === 1 ? 100 : g.campaign ? 15 : 26))
      g.freeze = 0.074
      if (source === g.boss) {
        source.stun = 1.35
        if (source.stance) p.hp = min(p.max, p.hp + 9)
      }
      event(g, 'perfect')
    }
    return
  }
  n = Math.ceil(n * g.strength * (p.ride ? 0.78 : 1))
  if (g.cover) n = Math.ceil(n * 0.53)
  if (g.hero === 1) p.rage = min(100, p.rage + n * 2.2)
  p.hp = max(0, p.hp - n)
  p.hit = 0.35
  p.inv = source === g.boss ? 0.82 : 0.54
  g.shake = 0.14
  g.morale = max(0, g.morale - n * (g.campaign && g.boss.live ? 0.054 : 0.11))
  // Presentation can drain several ticks of events at once. Count hits at impact,
  // so a hit before picking up the medicine cannot cost supplies either.
  const escort = g.posts[0]
  if (escort?.hasKit) escort.losses = (escort.losses || 0) + 1
  event(g, 'hurt', p, { n })
  if (source === g.boss) {
    p.stun = 0.26
    p.attack = null
    p.chain = 0
  }
}
function strike(g, m, n, k, dx, dz) {
  const p = g.p
  if (m === g.boss) {
    if (m.jump > 1.6) return
    if (m.plates > 0) n *= 1 - m.plates * 0.16
    if (g.enemy === 1 && m.guard > 0) {
      m.returned = min(45, m.returned + 8)
      n *= 0.18
    }
    const guard = (m.wind > 0 && k < 2.3) || (m.guard > 0 && k < 2.2)
    n = Math.round(n * (guard ? 0.28 : m.stun > 0 ? 1.48 : 1))
    m.hp = max(0, m.hp - n)
    m.hit = 0.2
    event(g, 'bossHit', m, { n, guard })
    if (g.enemy === 6 && m.wind && k > 2.6) {
      m.wind = 0
      m.cd = 1.45
      m.stun = 1
    }
    if (k >= 2.8 && !m.wind && !m.stun && m.cd > 0.08) m.stun = 0.24
  } else {
    m.hp -= n
    m.hit = 0.27
    m.cd = max(m.cd, 0.75)
    m.swing = 0
    if (m.hp <= 0) {
      g.ko++
      g.morale = min(100, g.morale + (g.campaign?.hard ? 0.026 : g.campaign ? 0.035 : 0.077))
      m.death = 0.001
      k = max(k, 1.25 + m.seed * 0.7)
      if (g.ko % (g.campaign ? 100 : 50) === 0) {
        p.hp = min(p.max, p.hp + (g.campaign ? 7 : 14))
        event(g, 'milestone', p, { n: g.ko })
      }
    }
    // Vary elevation independently of azimuth and body size. Keep the radial
    // impulse dominant, including on a second hit during flight.
    const fan = (((m.seed * 43.71) % 1) - 0.5) * 0.56,
      lift = (m.seed * 97.13) % 1,
      impulse = (k * (2.85 + ((m.seed * 17.3) % 1) * 1.45)) / (hypot(dx, dz) || 1)
    m.vx = (dx - dz * fan) * impulse + m.vx * 0.18
    m.vz = (dz + dx * fan) * impulse + m.vz * 0.18
    m.attacking = false
    if (k > 1 || m.y > 0) {
      m.air = min(15.6, max(0, m.air) * 0.23 + k * (1.39 + 2.53 * lift))
      m.y = max(0.01, m.y)
      launchTroop(m)
    } else {
      m.flight = null
      m.bank = m.pitch = m.air = 0
      m.act = 'hit'
      m.phase = 0
    }
    if (g.events.length < 50) event(g, 'blood', m, { dx, dz, k })
  }
  g.timer = 2.15
  g.best = max(g.best, ++g.streak)
  if (g.campaign?.leg === 4 && g.streak % 12 === 0) p.hp = min(p.max, p.hp + 5)
  if (!p.skill && (g.campaign?.leg !== 3 || p.ride))
    p.energy = min(
      100,
      p.energy +
        (g.campaign ? (m === g.boss ? 3 : p.ride ? 0.34 : 0.51) : m === g.boss ? 9 : p.ride ? 0.68 : 1.17),
    )
}
function sweep(g, a) {
  const p = g.p,
    fx = sin(p.facing),
    fz = -cos(p.facing),
    { r, n, k, arc } = a
  let count = 0
  function test(m) {
    let x = m.x - p.x,
      z = m.z - p.z,
      d = hypot(x, z) || 0.001
    if (d > r || (d > 1.2 && x * fx + z * fz < arc * d)) return
    // Veteran shield companies can be flanked, trampled, or broken by finishers.
    if (
      g.campaign &&
      m.type === 0 &&
      !m.side &&
      ((m.line && !m.line.broken) || m.seed < 0.55) &&
      !m.hit &&
      !m.flight &&
      (!a.heavy || (!a.manual && m.line && !m.line.broken)) &&
      !a.ult &&
      sin(m.yaw) * x + cos(m.yaw) * z < -d * 0.15
    ) {
      m.act = 'block'
      m.phase = 0.3
      m.cd = Math.min(m.cd, 0.22)
      if (!g.blockAt || g.time > g.blockAt + 0.8) {
        event(g, 'guard', m)
        g.blockAt = g.time
      }
      return
    }
    if (a.pull && m !== g.boss) {
      m.x = p.x + (x / d) * min(d, 3)
      m.z = p.z + (z / d) * min(d, 3)
      x *= -1
      z *= -1
    }
    // The shock front weakens towards the edge. Shielded ranks resist lift.
    const mass = m.type === 0 ? 0.88 : m.type === 1 ? 1 : 1.08
    const force =
      m === g.boss || k <= 1
        ? k
        : k * mass * (1.19 - (0.55 * d) / r) * (0.87 + 0.28 * ((m.seed * 61.78) % 1))
    strike(g, m, n * g.dmg * (g.fury > 0 ? 1.5 : 1), force, x / d, z / d)
    count++
  }
  if (g.phase == 2) test(g.boss)
  else for (let m of g.men) if (!m.side && m.hp > 0) test(m)
  if (g.phase < 2)
    for (const q of g.props) {
      if (!q.hp || (g.posts[1]?.structure === q && g.phase === 0)) continue
      const dx = q.x - p.x,
        dz = q.z - p.z
      const x = Math.sign(dx) * max(0, Math.abs(dx) - q.w),
        z = Math.sign(dz) * max(0, Math.abs(dz) - q.d),
        d = hypot(x, z)
      if (d <= r && (d < 1.65 || x * fx + z * fz >= arc * d)) {
        breakHit(
          g,
          q,
          Math.ceil(n * g.dmg * (a.heavy && !a.ult ? (g.campaign?.art === 2 ? 3.3 : 1.65) : 1)),
        )
        count++
      }
    }
  if (count) {
    if (a.brand) {
      if (!(g.brandCD > 0)) {
        breach(g)
        g.brandCD = 2.1
      }
      g.signature = (g.signature || 0) + 1
      if (g.signature % 3 === 1) event(g, 'signature')
      p.energy = min(100, p.energy + (g.campaign ? 3 : 6))
    }
    if (a.siphon) p.hp = min(p.max, p.hp + min(9, 3 + count))
    if (a.pull) p.hook = 1.8
    g.freeze = a.ult ? 0.033 : a.heavy ? 0.066 : 0.03
    g.shake = a.ult ? 0.23 : a.heavy ? 0.18 : 0.074
    g.flash = a.heavy ? 0.12 : 0.04
  }
  event(g, 'cut', p, { ...a, angle: p.facing, count })
}
function attack(g, heavy) {
  const p = g.p,
    c = p.link > 0 ? p.chain : 0,
    b = heavy ? c : 0,
    fin = heavy || c >= 3
  const duration = (heavy ? 0.59 + b * 0.052 : fin ? 0.51 : 0.35) / g.rate
  p.attack = {
    age: 0,
    duration,
    heavy: fin,
    manual: heavy,
    chain: c,
    r: (fin ? [5.85, 7.2, 6.8, 8.6][c] : 4.25 + 0.33 * c) * g.reach,
    arc: fin ? [0.07, 0.38, -1, -1][c] : [-0.14, -0.23, -0.54][c],
    n: fin ? [60, 83, 93, 128][c] : [32, 39, 49][c],
    k: fin ? [2.2, 3.1, 2.55, 3.8][c] : 0.5,
    dir: c % 2 ? -1 : 1,
    lunge: fin && b === 1 ? 3.25 : fin ? 1.25 : 1.05,
  }
  // A shared cancel window keeps the same controls across six distinct styles.
  const a = p.attack
  if (!p.ride) {
    if (g.hero === 0 && c === 0) {
      a.lunge *= 1.33
      a.r *= 1.13
      a.arc = 0.22
    }
    if (g.hero === 1 && fin) {
      a.k *= 1.13
      a.n *= 1.12
    }
    if (g.hero === 2 && c === 1) {
      a.k = 1.82
      a.duration *= 0.78
    }
    if (g.hero === 3 && c < 2) {
      a.lunge *= 1.45
      a.duration *= 0.9
    }
    if (g.hero === 4) {
      a.arc = max(-1, a.arc - 0.26)
      a.r *= 1.1
    }
    if (g.hero === 5 && c === 2) {
      a.arc = -1
      a.dir = -1
      a.duration *= 0.82
    }
  }
  style(g, a, heavy)
  p.chain = fin ? 0 : c + 1
  p.link = a.duration + 0.52
  if (g.phase === 2 && dist(p, g.boss) < 9) p.facing = atan2(g.boss.x - p.x, p.z - g.boss.z)
  event(g, 'swing', p, { heavy: fin })
}
function move(g, input, dt) {
  const p = g.p
  for (const k of ['link', 'inv', 'hit', 'cd', 'stun']) p[k] = max(0, p[k] - dt)
  if (!p.link) p.chain = 0
  const x = input.x || 0,
    z = input.z || 0,
    mag = min(1, hypot(x, z)),
    a = p.yaw + atan2(x, z)
  p.flow = max(0, p.flow - dt)
  p.hook = max(0, p.hook - dt)
  if (g.hero === 4)
    p.focus = !mag && !p.attack && !p.dodge ? min(1, p.focus + dt * 0.84) : max(0, p.focus - dt * 0.7)
  if (g.hero === 3)
    p.gallop =
      mag && (p.ride || g.phase === 2)
        ? min(1, p.gallop + dt * (p.ride ? 0.54 : 0.29))
        : max(0, p.gallop - dt * 0.57)
  if (!p.stun) {
    if (input.mount && g.phase < 2 && !p.skill) {
      p.ride = !p.ride
      event(g, 'horse')
      p.inv = 0.42
    }
    if (input.ult && p.energy >= 99.999 && !p.skill) {
      p.energy = 0
      p.attack = null
      p.skill = g.campaign?.art === 5 ? 2.02 : 1.52
      p.pulse = 0
      p.ride = false
      g.used = true
      event(g, 'ult')
    }
    if (input.dodge && !p.cd && !p.skill) {
      p.attack = null
      p.dodge = 0.32
      p.flow = 1.05
      p.perfect = false
      p.cd = 0.83
      p.facing = mag ? a : p.facing
      event(g, 'dash')
    }
    if (input.heavy) p.queued = 0.27
    if (!p.dodge && !p.attack && !p.skill && (input.light || p.queued > 0)) {
      if (mag) p.facing = a
      attack(g, p.queued > 0)
      p.queued = 0
    }
  }
  if (p.queued) p.queued -= dt
  let speed = (p.ride ? g.rideSpeed || 16 : 7.7) * mag * g.speed * (1 + p.gallop * 0.42)
  if (p.dodge > 0) {
    speed = p.ride ? 27 : 18
    p.dodge = max(0, p.dodge - dt)
  } else if (p.skill > 0) {
    p.skill = max(0, p.skill - dt)
    p.pulse -= dt
    speed *= 0.64
    if (p.pulse <= 0) {
      const id = g.hero
      p.pulse = [0.245, 0.48, 0.31, 0.19, 0.39, 0.28][id]
      sweep(g, {
        ult: true,
        heavy: true,
        dir: 1,
        n: [38, 68, 52, 29, 62, 41][id],
        k: [3.9, 4.5, 3.6, 3.2, 4.2, 3.8][id],
        arc: -1,
        r: [12, 15, 13, 10, 16, 13][id],
      })
      if (id === 2) p.hp = min(p.max, p.hp + 5)
      if (id === 3) speed += 48
    }
    if (!p.skill) p.inv = 0.45
  } else if (p.attack) {
    const b = p.attack
    b.age += dt
    const u = b.age / b.duration
    if (!b.done && u >= 0.42) {
      b.done = true
      sweep(g, b)
    }
    if (!p.ride) speed = speed * 0.26 + (u > 0.18 && u < 0.53 ? b.lunge / b.duration / 0.35 : 0)
    if (u >= 1) p.attack = null
  }
  if (!p.dodge && mag && (!p.attack || p.ride)) p.facing += delta(a - p.facing) * (p.ride ? 0.145 : 0.34)
  if (!mag && p.attack && g.posts[g.phase] && dist(p, g.posts[g.phase]) < 7.35) speed = 0
  if (g.phase === 2 && speed > 0 && !p.dodge) {
    const d = dist(p, g.boss)
    if (d < 2.31 && sin(p.facing) * (g.boss.x - p.x) - cos(p.facing) * (g.boss.z - p.z) > 0) speed = 0
  }
  if (p.stun) speed = -6
  p.move = speed
  p.walk += dt * speed * (p.ride ? 1.03 : 2.18)
  p.x = clamp(p.x + sin(p.facing) * speed * dt, -39, 39)
  p.z = clamp(p.z - cos(p.facing) * speed * dt, 13, 118)
}
function troops(g, dt) {
  const { men, p, phase, bins, next, time: t } = g,
    duel = phase === 2
  g.front = max([85, 54, 20][phase], g.front - dt * (0.65 + 0.028 * g.morale))
  bins.fill(-1)
  const cell = (m) => ((m.x + 64) | 0) + 128 * ((m.z + 4) | 0)
  for (let m of men)
    if (m.hp > 0 && !m.y && !m.flight) {
      const k = cell(m)
      if (k < 0 || k >= bins.length) continue
      next[m.i] = bins[k]
      bins[k] = m.i
    }
  for (let m of men) {
    if (m.death > 3.1) continue
    m.hit = max(0, m.hit - dt)
    m.phase += dt
    if (m.hp <= 0) m.death += dt
    if (m.y > 0 || m.flight) {
      // Blasts can launch a soldier again while falling or getting up.
      if (!m.flight || m.air > m.flight.lastAir) launchTroop(m)
      fallTroop(g, m, dt)
      continue
    }
    if (m.hp <= 0) {
      if (m.act !== 'knock' && m.act !== 'death') {
        m.act = 'death'
        m.phase = m.death
        m.attacking = false
        m.swing = 0
      }
      continue
    }
    let dx = p.x - m.x,
      dz = p.z - m.z,
      d2 = dx * dx + dz * dz
    if (
      !duel &&
      p.ride &&
      !m.side &&
      !(m.line && !m.line.broken && m.type !== 2 && dz > 0) &&
      p.move > 8 &&
      d2 < 4.3 &&
      !m.hit
    ) {
      strike(g, m, 62 * g.dmg, 2.4, sin(p.facing) - dx * 0.28, -cos(p.facing) - dz * 0.28)
      if (g.shake < 0.05) {
        g.shake = 0.085
        event(g, 'ram', m)
      }
      continue
    }
    m.cd -= dt
    if (m.hit > 0) {
      m.act = 'hit'
      m.phase = 0.27 - m.hit
      moveTroop(g, m, m.vx, m.vz, dt)
      m.vx *= 0.85
      m.vz *= 0.85
      continue
    }
    m.vx = m.vz = 0
    let tx = m.start,
      tz = m.side ? g.front + ((m.i >> 5) % 4) * 1.55 : m.home,
      pace = 2.2 + m.seed,
      target = false
    const ambush = m.task === 'ambush',
      marching = m.task === 'runner' || ambush,
      ally = m.task === 'ally',
      bow = m.type === 2 && !ambush
    if (marching && !(ambush && !duel && d2 <= 100)) {
      // An order overrides aggro, separation and the old formation slot.
      m.swing = 0
      m.attacking = false
      const x = (m.goal?.x ?? m.x) - m.x,
        z = (m.goal?.z ?? m.z) - m.z,
        d = hypot(x, z),
        arrived = d <= 5.5 * dt
      if (arrived) idleTroop(m, t, false)
      else stride(m, dt, x, z, 5.5)
      moveTroop(g, m, arrived ? x / dt : (x * 5.5) / d, arrived ? z / dt : (z * 5.5) / d, dt)
      continue
    }
    const slot = formation(g, m)
    if (slot) {
      ;[tx, tz, pace] = slot
      if (m.line) m.yaw = 0
    } else if (ally) {
      tx = m.goal?.x ?? m.x
      tz = m.goal?.z ?? m.z
      pace = 4.1
    } else if (ambush) {
      tx = p.x
      tz = p.z
      pace = 3.25 + 1.7 * m.seed
      target = true
    } else if (duel) {
      tx = m.x
      tz = m.z
      if (d2 < 196) {
        const k = 15 / Math.sqrt(d2 + 0.001)
        tx = p.x - dx * k
        tz = p.z - dz * k
      }
    } else if (
      !g.posts[0]?.helm &&
      !g.posts[0]?.aiming &&
      !g.quiet &&
      !m.side &&
      (d2 < (bow ? 480 : 210 + 145 * m.seed) || (m.home > p.z && d2 < 850))
    ) {
      tx = p.x
      tz = p.z
      pace = 3.25 + 1.7 * m.seed
      target = true
    } else if (!m.side && m.home > g.front - 7) tz = g.front - 1 + m.seed * 2.2
    let x = tx - m.x,
      z = tz - m.z,
      d = hypot(x, z) || 0.0001,
      stop = target ? (bow ? 13 : 1.32 + m.seed * 0.64) : 0.25
    let vx = 0,
      vz = 0
    if (d > stop) {
      vx = (x / d) * pace
      vz = (z / d) * pace
    }
    if (d2 < 525 || ally || m.side || m.z >= g.front - 9) {
      const k = cell(m)
      for (let j = k - 128; j <= k + 128; j += 128)
        for (let q = j - 1; q <= j + 1; q++)
          for (let l = bins[q]; l >= 0; l = next[l]) {
            if (l === m.i) continue
            const b = men[l],
              rx = m.x - b.x,
              rz = m.z - b.z,
              rr = rx * rx + rz * rz
            if (rr < 0.88 && (!ally || d < 0.8)) {
              const f = (0.94 / Math.sqrt(0.001 + rr) - 1) * 5
              vx += rx * f
              vz += rz * f
            }
            if (!duel && !target && rr < 3.8 && b.side !== m.side && m.cd <= 0 && b.hp > 0 && !b.y) {
              beginSwing(m, false, bow)
              m.cd = 1.4 + m.seed
              m.yaw = atan2(-rx, -rz)
              b.hp -= m.side ? 17 : 11
              if (b.hp <= 0) {
                b.death = 0.001
                if (b.side) g.morale = max(0, g.morale - 0.21)
              }
            }
          }
    }
    if (target && d < stop + 0.6 && m.cd <= 0 && !m.swing) {
      beginSwing(m, true, bow)
      m.cd = bow ? 4 + m.seed * 3 : 1.65 + m.seed * 2
    }
    if (m.swing > 0) {
      m.swing = max(0, m.swing - dt)
      const u = 1 - m.swing / m.swingTime,
        contact = m.stroke[2]
      // Match the frame of maximum extension to the damage tick.
      m.phase = (u < 0.5 ? contact * u * 2 : contact + (m.stroke[1] - contact) * (2 * u - 1)) / 30
      if (m.attacking && u >= 0.5) {
        m.attacking = false
        if (!duel && bow && d2 < 580 && m.i % 3 === 0) g.arrows.push({ x: m.x, z: m.z, dx, dz, life: 0.94 })
        else if (!duel && d2 < 6.4) hurt(g, g.campaign ? 10 : 6, m)
      }
      vx *= 0.45
      vz *= 0.45
    } else if (vx * vx + vz * vz > 1) {
      stride(m, dt, vx, vz, hypot(vx, vz))
    } else idleTroop(m, t, duel)
    if (target && d < stop + 1) m.yaw = atan2(dx, dz)
    moveTroop(g, m, vx, vz, dt)
  }
  for (const b of g.arrows) {
    b.life -= dt
    if (!b.visual && b.life <= 0 && dist(p, { x: b.x + b.dx, z: b.z + b.dz }) < 1.75) hurt(g, 9, b)
  }
  g.arrows = g.arrows.filter((b) => b.life > 0)
}

// Optional obstacle resolver. Mutate m.x/z (and rebound velocity if needed)
// after integration. m.y is ground-relative for both flight and the slide.
function moveTroop(g, m, vx, vz, dt) {
  const x = m.x,
    z = m.z
  m.x += vx * dt
  m.z += vz * dt
  g.resolveTroop?.(m, x, z, dt)
}

// [clip, last frame, contact frame, duration in seconds] in the 30 Hz atlas.
const swordStrokes = [
  ['slashA', 42, 8, 0.75],
  ['slashB', 47, 8, 0.82],
  ['slashC', 60, 20, 0.96],
  ['bash', 25, 15, 0.66],
]
const thrust = ['thrust', 42, 18, 0.78],
  shoot = ['bow', 101, 68, 1.32]
function beginSwing(m, player, bow) {
  const n = m.strokeIndex ?? Math.floor(m.seed * 17)
  m.strokeIndex = n + 1
  m.stroke = bow ? shoot : m.type === 1 ? thrust : swordStrokes[n % 4]
  m.act = m.stroke[0]
  m.swing = m.swingTime = m.stroke[3] * (0.88 + 0.24 * ((m.seed * 23.6) % 1))
  m.attacking = player
}

const shieldRuns = ['jogGuard', 'jogSword', 'jogRaise', 'sprint']
function stride(m, dt, x, z, speed) {
  // Change the carry only between full strides. Phase follows distance travelled.
  const cycle = m.walk | 0,
    style = Math.floor(m.seed * 31 + cycle / 3)
  m.act =
    speed < 1.8
      ? 'march'
      : m.type === 1
        ? style % 3
          ? 'jogSpear'
          : 'jogUp'
        : m.type === 0
          ? shieldRuns[style % 4]
          : speed < 2.7
            ? 'march'
            : style % 2
              ? 'jogSword'
              : 'sprint'
  const frames = m.act === 'march' ? 40 : m.act === 'sprint' || m.act === 'jogGuard' ? 20 : 28
  m.phase = ((m.walk - cycle) * frames) / 30
  m.walk += (dt * speed) / ((frames === 40 ? 1.45 : 2.97) * (0.854 + 0.292 * m.seed))
  m.yaw += delta(atan2(x, z) - m.yaw) * 0.24
}

function idleTroop(m, t, duel) {
  const clock = t * (0.84 + ((m.seed * 6.3) % 0.33)) + m.seed * 29,
    beat = clock % 7
  m.phase = clock
  if (!duel && m.line && !m.line.broken) {
    m.act = ['block', 'thrust', 'bow'][m.type]
    m.phase =
      m.type === 1 ? 0.19 + 0.08 * sin(t * 4 + m.seed) : m.type === 2 ? 0.23 + 0.14 * sin(t * 2) : 0.27
    m.yaw = 0
    return
  }
  if (duel) m.act = beat < 4.8 ? 'cheer' : 'stand'
  else if (m.type === 0 && beat < 1.22) {
    m.act = 'block'
    m.phase = beat
  } else if (m.type === 1 && beat < 2.2) {
    // Hold the braced, two-handed part of the thrust without an attack.
    m.act = 'thrust'
    m.phase = 0.18 - 0.16 * cos(beat * 2.85)
  } else if (m.type === 0 && beat < 4.9) m.act = 'guard'
  else m.act = beat < 5.5 && m.type !== 1 ? 'ready' : 'stand'
}

const troopGravity = 22
function launchTroop(m) {
  const spin = ((m.seed * 31.37) % 1) - 0.5,
    duration = (m.air + Math.sqrt(m.air * m.air + 2 * troopGravity * m.y)) / troopGravity
  m.flight = {
    elapsed: 0,
    duration,
    landed: 0,
    lastAir: m.air,
    yawRate: spin * 5.4,
    roll: (((m.seed * 13.7) % 1) - 0.5) * 2.5,
    flip: duration > 0.81 && Math.abs(spin) > 0.235 ? Math.sign(spin) * 2 * PI : 0,
    pitch: m.pitch || 0,
    bank: m.bank || 0,
  }
  m.swing = 0
  m.attacking = false
  m.act = m.hp > 0 || m.seed < 0.54 ? 'knock' : 'death'
  m.phase = m.act === 'knock' ? 2 / 30 : 0
}

function fallTroop(g, m, dt) {
  const f = m.flight
  f.elapsed += dt
  if (!f.landed) {
    // The baked clips have their own fall. Time the first back contact to
    // the ballistic arc; never let the animation run flat at the apex.
    const u = min(1, f.elapsed / f.duration),
      ease = u * u * (3 - 2 * u),
      arc = sin(PI * u),
      power = min(1, f.duration)
    m.phase = (m.act === 'knock' ? 2 + 7 * u : 30 * u) / 30
    m.yaw += f.yawRate * dt
    m.pitch = f.pitch * (1 - ease) + f.flip * ease - arc * power * 0.72
    m.bank = f.bank * (1 - ease) + f.roll * arc * power
  } else {
    f.landed += dt
    m.yaw += f.yawRate * dt
    f.yawRate *= 0.8
    m.bank *= 0.79
  }
  if (m.y > 0 || m.air > 0) {
    m.y += (m.air - 0.5 * troopGravity * dt) * dt
    m.air -= troopGravity * dt
    if (m.y <= 0) {
      const impact = -m.air
      m.y = 0
      m.air = 0
      if (!f.landed) {
        f.landed = 0.001
        // The knock clip ends with the grip vertical. Crossfade on back
        // contact to the grounded clip so long weapons settle on the soil.
        if (m.hp <= 0) m.act = 'death'
        m.phase = 1
        m.pitch = 0
        m.bank = f.roll * 0.13
        f.yawRate *= 0.42
        if (impact > 5) event(g, 'dust', m, { impact })
        if (impact > 7) m.air = min(2.4, impact * (0.105 + m.seed * 0.07))
      }
      m.vx *= 0.48
      m.vz *= 0.48
    }
  }
  moveTroop(g, m, m.vx, m.vz, dt)
  f.lastAir = m.air
  const drag = !f.landed ? 0.991 : m.y > 0 ? 0.96 : 0.83
  m.vx *= drag
  m.vz *= drag
  if (m.hp > 0 && f.landed > 0.22) {
    // Reverse the grounded clip through a crouch to standing.
    m.phase = max(0, 1.22 - (f.landed - 0.22) * 2.44)
  }
  if (f.landed > (m.hp > 0 ? 0.72 : 0.45)) {
    if (m.hp > 0) m.act = 'stand'
    m.flight = null
    m.vx = m.vz = m.bank = m.pitch = m.air = m.y = 0
  }
}
export function tick(g, input = {}) {
  if (g.end) return
  const dt = step
  g.shake *= 0.85
  g.flash *= 0.76
  if (g.freeze > 0) {
    g.freeze -= dt
    if (input.heavy) g.p.queued = 0.18
    return
  }
  g.time += dt
  g.timer -= dt
  if (g.timer < 0) g.streak = 0
  const { p, posts, boss: b } = g
  if (g.campaign) {
    if (g.campaign.leg === 4) p.hp = min(p.hp, Math.ceil(p.max * 0.75))
    g.brandCD = max(0, (g.brandCD || 0) - dt)
    g.ordersCD = max(0, g.ordersCD - dt)
    command(g, input)
    ranks(g, dt, hurt, strike)
    if (g.campaign.leg === 5 && g.phase < 2 && (g.cross = (g.cross ?? 6) - dt) <= 0) {
      g.cross = 6
      g.friend = !g.friend
      for (let j = -4; j <= 4; j++)
        g.blasts.push({ x: p.x + j * 2.8, z: p.z - 2, age: 0, warn: 1.5, r: 3.4, allied: g.friend })
    }
    if (g.fury > 0) g.fury -= dt
  }
  g.input = input
  if (!g.posts[0]?.aiming && !g.posts[0]?.helm) move(g, input, dt)
  else g.p.inv = max(0, g.p.inv - dt)
  collide(g, dt)
  if (!g.posts[0]?.helm) troops(g, dt)
  if (!g.quiet && g.phase < 2 && (g.volley -= dt) <= 0) {
    const id = g.map
    g.volley = [9, 10, 5, 8, 7, 5.5, 12, 8, 11, 8][id]
    const count = g.props.some((q) => q.kind === 'tower' && !q.hp) ? 0 : [2, 4, 3, 2, 5, 4, 3, 4, 3, 5][id]
    for (let j = 0; j < count; j++) {
      let lateral = j - (count - 1) / 2
      const x = p.x + ([0, 1, 4].includes(id) ? lateral * 3 : sin(j * 2) * 4)
      const z = p.z - (id === 1 ? 5 : id === 3 ? lateral * 6 : 1 + (j % 2) * 4)
      g.blasts.push({ x, z, age: 0, warn: 1.66 + j * 0.13, r: id === 2 ? 3.8 : id === 4 ? 2.24 : 3 })
    }
    if (count) event(g, 'volley')
  }
  for (const a of g.blasts) {
    a.age += dt
    if (a.age >= a.warn && !a.fired) {
      a.fired = true
      if (a.rank && a.rank.broken) continue
      event(g, 'impact', a, { r: a.r })
      if (a.rank) {
        if (dist(a, p) < a.r) hurt(g, a.rank.type === 1 ? 36 : 26, a)
        continue
      }
      if (a.allied) {
        if (b.live && dist(a, b) < a.r) strike(g, b, 114, 2.7, 0, 0)
        for (const q of g.props) if (!q.locked && q.hp && dist(a, q) < a.r) breakHit(g, q, 135)
      } else if (dist(a, p) < a.r) hurt(g, g.campaign ? Math.ceil(p.max * (b.live ? 0.077 : 0.112)) : 16, a)
      for (let m of g.men)
        if (g.phase !== 2 && !m.side && m.hp > 0 && dist(m, a) < a.r) {
          const d = dist(m, a) || 1
          m.hp -= 54
          m.vx = (9 * (m.x - a.x)) / d
          m.vz = (9 * (m.z - a.z)) / d
          m.air = 8
          m.y = 0.01
          m.hit = 0.25
          if (m.hp <= 0) m.death = 0.001
        }
    }
  }
  g.blasts = g.blasts.filter((b) => b.age < b.warn + 0.74)
  g.morale = max(0, g.morale - dt * (g.rush ? 1.25 : g.campaign?.leg === 2 ? 1.04 : g.hard ? 0.65 : 0.39))
  const f = posts[g.phase]
  if (f) {
    if (g.campaign ? advance(g, f, dt) : order(g, f, dt)) {
      f.taken = true
      if (g.campaign) {
        g.campaign.index++
        prepare(g, deploy)
      } else {
        g.phase++
        begin(g)
      }
      g.morale = min(100, g.morale + (g.campaign ? 11 : 17))
      p.hp = min(p.max, p.hp + (g.heal || 35))
      p.energy = min(100, p.energy + (g.campaign ? 12 : 22))
      event(g, 'post', f, { kind: f.kind })
      g.front = Math.min(g.front, f.z + 4)
      for (let m of g.men)
        if (g.campaign?.leg !== 1 && m.side && m.death > 2.8) {
          m.hp = 96
          m.death = 0
          m.x = m.start
          m.z = f.z + 11 + m.seed * 6
          m.hit = 0
        }
      if (!g.campaign && g.phase === 2) {
        b.live = true
        p.ride = false
        g.arrows = []
        g.blasts = []
        p.inv = 1
        event(g, 'duel')
      }
    }
  } else {
    duel(g, dt, hurt)
    turn(g, dt)
  }
  if (g.rush && b.hp <= 0 && g.round < 2 && p.hp > 0) {
    g.round++
    g.enemy = (g.enemy + 2) % stages.length
    const hp = 940 + g.round * 320
    Object.assign(b, {
      hp,
      max: hp,
      x: clamp(p.x + sin(p.yaw) * 12, -33, 33),
      z: clamp(p.z - cos(p.yaw) * 12, 17, 110),
      wind: 0,
      hit: 0,
      stun: 0,
      slam: 0,
      jump: 0,
      guard: 0,
      stance: 0,
      cd: 1.3,
      seq: 0,
    })
    if (dist(p, b) < 6) b.z += b.z < 60 ? 11 : -11
    p.energy = min(100, p.energy + 23)
    p.hp = min(p.max, p.hp + 28)
    g.blasts = []
    event(g, 'duel')
  }
  if (g.campaign?.leg === 4) p.hp = min(p.hp, Math.ceil(p.max * 0.75))
  if (g.failure || p.hp <= 0 || g.morale <= 0 || b.hp <= 0) {
    g.end = b.hp <= 0 ? 'win' : 'lose'
    event(g, g.end)
  }
}
