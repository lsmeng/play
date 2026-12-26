import { stopAt } from './wells.js'
import { feed, stage, drink, carve } from './opening.js'
import { record, inspect, offer } from './orders.js'
import { setup, event, special, allowed, tide, dist, depart } from './rules.js'
import { W, H, N, Hz, stages, clamp, idx, terrain } from './maps.js'
export const arrays = 'b w qx qy mud wet wall gate delta vx vy salt ice'.split(' ')

export class Sim {
  constructor(level = 0, mode = 0, proto = 3) {
    Object.assign(this, {
      level,
      mode,
      proto,
      phase: 0,
      tick: 0,
      status: 'plan',
      work: stages[level].budget,
      earth: 12,
      hp: 100,
      gain: 0,
      lost: 0,
      cut: 0,
      fill: 0,
      scour: 0,
      silt: 0,
      actions: 0,
      events: [],
      trace: [],
      crew: -1,
      dest: -1,
      arrival: 0,
      deeds: 0,
      order: null,
    })
    for (let a of arrays) this[a] = new Float32Array(N)
    terrain(this)
    if (mode === 2) this.work -= 10
    if (mode === 3) this.date = Math.floor(Date.now() / 86400000)
    setup(this)
  }
  get m() {
    return stages[this.level]
  }
  get wave() {
    if (this.first) return [this.first.T, 1.6, 0]
    return this.m.waves[this.phase]
  }
  get time() {
    return this.tick / Hz
  }
  get target() {
    return this.proto === 1 ? 0 : this.wave[2]
  }
  get upper() {
    if (this.first) return Infinity
    return this.level === 0 && this.phase === 2
      ? this.mode === 1
        ? 23
        : this.mode === 3
          ? 21
          : 19
      : (this.wave[3] ?? Infinity)
  }
  get pond() {
    return idx(...this.m.pool)
  }
  get town() {
    return idx(...this.m.town)
  }
  get power() {
    return this.wave[1] * (this.mode === 1 ? 1.2 : this.mode === 3 ? 1 + (this.date % 11) * 0.014 : 1)
  }
  flow(t) {
    if (this.first) return stage(this.first, t) * 0.36
    if (this.level === 8 && t >= this.limit) return 0
    let a = t / this.wave[0]
    return (
      0.13 +
      this.power * 0.57 * (Math.exp(-(((a - 0.26) * 9) ** 2)) + 0.74 * Math.exp(-(((a - 0.6) * 8) ** 2)))
    )
  }
  start() {
    if (this.status === 'plan' || this.status === 'pause') this.status = 'run'
  }
  freight(i, k) {
    return (
      this.level === 4 &&
      this.status !== 'plan' &&
      k === 1 &&
      this.gain === this.stop &&
      dist(i, this.marks[0].i) <= 3
    )
  }
  escort(i, k) {
    return k === 1 && this.level === 8 && this.time >= this.limit && stopAt(this, i)
  }
  cost(k, i) {
    if (this.first) return 0
    if (this.escort(i, k)) return 0
    if (this.freight(i, k)) return 0
    if (k === 4 && this.level === 10 && this.marks.some((m) => m.full && m.i === i)) return 3
    if (k === 4 && this.level === 8 && this.time >= this.limit) return 0
    if (k === 4 && this.level === 2 && this.marks.some((m) => m.cap && dist(i, m.i) <= 3)) return 0
    return k === 8
      ? 0
      : k === 4
        ? this.level === 4 && this.status === 'plan'
          ? 0
          : this.level === 7 &&
              this.marks.some(
                (m) => m.state === 1 && Math.hypot((m.i % 64) - (i % 64), (m.i >> 6) - (i >> 6)) <= 3,
              )
            ? 0
            : 5
        : k === 2
          ? this.gate[i]
            ? 0
            : 4
          : k === 3
            ? 3
            : 1
  }
  valid(i, k) {
    if (this.proto === 2 && this.status !== 'plan') return false
    if (i < 0 || i >= N || i % W < 1 || i % W >= W - 1 || i < W || i >= N - W || i !== Math.floor(i))
      return false
    if (k === 8) return this.mode === 4 && this.dest === -1 && i !== this.crew
    if (this.mode === 4 && this.crew >= 0 && dist(this.crew, i) > 11) return false
    if (this.escort(i, k)) return !this.detour && this.earth >= 8
    if (this.freight(i, k)) return true
    if (k === 4) return this.work >= this.cost(k, i) && allowed(this, i)
    if (this.first && k === 0) return !this.first.path.includes(i)
    let x = i % W,
      y = (i / W) | 0
    if ([this.m.town, this.m.pool].some(([a, b]) => Math.abs(x - a) <= 1 && Math.abs(y - b) <= 1))
      return false
    return (
      (k === 0
        ? this.delta[i] > -3
        : k === 1
          ? this.delta[i] < 4 && (this.proto < 3 || this.earth > 0)
          : k === 2
            ? this.proto === 3
            : k === 3 && this.proto === 3) && this.work >= this.cost(k, i)
    )
  }
  act(i, k) {
    if (!this.valid(i, k) || !['run', 'plan', 'pause'].includes(this.status)) return false
    if (this.first && k === 0) {
      if (!carve(this, i)) return false
      this.actions++
      return true
    }
    let cost = this.cost(k, i)
    this.work -= cost
    this.actions++
    this.trace.push([this.phase, this.tick, k, i])
    if (this.mode === 4) {
      if (this.crew < 0) this.crew = i
      else if (k === 8) {
        this.dest = i
        this.arrival = this.tick + Math.ceil(dist(this.crew, i) / 1.35)
      }
      if (k === 8) return true
    }
    const camp = this.escort(i, k)
    if (camp) {
      this.earth -= 8
      this.detour = true
      camp.paid = camp.road = true
      return true
    }
    if (this.freight(i, k)) {
      this.work += 7
      this.limit += 0.065
      depart(this)
      return true
    }
    record(this, i, k)
    if (k <= 1) {
      let d = k === 0 ? -1.15 : 1.28
      if (k === 0) {
        this.earth++
        this.cut++
        this.wall[i] = 0
      } else {
        this.earth--
        this.fill++
        this.wall[i] += 1
      }
      this.b[i] += d
      this.delta[i] += d
    } else if (k === 2) this.gate[i] = this.gate[i] === 1 ? -1 : 1
    else if (k === 3) this.wall[i] = 6
    else special(this, i)
    return true
  }
  next(choice = 0) {
    if (this.status !== 'win' || this.phase === this.m.waves.length - 1) return false
    this.events = []
    this.phase++
    this.recalled = false
    this.crew = -1
    this.dest = -1
    this.status = 'plan'
    this.tick = 0
    this.gain = 0
    this.work = Math.min(this.work, 16) + this.m.budget - 14 + (choice === 0 ? 12 : choice === 3 ? 0 : 6)
    this.earth += choice === 1 ? 18 : 4
    this.hp = Math.min(100, this.hp + (choice === 2 ? 70 : 15))
    this.w.set(new Sim(this.level, this.mode).w)
    for (let key of ['qx', 'qy', 'mud', 'vx', 'vy']) this[key].fill(0)
    setup(this)
    this.order = choice === 3 ? offer(this) : null
    return true
  }
  // Immutable queue. Available seals are earned as the campaign advances.
  // No advance payment. A command that is invalid when due simply lapses.
  get seals() {
    return this.level >= 5 ? 3 : this.level >= 2 ? 2 : this.level || this.phase ? 1 : 0
  }
  schedule(frame, i, k) {
    if (
      !['plan', 'pause'].includes(this.status) ||
      !frame ||
      frame.status !== 'run' ||
      frame.tick <= this.tick ||
      frame.phase !== this.phase ||
      frame.level !== this.level ||
      this.events.length >= this.seals ||
      !Number.isInteger(k) ||
      k < 0 ||
      k > 4 ||
      !frame.valid(i, k)
    )
      return false
    this.events = [...this.events, { tick: frame.tick, i, k }].sort((a, b) => a.tick - b.tick)
    return true
  }
  cancel(index) {
    if (!(this.events[index]?.tick > this.tick)) return false
    this.events = this.events.filter((_, j) => j !== index)
    return true
  }
  step() {
    if (this.status !== 'run') return
    let { b, w, qx, qy, gate, mud, wall, wet, vx, vy, m } = this,
      t = this.time
    // Signed face flux carries sediment with donor water. The limiter reserves one quarter per face.
    const input = this.flow(t)
    if (this.level === 9 || this.level === 11) tide(this)
    if (this.first) feed(this)
    for (let y = 0; y < H; y++) {
      let i = y * W
      if (!this.first && Math.abs(y - m.river(0)) < 2.5) {
        w[i] += input
        mud[i] += input * 0.034
      }
    }
    for (let i = 0; i < N; i++) {
      let h = b[i] + w[i] + (gate[i] === 1 ? 4 : 0)
      let x =
        i % W !== W - 1
          ? clamp(
              qx[i] * 0.72 + 0.142 * (h - b[i + 1] - w[i + 1] - (gate[i + 1] === 1 ? 4 : 0)),
              -w[i + 1] * 0.248,
              w[i] * 0.248,
            )
          : 0
      let y =
        i < N - W
          ? clamp(
              qy[i] * 0.72 + 0.142 * (h - b[i + W] - w[i + W] - (gate[i + W] === 1 ? 4 : 0)),
              -w[i + W] * 0.248,
              w[i] * 0.248,
            )
          : 0
      qx[i] = x
      qy[i] = y
    }
    for (let i = 0; i < N; i++) {
      let x = qx[i],
        y = qy[i]
      if (x) {
        let a = x > 0 ? i : i + 1,
          c = x > 0 ? i + 1 : i,
          f = Math.abs(x),
          d = mud[a] * Math.min(1, f / (w[a] + 0.0001))
        mud[a] -= d
        mud[c] += d
        w[a] -= f
        w[c] += f
      }
      if (y) {
        let a = y > 0 ? i : i + W,
          c = y > 0 ? i + W : i,
          f = Math.abs(y),
          d = mud[a] * Math.min(1, f / (w[a] + 0.0001))
        mud[a] -= d
        mud[c] += d
        w[a] -= f
        w[c] += f
      }
      if (i % W === W - 1) {
        w[i] *= 0.68
        mud[i] *= 0.68
      }
      vx[i] = (x + (i % W ? qx[i - 1] : 0)) * 0.5
      vy[i] = (y + (i >= W ? qy[i - W] : 0)) * 0.5
      let v = Math.abs(vx[i]) + Math.abs(vy[i]),
        a = w[i]
      if (a > 0.04) wet[i] = 1
      else if (wet[i]) wet[i] *= 0.995
      if (a > 0.001 || mud[i] > 0.0001) {
        let cap = v * 0.35,
          erode = Math.min(0.008, Math.max(0, cap - mud[i]) * 0.035)
        if (wall[i] && a > 0.08) {
          let loss = (0.001 + v * 0.05) * (wall[i] > 4 ? 0.04 : 1)
          wall[i] = Math.max(0, wall[i] - loss)
          erode = loss
        }
        let d = wall[i] > 4 ? 0 : Math.min(0.01, Math.max(0, mud[i] - cap) * 0.012) - erode
        if (d < 0) this.scour -= d
        else this.silt += d
        b[i] += d
        mud[i] -= d
      }
    }
    this.objectives()
    if (this.hp > 0) inspect(this)
    if (this.hp <= 0 || this.failure) this.status = 'lose'
    this.tick++
    if (this.dest >= 0 && this.tick >= this.arrival) {
      this.crew = this.dest
      this.dest = -1
    }
    if (this.status === 'run' && this.events.some((e) => e.tick === this.tick)) {
      this.events = this.events.map((e) => (e.tick === this.tick ? { ...e, ok: this.act(e.i, e.k) } : e))
    }
    if (this.tick >= this.wave[0] * Hz)
      this.status =
        !this.failure && this.hp > (this.first ? 65 : 0) && this.gain >= this.target && this.gain <= this.upper ? 'win' : 'lose'
  }
  objectives() {
    let p = this.pond,
      c = this.town,
      w = this.w
    if (!this.level) this.gain += Math.min(0.08, w[p] * 0.09)
    if (this.first) drink(this)
    event(this)
    this.peak = Math.max(this.peak, w[c])
    const dry = this.first ? 0.05 : 0.12
    if (w[c] > dry) this.hp = Math.max(0, this.hp - (w[c] - dry) * (this.first ? 8 : 1.6))
  }
}
export function pack(s) {
  const o = {
    ...s,
    events: s.events.slice(),
    jam: s.jam ? { ...s.jam } : null,
    order: s.order ? { ...s.order } : null,
    marks: s.marks.map((m) => ({ ...m })),
    trace: s.trace.map((row) => row.slice()),
  }
  for (let k of arrays) o[k] = Array.from(s[k])
  return o
}
export function revive(o) {
  // The checkpoint can be retried many times. Never share a mark, order,
  // trace or event array between the active wave and that checkpoint.
  let s = Object.assign(new Sim(o.level, o.mode, o.proto), o, {
    trace: o.trace.map((row) => row.slice()),
    marks: o.marks.map((m) => ({ ...m })),
    order: o.order ? { ...o.order } : null,
    jam: o.jam ? { ...o.jam } : null,
    events: o.events.slice(),
  })
  for (let k of arrays) s[k] = Float32Array.from(o[k])
  return s
}
// A two second scrub track stores typed arrays only while the survey is open.
// The live river is advanced by normal steps when the player commits.
function keyframe(trial) {
  let snap = Object.assign(Object.create(Sim.prototype), trial)
  snap.trace = trial.trace.slice()
  snap.marks = trial.marks.map((m) => ({ ...m }))
  if (trial.order) snap.order = { ...trial.order }
  if (trial.jam) snap.jam = { ...trial.jam }
  for (let name of arrays) snap[name] = trial[name].slice()
  return snap
}
export function forecast(s, track = false) {
  let trial = revive(pack(s)),
    flood = s.w.slice(),
    frames = [],
    firstDamage = -1
  if (track) frames.push(keyframe(trial))
  trial.start()
  while (trial.status === 'run') {
    trial.step()
    if (firstDamage < 0 && trial.hp < s.hp) firstDamage = trial.time
    if (track && (!((trial.tick - s.tick) % 16) || trial.status !== 'run')) frames.push(keyframe(trial))
    for (let j = 0; j < N; j++) flood[j] = Math.max(flood[j], trial.w[j])
  }
  return { trial, flood, frames, firstDamage }
}
