import { remix } from './oaths.js'
import { routes, begin, passage, flee, parry, crossing } from './passage.js'
import { maps, fieldMap, terrainStep } from './atlas.js'
// All clocks in seconds. The simulation has no DOM or rendering dependencies.
export const tau = Math.PI * 2,
  dt = 1 / 60,
  sin = Math.sin,
  cos = Math.cos
export const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  A = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
export function rand(seed) {
  const roll = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  roll.current = () => seed
  return roll
}
function move(o, a, r) {
  o.x += sin(a) * r
  o.z += cos(a) * r
}
function bound(o, r) {
  let d = Math.hypot(o.x, o.z)
  if (d > r) {
    o.x *= r / d
    o.z *= r / d
  }
}
export const weapons = [
  [
    '裁云刀',
    'Cloudsplitter',
    '连斩三式，末段回旋。绝技环刃。',
    'Three cuts end in a spin. Art · blade storm.',
  ],
  ['逐日枪', 'Sun Lance', '直刺贯敌。绝技突进，沿途重创。', 'Pierce in a line. Art · impaling rush.'],
  ['栖霞弓', 'Dawn Bow', '游走连射。绝技散射九箭。', 'Shoot on the run. Art · ninefold volley.'],
  ['撼岳锤', 'Quake Maul', '蓄势震地。绝技崩山，震晕群兽。', 'Crush an area. Art · stunning quake.'],
]
export const realms = [
  ['丹枫渡', 'Maple Ford'],
  ['碧落潭', 'Azure Tarn'],
  ['扶桑台', 'Sun Terrace'],
  ['白泽川', 'Snow River'],
  ['焚星岭', 'Cinder Ridge'],
  ['不周巅', 'Skybreak'],
]
export const beasts = [
  // name, name, anatomy, pattern, vitality, pace, color
  ['狡', 'Yelp', 'wolf', 'rush', 1, 2.7, 0x246575],
  ['赤鷩', 'Firefinch', 'bird', 'fan', 0.77, 2.9, 0xc73519],
  ['豪彘', 'Bristle', 'boar', 'slam', 1.5, 1.85, 0x563749],
  ['青丘狐', 'Jade Fox', 'fox', 'orb', 0.82, 2.5, 0x2d9e89],
  ['鸣蛇', 'Rattle', 'snake', 'bomb', 0.92, 2.4, 0x2866a1],
  ['水兕', 'Flood Ox', 'ox', 'rush', 1.7, 2.2, 0x294362],
  ['凫徯', 'Harrier', 'bird', 'dive', 0.87, 3.5, 0x356277],
  ['驳', 'Bone Mare', 'deer', 'pulse', 1.2, 2.7, 0xe7dac6],
  ['讹兽', 'Whisper', 'fox', 'fan', 0.9, 3, 0xb94d24],
  ['猰貐', 'Fang', 'tiger', 'dive', 1.37, 3, 0xda7828],
  ['旋龟', 'Reefback', 'turtle', 'pulse', 1.9, 1.55, 0x1f5446],
  ['毕方', 'Emberbeak', 'bird', 'bomb', 0.89, 3.1, 0xdb4829],
  ['夫诸', 'Floodhart', 'deer', 'fan', 1.1, 3, 0x81cdd0],
  ['孟极', 'Snowcat', 'tiger', 'rush', 1.15, 3.4, 0xe9e8d7],
  ['钩蛇', 'Hooktail', 'snake', 'orb', 1, 2.9, 0x405168],
  ['当康', 'Tusk', 'boar', 'pulse', 1.6, 2.5, 0x96412a],
  ['祸斗', 'Ash Hound', 'wolf', 'dive', 1.2, 3.4, 0x3b2735],
  ['蛊雕', 'Hollow Kite', 'bird', 'orb', 0.93, 3.3, 0x523353],
  ['夔', 'Thunder Ox', 'ox', 'pulse', 1.78, 2.4, 0x355ea2],
  ['肥遗', 'Drought', 'snake', 'fan', 1.1, 2.8, 0xdd6132],
  ['天狗', 'Star Eater', 'wolf', 'bomb', 1.15, 3.2, 0x784596],
  ['白虎', 'West Wind', 'tiger', 'slam', 1.6, 3.45, 0xd7ccad],
  ['乘黄', 'Cloud Steed', 'fox', 'rush', 1.22, 3.5, 0xe5ad44],
  ['玄武', 'Black Shell', 'turtle', 'bomb', 1.84, 2, 0x345768],
  ['九尾 · 绛离', 'Jiangli of Nine Tails', 'fox', 'fan', 1, 2.6, 0xeaad73],
  ['螣蛇 · 潜渊', 'Qianyuan the Winged', 'snake', 'bomb', 1, 2.8, 0x128783],
  ['金乌 · 曜', 'Yao the Solar Crow', 'bird', 'dive', 1, 3.2, 0xb43319],
  ['鹿蜀 · 听雪', 'Tingxue the White', 'deer', 'pulse', 1, 3, 0xc5e3eb],
  ['穷奇 · 残照', 'Canzhao the Devourer', 'tiger', 'rush', 1, 3.5, 0xa43521],
  ['烛龙 · 玄昼', 'Xuanzhou of Night', 'dragon', 'orb', 1, 3.3, 0xb43621],
  ['青鸾 · 流苏', 'Liusu the Luan', 'bird', 'fan', 1, 3.6, 0x19998b],
  ['负岳 · 玄矶', 'The Wandering Isle', 'turtle', 'pulse', 1, 2.2, 0x334266],
  ['雷兕 · 震泽', 'Storm Drum', 'ox', 'slam', 1, 3.4, 0x794833],
  ['食梦 · 无归', 'The Dream Eater', 'wolf', 'rush', 1, 3.6, 0x45305c],
]
export const boons = [
  ['祝融', 'Zhurong', '引火', 'Cinders', '命中附灼烧，每秒 10 伤害', 'Ignite on hit, 10 damage/sec'],
  ['玄冥', 'Xuanming', '凝霜', 'Rime', '命中减速 18%，霜火相遇时爆裂', 'Slow 18%. Fire on frost explodes'],
  [
    '雷公',
    'Thunder',
    '惊蛰',
    'Awakening',
    '每 5 击向附近 3 敌传雷，28 伤害',
    'Every 5 hits chain 28 to 3 targets',
  ],
  ['飞廉', 'Feilian', '逐风', 'Tailwind', '攻速提升 14%', 'Attack speed +14%'],
  ['后土', 'Houtu', '厚载', 'Bedrock', '气血上限增加 24，恢复 36', '+24 max life, heal 36'],
  ['蓐收', 'Rushou', '开锋', 'Edge', '兵器伤害增加 17%', 'Weapon damage +17%'],
  ['少昊', 'Shaohao', '破军', 'Rend', '暴击率增加 12%，暴伤双倍', '+12% chance of double damage'],
  ['句芒', 'Goumang', '逢春', 'Regrowth', '每次处决额外恢复 3 点气血', 'Executions heal 3 more life'],
  ['风后', 'Wind', '回岚', 'Slipstream', '闪避冷却缩短 14%，闪后打出风刃', 'Dash 14% sooner, cast a gust'],
  ['应龙', 'Yinglong', '聚炁', 'Torrent', '命中回气增加 2，绝技增伤 20%', '+2 energy per hit, arts +20%'],
  ['西王母', 'Queen West', '断命', 'Sever', '处决线 +5%(兽主 +1%)，处决引爆周围', 'Execute +5% (+1% vs guardians) with blast'],
  ['共工', 'Gonggong', '潮生', 'Tide', '绝技后发射一圈 12 枚水刃', 'Arts release 12 waves'],
  [
    '烛阴',
    'Zhuyin',
    '天罚',
    'Skyfall',
    '极限闪避降雷，造成 100 范围伤害',
    'Perfect dodge calls a 100 damage bolt',
  ],
  ['羲和', 'Xihe', '焚日', 'Wildfire', '击杀引燃附近，爆开 34 点伤害', 'Kills ignite around them for 34'],
  ['女娲', 'Nuwa', '补天', 'Mending', '进入新室恢复 7 点气血', 'Heal 7 on entry'],
]
// The first two blessings of a path always work together. The third reinforces it.
export const paths = [
  [1, 8, 3],
  [12, 6, 4],
  [0, 1, 5],
  [2, 8, 3],
  [10, 13, 5],
  [11, 1, 9],
]
// One immediate technique per path. The fifth room lets two different techniques interact.
export const arts = {
  1: ['回雪', 'Rime', '第三击向前放出三道折返冰刃', 'Third hit releases three returning blades'],
  12: ['天罗', 'Net', '闪避后首次攻击射出扇形穿云箭', 'First attack after rolling fires a piercing fan'],
  0: ['地焰', 'Pyre', '绝技在近敌脚下留火，稍后爆开', 'Arts mark the nearest foe for a delayed blast'],
  2: ['雷步', 'Storm', '闪避留下雷阵，引敌入阵', 'Roll to leave a lightning trap'],
  10: ['吞海', 'Vortex', '处决将周围群兽卷到身边震晕', 'Executions pull in and stun the pack'],
  11: ['回潮', 'Ebb', '绝技弹回身边的飞弹', 'Arts reflect nearby projectiles'],
}
export function nearest(p, list, r = 100, pred = () => true) {
  let v
  for (let e of list)
    if (e.hp > 0 && pred(e) && D(e, p) < r) {
      v = e
      r = D(e, p)
    }
  return v
}
export class Hunt {
  constructor(w = 0, seed = Date.now(), room = 0, rush = false, journey = null, route) {
    this.route = route
    this.vow = journey?.vow
    this.journey = journey ? { leg: 0, ...journey } : null
    this.rush = rush
    this.seed = seed
    this.r = rand(seed)
    this.blood = 0
    this.forms = []
    this.relics = []
    this.w = w
    this.room = room
    this.p = {
      x: 0,
      z: 3,
      a: Math.PI,
      hp: 150,
      max: 150,
      energy: 40,
      cd: 0,
      roll: 0,
      dash: 0,
      inv: 0,
      combo: 0,
      chain: 0,
      swing: 0,
      flash: 0,
    }
    this.b = Array(15).fill(0)
    if (journey?.inherit) for (let k of journey.inherit) this.b[k] = 1
    if (this.b[4]) this.p.hp = this.p.max += 24
    if (journey?.charm) {
      this.b[[0, 8, 11, 12, 13][journey.charm]] = 1
    }
    if (rush) {
      this.b[5] = 1
      this.b[3] = 1
      this.p.hp = this.p.max = 200
    }
    this.kills = this.hits = this.t = this.stop = this.perfect = this.finishes = 0
    this.enter()
  }
  snapshot() {
    const { w, seed, room, rush, b, blood, kills, t, hits, perfect, finishes, p, route, journey, relics } =
      this
    return {
      w,
      seed,
      room,
      rush,
      b: [...b],
      blood,
      kills,
      t,
      hits,
      perfect,
      finishes,
      p: { ...p },
      route,
      journey,
      relics: [...relics],
      forms: [...this.forms],
      follow: [...(this.follow || [])],
      learned: this.learned,
      rng: this.r.current(),
    }
  }
  static restore(data) {
    const g = Object.assign(new Hunt(data.w, data.seed, data.room, data.rush, data.journey, data.route), data)
    g.r = rand(data.rng ?? data.seed)
    return g
  }
  enter() {
    this.choices = undefined
    this.fanReady = false
    this.phase = 'play'
    this.es = []
    this.balls = []
    this.events = []
    this.hazards = []
    this.gems = []
    this.lastRune = 0
    this.stop = 0
    this.wave = 0
    this.delay = 0.8
    this.time = 0
    this.tier = Math.floor(this.room / 5)
    this.land = this.journey?.id ?? this.tier
    this.cfg = maps[this.land]
    const activity =
      crossing(this, this.room) && this.route === 2 ? 'F' : this.journey && remix(this, routes[this.land])
    const section = this.journey
      ? ({ E: 12, Q: 13, A: 14, D: 15, F: 16, S: 16, I: 16, W: 16 }[activity] ?? Math.floor(this.room / 3))
      : this.tier
    this.map = this.cfg ? fieldMap(this.land, section) : null
    this.bound = this.map?.clamp || bound
    this.task = -1
    this.lure = null
    this.lastCast = 0
    this.prints = []
    this.nextQi = 1
    this.accents = 0
    this.lastStorm = 0
    this.shrine = null
    this.collected = 0
    this.objective = this.journey ? this.task : -1
    this.boss = this.room % 5 === 4
    this.waves = this.boss ? 1 : (this.journey ? 7 : 6) + (this.room % 5 >= 2 ? 1 : 0)
    if (this.journey) begin(this)
    let p = this.p
    Object.assign(p, { x: 0, z: 3, a: Math.PI, inv: 1, roll: 0, cd: 0, dash: 0, swing: 0, chain: 0 })
    p.sx = p.sz = 0
    p.counter = 0
    p.ford = false
    this.bound(p, 9.3)
    this.heal(
      (this.journey && this.boss ? 22 : 0) +
        this.b[14] * 7 +
        (this.room % 5 === 0 ? 35 : 5) +
        (this.route === 1 ? 18 : 0),
    )
  }
  event(type, o, opt = {}) {
    this.events.push({ type, x: o.x, z: o.z, a: o.a, ...opt })
  }
  spawn(id, x, z, minor = false) {
    let [, , form, style, h, v] = beasts[id],
      boss = id >= 24
    let max = Math.round(
      (boss
        ? this.journey
          ? [23900, 23700, 20000, 24500, 26500, 23300, 28100, 24400, 21800, 24600][this.land]
          : 4200 + this.tier * (this.rush ? 1480 : 2980)
        : (this.journey ? 192 + this.room * 24 : 121 + this.room * 12) * h) *
        (this.route === 2 ? 1.27 : 1) *
        (minor ? 0.55 : 1),
    )
    if (this.journey) max = Math.round(max * (1 + 0.025 * this.land) * (this.journey.hard ? 1.2 : 1))
    let e = {
      id,
      form,
      style,
      x,
      z,
      a: A({ x, z }, this.p),
      hp: max,
      max,
      boss,
      v,
      cd: 0.55 + this.r(),
      wind: 0,
      flash: 0,
      stun: 0,
      rush: 0,
      burn: 0,
      ice: 0,
      steam: 0,
      n: 0,
      rad: boss ? 1.35 : 0.56,
      spawn: 0.58,
      stage: 0,
    }
    this.bound(e, 9)
    if (this.vow === 4 && !e.boss) e.armored = true
    this.es.push(e)
    this.event('spawn', e, { r: e.rad * 1.6 })
    return e
  }
  waveIn() {
    let a = this.r() * tau,
      n = 5 + (this.room % 5 > 0 ? 1 : 0) + (this.tier >= 2 ? 1 : 0)
    this.wave++
    if (!this.boss && this.wave % 2 === 0) {
      let k = (this.land + this.room + this.wave / 2) % 3
      this.gems = [{ x: sin(a + 1) * 4, z: cos(a + 1) * 4, k, ttl: 13 }]
    }

    if (this.boss) {
      this.spawn(this.cfg?.boss ?? 24 + this.land, 0, -4)
      return
    }
    if (this.quest?.kind === 'D') {
      const e = this.spawn(this.cfg.guards[(this.wave + this.land) % 4], 0, -4)
      e.hp = e.max = Math.floor(e.max * 8)
      e.armored = e.elite = true
      e.rad = 1.06
      e.v *= 1.3
      return
    }
    if (this.journey) n = this.room === 0 && !this.land ? Math.min(5, 1 + this.wave) : 4 + (this.wave % 3)
    for (let j = 0; j < n; j++) {
      let f = a + (j * tau) / n,
        r = 6.7 + this.r() * 2.1
      let id = this.land * 4 + ((this.wave + j + this.room) % 4)
      if (j >= 4 && this.land > 0 && this.r() < 0.55) id = Math.floor(this.r() * this.land * 4)
      if (this.journey) {
        const set = this.cfg.local
        id = set[(this.wave + j + this.room + this.journey.leg * 2) % set.length]
        if (j >= 3 && this.tier > 0)
          id = (this.tier * 4 + this.land + this.wave + j + this.journey.leg * 7) % 24
      }
      let o = { x: sin(f) * r, z: cos(f) * r }
      if (D(o, this.p) < 3) {
        o.x *= 0.45
        o.z *= 0.45
      }
      if (this.quest?.kind === 'A') {
        o.x = this.p.x + Math.sin(f) * 4.8
        o.z = this.p.z + Math.cos(f) * 4.8
      }
      let e = this.spawn(id, o.x, o.z)
      if (this.quest?.kind === 'A' && j === 0) {
        e.style = 'rush'
        e.v *= 1.45
        e.elite = true
      }
    }
  }
  relicFor(k) {
    let r = (k + this.journey.id + this.journey.leg + this.tier) % 4
    if (this.relics.includes(r)) r = (r + 1) % 4
    return r
  }
  choose(i) {
    if (this.phase !== 'gift') return
    let k = this.choices[i]
    if (k === undefined) return
    this.learned = undefined
    if (this.chains) {
      this.follow = this.chains[i].slice(1)
      this.forms.push(k)
    } else if (this.follow?.length) {
      this.follow.shift()
      this.learned = k
    }
    this.b[k]++
    if (this.journey && [3, 7].includes(this.room)) {
      let r = this.relicFor(k)
      this.relics.push(r)
      if (r === 0) {
        this.p.max += 22
        this.heal(34)
      }
    }
    if (k === 4) {
      this.p.max += 24
      this.heal(36)
    }
    this.phase = 'fork'
  }
  next(i) {
    if (this.phase !== 'fork') return
    this.room += this.rush ? 5 : 1
    this.route = i
    if (this.rush) {
      this.heal(66)
      this.b[5]++
      this.b[3]++
    }
    this.enter()
  }
  award() {
    if (this.route === 2) this.blood++
    if (this.room === (this.journey ? 9 : 29)) {
      this.hazards = []
      this.balls = []
      this.events = []
      this.gems = []
      this.phase = 'won'
      return
    }
    let pool = this.b.flatMap((n, i) => (n < 3 ? [i] : [])),
      a = []
    this.chains = null
    if (this.follow?.length) {
      const k = this.follow[0]
      a = [this.b[k] < 3 ? k : (pool.find((i) => this.b[i] > 0) ?? pool[0])]
    } else if (this.journey && [0, 4].includes(this.room)) {
      const available = paths.filter(
        (c) =>
          !(this.vow === 1 && [0, 11].includes(c[0])) &&
          !this.forms.includes(c[0]) &&
          c.every((k) => this.b[k] < 3),
      )
      if (available.length >= 3) {
        this.chains = []
        while (this.chains.length < 3)
          this.chains.push(...available.splice(Math.floor(this.r() * available.length), 1))
        a = this.chains.map((c) => c[0])
      }
    }
    if (!a.length && this.journey) {
      const active = pool.filter((i) => [0, 1, 2, 8, 10, 11, 12, 13].includes(i))
      if (active.length) a.push(...pool.splice(pool.indexOf(active[~~(this.r() * active.length)]), 1))
    }
    if (!this.follow?.length)
      while (a.length < 3) a.push(pool.splice(Math.floor(this.r() * pool.length), 1)[0])
    this.phase = 'gift'
    this.risk = false
    this.choices = a
    this.balls = []
    this.hazards = []
    this.gems = []
  }
  heal(v) {
    let p = this.p
    v = Math.min(p.max - p.hp, v)
    if (v > 0) {
      p.hp += v
      this.event('heal', p, { v })
    }
  }
  hurt(e, v, dir, force = 0, proc = false) {
    if (e.bull || e.hp <= 0 || e.spawn > 0) return
    if (this.vow === 3 && proc) v *= D(e, this.p) < 3 ? 0.5 : 1.52
    if (this.vow === 4 && force >= 0.5) this.p.energy = Math.min(100, this.p.energy + 8)
    if (e.airborne) return
    if (e.chant > this.time) v *= 0.18
    if (e.shell && !e.open) v *= 0.26
    if (e.open) v *= 2.3
    else if (e.boss && this.journey) v *= 0.58
    if (e.armored) {
      if (force >= 0.5 || this.p.roll || this.p.art || e.ice > 0) {
        e.armored = false
        e.stun = 0.6
        this.event('steam', e, { r: 1.25 })
      } else v *= 0.76
    }
    let b = this.b,
      p = this.p,
      crit = proc && this.r() < 0.12 * b[6]
    v = Math.round(v * (crit ? 2 : 1))
    if (e.boss && this.journey && e.stage < 2)
      v = Math.min(v, Math.max(0, e.hp - Math.floor(e.max * (0.68 - 0.34 * e.stage)) + 1))
    if (v <= 0) return
    e.hp -= v
    e.flash = 0.11
    if (force && !e.boss && !e.rush) {
      move(e, dir, force)
      this.bound(e, 9)
    }
    this.event('hit', e, { v, crit, a: dir, force })
    if (proc) {
      p.energy = Math.min(100, p.energy + 4 + 2 * b[9])
      this.hits++
      if (b[0]) e.burn = 2.6
      if (b[1]) e.ice = 1.4
      if (e.ice > 0 && e.burn > 0 && e.steam <= 0) {
        e.steam = 1
        this.blast(e, 2.8, 10 * (b[0] + b[1]), 'steam')
      }
      if (b[2] && this.hits % 5 === 0) {
        let prev = e,
          seen = []
        for (let i = 0; i < 3; i++) {
          let t = nearest(prev, this.es, 6, (x) => !seen.includes(x) && !x.spawn)
          if (!t) break
          this.event('bolt', i ? prev : p, { to: t })
          seen.push(t)
          this.hurt(t, 28 * b[2], 0)
          prev = t
        }
      }
    }
  }
  blast(o, r, v, kind) {
    this.event(kind, o, { r })
    for (let e of this.es) if (D(e, o) < r + e.rad) this.hurt(e, v, A(o, e), 0.1)
  }
  damage(v) {
    let p = this.p,
      b = this.b
    if (p.inv > 0) {
      if (p.roll > 0.05 && !p.evaded) {
        this.perfect++
        if (this.journey) p.counter = 1.28
        if (b[8] && b[2]) {
          this.blast(p, 3.48, 22 * (b[8] + b[2]), 'thunder')
          p.dash = 0
        }
        p.evaded = true
        p.energy = Math.min(100, p.energy + 24)
        this.event('perfect', p)
        if (b[6] && b[12])
          for (let q of this.balls) {
            if (q.ally || D(p, q) > 5) continue
            q.a += Math.PI
            q.ally = true
            q.v = 80 + 20 * b[6]
            q.ttl = 1.4
            q.art = true
          }
        this.stop = 0.09
        if (b[12]) this.blast(p, 5.5, b[12] * 100, 'thunder')
      }
      return
    }
    p.hp = Math.max(
      0,
      p.hp -
        Math.round(
          v *
            (this.journey?.hard ? 1.32 : 1) *
            (1 + 0.08 * this.tier) *
            (this.w === 0 ? 0.74 : this.w === 3 ? 0.85 : this.w === 2 ? 0.92 : 1),
        ),
    )
    p.flash = 0.32
    p.inv = 0.92
    this.event('ouch', p, {
      v: Math.round(
        v *
          (1 + 0.08 * this.tier) *
          (this.w === 0 ? 0.74 : this.w === 3 ? 0.85 : this.w === 2 ? 0.92 : 1) *
          (this.journey?.hard ? 1.32 : 1),
      ),
    })
    this.stop = 0.055
  }
  can(e) {
    return !e.spawn && e.hp / e.max <= (e.boss ? 0.045 + 0.01 * this.b[10] : 0.24 + 0.05 * this.b[10])
  }
  shoot(o, a, s, v, ally, ttl = 2, pierce = 0, art = false) {
    if (this.vow === 7 && !ally) s *= 1.37
    this.balls.push({ x: o.x, z: o.z, a, s, v, ally, ttl, pierce, hit: [], art })
  }
  attack(art) {
    if (this.vow === 1) art = false
    const counter = this.p.counter > 0
    if (counter) {
      this.p.counter = 0
      if (art) this.p.energy = Math.min(100, this.p.energy + 20)
      else this.p.dash = 0
      this.event('riposte', this.p, { art })
    }
    if (this.vow === 6 && art) this.heal(5)
    let w = this.w,
      p = this.p,
      b = this.b,
      a = p.a,
      combo = p.chain > 0 ? (p.combo + 1) % 3 : 0,
      fin = combo === 2,
      rate = 1 + 0.14 * b[3]
    if (this.vow === 1 && fin) this.blast(p, 3.28, 56, 'steam')
    if (this.fanReady) {
      this.fanReady = false
      for (let i = -2; i <= 2; i++) this.shoot(p, a + i * 0.32, 14, 14, true, 0.69, 2, true)
    }
    if (fin && !art && this.forms.includes(1)) {
      for (let i = -1; i <= 1; i++) {
        this.shoot(p, a + i * 0.45, 11, 12, true, 1.18, 4, true)
        this.balls.at(-1).crescent = true
      }
    }
    if (art && this.forms.includes(0)) {
      const foe = nearest(p, this.es, 9)
      if (foe)
        this.hazards.push({ x: foe.x, z: foe.z, r: 2.2, ttl: 0.82, total: 0.82, safe: true, fire: true })
    }
    if (art && this.forms.includes(11)) {
      for (const ball of this.balls)
        if (!ball.ally && D(ball, p) < 4.2) {
          const foe = nearest(p, this.es)
          ball.a = foe ? A(ball, foe) : ball.a + Math.PI
          ball.ally = ball.art = true
          ball.v = 62
          ball.s = 13
          ball.ttl = 0.95
        }
      this.event('steam', p, { r: 4.2 })
    }
    p.combo = combo
    p.chain = art ? 0 : 0.94
    p.art = art
    p.cd = (art ? 0.55 : [fin ? 0.46 : 0.28, 0.43, 0.357, 0.75][w]) / rate
    p.swing = p.total = p.cd
    let mult =
      (1 + 0.028 * this.blood + 0.17 * b[5] + (this.route === 2 ? 0.14 : 0)) * (art ? 1 + 0.2 * b[9] : 1)
    if (counter) mult *= art ? 1.42 : 1.8
    if (art) {
      p.energy -= this.relics.includes(2) ? 32 : 40
      if (b[11] && b[1])
        for (let e of this.es)
          if (!e.boss && !e.bull && D(p, e) < 4.8) {
            e.stun = 0.95
            e.wind = e.rush = 0
            e.ice = 1.48
          }
      if (b[11])
        for (let i = 0; i < 12; i++) this.shoot(p, (tau * i) / 12, 13, 21 * b[11], true, 0.78, 1, true)
    }
    let reach = art ? [4, 6, 10, 4.8][w] : [fin ? 3.15 : 2.8, 4.7, 12, 3.35][w],
      dir = (w === 0 && (fin || art)) || w === 3 ? Math.PI : w === 1 ? 0.18 : 1.45
    this.event(art ? 'art' : 'strike', p, { w, r: reach, dir, combo })
    if (w === 2) {
      for (let i = art ? -4 : 0; i <= (art ? 4 : 0); i++)
        this.shoot(p, a + i * 0.147, 21, mult * (art ? 18 : 24), true, 0.75, art ? 2 : 0, art)
      return
    }
    let v = mult * (art ? [124, 168, 0, 158][w] : [fin ? 53 : 34, 52, 0, 88][w]),
      hit = 0
    for (let e of this.es) {
      let d = D(p, e),
        ang = A(p, e)
      if (
        e.hp <= 0 ||
        e.spawn ||
        d > reach + e.rad ||
        (d > 1 && Math.cos(ang - a) < Math.cos(dir + Math.asin(Math.min(1, e.rad / d))))
      )
        continue
      this.hurt(e, v, ang, art ? 0.74 : w === 3 ? 0.55 : 0.2, true)
      hit++
      if (art && w === 3 && !e.boss && !e.bull) {
        e.stun = 1.8
        e.rush = e.wind = 0
      }
    }
    if (w === 1 && art) {
      move(p, a, 4.6)
      this.bound(p, 9.25)
      p.inv = 0.38
    }
    if (hit) this.stop = art ? 0.085 : w === 3 ? 0.066 : 0.031
  }
  foe(e) {
    let p = this.p,
      focus = e.board && D(e, p) > 2.4 ? this.quest.boat : this.lure && !e.boss ? this.lure : p,
      d = D(e, focus),
      to = A(e, focus),
      fast = e.ice > 0 ? 1 - 0.18 * this.b[1] : 1,
      s = dt * fast
    if (e.spawn > 0) {
      e.spawn = Math.max(0, e.spawn - dt)
      return
    }
    if (e.bull) return
    e.flash = Math.max(0, e.flash - dt)
    e.steam -= dt
    e.ice -= dt
    if (e.burn > 0) {
      e.burn -= dt
      if (Math.floor(e.burn * 2) !== Math.floor((e.burn + dt) * 2)) this.hurt(e, this.b[0] * 5 || 4, 0)
    }
    if (e.hp <= 0) return
    if (e.stun > 0) {
      e.stun -= dt
      return
    }
    if (e.prey) return flee(this, e)
    if (!this.journey && e.boss && this.time >= this.lastRune + 8.5) {
      this.lastRune = this.time
      this.ritual(e)
    }
    if (e.boss && e.hp / e.max < 0.68 - 0.34 * e.stage && e.stage < 2) {
      e.stage++
      if (!this.journey)
        for (let i of [-1, 1])
          this.spawn(this.cfg?.local[e.stage] ?? this.land * 4 + e.stage, i * 6, -2, true)
      this.event('fury', e, { r: 5 })
    }
    if (this.journey && e.boss && e.stage !== this.quest.stage) return
    if (e.rush > 0) {
      e.rush = Math.max(0, e.rush - dt)
      move(e, e.a, dt * 16)
      this.bound(e, 9)
      if (D(p, e) < e.rad + 0.62) this.damage(e.boss ? 18 : 13)
      return
    }
    if (e.wind > 0) {
      e.wind = Math.max(0, e.wind - s)
      if (!e.wind) {
        let k = e.k,
          R = e.R,
          hard = e.boss
        if (k === 'rush') e.rush = 0.52
        else if (k === 'slam' || k === 'bomb' || k === 'dive') {
          if (k === 'dive') {
            e.x = e.target.x
            e.z = e.target.z
          }
          this.event('crash', e.target, { r: R })
          if (D(p, e.target) < R + 0.16) this.damage(hard ? 24 : 15)
        } else {
          let n = k === 'pulse' ? (hard ? 22 : 10) : k === 'fan' ? (hard ? 9 : 3) : 1
          for (let j = 0; j < n; j++)
            this.shoot(
              e,
              e.a + (j - (n - 1) / 2) * (k === 'pulse' ? tau / n : 0.28),
              k === 'orb' ? 8 : 5.5,
              hard ? 11 : 9,
              false,
              3,
            )
        }
        if (hard && e.stage && !this.journey)
          for (let j = 0; j < e.stage * 6; j++)
            this.shoot(e, e.a + (j * tau) / (6 * e.stage), 4, 12, false, 3)
        e.cd = hard ? 0.73 - 0.11 * e.stage : 1.25 + this.r() * 0.8
      }
      return
    }
    e.cd -= s
    e.a = to
    let k = e.boss
      ? [
          e.style,
          ['dive', 'pulse', 'fan', 'bomb', 'slam', 'rush', 'orb', 'bomb', 'rush', 'dive'][this.land],
          e.stage ? 'pulse' : 'slam',
          e.style,
        ][e.n % 4]
      : e.style
    if (e.boss && this.journey && e.stage === 2 && e.n % 2)
      k = ['rush', 'fan', 'bomb', 'dive', 'rush', 'fan', 'orb', 'slam', 'rush', 'dive'][this.land]
    if (e.cd <= 0 && d < (k === 'slam' ? e.rad + 2.05 : k === 'rush' ? 8.6 : 12)) {
      e.k = k
      e.wind = e.full =
        (k === 'bomb' || k === 'dive' ? 0.97 : k === 'rush' ? 0.62 : 0.72) * (e.boss ? 1.06 : 1)
      e.R = (k === 'bomb' ? 1.68 : k === 'dive' ? 1.8 : 2.25) + (e.boss ? 1 : 0)
      e.target = k === 'bomb' || k === 'dive' ? { x: focus.x, z: focus.z } : { x: e.x, z: e.z }
      e.n++
      return
    }
    let far = ['orb', 'fan', 'bomb'].includes(k)
    if (d > (far ? 6 : e.rad + 1)) move(e, to + sin(this.t + e.id) * 0.26, e.v * s)
    else if (far) move(e, to + (d < 4 ? Math.PI : 1.57), s * e.v * 0.8)
    this.bound(e, 9)
  }
  ritual(e) {
    const p = this.p,
      a = A(e, p),
      n = this.land + 1
    let spot = (x, z, r, delay = 0) => this.hazards.push({ x, z, r, ttl: 1.29 + delay, total: 1.29 + delay })
    if (n === 1) {
      for (let i = -2; i <= 2; i++)
        spot(e.x + sin(a + i * 0.48) * 4, e.z + cos(a + i * 0.48) * 4, 1.32, 0.14 * (i + 2))
    }
    if (n === 2) {
      for (let j = 0; j < 8; j++) spot(6 * sin((j * tau) / 8), 6 * cos((j * tau) / 8), 2.16, 0.127 * j)
    }
    if (n === 3) {
      for (let j = -4; j < 5; j++) spot(p.x, j * 2, 1.53, 0.077 * (j + 4))
    }
    if (n === 4) {
      for (let j = 0; j < 4; j++) {
        let b = (j * tau) / 4
        for (let h = 1; h < 4; h++) spot(sin(b) * h * 2.55, cos(b) * h * 2.55, 1.36, 0.16 * h)
      }
    }
    if (n === 5) {
      for (let i = 0; i < 7; i++) {
        let q = a + i * 0.91
        spot(p.x + sin(q) * i * 0.72, p.z + cos(q) * i * 0.72, 1.72, i * 0.16)
      }
    }
    if (n === 6) {
      for (let j = 0; j < 14; j++) {
        let h = 2.5 + j * 0.43
        spot(sin(a + j * 0.52) * h, cos(a + j * 0.52) * h, 1.78, j * 0.08)
      }
    }
    if (n === 7)
      for (let i = 0; i < 11; i++)
        spot(p.x + Math.sin(i * 1.24) * 3.1, p.z + Math.cos(i * 1.24) * 3.1, 1.35, 0.09 * i)
    if (n === 8)
      for (let i = -3; i <= 3; i++) for (let s of [-1, 1]) spot(i * 2.53, s * 2.7, 1.59, 0.15 * (i + 3))
    if (n === 9) for (let j = 0; j < 9; j++) spot(-8 + 2 * j, p.z + Math.sin(j * 2.4) * 1.2, 1.78, j * 0.062)
    if (n === 10) {
      for (let i = 0; i < 12; i++)
        spot(
          4.85 * Math.sin(a + (i * tau) / 12),
          4.85 * Math.cos(a + (i * tau) / 12),
          1.47,
          Math.abs(i - 6) * 0.16,
        )
      spot(0, 0, 3.16, 1.13)
    }
    this.event('ritual', e, { land: this.land })
  }
  field() {
    let p = this.p
    if (!this.journey && this.room % 5 === 3 && this.time - this.lastRune > 7 && this.es.length) {
      this.lastRune = this.time
      let a = A({ x: 0, z: 0 }, p)
      for (let j = -2; j <= 2; j++)
        this.hazards.push({ x: sin(a) * j * 3, z: cos(a) * j * 3, r: 1.42, ttl: 1.42, total: 1.42 })
    }
    for (let h of this.hazards) {
      h.ttl -= dt
      if (h.ttl <= 0) {
        this.event(h.trap ? 'thunder' : h.safe ? 'steam' : 'crash', h, { r: h.r })
        if (h.fire)
          for (let e of this.es)
            if (D(h, e) < h.r + e.rad)
              this.hurt(e, h.safe && this.forms.length && h.total < 1 ? 46 : 80 + this.room * 4, A(h, e), 0.3)
        if (!h.safe && D(h, p) < h.r + 0.1) this.damage(h.drum ? 19 : 12)
      }
    }
    this.hazards = this.hazards.filter((h) => h.ttl > 0)
    for (let o of this.gems) {
      o.ttl -= dt
      if (D(o, p) < 1.05) {
        o.ttl = 0
        if (o.k === 0) {
          this.blast(p, 4.5, 85 + this.tier * 22, 'thunder')
        }
        if (o.k === 1) p.energy = 100
        if (o.k === 2) p.inv = 2.6
        this.event('gem', p, { k: o.k })
      }
    }
    this.gems = this.gems.filter((o) => o.ttl > 0)
  }
  tick(u = {}) {
    if (this.phase !== 'play') return
    if (this.stop > 0) {
      this.stop -= dt
      return
    }
    this.t += dt
    this.time += dt
    let p = this.p,
      b = this.b
    for (let k of ['cd', 'inv', 'roll', 'dash', 'swing', 'chain', 'flash', 'counter'])
      p[k] = Math.max(0, p[k] - dt)
    let x = u.x || 0,
      z = u.z || 0,
      m = Math.hypot(x, z),
      aim = nearest(p, this.es, 14, (e) => !e.spawn)
    p.walk = m > 0.12
    if (p.walk) p.moveA = Math.atan2(x, z)
    if (!p.roll) {
      if (p.swing < p.total * 0.7 || !p.swing)
        p.a = u.a ?? (aim ? A(p, aim) : p.walk ? Math.atan2(x, z) : p.a)
      if (u.dash && !p.dash) {
        p.roll = 0.227
        p.inv = Math.max(p.inv, 0.32)
        if (this.relics.includes(1)) this.blast(p, 2.7, 48, 'steam')
        p.dash = 0.83 - 0.116 * b[8]
        p.evaded = false
        p.da = p.walk ? Math.atan2(x, z) : p.a
        p.cd = p.swing = 0
        this.event('dash', p, { a: p.da })
        if (this.forms.includes(12)) this.fanReady = true
        if (this.forms.includes(2) && this.es.length)
          this.hazards.push({
            x: p.x,
            z: p.z,
            r: 2.23,
            ttl: 0.94,
            total: 0.94,
            safe: true,
            fire: true,
            trap: true,
          })
        if (b[1] && b[8] && !this.lure) this.lure = { x: p.x, z: p.z, ttl: 1.77 }
        if (b[8]) this.shoot(p, p.a, 16, b[8] * 48, true, 0.62, 8, true)
      } else if (p.walk) {
        move(p, Math.atan2(x, z), dt * 5.45 * Math.min(1, m) * (p.swing && this.w !== 2 ? 0.64 : 1))
        this.bound(p, 9.3)
      }
      let victim = u.finish && nearest(p, this.es, 4.6, (e) => this.can(e))
      if (victim) {
        p.a = A(p, victim)
        p.x = victim.x
        p.z = victim.z
        move(p, p.a, -0.7)
        this.bound(p, 9.3)
        this.finishes++
        if (this.forms.includes(10)) {
          this.event('steam', p, { r: 6.4 })
          for (const target of this.es)
            if (!target.boss && !target.spawn && !target.prey && D(target, p) < 6.4) {
              move(target, A(target, p), Math.max(0, D(target, p) - 1.4))
              this.bound(target, 9)
              target.stun = 1.2
              target.rush = target.wind = 0
            }
        }
        if (this.vow === 4) this.blast(p, 4, 98, 'thunder')
        if (b[10] && b[13])
          for (let i = 0; i < 10; i++)
            this.shoot(p, (i * tau) / 10, 14, 18 * (b[10] + b[13]), true, 0.63, 3, true)
        victim.hp = 0
        p.inv = 0.7
        p.cd = 0.18
        p.energy = Math.min(100, p.energy + 22)
        this.heal(3 + 3 * b[7])
        if (this.relics.includes(3)) this.blast(p, 4, 100, 'flame')
        this.stop = 0.12
        this.event('finish', p, { r: 2.8 })
        if (b[10]) this.blast(p, 3.7, 58 * b[10], 'steam')
      } else if (!p.cd && !p.roll && (u.fire || (u.art && p.energy >= 40)))
        this.attack(!!u.art && p.energy >= 40)
    } else {
      move(p, p.da, dt * 17)
      this.bound(p, 9.3)
    }
    if (this.lure) {
      this.lure.ttl -= dt
      if (this.lure.ttl <= 0) {
        let o = this.lure
        this.lure = null
        this.blast(o, 2.73, 40 + b[1] * 23, 'steam')
        for (let e of this.es) if (D(o, e) < 3) e.ice = 1.6
      }
    }
    if (this.map && this.quest?.kind !== 'Q') terrainStep(this, dt)
    let custom = this.journey && passage(this)
    if (this.phase !== 'play') return
    this.field()
    for (let e of this.es) this.foe(e)
    for (let i = 0; i < this.es.length; i++) {
      let e = this.es[i]
      // Preserve the telegraphed origin during a wind-up. Rolls still pass through.
      if (e.boss && !e.rush && !e.spawn && !p.roll) {
        let gap = e.rad + 1.03 - D(e, p)
        if (gap > 0) {
          move(p, A(e, p), Math.min(0.25, gap) * 0.81)
          this.bound(p, 9.3)
          if (!e.wind) move(e, A(p, e), Math.min(0.09, gap * 0.33))
        }
      }
      if (e.wind || e.rush) continue
      for (let f of this.es) {
        if (e === f) continue
        let h = f.rad + e.rad - D(e, f)
        if (h > 0) move(e, A(f, e), h * 0.2)
      }
      if (!p.roll && D(p, e) < e.rad + 0.26) move(e, A(p, e), 0.065)
      this.bound(e, 9)
    }
    for (let q of this.balls) {
      if (q.crescent && q.ttl < 0.61) {
        if (!q.returning) {
          q.returning = true
          q.hit = []
        }
        q.a = A(q, p)
        if (D(q, p) < 0.34) q.ttl = 0
      }
      move(q, q.a, q.s * dt)
      q.ttl -= dt
      if (q.ally) {
        for (let e of this.es)
          if (!e.spawn && !q.hit.includes(e) && D(e, q) < e.rad + 0.25) {
            if (q.crescent && !e.bull) e.ice = 0.94
            this.hurt(e, q.v, q.a, 0.12, !q.art || this.w === 2)
            q.hit.push(e)
            if (q.hit.length > q.pierce) {
              q.ttl = 0
              break
            }
          }
      } else if (D(p, q) < 1.04 && parry(this, q)) continue
      else if (D(p, q) < 0.54) {
        this.damage(q.v)
        q.ttl = 0
      }
    }
    this.balls = this.balls.filter(
      (q) =>
        q.ttl > 0 &&
        Math.hypot(q.x, q.z) < 14 &&
        (q.ally || !this.map?.rocks.some((b) => D(b, q) < b.r * 0.82)),
    )
    for (let e of this.es)
      if (e.hp <= 0 && !e.dead) {
        if (this.land === 4 && this.quest?.burst && D(e, this.quest.marks[0]) < 3.3) this.quest.burnt = true
        e.dead = true
        if (!e.mirage) this.kills++
        if (this.vow === 6) this.heal(6)
        if (this.vow === 2) this.hazards.push({ x: e.x, z: e.z, fire: true, r: 2.16, ttl: 1.3, total: 1.3 })
        this.event('die', e, { e })
        if (b[13]) {
          this.blast(e, 2.4, 34 * b[13], 'flame')
          for (let f of this.es) if (D(e, f) < 2.4) f.burn = 2
        }
      }
    this.es = this.es.filter((e) => !e.dead)
    if (!p.hp) {
      this.phase = 'lost'
      return
    }
    if (!custom && !this.es.length) {
      this.delay -= dt
      if (this.delay <= 0) {
        if (this.wave >= this.waves) this.award()
        else {
          this.waveIn()
          this.delay = 1.09
        }
      }
    }
  }
}
