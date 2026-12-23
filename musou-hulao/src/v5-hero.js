// Named heroes, v5: the code-built figures (packed by build_v5/hero/pack_hero.py) driven by the game's state.
// Same contract as warrior(): { root, shadow, update(p, t, dy, preview), dispose }; the figure faces +z, so yaw is PI - facing.
import { THREE, T, U, S, clip, mat, mesh, depthMat, shade, finish, sunShade, noise, tex, sst, lerp, clamp01 } from './lib.js'
import { unpack } from './pack5.js'
import { groundY } from './world.js'
const { vec2, vec3, vec4, float, attribute, varying, positionLocal, texture, normalize, dot, cross, mix, uniform, uniformArray, step, max, abs, sin, int, smoothstep, dFdx, dFdy, pow, cameraPosition } = T
const PI = Math.PI,
  FPS = 30
const sets = {}
export function load(name = 'guan') {
  return (sets[name] ??= (async () => {
    const a = 'assets/v5/' + name + '_',
      o = { aniso: S.tier.aniso ?? 8, clamp: true },
      get = (k) => Promise.all(['c', 'n', 'o'].map((q) => tex(a + k + '_' + q + '.webp', { ...o, srgb: q === 'c' })))
    const [p, body, cloth, arm, h, t] = await Promise.all([
      unpack('assets/v5/' + name + '.pack.gz'), get('a'), get('b'), get('w'), tex(a + 'h.webp', o), tex(a + 't.webp', o),
    ])
    const { bones, clips, skin } = p.meta,
      id = Object.fromEntries(bones.map((b, i) => [b.n, i])),
      q = p.anim.attributes.uvq.array,
      rot = new Float32Array(q.length)
    for (let i = 0; i < q.length; i++) rot[i] = (q[i] / 65535) * 2 - 1
    // no bone is turned at rest, so the inverse bind is a plain shift
    const rest = bones.map((b) => [...b.t])
    bones.forEach((b, i) => b.p >= 0 && b.t.forEach((v, k) => (rest[i][k] = v + rest[b.p][k])))
    return (sets[name].kit = { name, p, body, cloth, arm, h, t, bones, clips, skin, id, rot, hip: p.move.attributes.position.array, grip: p.move.attributes.grip.array, rest })
  })())
}
// ------------------------------------------------------------------ clips
class Pose {
  constructor(n) {
    this.q = new Float32Array(n * 4)
    this.m = new Float32Array(6)
  }
  sample(A, name, t) {
    const c = A.clips[name],
      F = c.n - 1,
      n = A.skin * 4,
      { q, m } = this
    let f = t * FPS
    f = c.loop ? ((f % F) + F) % F : Math.max(0, Math.min(F, f))
    const i = Math.min(F - 1, f | 0),
      u = f - i,
      a = (c.at + i) * n,
      b = a + n,
      R = A.rot
    for (let k = 0; k < n; k += 4) {
      const s = R[a + k] * R[b + k] + R[a + k + 1] * R[b + k + 1] + R[a + k + 2] * R[b + k + 2] + R[a + k + 3] * R[b + k + 3] < 0 ? -u : u
      const x = R[a + k] * (1 - u) + R[b + k] * s,
        y = R[a + k + 1] * (1 - u) + R[b + k + 1] * s,
        z = R[a + k + 2] * (1 - u) + R[b + k + 2] * s,
        w = R[a + k + 3] * (1 - u) + R[b + k + 3] * s,
        l = 1 / Math.sqrt(x * x + y * y + z * z + w * w)
      q[k] = x * l
      q[k + 1] = y * l
      q[k + 2] = z * l
      q[k + 3] = w * l
    }
    const g = (c.at + i) * 3
    for (let k = 0; k < 3; k++) {
      m[k] = lerp(A.hip[g + k], A.hip[g + 3 + k], u)
      m[k + 3] = lerp(A.grip[g + k], A.grip[g + 3 + k], u)
    }
    return this
  }
  // this = this towards b by w
  blend(b, w) {
    if (w <= 0) return this
    const q = this.q,
      r = b.q
    for (let k = 0; k < q.length; k += 4) {
      const s = q[k] * r[k] + q[k + 1] * r[k + 1] + q[k + 2] * r[k + 2] + q[k + 3] * r[k + 3] < 0 ? -w : w
      const x = q[k] * (1 - w) + r[k] * s,
        y = q[k + 1] * (1 - w) + r[k + 1] * s,
        z = q[k + 2] * (1 - w) + r[k + 2] * s,
        o = q[k + 3] * (1 - w) + r[k + 3] * s,
        l = 1 / Math.sqrt(x * x + y * y + z * z + o * o)
      q[k] = x * l
      q[k + 1] = y * l
      q[k + 2] = z * l
      q[k + 3] = o * l
    }
    for (let k = 0; k < 6; k++) this.m[k] = lerp(this.m[k], b.m[k], w)
    return this
  }
  copy(b) {
    this.q.set(b.q)
    this.m.set(b.m)
    return this
  }
  // turn one bone further, in its parent's frame
  turn(i, x, y, z) {
    const e = hold.setFromEuler(euler.set(x, y, z)),
      a = more.fromArray(this.q, i * 4).premultiply(e)
    a.toArray(this.q, i * 4)
  }
}
const hold = new THREE.Quaternion(),
  more = new THREE.Quaternion(),
  euler = new THREE.Euler()
// ------------------------------------------------------------------ materials
function skinned(B) {
  const wi = attribute('wi', 'vec4').mul(255).add(0.5).floor().toVar(),
    wb = attribute('wb', 'vec4')
  const row = (k) => {
    let r = vec4(0)
    for (const c of ['x', 'y', 'z', 'w']) r = r.add(B.element(int(wi[c].mul(3).add(k))).mul(wb[c]))
    return r.toVar()
  }
  const r = [row(0), row(1), row(2)],
    n = attribute('normal', 'vec4').xyz,
    p = vec4(positionLocal, 1)
  return { p: vec3(dot(r[0], p), dot(r[1], p), dot(r[2], p)), n: vec3(dot(r[0].xyz, n), dot(r[1].xyz, n), dot(r[2].xyz, n)) }
}
// tangent frame from the screen; glTF maps have v running down
const bump = (p, uv, n, m) => {
  const px = dFdx(p),
    py = dFdy(p),
    ux = dFdx(uv),
    uy = dFdy(uv),
    a = cross(py, n),
    b = cross(n, px)
  const t = a.mul(ux.x).add(b.mul(uy.x)),
    bt = a.mul(ux.y).add(b.mul(uy.y)),
    k = max(dot(t, t), dot(bt, bt)).max(1e-12).inverseSqrt()
  return normalize(t.mul(k.mul(m.x)).sub(bt.mul(k.mul(m.y))).add(n.mul(m.z)))
}
// the normal turned to the side we are looking at, whatever way the triangle was wound
const facing = (w, n0) => {
  const n = normalize(n0),
    g = cross(dFdx(w), dFdy(w))
  return n.mul(step(0, dot(n, g)).mul(2).sub(1))
}
// the hero must read against the dusk: a little light from the lens and a warm edge
const lift = (a, n, v, k) => {
  const nv = max(dot(n, v), 0)
  return a.mul(nv.mul(0.16).add(0.05)).add(a.mul(0.7).add(0.018).mul(pow(float(1).sub(nv).max(0), 3)).mul(vec3(1, 0.68, 0.42)).mul(0.72)).mul(k)
}
function materials(A, B, fill) {
  const two = { side: THREE.DoubleSide }
  const plate = ([c, m, o], kind) => {
    const s = skinned(B),
      w = varying(s.p),
      n0 = varying(s.n),
      uv = varying(attribute('uv', 'vec2'))
    return mat(clip(s.p), () => {
      const a0 = texture(c, uv).rgb,
        x = texture(m, uv).rgb.mul(2).sub(1),
        k = texture(o, uv).rgb,
        ng = facing(w, n0).toVar(),
        n = bump(w, uv, ng, vec3(x.xy, abs(x.z).max(0.3))).toVar(),
        v = normalize(cameraPosition.sub(w))
      let a = a0,
        r = k.y,
        metal = k.z,
        ao = k.x,
        extra = vec3(0)
      const sh = sunShade(w, ng, { taps: 4, push: 0.03 }).toVar()
      if (kind === 'body') {
        // skin is the only thing this pink that is not metal: light bleeds through it
        const flesh = smoothstep(0.24, 0.42, a0.r).mul(smoothstep(0.25, 0.08, k.z)).mul(smoothstep(1.25, 1.6, a0.r.div(a0.g.add(0.02))))
        const wrap = max(dot(n, U.sun).add(0.35).div(1.35), 0)
        extra = U.sunCol.mul(sh.mul(0.7).add(0.3)).mul(a0).mul(vec3(0.075, 0.03, 0.018)).mul(wrap.mul(wrap)).mul(flesh)
        r = mix(r, r.mul(0.92), flesh)
        a = mix(a0, mix(a0, vec3(1.12, 0.95, 0.84).mul(dot(a0, vec3(0.2126, 0.7152, 0.0722))), 0.34).mul(0.86), flesh)
        ao = mix(ao, ao.mul(0.75).add(0.25), flesh)
      } else if (kind === 'cloth') {
        ao = ao.mul(0.62).add(0.38)
        const nv = max(dot(n, v), 0)
        extra = a0.mul(pow(float(1).sub(nv).max(0), 4)).mul(0.25) // silk sheen
      }
      const lit = shade({ p: w, n, a, r, m: metal, ao, sh, spec: kind === 'cloth' ? 0.55 : 1, trans: kind === 'cloth' ? float(0.12) : null })
      return finish(lit.add(extra).add(lift(a, n, v, fill).mul(ao)), w)
    }, two)
  }
  const strand = (map, col, cut, gloss, wisp = 1) => {
    const s = skinned(B),
      w = varying(s.p),
      n0 = varying(s.n),
      uv = varying(attribute('uv', 'vec2'))
    return mat(clip(s.p), () => {
      const h = texture(map, uv).rgb
      T.Discard(h.y.lessThan(cut))
      const ng = facing(w, n0).toVar(),
        v = normalize(cameraPosition.sub(w)),
        n = normalize(ng.add(v.mul(0.2)))
      const a = vec3(...col).mul(pow(h.x, wisp).mul(2.2).add(0.15))
      const lit = shade({ p: w, n, a, r: float(gloss), sh: sunShade(w, ng, { taps: 4, push: 0.03 }), trans: float(0.25), spec: 0.6 })
      return finish(lit.add(lift(a, n, v, fill)), w)
    }, two)
  }
  const cast = (map, cut) => {
    const s = skinned(B),
      uv = varying(attribute('uv', 'vec2'))
    return map ? mat(clip(s.p), () => {
      T.Discard(texture(map, uv).y.lessThan(cut))
      return vec4(0)
    }, two) : depthMat(clip(s.p))
  }
  return {
    a: plate(A.body, 'body'), b: plate(A.cloth, 'cloth'), w: plate(A.arm, 'arm'),
    h: strand(A.h, [0.013, 0.0115, 0.011], 0.4, 0.5), t: strand(A.t, [0.1, 0.011, 0.009], 0.42, 0.8, 2.2),
    solid: cast(), hc: cast(A.h, 0.4), tc: cast(A.t, 0.42),
  }
}
// ------------------------------------------------------------------ one figure
const REACH = 0.42 // game.js lands every blow at 42% of the attack
export function hero(name = 'guan', o = {}) {
  const A = sets[name]?.kit
  if (!A) throw new Error('v5-hero: await load() first')
  const n = A.bones.length,
    I = A.id,
    size = o.scale ?? 1.13,
    rows = Array.from({ length: n * 3 }, () => new THREE.Vector4()),
    B = uniformArray(rows, 'vec4'),
    fill = uniform(o.fill ?? 2.6),
    M = materials(A, B, fill),
    root = new THREE.Group(),
    shadow = new THREE.Group(),
    P = A.p
  root.name = name
  root.rotation.order = 'YXZ'
  root.scale.setScalar(size)
  const near = o.lod ?? (S.tier.name === 'phone' ? 1 : 0)
  const lod = new THREE.LOD()
  for (const [l, d] of near ? [[1, 0], [2, 26]] : [[0, 0], [1, 15], [2, 44]]) {
    const g = new THREE.Group()
    g.add(mesh(P['a' + l], M.a, 1), mesh(P['b' + l], M.b, 1), mesh(P['h' + l], M.h, 2))
    lod.addLevel(g, d)
  }
  root.add(lod, mesh(P.w, M.w, 1))
  if (P.t) root.add(mesh(P.t, M.t, 2))
  shadow.add(mesh(P['a' + near], M.solid), mesh(P['b' + near], M.solid), mesh(P['h' + near], M.hc), mesh(P.w, M.solid))
  if (P.t) shadow.add(mesh(P.t, M.tc))
  const K = A.bones.map(() => new THREE.Matrix4()),
    L = new THREE.Matrix4(),
    s = new THREE.Vector3(),
    one = new THREE.Vector3(1, 1, 1),
    q = new THREE.Quaternion(),
    W = new THREE.Matrix4()
  const now = new Pose(A.skin),
    old = new Pose(A.skin),
    tmp = new Pose(A.skin)
  // three-joint tassel: points on springs, in world space
  const cord = [0, 1, 2].map(() => ({ x: new THREE.Vector3(), v: new THREE.Vector3() })),
    axis = new THREE.Vector3(),
    pin = new THREE.Vector3(),
    seg = new THREE.Vector3(),
    turn = new THREE.Quaternion(),
    base = new THREE.Quaternion()
  let hung = false
  const st = { mode: '', age: 0, fade: 0, span: 0.1, v: 0, foot: 0, yaw: 0, turn: 0, strike: null, stamp: 0, last: null, dying: 0 }
  const enter = (mode, span) => {
    if (st.mode === mode) return
    if (st.mode) old.copy(now)
    st.fade = st.mode ? 0 : span
    st.mode = mode
    st.span = span
    st.age = 0
  }
  // clip time for progress u: the wind-up runs into the blow, then the weapon carries on
  const time = (c, u, lead, tail, back) => {
    const h = A.clips[c].hit,
      k = u < REACH ? -lead * (1 - u / REACH) : tail * ((u - REACH) / (1 - REACH)) ** 0.8
    return back ? h - k : h + k
  }
  const cut = (p, a) => {
    if (p.ride) return { c: 'ride_slash', lead: a.heavy ? 0.3 : 0.22, tail: a.heavy ? 0.42 : 0.3, back: a.dir < 0 }
    const c = a.chain || 0
    if (!a.heavy) return [{ c: 'sweep', lead: 0.2, tail: 0.3 }, { c: 'sweep', lead: 0.3, tail: 0.24, back: true }, { c: 'uppercut', lead: 0.2, tail: 0.34 }][c % 3]
    return [{ c: 'uppercut', lead: 0.28, tail: 0.42 }, { c: 'chop', lead: 0.26, tail: 0.4 }, { c: 'sweep', lead: 0.26, tail: 0.4, spin: 1 }, { c: 'chop', lead: 0.32, tail: 0.45, spin: 1 }][c % 4]
  }
  const kit = { root, shadow, st, pose: now, seat: null, fill }
  kit.update = (p, t, dy = 0, preview = false) => {
    const dt = st.last == null ? 0 : Math.max(0, Math.min(0.1, t - st.last))
    st.last = t
    st.age += dt
    st.fade += dt
    const speed = Math.max(0, p.move || 0)
    st.v = lerp(st.v, speed, 1 - Math.exp(-dt * (speed > st.v ? 11 : 9)))
    st.foot += (dt * st.v) / (2.45 * size * (1 + 0.12 * sst(5, 9, st.v)))
    const a = p.attack
    let yaw = 0,
      sink = 0,
      lean = 0
    if (a && a !== st.now) {
      st.now = a
      st.strike = cut(p, a)
      st.stamp++
      enter('cut' + st.stamp, a.heavy ? 0.09 : 0.065)
    }
    if (!a) st.now = null
    const windup = p.wind > 0 || p.slam > 0
    // ---------------------------------------------------------------- what to play
    if (p.fall > 0) {
      enter('fall', 0.12)
      now.sample(A, 'death', Math.min(2.55, 0.05 + st.age * 2.35))
    } else if (kit.show) {
      now.sample(A, ...kit.show)
    } else if (preview) {
      enter('idle', 0.4)
      now.sample(A, 'idle', t)
    } else if (p.skill > 0 && !p.ride) {
      // whirlwind: coil, three turns with the blade out, then one great chop
      const full = p.skill > 1.53 || st.long ? 2.02 : 1.52
      st.long = full > 2 && p.skill > 0.05
      const u = full - p.skill,
        end = full - 0.42
      enter('ult', 0.1)
      if (u < 0.16) now.sample(A, 'charge', 0.35 + u * 3)
      else if (u < end) {
        now.sample(A, 'sweep', 0.57 + 0.1 * sst(0.16, end, u))
        now.blend(tmp.sample(A, 'charge', 0.8), 1 - sst(0.16, 0.26, u))
      } else {
        now.sample(A, 'chop', 0.4 + (u - end) * 1.05)
        now.blend(tmp.sample(A, 'sweep', 0.67), 1 - sst(0, 0.1, u - end))
      }
      const turns = Math.round((end - 0.16) / 0.3)
      yaw = turns * 2 * PI * (0.35 * clamp01((u - 0.16) / (end - 0.16)) + 0.65 * sst(0.16, end, u))
      sink = 0.05 * sst(0.1, 0.3, u) * (1 - sst(end, end + 0.1, u))
    } else if (a) {
      const k = st.strike,
        u = clamp01(a.age / a.duration)
      now.sample(A, k.c, time(k.c, u, k.lead, k.tail, k.back))
      if (k.spin) yaw = 2 * PI * sst(0, REACH, u)
      st.end = [k, 1]
    } else if (windup) {
      const u = p.wind > 0 ? REACH * (1 - clamp01(p.wind / (p.total || 1))) : 1 - 0.58 * clamp01(p.slam / 0.42)
      const c = p.pose === 'lift' ? 'uppercut' : p.pose === 'crush' || p.pose === 'charge' ? 'chop' : 'sweep'
      enter('wind' + c, 0.12)
      now.sample(A, c, time(c, u, A.clips[c].hit - 0.05, 0.4))
    } else if (st.mode.startsWith('cut') && st.end && st.held !== false && (st.coast = (st.coast || 0) + dt) < (st.v > 3 ? 0.07 : 0.3)) {
      // let the weapon finish its path before the next order
      const [k] = st.end,
        x = k.tail + st.coast * 0.8
      now.sample(A, k.c, A.clips[k.c].hit + (k.back ? -x : x))
    } else if (p.hit > 0 && !p.dodge) {
      enter('hit', 0.05)
      now.sample(A, p.ride ? 'ride_idle' : 'hit', p.ride ? t : Math.min(0.75, st.age * 1.5))
      if (p.ride) now.turn(I.spine2, -0.22 * Math.sin(PI * clamp01(p.hit / 0.35)), 0, 0)
    } else if (p.ride) {
      enter('ride', 0.22)
      now.sample(A, 'ride_idle', t)
      const g = sst(4, 15, st.v)
      now.turn(I.spine1, 0.2 * g + 0.035 * g * Math.sin(p.walk || 0), 0, 0)
      now.turn(I.head, -0.12 * g, 0, 0)
    } else {
      const run = sst(1.6, 4.2, st.v),
        walk = sst(0.15, 1.1, st.v) * (1 - run),
        dash = p.dodge > 0 ? Math.sin(PI * clamp01(p.dodge / 0.32)) : 0
      enter('move', 0.16)
      // on guard: the stance the cuts start from, breathing
      now.sample(A, 'sweep', 0)
      const b = Math.sin(t * 2.3)
      now.turn(I.chest, 0.018 * b, 0.02 * Math.sin(t * 1.1), 0)
      now.turn(I.spine1, 0.012 * b, 0, 0)
      if (walk > 0.001) now.blend(tmp.sample(A, 'walk', st.foot * A.clips.walk.n / FPS), walk)
      if (run > 0.001) now.blend(tmp.sample(A, 'run', st.foot * ((A.clips.run.n - 1) / FPS)), run)
      const fast = sst(4.5, 8, st.v)
      now.turn(I.spine1, 0.1 * fast + 0.32 * dash, 0, 0)
      now.turn(I.head, -0.07 * fast - 0.2 * dash, 0, 0)
      sink = 0.16 * dash
      lean = 0.1 * dash
    }
    if (!st.mode.startsWith('cut') || a) st.coast = 0
    if (st.fade < st.span) now.blend(old, 1 - sst(0, st.span, st.fade))
    // ---------------------------------------------------------------- where it stands
    let dyaw = (p.facing || 0) - st.turn
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw))
    st.turn = p.facing || 0
    st.bank = lerp(st.bank || 0, dt > 0 ? Math.max(-1, Math.min(1, dyaw / dt / 9)) * sst(3, 8, st.v) : 0, 1 - Math.exp(-dt * 9))
    const y0 = groundY(p.x, p.z)
    root.position.set(p.x, y0 + (p.jump || 0) + dy - sink, p.z)
    root.rotation.set(lean, PI - (p.facing || 0) + yaw, 0.13 * st.bank)
    if (p.ride && kit.seat) {
      // sit on the horse's back wherever it has gone: its saddle point and pitch
      const h = kit.seat
      s.copy(h.saddle)
      s.y += o.seat ?? 0
      h.root.localToWorld(s)
      root.position.copy(s)
      root.position.y -= 1.1 * size
      root.rotation.set(-(h.root.rotation.x + (h.pitch || 0)) * 0.7, root.rotation.y, -h.root.rotation.z)
    }
    root.updateMatrixWorld(true)
    // ---------------------------------------------------------------- bones
    const hips = I.hips,
      grip = I.weapon
    for (let i = 0; i < A.skin; i++) {
      const b = A.bones[i],
        r = b.t
      if (i === hips) s.set(now.m[0], now.m[1], now.m[2])
      else if (i === grip) s.set(now.m[3], now.m[4], now.m[5])
      else s.set(r[0], r[1], r[2])
      L.compose(s, q.fromArray(now.q, i * 4), one)
      if (b.p < 0) K[i].multiplyMatrices(root.matrixWorld, L)
      else K[i].multiplyMatrices(K[b.p], L)
      const e = K[i].elements,
        c = A.rest[i]
      for (let k = 0; k < 3; k++) rows[i * 3 + k].set(e[k], e[k + 4], e[k + 8], e[k + 12] - e[k] * c[0] - e[k + 4] * c[1] - e[k + 8] * c[2])
    }
    const arm = A.skin
    K[arm].copy(K[grip])
    write(arm, K[arm], null)
    if (P.t) sway(dt)
    if (!p.edge?.isVector3) p.edge = new THREE.Vector3()
    p.edge.set(0.05, 1.2, 0).applyMatrix4(K[arm])
  }
  function write(i, m, c) {
    const e = m.elements
    for (let k = 0; k < 3; k++) rows[i * 3 + k].set(e[k], e[k + 4], e[k + 8], c ? e[k + 12] - e[k] * c[0] - e[k + 4] * c[1] - e[k + 8] * c[2] : e[k + 12])
  }
  function sway(dt) {
    const f = A.skin + 1,
      len = 0.09 * size
    pin.fromArray(A.bones[f].t).applyMatrix4(K[A.skin])
    q.setFromRotationMatrix(W.extractRotation(K[A.skin]))
    axis.set(0, -1, 0).applyQuaternion(q)
    if (!hung || dt <= 0 || pin.distanceTo(cord[0].x) > 1.5) {
      cord.forEach((c, i) => {
        c.x.copy(pin).addScaledVector(axis, len * (i + 1))
        c.v.set(0, 0, 0)
      })
      hung = true
    }
    const N = Math.min(12, Math.max(1, Math.ceil(dt / 0.008))),
      h = dt / N
    for (let k = 0; k < N; k++) {
      let b = pin
      for (let i = 0; i < 3; i++) {
        const c = cord[i]
        c.v.y -= 9.8 * h
        seg.copy(b).addScaledVector(axis, len).sub(c.x)
        c.v.addScaledVector(seg, [90, 22, 8][i] * h).multiplyScalar(Math.exp(-h * 5))
        c.x.addScaledVector(c.v, h)
        seg.copy(c.x).sub(b)
        const l = Math.max(1e-5, seg.length())
        W.identity()
        c.x.copy(b).addScaledVector(seg, len / l)
        c.v.addScaledVector(seg, -c.v.dot(seg) / (l * l))
        b = c.x
      }
    }
    base.copy(q)
    let b = pin
    for (let i = 0; i < 3; i++) {
      seg.copy(cord[i].x).sub(b).normalize()
      axis.set(0, -1, 0).applyQuaternion(base)
      base.premultiply(turn.setFromUnitVectors(axis, seg))
      K[f + i].compose(b, base, s.setScalar(size))
      // vertices are given in the weapon's frame
      write(f + i, K[f + i], [A.bones[f].t[0], A.bones[f].t[1] - 0.09 * i, A.bones[f].t[2]])
      b = cord[i].x
    }
  }
  kit.dispose = () => {
    root.removeFromParent()
    shadow.removeFromParent()
    for (const m of Object.values(M)) m.dispose()
  }
  kit.update({ x: 0, z: 0, facing: 0, move: 0, walk: 0 }, 0)
  Object.assign(st, { mode: '', last: null })
  return kit
}
// ------------------------------------------------------------------ workbench: ?lab=hero, all clips side by side
export async function lab({ scene, live }) {
  const who = new URLSearchParams(location.search).get('who') || 'guan'
  await load(who)
  const names = Object.keys(sets[who].kit.clips),
    H = names.map((c, i) => {
      const k = hero(who, { lod: 0 })
      scene.add(k.root)
      live.add(k.shadow)
      return { k, c, x: ((i % 6) - 2.5) * 2.9, z: 96 - Math.floor(i / 6) * 4.4 }
    })
  window.HERO = { H, sets, hero, load }
  return {
    update(t) {
      U.time.value = t
      // t in 0..1 walks every clip through its middle part; blows show the moment around contact
      for (const h of H) {
        const c = sets[who].kit.clips[h.c]
        h.k.show = [h.c, c.hit ? c.hit - 0.25 + 0.5 * t : (t * c.n) / 30]
        h.k.update({ x: h.x, z: h.z, facing: window.HERO.facing ?? PI, move: 0, walk: 0 }, t * 3, 0, true)
      }
    },
  }
}
