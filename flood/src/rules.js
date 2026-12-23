import { caravans, stopAt, deliver } from './wells.js'
import { reclaim, survey } from './polders.js'
import { idx, W, H, N, clamp } from './maps.js'
const { abs, round, min, max, hypot, sin } = Math
export const dist = (a, b) => hypot((a % W) - (b % W), ((a / W) | 0) - ((b / W) | 0))
export const near = (s, i) => s.marks.find((m) => dist(i, m.i) <= 3)
function offset(s, x, d = 0) {
  return idx(x, round(s.m.river(x)) + d)
}
export function land(s, x, y, h, base, d) {
  switch (s.level) {
    case 11: {
      if (x > 49) h = base + clamp((d - 2.7) * 1.4, 0, 4.2)
      if (d > 6 && y < 13) h += 1.98
      break
    }
    case 10: {
      if (d > 5) h += 1.3
      if (x > 20 && x < 56 && d < 10)
        h = base + clamp((d - 2.5) * 0.4, 0, 2) + sin(x * 0.38 + y * 0.81) * 0.52
      break
    }
    case 9: {
      if (x > 49) h = base + clamp((d - 2.7) * 1.4, 0, 4.2)
      if (d > 6 && x <= 49) h += 1.2
      break
    }
    case 8: {
      if (d > 7 && x > 36) h += 1.1
      break
    }
    case 7: {
      if (d > 7) h += 1
      break
    }
    case 6: {
      if (x < 34) h = base + clamp((d - 5) * 1.37, 0, 6)
      if (x >= 34 && d > 6) h += 1.4
      break
    }
    case 5: {
      if (d > 8 && x > 32) h += 1.3
      break
    }
    case 4: {
      if (x > 10 && x < 56) {
        let q = abs(d - fork(x))
        h =
          base +
          clamp((q - 1.2) * 1.5, 0, 2.85) +
          clamp((q - 3) * 0.4) * (0.44 * sin(x * 0.72) + 0.31 * sin(y * 0.97))
      }
      break
    }
    case 3: {
      h += clamp((d - 5) * 1.14, 0, 4)
      break
    }
    case 2: {
      let center = s.m.river(x),
        fork = clamp((x - 13) / 13) * clamp((60 - x) / 13) * 8
      if (x > 13 && x < 60) {
        let q = abs(abs(y - center) - fork)
        h =
          base +
          clamp((q - 1) * 1.5, 0, 4.3) +
          clamp((q - 3) * 0.6) * (1.4 + sin(x * 0.53 + y * 0.25) + 0.86 * sin(y * 0.71))
        if (x === 24 || x === 25) h = base + 4.4
      }
      break
    }
    case 1:
      if (abs(x - 40) < 6 && y < 11) h += 2.17
      if (d < 5.5 && y < s.m.river(x) + 2.1) h = base + 0.65 + clamp((d - 2) * 2.7, 0, 5.4)
      break
  }
  return h
}
export function setup(s) {
  let { phase: p, level: L } = s
  Object.assign(s, {
    failure: null,
    peak: 0,
    iceSurges: 0,
    surge: 0,
    jam: null,
    marks: [],
    aux: 0,
    bank: 0,
    cargo: 0,
    limit: 0,
    cycle: 0,
  })
  switch (L) {
    case 0:
      if (p === 1) s.marks.push({ i: idx(24, 22), at: 26, fallen: 0 })
      break
    case 11: {
      s.limit = 26 - p * 2
      s.marks = [{ i: offset(s, 54), tide: true }]
      for (let j = -5; j <= 5; j++) s.gate[s.marks[0].i + 64 * j] = -1
      for (let j = 0; j < 2 + Math.floor(p * 0.5); j++) {
        let i = offset(s, 11 + j * 7 + p, -5)
        s.marks.push({ i, at: 16 + j * 17, fallen: 0, after: p >= 3 && j === 0 ? 75 : 0 })
        s.b[i] = (64 - (i % 64)) * 0.052 + 4.8
      }
      break
    }
    case 10: {
      s.cargo = 0
      break
    }
    case 9: {
      s.limit = 25 - p * 2
      s.marks = [{ i: offset(s, 54) }]
      for (let j = -5; j <= 5; j++) s.gate[s.marks[0].i + 64 * j] = -1
      break
    }
    case 8: {
      s.limit = round(s.wave[0] * (0.68 - p * 0.045))
      for (let j = 0; j <= p; j++) {
        let q = s.pond + 4 * W + j - 2
        s.b[q] = 2.9
        s.delta[q] = 0
        s.marks.push({ i: q, leak: 1 })
      }
      caravans(s)
      break
    }
    case 7: {
      for (let j = 0; j < 4 + p; j++) {
        let x = 11 + ((j * 13 + p * 6) % 44)
        s.marks.push({
          i: offset(s, x, (j % 2 ? 1 : -1) * (6 + (j % 3))),
          at: p >= 2 ? 12 + Math.floor(j / 2) * 23 + (j % 2) * 3 : 9 + j * (16 - p),
          state: 0,
        })
      }
      break
    }
    case 6: {
      let x = 27 + p
      s.limit = round(s.wave[0] * (0.78 - p * 0.047))
      s.quake = p >= 2 ? 20 + (p - 2) * 3 : 0
      s.late = 0
      s.marks = [{ i: offset(s, x - 4) }, { i: offset(s, x) }]
      for (let j = 0; j < N; j++) {
        let u = j % W,
          y = (j / W) | 0
        if (u < x && abs(y - s.m.river(u)) <= 6) s.w[j] = max(0, 5.62 - s.b[j])
        if (u >= x && u < x + 2 && abs(y - s.m.river(u)) < 9) {
          s.b[j] = 7.8
          s.delta[j] = 0
          s.w[j] = 0
        }
      }
      s.aux = s.w[s.marks[0].i]
      break
    }
    case 5: {
      s.marks = [{ i: s.pond }]
      s.flushed = p < 2
      s.rinse = s.sourceDepth = s.rate = 0
      s.intake = -1
      s.pump = false
      s.salt[s.pond] = 100
      break
    }
    case 4: {
      s.limit = 0.16 + p * 0.037
      // Two trading piers. The skipper sets the next leg's draft.
      s.stop = 13 + p
      s.calls = 0
      s.lane = 1
      s.marks = [{ i: route(s, 0) }]
      if (p >= 2) s.jam = { at: 18 + p * 2, n: 34 + p, done: false }
      for (let x of [17 + p * 2, 32 + p * 3, 51 - p])
        for (let j of [-1, 1]) {
          let i = route(s, x - 5, j)
          s.b[i] += j === 1 ? 3.255 : 1.96
          s.delta[i] = 0
        }
      break
    }
    case 3: {
      s.ice.fill(0)
      s.lastBreak = -99
      for (let j = 0; j < 3 + p; j++)
        s.marks.push({ i: offset(s, 53 - j * 7), at: j < 3 ? 0 : 13 * (j - 2), state: 0 })
      for (let m of s.marks) if (!m.at) freeze(s, m)
      if (p >= 2) s.marks[p - 2].again = 36 + p * 6
      if (p === 4) s.marks[0].again = 81
      break
    }
    case 2: {
      s.fishStart = [0, 32, 44, 0, 51][p]
      s.passage = 0
      for (let j of [-1, 1]) {
        let i = offset(s, 36, 8 * j),
          weight = 1 + ((p % 3 === 1 && j === 1) || (p % 3 === 2 && j === -1) ? 0.65 : 0)
        s.marks.push({
          i,
          weight,
          val: 0,
          closed: false,
          cap: s.target + [4, 6, 9, 7, 5][p],
        })
        if (p) {
          let x = 26 + p,
            channel = round(s.m.river(x)) + 8 * j
          for (let y = channel - 3; y <= channel + 3; y++) s.b[idx(x, y)] += p === 4 ? 3.3 : 2.5
        }
      }
      break
    }
    case 1:
      if (p) reclaim(s)
      for (let j = 0; j < 3 + p; j++) {
        let x = 9 + j * 7 + p,
          i = offset(s, x, -4)
        let after = j === 0 || (p >= 2 && j % 3 === p % 3)
        s.marks.push({
          i,
          at: 12 + j * (11 - p) + p,
          fallen: 0,
          after: after ? (j === 0 ? 31 + p * 3 : 55 + j * 5) : 0,
        })
      }
      break
  }
}
export function allowed(s, i) {
  switch (s.level) {
    case 11: {
      return !!near(s, i)
      break
    }
    case 10: {
      return (
        s.marks.some((m) => m.full && m.i === i) ||
        ((s.phase < 2 || s.marks.length < 5) && !s.marks.some((m) => dist(m.i, i) < 3))
      )
      break
    }
    case 9: {
      return !!near(s, i)
      break
    }
    case 8: {
      if (s.time >= s.limit) return !!stopAt(s, i)
      return (
        s.w[i] > 0.08 &&
        s.time < s.limit &&
        s.marks.filter((m) => m.pipe && !m.blocked).length < 3 &&
        !s.marks.some((m) => m.i === i)
      )
      break
    }
    case 7: {
      return near(s, i)?.state === 1 ? s.cargo > 0 : s.w[i] >= 0.4 && s.cargo <= 2
      break
    }
    case 6: {
      return i % 64 > 2
      break
    }
    case 5: {
      return !!near(s, i) || s.w[i] > 0.08
      break
    }
    case 4: {
      return !!near(s, i) && s.gain < s.target
      break
    }
    case 3: {
      return near(s, i)?.state === 1
      break
    }
    case 2: {
      return i % 64 < 60
      break
    }
    case 1:
      return !!near(s, i)
  }
  return false
}
export function special(s, i) {
  let m = near(s, i)
  switch (s.level) {
    case 11: {
      if (m.tide) {
        let k = s.gate[m.i] === 1 ? -1 : 1
        for (let j = -5; j <= 5; j++) s.gate[m.i + 64 * j] = k
      } else {
        s.b[m.i] += 3.2
        s.wall[m.i] = 6
        s.delta[m.i] += 3.2
      }
      break
    }
    case 10: {
      let used = s.marks.find((m) => m.i === i && m.full)
      if (used) {
        used.val = 0
        used.full = false
      } else s.marks.push({ i, val: 0 })
      break
    }
    case 9: {
      let k = s.gate[m.i] === 1 ? -1 : 1
      for (let j = -5; j <= 5; j++) s.gate[m.i + 64 * j] = k
      break
    }
    case 8: {
      if (s.time >= s.limit) deliver(s, stopAt(s, i))
      else s.marks.push({ i, pipe: 1 })
      break
    }
    case 7: {
      if (m?.state === 1) {
        s.cargo--
        s.w[m.i] += 0.2
        m.state = 2
        s.gain++
      } else {
        s.cargo += 2
        s.w[i] -= 0.4
      }
      break
    }
    case 6: {
      for (let j of [i, i + 1, i - 1, i + 64, i - 64]) {
        s.b[j] -= 3.25
        s.delta[j] -= 3.25
      }
      break
    }
    case 5: {
      if (m) {
        s.pump = !s.pump
        s.intake = -1
      } else {
        s.pump = false
        s.intake = i
        s.sourceDepth = s.w[i]
        s.rate = 0
      }
      break
    }
    case 4: {
      if (s.status === 'plan') {
        s.lane *= -1
      } else if (s.gain === s.stop) {
        // Paid tow at a pier is a lighter: transship instead of hauling.
        s.limit = Math.max(0.06, s.limit - 0.095)
        depart(s)
      } else s.gain++
      m.i = route(s, s.gain)
      break
    }
    case 3: {
      for (let j = -3; j <= 3; j++) {
        let q = m.i + j * 64
        s.b[q] -= s.ice[q]
        s.w[q] += 0.8
        s.ice[q] = 0
      }
      // Releasing ice into a jam sends the surge around its north end.
      let blocked = s.marks.find((z) => z.state === 1 && z.i % 64 > m.i % 64)
      if (blocked) {
        for (let j = -2; j <= 2; j++) s.w[blocked.i - 4 * W + j] += 2.8
        s.iceSurges = (s.iceSurges || 0) + 1
      }
      if (s.time - s.lastBreak < 8) s.hp = max(0, s.hp - 24)
      s.lastBreak = s.time
      m.state = 2
      break
    }
    case 2: {
      if (m && m.cap) {
        m.closed = !m.closed
        break
      }
      for (let j = 0; j < 3; j++) {
        s.b[i + j] += 1.4
        s.delta[i + j] += 1.4
        s.wall[i + j] = 3
      }
      break
    }
    case 1:
      s.b[m.i] += 2.8
      s.wall[m.i] = 6
      s.delta[m.i] += 2.8
      break
  }
}
export function event(s) {
  let { time: t, phase: p, level: L, w, b, marks } = s
  switch (L) {
    case 0: {
      let m = marks[0]
      if (p === 1 && m && t === m.at) {
        m.fallen = 1
        // A landslide fills the excavated part of the slope. Stone-lined
        // cuts shed the slide. Reopening consumes the player's labor.
        for (let i = m.i - 3; i <= m.i + 3; i++) {
          if (s.delta[i] < 0 && s.wall[i] < 4) {
            b[i] -= s.delta[i]
            s.delta[i] = 0
          }
        }
      }
      break
    }
    case 11: {
      let ok = true
      for (let m of marks.slice(1)) {
        if (!m.fallen && t === m.at) {
          m.fallen = 1
          b[m.i] -= 3.4
        }
        if (m.after && t === m.after) {
          b[m.i] = min(b[m.i], (64 - (m.i % W)) * 0.052 + 1.13)
          s.delta[m.i] = s.wall[m.i] = s.gate[m.i] = 0
          m.fallen = 2
        }
        if (w[m.i] > 0.35) ok = false
      }
      if (ok) s.bank += 0.125
      if ((s.gate[marks[0].i] === 1) === high(s, t)) s.aux += 0.125
      s.cargo += min(0.08, w[s.pond] * 0.09)
      s.gain = min(s.bank / s.wave[0], s.aux / s.wave[0], s.cargo / (4 + p * 2)) * 100
      break
    }
    case 10: {
      for (let m of marks) {
        if (m.full) continue
        let q = m.i
        for (let i of [q, q - 1, q + 1, q - 64, q + 64]) {
          let a = min(s.mud[i] * 0.11, p >= 2 ? max(0, 3.5 - m.val) : Infinity)
          s.mud[i] -= a
          b[i] += a
          s.gain += a
          m.val += a
          if (p >= 2 && m.val >= 3.5) m.full = true
        }
      }
      break
    }
    case 9: {
      let tide = high(s, t),
        i = marks[0].i
      if (p >= 2 && t === s.limit * 2) {
        for (let j = -4; j <= 4; j++) {
          let q = i + j * 64
          if (s.delta[q] > -1) {
            b[q] += 2.65
            s.delta[q] = 2.65
          }
        }
      }
      let flow = 0,
        sealed = 0
      for (let j = -4; j <= 4; j++) {
        flow += s.qx[i + 64 * j]
        if (s.gate[i + 64 * j] === 1 || s.delta[i + 64 * j] > 2) sealed++
      }
      s.aux = flow
      if (tide ? sealed >= 7 || (flow < 0.005 && flow > -0.005) : sealed < 4 && flow > 0) s.gain += 0.125
      break
    }
    case 8: {
      if (p >= 2 && t === Math.floor(s.limit / 2)) {
        for (let m of marks) if (m.pipe && s.wall[m.i] < 4) m.blocked = true
      }
      for (let m of marks) {
        if (m.load && !m.paid && s.tick + 1 >= m.due * 8) s.failure = 'thirst'
        if (m.pipe && !m.blocked && t < s.limit) {
          let d = min(0.097, w[m.i] * 0.43)
          w[m.i] -= d
          w[s.pond] += d
        }
        if (m.leak && s.delta[m.i] < 1 && s.gate[m.i] !== 1) w[s.pond] *= 0.86
      }
      if (t >= s.limit) {
        // Shallow, unlined reaches lose water to the exposed bed.
        const px = s.pond % W,
          py = s.pond >> 6
        for (let i = 0; i < N; i++)
          if (w[i]) {
            const lined = abs((i % W) - px) <= 4 && abs((i >> 6) - py) <= 4
            w[i] = max(0, w[i] - (lined ? 0.00172 : 0.0048))
          }
      }
      s.gain = w[s.pond]
      break
    }
    case 7: {
      for (let m of marks) {
        if (!m.state && t >= m.at) m.state = 1
        if (m.state === 1) {
          if (w[m.i] > 0.09) {
            m.state = 2
            s.gain++
          } else if (t > m.at + 12) {
            m.state = 3
            s.hp = max(0, s.hp - 27)
            s.failure = 'fire'
          }
        }
      }
      break
    }
    case 6: {
      if (s.quake && t === s.quake) {
        // A second slide buries the cuts. Water stays on the grid.
        for (let y = -8; y <= 8; y++)
          for (let col = 0; col < 2; col++) {
            const q = marks[1].i + 64 * y + col
            b[q] = 7.8
            s.delta[q] = s.wall[q] = s.gate[q] = 0
          }
      }
      if (t <= s.limit) {
        let released = 0
        for (let y = -6; y <= 6; y++) released += max(0, s.qx[marks[1].i + y * 64 + 1])
        s.gain += released * 0.01
        if (s.quake && t > s.quake) s.late += released * 0.01
        s.surge = released
        if (p >= 2 && released > 0.61) s.hp = max(0, s.hp - (released - 0.61) * 8)
      }
      if (t === s.limit) {
        if (s.quake && s.late < 0.65) s.failure = 'buried'
        else if (s.gain < s.target) s.hp = 0
        for (let j = -4; j <= 4; j++)
          for (let k = 0; k <= 1; k++) {
            let q = marks[1].i + j * 64 + k
            b[q] = min(b[q], 2)
          }
      }
      break
    }
    case 5: {
      let k = s.pond
      if (p >= 2 && t === 38) {
        s.intake = -1
        s.salt[k] = min(100, s.salt[k] + 8)
      }
      // Draw off the first brine before using the new water.
      if (p >= 2 && t >= 38 && w[k] <= 0.18) s.flushed = true
      if (s.intake >= 0) {
        s.sourceDepth = w[s.intake]
        let d = min(w[s.intake] * 0.42, 0.14 * head(s, s.intake))
        s.rate = d * 8
        w[s.intake] -= d
        w[k] += d
      }
      if (p >= 3 && t === s.wave[0] - 12) {
        w[k] += 2.6
        s.pump = false
        s.intake = -1
      }
      if (p >= 2 && s.flushed && t >= 38 && !s.pump) s.rinse += min(0.125, w[k] * 0.3)
      if (p >= 2 && s.tick + 1 === (s.wave[0] - 13) * 8 && s.rinse < 12 + 3 * p) s.failure = 'brine'
      if (s.pump) for (let j = -3; j <= 3; j++) for (let l = -3; l <= 3; l++) w[k + j * 64 + l] *= 0.92
      s.salt[k] = max(0, s.salt[k] - min(0.15, w[k] * 0.44))
      s.aux = 100 - s.salt[k]
      s.gain = w[k] > 0.18 ? 0 : s.aux
      break
    }
    case 4: {
      if (s.jam && !s.jam.done && t === s.jam.at) {
        let i = route(s, s.jam.n)
        if (s.wall[i] < 4) {
          s.b[i] += 3.2
          s.delta[i] = 0
        }
        s.jam.done = true
      }
      if (s.tick % 10 === 0 && s.gain < s.target && s.gain !== s.stop) {
        let i = route(s, s.gain + 1)
        if (w[i] >= s.limit) {
          s.gain++
          marks[0].i = i
        }
      }
      break
    }
    case 3: {
      for (let m of marks) {
        if (!m.state && t >= m.at) freeze(s, m)
        if (m.again && t === m.again) {
          if (m.state === 3) s.gain--
          if (m.state !== 1) freeze(s, m)
          m.again = 0
        }
        if (m.state === 2 && w[m.i] > 0.18 && s.vx[m.i] > 0.006) {
          m.state = 3
          s.gain++
        }
      }
      break
    }
    case 2: {
      for (let m of marks) {
        if (!m.closed) m.val += min(0.075, w[m.i] * 0.086) / m.weight
        // An overtopped receiving cistern ruins the harvest.
        if (m.cap && m.val > m.cap) {
          m.lost = true
          s.failure = 'overflow'
        }
      }
      if (s.fishStart && t >= s.fishStart && t < s.fishStart + 24 && marks.every((m) => m.closed))
        s.passage += 0.125
      if (s.fishStart && t >= s.fishStart + 24 && s.passage < 6) s.failure = 'fish'
      s.gain = marks.some((m) => m.lost) ? 0 : min(...marks.map((m) => m.val))
      s.aux = marks[0].val
      s.bank = marks[1].val
      break
    }
    case 1:
      if (p && s.west != null) survey(s)
      let safe = true
      for (let m of marks) {
        if (!m.fallen && t === m.at) {
          b[m.i] -= 3.04
          m.fallen = 1
        }
        if (m.after && t === m.after) {
          // A second slip takes the whole crest. Tall prebuilt walls
          // collapse with it, leaving a cut through the old levee.
          b[m.i] = min(b[m.i], (64 - (m.i % W)) * 0.052 + 2.25)
          s.delta[m.i] = s.wall[m.i] = s.gate[m.i] = 0
          m.fallen = 2
        }
        if (w[m.i] > 0.55) safe = false
      }
      if (safe) s.gain += 0.125
      break
  }
}
function freeze(s, m) {
  m.state = 1
  for (let j = -3; j <= 3; j++) {
    let q = m.i + j * 64
    s.ice[q] = 3
    s.b[q] += 3
  }
}
function fork(x) {
  return min(clamp((x - 10) * 0.65, 0, 7), clamp((56 - x) * 0.65, 0, 7))
}
export function head(s, i) {
  return clamp(1.58 - dist(s.pond, i) / 33, 0.08, 1)
}
export function depart(s) {
  s.stop = ++s.calls === 1 ? 32 + s.phase : -1
}
export function route(s, n, lane = s.lane) {
  let x = 5 + n
  return idx(x, round(s.m.river(x) + lane * fork(x)))
}
export const high = (s, t) => Math.floor(t / s.limit) % 2 === 1
export function tide(s) {
  if (!high(s, s.time)) return
  for (let j = -4; j <= 4; j++) {
    let i = offset(s, 63, j)
    s.w[i] = max(s.w[i], 3.1 + s.phase * 0.26 - s.b[i])
  }
}
