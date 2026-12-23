// Weather: flecks carried by the wind around the eye, mist along the verges and
// the night sky of the last campaigns. Every mesh is built once; a new chapter
// only changes uniforms, counts and visibility.
import { THREE, T, S, U, rng, mat, mesh, clip, noise, air, ambient, horizonAir, KEEP_ALPHA } from './lib.js'
import { relief, tide } from './world.js'
const {
  attribute,
  vec2,
  vec3,
  vec4,
  float,
  uniform,
  mix,
  smoothstep,
  fract,
  floor,
  sin,
  cos,
  abs,
  max,
  dot,
  length,
  normalize,
  varying,
  positionLocal,
  cameraPosition,
  cameraViewMatrix,
  cameraProjectionMatrix,
  cameraWorldMatrix,
} = T

const glowing = { ...KEEP_ALPHA, blendDst: THREE.OneFactor, depthWrite: false }
const veiled = { ...KEEP_ALPHA, depthWrite: false }
const card = (low = -1) => {
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, low, 0, 1, low, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  return g
}
const store = (g, name, data, n) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(data), n))

// share of the cloud | wind m/s | half width, length ratio, streak, spin | leaf outline, opacity, ground hugging, sway | two colours
const drifting = {
  0: [0.16, [1.1, -0.22, 0.5], [0.013, 1.3, 0, 1.4], [0, 0.62, 0, 0.7], [0.62, 0.5, 0.36], [0.2, 0.17, 0.15]],
  1: [0.13, [2.6, -0.5, 0.9], [0.034, 1.9, 0, 1.5], [1, 0.95, 0, 0.9], [0.78, 0.5, 0.14], [0.42, 0.21, 0.07]],
  2: [0.2, [2.4, 0.16, 1.5], [0.016, 1.4, 0, 1.2], [0, 0.66, 0, 0.6], [0.16, 0.14, 0.13], [0.34, 0.3, 0.27]],
  3: [0.1, [0.75, -0.1, 0.35], [0.021, 1.2, 0, 0.5], [0, 0.72, 0, 1.1], [0.86, 0.87, 0.82], [0.7, 0.72, 0.66]],
  4: [0.1, [1.3, -0.62, 0.5], [0.036, 1.8, 0, 1.7], [1, 0.95, 0, 1], [0.3, 0.44, 0.12], [0.56, 0.47, 0.12]],
  5: [0.42, [1.7, -0.36, 0.9], [0.02, 1.5, 0, 1.3], [0, 0.78, 0, 0.8], [0.11, 0.1, 0.1], [0.36, 0.31, 0.28]],
  6: [0.18, [1, -0.2, 0.6], [0.016, 1.4, 0, 1.2], [0, 0.6, 0, 0.6], [0.2, 0.19, 0.19], [0.42, 0.4, 0.38]],
  7: [0.9, [15.5, -0.35, 3.6], [0.0085, 20, 1, 0], [0, 0.4, 0, 0.35], [0.95, 0.7, 0.42], [0.66, 0.45, 0.25]],
  8: [1, [3.6, -1.55, 1.7], [0.022, 1.15, 0, 0.6], [0, 0.92, 0, 0.5], [0.95, 0.97, 1], [0.84, 0.89, 0.98]],
  9: [0.1, [1.7, -0.55, 0.8], [0.037, 1.8, 0, 1.4], [1, 0.95, 0, 1], [0.7, 0.34, 0.1], [0.4, 0.16, 0.06]],
}
// Flecks that carry their own light: embers, sparks and the fireflies of the last night.
const burning = {
  0: [0.09, [1.2, 0.7, 0.5], [0.0085, 1.7, 0.5, 0], [0, 1, 0, 0.5], [4.2, 1.15, 0.2], [2.2, 0.42, 0.06]],
  2: [0.5, [3.1, 0.8, 1.9], [0.01, 2.6, 0.8, 0], [0, 1, 0, 0.7], [5.4, 1.6, 0.28], [2.8, 0.55, 0.07]],
  5: [0.55, [2, 1.15, 0.9], [0.01, 2, 0.6, 0], [0, 1, 0, 0.8], [5, 1.4, 0.24], [2.6, 0.5, 0.07]],
  6: [0.55, [1.5, 1.05, 0.7], [0.0095, 2, 0.6, 0], [0, 1, 0, 0.7], [4.6, 1.3, 0.22], [2.4, 0.46, 0.06]],
  7: [0.8, [17, 0, 4], [0.011, 34, 1, 0], [0, 0.05, 1, 0.2], [0.9, 0.62, 0.34], [0.7, 0.46, 0.24]],
  9: [0.14, [0.16, 0.05, 0.1], [0.019, 1, 0, 0], [0, 1, 1, 1.3], [1.9, 2.1, 0.42], [2.6, 1.3, 0.24]],
}
// Thickness and drift of the mist, then its tint against the air behind it.
const vapour = {
  1: [0.2, 0.7, [1.04, 0.98, 0.88]],
  2: [0.3, 0.9, [0.8, 0.8, 0.88]],
  3: [0.42, 0.35, [1.02, 1.04, 1.06]],
  4: [0.46, 0.3, [0.98, 1.04, 1.05]],
  5: [0.34, 0.8, [0.62, 0.56, 0.54]],
  6: [0.4, 0.35, [1.25, 1.3, 1.4]],
  8: [0.38, 1.3, [1.06, 1.08, 1.12]],
  9: [0.4, 0.4, [1.1, 1.12, 1.25]],
}

function cloud(count, seed, glow) {
  const g = card(),
    r = rng(seed)
  store(
    g,
    'seed',
    Array.from({ length: count * 4 }, () => r()),
    4,
  )
  const wind = uniform(new THREE.Vector3()),
    size = uniform(new THREE.Vector4()),
    form = uniform(new THREE.Vector4()),
    one = uniform(new THREE.Vector3()),
    two = uniform(new THREE.Vector3())
  const room = vec3(40, 12, 36)
  const s = attribute('seed', 'vec4'),
    k = positionLocal,
    pace = s.w.mul(0.7).add(0.65),
    beat = U.time.mul(pace)
  const sway = vec3(
    sin(beat.mul(1.9).add(s.x.mul(40))),
    sin(beat.mul(2.7).add(s.z.mul(40))).mul(0.4),
    cos(beat.mul(1.6).add(s.y.mul(40))),
  ).mul(form.w)
  // The box of air travels ahead of the eye; whatever leaves on one side returns
  // on the other, so a fleck keeps its place in the world while the view turns.
  const ahead = normalize(cameraWorldMatrix.element(2).xz.add(0.0001)).mul(-13)
  const heart = cameraPosition.add(vec3(ahead.x, -0.4, ahead.y))
  const q = fract(s.xyz.add(wind.mul(beat).add(sway).sub(heart).div(room))).sub(0.5)
  const free = heart.add(q.mul(room))
  const low = max(relief(free.xz).r, tide).add(s.y.mul(s.y).mul(2.3)).add(0.1)
  const centre = vec3(free.x, mix(free.y, low, form.z), free.z)
  const c = cameraViewMatrix.mul(vec4(centre, 1)).xyz,
    run = cameraViewMatrix.mul(vec4(wind, 0)).xyz,
    pace2 = length(run.xy)
  const turn = s.w.mul(6.283).add(beat.mul(size.w))
  const along = normalize(mix(vec2(cos(turn), sin(turn)), run.xy.div(pace2.add(0.001)), size.z).add(0.0001))
  const far = c.z.negate()
  // Never thinner than a pixel; the lost sharpness is paid for in opacity.
  const half = size.x.mul(fract(s.x.mul(17)).mul(0.9).add(0.55)),
    wide = max(half, far.mul(0.00075)),
    kept = half.div(wide)
  const long = max(mix(size.y, size.y.mul(pace2.div(length(run).add(0.001))), size.z), 1)
  const facet = mix(1, abs(cos(beat.mul(2.3).add(s.z.mul(50)))).mul(0.85).add(0.15), form.x)
  const spread = along
    .mul(k.y.mul(wide).mul(long))
    .add(vec2(along.y.negate(), along.x).mul(k.x.mul(wide).mul(facet)))
  const edge = smoothstep(0.5, 0.34, max(abs(q.x), abs(q.z))).mul(smoothstep(0.5, 0.4, abs(q.y)))
  const near = smoothstep(1.1, 3, far)
  const dim = varying(near.mul(mix(edge, smoothstep(0.5, 0.34, max(abs(q.x), abs(q.z))), form.z)).mul(kept.mul(mix(kept, 1, size.z))).mul(form.y))
  const hue = mix(one, two, fract(s.z.mul(23)))
  const tone = varying(
    glow
      ? hue.mul(
          mix(
            sin(beat.mul(11).add(s.y.mul(60))).mul(0.3).add(0.7),
            smoothstep(0.1, 0.9, sin(beat.mul(1.1).add(s.x.mul(60)))),
            form.z.mul(float(1).sub(size.z)),
          ),
        )
      : hue.mul(ambient(vec3(0, 1, 0)).mul(U.amb).add(U.sunCol.mul(0.17))),
  )
  const uv = varying(k.xy)
  const o = mesh(
    g,
    mat(
      cameraProjectionMatrix.mul(vec4(c.xy.add(spread), c.z, 1)),
      () => {
        const disc = float(1).sub(dot(uv, uv)),
          leaf = float(1)
            .sub(uv.y.mul(uv.y))
            .mul(0.62)
            .sub(abs(uv.x))
        const a = smoothstep(0, 0.45, mix(disc, leaf.mul(1.6), form.x)).mul(dim).toVar()
        T.Discard(a.lessThan(0.004))
        return vec4(tone.mul(a), a)
      },
      glow ? glowing : veiled,
    ),
    60,
  )
  return {
    o,
    set(row) {
      o.visible = !!row
      if (!row) return
      const [share, w, z, f, a, b] = row
      g.instanceCount = Math.round(count * share)
      wind.value.set(...w)
      size.value.set(...z)
      form.value.set(...f)
      one.value.set(...a)
      two.value.set(...b)
    },
  }
}

// Upright veils beyond the verges. They dissolve towards the soil, towards
// their own borders and in front of a close camera, so no card shows an edge.
function mist(count) {
  const g = card(0),
    r = rng(811),
    spots = [],
    girths = []
  for (let i = 0; i < count; i++) {
    const s = i % 2 ? 1 : -1
    spots.push(s * (50 + 22 * r()), -14 + (142 * (i + r())) / count, r() * 6.28, r())
    girths.push(8 + 8 * r(), 1.8 + 2.4 * r())
  }
  store(g, 'spot', spots, 4)
  store(g, 'girth', girths, 2)
  const thick = uniform(0),
    drift = uniform(0),
    tint = uniform(new THREE.Vector3(1, 1, 1))
  const spot = attribute('spot', 'vec4'),
    girth = attribute('girth', 'vec2'),
    k = positionLocal
  const at = vec2(spot.x.add(sin(U.time.mul(0.06).mul(drift).add(spot.z)).mul(3)), spot.y)
  const flat = normalize(cameraPosition.xz.sub(at))
  const base = max(relief(at).r, tide).sub(0.5)
  const world = vec3(
    at.x.add(flat.y.mul(k.x).mul(girth.x)),
    base.add(k.y.mul(girth.y)),
    at.y.sub(flat.x.mul(k.x).mul(girth.x)),
  )
  const P = varying(world),
    uv = varying(k.xy),
    salt = varying(spot.w)
  const o = mesh(
    g,
    mat(
      clip(world),
      () => {
        const v = P.sub(cameraPosition),
          D = length(v)
        const flow = vec2(U.time.mul(drift).mul(0.011), 0)
        const u = P.x.add(P.z)
        const puff = noise(vec2(u.mul(0.021).add(salt), P.y.mul(0.05).add(salt)).add(flow)).r,
          wisp = noise(vec2(u.mul(0.067), P.y.mul(0.16).add(salt.mul(3))).add(flow.mul(2.6))).r
        const border = smoothstep(1, 0.4, abs(uv.x)).mul(smoothstep(1, 0.1, uv.y))
        const footing = smoothstep(0, 1.1, P.y.sub(max(relief(P.xz).r, tide)))
        const a = smoothstep(0.24, 0.84, puff.mul(0.62).add(wisp.mul(0.38)))
          .mul(border)
          .mul(footing)
          .mul(smoothstep(7, 19, D))
          .mul(thick)
          .toVar()
        T.Discard(a.lessThan(0.004))
        return vec4(air(horizonAir(v.div(D)).mul(tint), P).mul(a), a)
      },
      veiled,
    ),
    7,
  )
  return {
    o,
    set(row) {
      o.visible = !!row
      if (!row) return
      thick.value = row[0]
      drift.value = row[1]
      tint.value.set(...row[2])
    },
  }
}

// ---------------------------------------------------------------- the night
const vault = (dir, off) => {
  const c = cameraProjectionMatrix.mul(
    vec4(
      cameraViewMatrix
        .mul(vec4(dir, 0))
        .xyz.mul(9400)
        .add(vec3(off.mul(9400), 0)),
      1,
    ),
  )
  return vec4(c.xy, c.w.mul(0.99999), c.w)
}
// The Dipper as it lies on an autumn evening: low in the north, bowl to the
// east and handle to the west. Degrees right and above its middle, brightness.
const dipper = [
  [10.4, 5.75, 1.1],
  [12.5, 0.4, 0.95],
  [5.6, -2.3, 0.9],
  [2.25, 1, 0.62],
  [-3.1, 0, 1.12],
  [-7.5, -1.1, 1],
  [-12.3, -6.7, 1.1],
]
function stars(count) {
  const g = card(),
    r = rng(77),
    dir = [],
    look = []
  const put = (azimuth, height, light, size, warm, fixed) => {
    const h = Math.cos(height)
    dir.push(Math.sin(azimuth) * h, Math.sin(height), -Math.cos(azimuth) * h, light)
    look.push(size, warm, r() * 6.28, fixed)
  }
  for (const [x, y, light] of dipper) put(((x - 3) * Math.PI) / 210, ((y * 0.86 + 10.6) * Math.PI) / 180, 3.4 * light, 0.0043, 0.3, 1)
  for (let i = 0; i < count; i++) {
    const m = r() ** 5
    put(r() * 6.283, Math.asin(0.05 + 0.93 * r()), 0.28 + 1.7 * m, 0.0012 + 0.0011 * m, r(), 0)
  }
  store(g, 'star', dir, 4)
  store(g, 'look', look, 4)
  const seven = uniform(0)
  const star = attribute('star', 'vec4'),
    look4 = attribute('look', 'vec4'),
    k = positionLocal
  const uv = varying(k.xy)
  const flicker = sin(U.time.mul(look4.z.add(2.4)).add(look4.z.mul(9))).mul(0.22).add(0.78)
  const veil = mix(smoothstep(0.05, 0.3, star.y), seven, look4.w)
  const tone = varying(
    mix(vec3(0.74, 0.86, 1.15), vec3(1.15, 0.98, 0.76), look4.y).mul(star.w).mul(flicker).mul(veil),
  )
  const o = mesh(
    g,
    mat(
      vault(star.xyz, k.xy.mul(look4.x)),
      () => {
        const d = dot(uv, uv)
        const a = T.exp(d.mul(-9)).add(T.exp(d.mul(-2.6)).mul(0.16)).mul(smoothstep(1, 0.6, d)).toVar()
        T.Discard(a.lessThan(0.01))
        return vec4(tone.mul(a), a)
      },
      glowing,
    ),
    3,
  )
  return { o, seven }
}
// The moon stands over the horizon in the bearing its light comes from.
function moon() {
  const size = 0.021,
    reach = 5
  const uv = varying(positionLocal.xy.mul(reach))
  const bearing = normalize(U.sun.xz)
  const dir = normalize(vec3(bearing.x, 0.215, bearing.y))
  return mesh(
    card(),
    mat(
      vault(dir, positionLocal.xy.mul(size * reach)),
      () => {
        const d = length(uv).toVar()
        const disc = smoothstep(1.03, 0.97, d)
        const seas = noise(uv.mul(0.11).add(0.31)).r.mul(0.6).add(noise(uv.mul(0.29).add(0.7)).r.mul(0.4))
        const limb = T.sqrt(max(float(1).sub(d.mul(d)), 0)).mul(0.35).add(0.65)
        const face = vec3(2.5, 2.6, 2.75).mul(mix(0.5, 1.08, smoothstep(0.34, 0.62, seas))).mul(limb).mul(disc)
        const halo = vec3(0.1, 0.135, 0.21).mul(T.exp(d.mul(-1.05))).mul(smoothstep(reach, reach * 0.55, d)).mul(float(1).sub(disc.mul(0.5)))
        return vec4(face.add(halo), 1)
      },
      glowing,
    ),
    4,
  )
}
// A falling star every dozen seconds, each on its own track.
function meteor() {
  const every = 12,
    n = floor(U.time.div(every)),
    t = fract(U.time.div(every)).mul(every / 1.15)
  const toss = fract(sin(n.mul(12.9898).add(4.1)).mul(43758.5453)),
    lot = fract(sin(n.mul(78.233).add(1.7)).mul(24634.6345))
  const from = vec2(toss.mul(1.1).sub(0.25), lot.mul(0.1).add(0.25)),
    way = normalize(vec2(lot.mul(-0.6).sub(0.55), -0.36))
  const head = from.add(way.mul(t.mul(0.42)))
  const k = positionLocal
  const back = k.y.mul(-0.5).add(0.5)
  const point = head
    .sub(way.mul(back.mul(0.13)))
    .add(vec2(way.y.negate(), way.x).mul(k.x.mul(0.0021)))
  const uv = varying(vec2(k.x, back))
  const life = varying(smoothstep(0, 0.12, t).mul(smoothstep(1, 0.62, t)))
  return mesh(
    card(),
    mat(
      vault(normalize(vec3(point, -1)), vec2(0, 0)),
      () => {
        const a = float(1)
          .sub(abs(uv.x))
          .mul(T.pow(max(float(1).sub(uv.y), 0), 2.2))
          .mul(life)
          .toVar()
        T.Discard(a.lessThan(0.004))
        return vec4(vec3(4.2, 4.4, 5).mul(a), a)
      },
      { ...glowing, side: THREE.DoubleSide },
    ),
    5,
  )
}

export function weather(scene) {
  const [n, m, k, l] = { high: [2600, 620, 46, 760], mid: [1800, 460, 34, 560], phone: [700, 200, 16, 260] }[S.tier.name]
  const flecks = cloud(n, 501, false),
    sparks = cloud(m, 502, true),
    fog = mist(k),
    night = stars(l),
    disc = moon(),
    fall = meteor()
  scene.add(flecks.o, sparks.o, fog.o, night.o, disc, fall)
  return (id) => {
    flecks.set(drifting[id])
    sparks.set(burning[id])
    fog.set(vapour[id])
    night.o.visible = id === 6 || id === 9
    night.seven.value = +(id === 9)
    disc.visible = id === 6
    fall.visible = id === 9
  }
}
