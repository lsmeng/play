import {
  THREE as B,
  T,
  S,
  U,
  noise,
  skyCol,
  mat,
  clip,
  air,
  finish,
  mesh,
  shadowOf,
  KEEP_ALPHA,
  sst,
} from './lib.js'
import { waterLevel, tide, relief, groundY, skyTint } from './world.js'
import { fleet } from './relief.js'
import { standard, roof } from './landmarks.js'
import { tint, sides } from './landforms.js'

const { sin, cos, abs, PI, max: most, min: least } = Math
const timber = [0.57, 0.31, 0.15],
  tar = [0.23, 0.16, 0.12],
  red = [1.2, 0.13, 0.041]
const {
  normalize,
  positionLocal,
  varying,
  vec3,
  vec2,
  vec4,
  dot,
  max,
  float,
  mix,
  smoothstep,
  cameraPosition,
} = T

// One sheet for every shore. The bed decides where it surfaces, so fords,
// marsh pools and the open river share depth, colour and foam.
export const floodFront = T.uniform(-999)
function sheet() {
  const xs = [-448, -150, ...Array.from({ length: 137 }, (_, i) => i * 0.75 - 51), 150, 448],
    zs = [-290, -120, -30, ...Array.from({ length: 107 }, (_, i) => i * 1.2), 160]
  const p = [],
    idx = []
  zs.forEach((z, j) =>
    xs.forEach((x, i) => {
      p.push(x, 0, z)
      if (i && j) {
        const q = j * xs.length + i
        idx.push(q - xs.length - 1, q - 1, q - xs.length, q - xs.length, q - 1, q)
      }
    }),
  )
  const geo = new B.BufferGeometry()
  geo.setAttribute('position', new B.Float32BufferAttribute(p, 3))
  geo.setIndex(idx)
  return geo
}

// Local, broken reflections of the nearest burning decks. No offscreen pass.
export function waters(scene) {
  // Break up the advancing crest in two frequency bands. Behind it the
  // reflected sky and shoreline foam use the existing depth-aware water.
  const x = positionLocal.x,
    z = positionLocal.z
  const ripple = T.sin(z.mul(0.51).add(U.time.mul(2.34)))
    .mul(0.78)
    .add(T.sin(z.mul(2.61).sub(U.time.mul(4.1))).mul(0.35))
  const delta = floodFront.sub(x).add(ripple)
  const wet = smoothstep(-1.6, 0.32, delta)
    .mul(smoothstep(-50, -40, floodFront))
    .mul(smoothstep(36, 28, x))
  const froth = smoothstep(6, 0.1, delta).mul(wet)
  const rise = wet.mul(0.96).add(froth.mul(ripple.mul(0.34).add(1.27)))
  const surface = positionLocal.add(vec3(0, tide.add(rise), 0))
  const white = varying(froth)
  const P = varying(surface)
  const hulls = Array.from({ length: S.tier.name === 'phone' ? 3 : 6 }, () => new B.Vector4())
  const sources = T.uniformArray(hulls, 'vec4')
  const body = T.uniform(new B.Vector3()),
    current = T.uniform(new B.Vector2(0.03, 0.01))
  const water = mesh(
    sheet(),
    mat(
      clip(surface),
      () => {
        const depth = P.y.sub(relief(P.xz).r).toVar()
        T.Discard(depth.lessThan(0.004))
        const v = normalize(P.sub(cameraPosition))
        const D = T.length(P.sub(cameraPosition))
        const calm = smoothstep(0, 1.2, depth)
        const w = noise(P.xz.mul(vec2(0.055, 0.34)).add(current.mul(U.time)))
          .xyz.add(noise(P.xz.mul(0.19).sub(U.time.mul(0.051))).xyz)
          .sub(1)
          .toVar()
        const chop = noise(P.xz.mul(0.71).add(current.mul(U.time.mul(3.1))))
          .xyz.sub(0.5)
          .mul(smoothstep(42, 6, D))
        const n = normalize(
          vec3(
            w.r.mul(0.19).add(chop.r.mul(0.21)).mul(calm.mul(0.55).add(0.45)),
            1,
            w.g.mul(0.26).add(chop.g.mul(0.21)).mul(calm.mul(0.55).add(0.45)),
          ),
        ).toVar()
        const ray = T.reflect(v, n).toVar()
        const sky = skyCol(normalize(vec3(ray.x, max(ray.y, 0.012), ray.z))).mul(skyTint)
        const fresnel = T.pow(float(1).sub(max(dot(n, v.negate()), 0)), 4).toVar()
        const sh = shadowOf(S.still, P, 1)
        const base = mix(mix(body.mul(1.75), body, smoothstep(0.1, 1.4, depth)), sky, fresnel.mul(0.53)).add(
          U.sunCol.mul(T.pow(max(dot(ray, U.sun), 0), 175)).mul(sh),
        )
        const glow = float(0).toVar()
        for (let i = 0; i < hulls.length; i++) {
          const f = sources.element(i)
          const toFire = f.xyz.sub(P)
          const dist = max(dot(toFire, ray), 0)
          const offset = toFire.sub(ray.mul(dist)).mul(vec3(1, 0.74, 1))
          glow.addAssign(f.w.div(dot(offset, offset).add(1).add(f.w)).mul(smoothstep(0, 2, dist)))
        }
        // Lace of foam on the falling bank, with a second line further out.
        const lap = depth.add(w.g.mul(0.08)).add(sin3(U.time, P).mul(0.022))
        const foam = smoothstep(0.17, 0.03, lap)
          .add(smoothstep(0.045, 0, T.abs(lap.sub(0.27))).mul(0.45))
          .mul(smoothstep(0.38, 0.62, noise(P.xz.mul(0.47).add(current.mul(U.time))).r))
          .toVar()
        foam.addAssign(white.mul(smoothstep(0.24, 0.63, w.x.add(chop.g).add(0.52))).mul(2.1))
        const c = base
          .mul(sh.mul(0.59).add(0.41))
          .add(vec3(2.1, 0.48, 0.054).mul(glow.mul(glow)))
          .add(vec3(0.38, 0.44, 0.42).mul(U.amb).mul(foam).mul(1.2))
        // Stones and boots stay visible through the ford.
        const k = smoothstep(0, 0.62, depth)
          .mul(0.62)
          .add(0.26)
          .add(fresnel.mul(0.5))
          .add(foam.mul(0.5))
          .min(1)
          .toVar()
        k.assign(mix(k, 1, smoothstep(1.1, 2.2, depth)))
        return vec4(air(c, P).mul(k), k)
      },
      { ...KEEP_ALPHA, depthWrite: false },
    ),
    6,
  )
  // The corrugated curtain of water splays out at the plunge pool.
  const geo = new B.PlaneGeometry(1, 1, 28, 24)
  const p = geo.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      t = 0.5 - p.getY(i)
    p.setXYZ(
      i,
      -11 + u * (6 + 4 * t * t) + 1.4 * sin(t * 2.3),
      21.3 - t * 22.51,
      -26 + 11 * Math.sqrt(t) - abs(u) * 3.6 + 0.41 * sin(42 * u + t * 4),
    )
  }
  const st = varying(T.attribute('uv', 'vec2'))
  const falls = mesh(
    geo,
    mat(
      clip(positionLocal),
      () => {
        const flow = noise(st.mul(vec2(2.2, 0.75)).add(vec2(0, U.time.mul(0.6)))).toVar()
        const streaks = noise(st.mul(vec2(3, 0.021))).r
        const edge = smoothstep(0.32, 0.5, T.abs(st.x.sub(0.5)))
        T.Discard(streaks.add(flow.g.mul(0.29)).sub(edge.mul(0.72)).lessThan(0.21))
        const c = mix(
          vec3(0.157, 0.279, 0.274),
          vec3(1.37, 1.64, 1.7),
          smoothstep(
            0.24,
            0.94,
            flow.r
              .mul(0.58)
              .add(streaks.mul(0.66))
              .add(smoothstep(0.21, 0, st.y).mul(0.39)),
          ),
        )
        return finish(c, P)
      },
      { side: B.DoubleSide },
    ),
    3,
  )
  scene.add(water, falls)
  const colours = {
    1: [0.05, 0.1, 0.09, 0.02, 0.01],
    2: [0.023, 0.094, 0.107, 0.048, 0.048],
    3: [0.036, 0.115, 0.118, 0.085, 0.006],
    4: [0.03, 0.105, 0.098, 0.11, 0.008],
    6: [0.012, 0.03, 0.036, 0.012, 0.008],
    9: [0.02, 0.05, 0.085, 0.05, 0.01],
  }
  return (id, fires) => {
    const [r, g, b, x, z] = colours[id] ?? [0, 0, 0, 0, 0]
    water.visible = id in colours
    falls.visible = id === 4
    body.value.set(r, g, b)
    current.value.set(x, z)
    hulls.forEach((v, i) => {
      const f = (id === 2 || id === 6) && fires[i]
      if (f) v.set(f[0], f[1] + 0.48 * f[3], f[2], f[3] * f[3])
      else v.set(0, 0, 0, 0)
    })
  }
}
const sin3 = (t, p) => T.sin(t.mul(1.3).add(p.x.mul(0.31)).add(p.z.mul(0.23)))

// A junk sail is cambered between the battens and twists towards the head.
// Fore and main sails have independent trim and rigging.
function sail(M, x, y, h, w, color, full, torn) {
  const rows = full ? 9 : 6,
    cols = full ? 6 : 3
  M.set('wood', tar).rod([x, 2, 0], [x, y + h + 1.6, 0], 0.26, 0.112, 7)
  const point = (a, b) => {
    const u = a * 2 - 1
    const rip = torn && b < 0.29 ? 0.45 * Math.max(0, sin(a * 19)) * (1 - b / 0.29) : 0
    return [
      x + w * (u * (0.5 - 0.18 * b * b) - b * 0.13),
      y + h * (b + u * (0.041 + 0.06 * b) + rip),
      w * (0.085 * sin(b * PI) + 0.13 * (1 - u * u) + u * (0.14 - 0.19 * b)),
    ]
  }
  for (let j = 0; j < rows; j++) {
    const b = j / rows,
      t = (j + 1) / rows
    for (let i = 0; i < cols; i++) {
      const a = i / cols,
        c = (i + 1) / cols
      if (torn && i === cols - 1 && (j === 1 || j === 3)) continue
      const dye = j === rows - 2 || j === 1 ? red : color
      M.set('cloth', tint(dye, 0.78 + 0.21 * sin(a * PI)))
      M.quad(point(a, b), point(c, b), point(c, t), point(a, t))
    }
    M.set('wood', timber)
    const arc = full ? 3 : 1
    for (let i = 0; i < arc; i++) M.rod(point(i / arc, t), point((i + 1) / arc, t), 0.064, 0.054, 4)
  }
  M.set('wood', tar)
  for (const s of sides) {
    M.rod([x, y + h + 1.5, 0], point(s < 0 ? 0 : 1, 1), 0.039, 0.039, 3)
    M.rod([x, y + h + 1.5, 0], [x + s * w * 0.76, 3.12, 0], 0.054, 0.041, 4)
  }
}

function ship(L, fires, x, z, angle, k, full, burn, torn = false) {
  const { M, r } = L
  M.at(x, waterLevel, z, angle)
  // Uniform scale: Mesher normalises transformed normals.
  const m = M.m.elements
  for (let i = 0; i < 12; i++) m[i] *= k
  const hull = (u, s, v) => {
    const w = 4.28 * (1 - 0.73 * u ** 4) * (0.67 + 0.33 * v)
    return [u * (12.7 + 3.7 * v), -1.38 + 4.5 * v + 2.5 * u ** 4, s * w]
  }
  const n = full ? 16 : 10
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 - 1,
      b = ((i + 1) / n) * 2 - 1
    M.set('wood', timber)
    M.quad(hull(a, 1, 1), hull(b, 1, 1), hull(b, -1, 1), hull(a, -1, 1))
    for (const s of sides) {
      M.set('wood', tar)
      M.quad(hull(a * s, s, 0), hull(b * s, s, 0), hull(b * s, s, 1), hull(a * s, s, 1))
      M.set('red', [1.27, 0.36, 0.13])
      M.rod(hull(a, s, 0.91), hull(b, s, 0.91), 0.19, 0.19, 5)
      if (!full) continue
      const p = hull(a, s, 1),
        q = hull(b, s, 1)
      const high = ([x, y, z]) => [x, y + 1.01, z]
      M.set('wood', timber)
      M.rod(p, high(p), 0.093, 0.085, 5)
      M.rod(high(p), high(q), 0.083, 0.084, 5)
      M.rod(hull(a, s, 0.33), p, 0.14, 0.11, 4)
      if (abs(a) < 0.54) {
        M.rod([p[0], 2.56, p[2]], [p[0] + 3.4, -0.24, p[2] + s * 3.7], 0.064, 0.15, 4)
      }
    }
  }
  for (const s of sides) {
    M.set('wood', tar)
    M.quad(hull(s, -1, 0), hull(s, 1, 0), hull(s, 1, 1), hull(s, -1, 1))
  }
  M.set('wood', timber).box(-9.5, 4.85, 0, 7, 3.42, 6.26)
  M.set('char').box(-9.5, 5.49, 0, 7.12, 1.19, 6.35)
  if (full) {
    M.set('red', red)
    for (let j = 0; j < 6; j++)
      for (const s of sides) M.box(-12.86 + j * 1.34, 5.35, s * 3.21, 0.19, 2.51, 0.19)
    // Offset the roof within the scaled ship frame.
    m[12] -= 9.5 * m[0]
    m[14] -= 9.5 * m[2]
    roof(M, 6.62, 9.5, 8.2, 1.54, [0.42, 0.41, 0.39], true)
    m[12] = x
    m[14] = z
    standard(M, -13, 5, 0, 7, 5.8, red)
    sail(M, 10, 6.33, 8.8, 7.3, [0.96, 0.43, 0.17], false, false)
  }
  sail(M, -0.7, 6.85, 13.43 + r() * 3, 13.42, torn ? [0.56, 0.265, 0.132] : [1.33, 0.97, 0.54], full, torn)
  if (burn) {
    const d = torn ? -5.4 : 5.52
    fires.push([x + m[0] * d + m[8] * 2.8, waterLevel + k * 3.16, z + m[2] * d + m[10] * 2.8, burn * k])
  }
}

// The ten lashed hulls carry the whole battle. Every board takes its corners
// from the walking height, so a boot never floats over a plank.
function lashedFleet(L) {
  const { M, r } = L
  const fine = !L.phone
  const y = (x, z) => groundY(x, z)
  const board = (x0, x1, z0, z1, lift, shade) => {
    M.set('wood', shade)
    M.quad(
      [x0, y(x0, z1) + lift, z1],
      [x1, y(x1, z1) + lift, z1],
      [x1, y(x1, z0) + lift, z0],
      [x0, y(x0, z0) + lift, z0],
      { uv: [0, 0, x1 - x0, z1 - z0], ao: [0.86, 0.86, 1, 1] },
    )
  }
  M.at()
  for (const s of fleet) {
    const bow = s.z - s.long,
      stern = s.z + s.long
    const boards = fine ? 27 : 16,
      run = fine ? 9 : 6
    const w = (s.half * 2 - 0.5) / boards
    // Tarred beams below the planks close every seam.
    M.set('char', [0.9, 0.72, 0.56])
    for (let j = 0; j < run; j++) {
      const a = bow + (j * s.long * 2) / run,
        b = bow + ((j + 1) * s.long * 2) / run
      for (let i = 0; i < 4; i++) {
        const c = s.x - s.half + (i * s.half) / 2,
          d = c + s.half / 2
        M.quad(
          [c, y(c, b) - 0.075, b],
          [d, y(d, b) - 0.075, b],
          [d, y(d, a) - 0.075, a],
          [c, y(c, a) - 0.075, a],
        )
      }
    }
    for (let i = 0; i < boards; i++) {
      const x0 = s.x - s.half + 0.25 + i * w + 0.021,
        x1 = x0 + w - 0.042
      const tone = 0.71 + 0.5 * r(),
        warm = 0.9 + r() * 0.2
      let z0 = bow + 0.2
      // Butt joints fall at different ribs on neighbouring strakes.
      let step = 2.1 + r() * 4.2
      while (z0 < stern - 0.2) {
        const z1 = least(stern - 0.2, z0 + step)
        const wear = tone * (0.86 + 0.25 * r())
        board(x0, x1, z0, z1 - 0.024, 0, [0.83 * wear * warm, 0.55 * wear, 0.33 * wear])
        z0 = z1
        step = fine ? 4.4 + r() * 2.7 : 7.6
      }
    }
    // Covering boards along the bulwark, wales, ribs and the tumblehome.
    for (const t of sides) {
      const x = s.x + t * s.half
      const n = fine ? 14 : 8
      for (let i = 0; i < n; i++) {
        const a = bow + (i * s.long * 2) / n,
          b = bow + ((i + 1) * s.long * 2) / n
        const p = y(x - t * 0.02, a),
          q = y(x - t * 0.02, b)
        M.set('red', [1.02, 0.4, 0.21])
        M.rod([x - t * 0.09, p + 0.035, a], [x - t * 0.09, q + 0.035, b], 0.135, 0.135, 6)
        M.set('wood', tar)
        const f = (z, h, v) => [x + t * 0.21 * sin(v * 2.4) - t * v * 0.62, h * (1 - v) - 1.15 * v, z]
        for (let k = 0; k < 3; k++) {
          const u = k / 3,
            v = (k + 1) / 3
          if (t < 0) M.quad(f(b, q, u), f(a, p, u), f(a, p, v), f(b, q, v))
          else M.quad(f(a, p, u), f(b, q, u), f(b, q, v), f(a, p, v))
        }
      }
    }
    // Transoms at bow and stern, closed down to the water.
    for (const t of sides) {
      const z = s.z + t * s.long
      M.set('wood', tint(timber, 0.7))
      for (let i = 0; i < 6; i++) {
        const a = s.x - s.half + (i * s.half) / 3,
          b = a + s.half / 3
        const p = [a, y(a, z - t * 0.1), z],
          q = [b, y(b, z - t * 0.1), z],
          c = [b, -1.1, z - t * 1.2],
          d = [a, -1.1, z - t * 1.2]
        t > 0 ? M.quad(d, c, q, p) : M.quad(c, d, p, q)
      }
    }
    // Low deck furniture. Nothing here rises above a sandal.
    for (let i = 0; i < 2; i++) {
      const x = s.x + (r() - 0.5) * 8,
        z = s.z + (i ? 12 : -13) + r() * 6,
        h = y(x, z)
      M.set('char').box(x, h + 0.008, z, 2.35, 0.03, 1.92)
      M.set('wood', [0.76, 0.52, 0.31])
      for (let k = 0; k < 7; k++) M.box(x - 1.08 + k * 0.36, h + 0.035, z, 0.1, 0.05, 1.92)
      for (let k = 0; k < 5; k++) M.box(x, h + 0.028, z - 0.84 + k * 0.42, 2.3, 0.045, 0.085)
      M.set('wood', tar)
      for (const t of sides) {
        M.box(x + t * 1.21, h + 0.045, z, 0.14, 0.09, 2.18)
        M.box(x, h + 0.045, z + t * 1.03, 2.5, 0.09, 0.14)
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = s.x + (i - 1) * 5.3 + r(),
        z = s.z - 22 + r() * 44
      M.set('cloth', [1.08, 0.86, 0.55])
      const R = 0.36 + r() * 0.17
      for (let ring = 0; ring < 3; ring++)
        for (let k = 0; k < (fine ? 12 : 7); k++) {
          const n = fine ? 12 : 7,
            a = (k / n) * 2 * PI,
            b = ((k + 1) / n) * 2 * PI,
            q = R - ring * 0.088,
            h = y(x, z) + 0.04
          M.rod([x + q * cos(a), h, z + q * sin(a)], [x + q * cos(b), h, z + q * sin(b)], 0.042, 0.042, 4)
        }
    }
  }
  // Cross planks over the wells between hulls, and iron chain beneath them.
  for (let j = 0; j < 2; j++)
    for (let i = -2; i < 2; i++) {
      const x = i * 18.2 + 9.1,
        c = j ? 96.2 : 35.6
      M.set('char', [0.7, 0.8, 0.95])
      for (let k = 0; k < 5; k++) {
        const z = c - 25 + k * 12.5
        for (let q = 0; q < 6; q++) {
          const a = x - 1.32 + q * 0.44,
            h = y(a, z) + 0.05 - 0.05 * sin((q / 5) * PI)
          const turn = q % 2
          M.box(a + 0.22, h, z, 0.42, turn ? 0.05 : 0.15, turn ? 0.17 : 0.05)
        }
        M.set('char', [0.62, 0.7, 0.8])
        for (const t of sides)
          M.rod(
            [x + t * 1.42, y(x + t * 1.42, z), z],
            [x + t * 1.42, y(x + t * 1.42, z) + 0.11, z],
            0.17,
            0.11,
            7,
            { cap: true },
          )
      }
      for (let z = c - 28.6; z < c + 28.4; z += fine ? 0.47 : 0.8) {
        const w = fine ? 0.43 : 0.74,
          e = 1.27 + r() * 0.17,
          tone = 0.62 + r() * 0.62
        // Two halves meet on the chain and follow its sag.
        board(x - e, x, z, z + w, 0.034, [0.92 * tone, 0.63 * tone, 0.39 * tone])
        board(x, x + e, z, z + w, 0.034, [0.92 * tone, 0.63 * tone, 0.39 * tone])
      }
    }
  // Broad landing stages join the two lines of ships.
  for (let i = -2; i <= 2; i++)
    for (let k = 0; k < (fine ? 34 : 19); k++) {
      const w = 15.4 / (fine ? 34 : 19),
        x = i * 18.2 - 7.7 + k * w,
        tone = 0.66 + r() * 0.5
      board(x, x + w - 0.035, 64.1, 65.9, 0.034, [0.9 * tone, 0.58 * tone, 0.34 * tone])
      board(x, x + w - 0.035, 65.9, 67.7, 0.034, [0.9 * tone, 0.58 * tone, 0.34 * tone])
    }
  // Outer bulwarks with painted shields stand clear of the fighting deck.
  for (const t of sides) {
    const x = t * 44.05
    for (const s of fleet) {
      if (s.i !== t * 2) continue
      for (let z = s.z - 27.6; z <= s.z + 27.8; z += 2.3) {
        const h = y(x, z)
        M.set('wood', timber)
        M.rod([x, h - 0.2, z], [x, h + 1.12, z], 0.085, 0.072, 6)
        M.rod([x, h + 1.06, z], [x, y(x, z + 2.3) + 1.06, z + 2.3], 0.078, 0.078, 5)
        M.rod([x, h + 0.52, z], [x, y(x, z + 2.3) + 0.52, z + 2.3], 0.05, 0.05, 5)
        const c = [x + t * 0.14, h + 0.72, z + 1.15]
        M.set('red', r() < 0.5 ? [1.5, 0.42, 0.2] : [0.42, 0.52, 0.62])
        M.rod(c, [c[0] + t * 0.09, c[1], c[2]], 0.63, 0.55, fine ? 16 : 9, { cap: true })
        M.set('char', [1.2, 1.1, 0.8])
        M.rod([c[0] + t * 0.09, c[1], c[2]], [c[0] + t * 0.23, c[1], c[2]], 0.2, 0.05, 8, { cap: true })
      }
    }
  }
  // Prows, windlasses and foremasts close the northern edge.
  for (const s of fleet) {
    if (s.j) continue
    const z = s.z - s.long,
      h = y(s.x, z + 0.4)
    M.at(s.x, h, z)
    M.set('wood', tar)
    M.rod([0, 0.1, 0.4], [0, 1.9, -5.2], 0.42, 0.16, 8)
    for (const t of sides) {
      M.quad(
        ...(t > 0
          ? [
              [8, 0.1, 0],
              [0.2, 1.5, -5],
              [0.2, -1.6, -4.1],
              [7.2, -1.6, 0.9],
            ]
          : [
              [-0.2, 1.5, -5],
              [-8, 0.1, 0],
              [-7.2, -1.6, 0.9],
              [-0.2, -1.6, -4.1],
            ]),
      )
      M.set('red', [1.4, 0.32, 0.12])
      M.rod([t * 8, 0.16, 0], [t * 0.2, 1.56, -5], 0.17, 0.17, 6)
      M.set('wood', timber)
      for (let k = 0; k < 5; k++) {
        const u = k / 5
        const p = [t * (8 - 7.8 * u), 0.16 + 1.4 * u, -5 * u]
        M.rod(p, [p[0], p[1] + 0.94, p[2]], 0.07, 0.06, 5)
        const v = (k + 1) / 5
        M.rod([p[0], p[1] + 0.9, p[2]], [t * (8 - 7.8 * v), 1.06 + 1.4 * v, -5 * v], 0.065, 0.065, 5)
      }
      M.set('wood', tar)
    }
    M.set('wood', timber)
    M.quad([-7.6, 0.12, 0.1], [7.6, 0.12, 0.1], [0.3, 1.42, -4.6], [-0.3, 1.42, -4.6])
    M.set('wood', [0.7, 0.46, 0.27])
    M.rod([-1.5, 0.62, 0.1], [1.5, 0.62, 0.1], 0.24, 0.24, 10, { cap: true })
    for (const t of sides) M.box(t * 1.5, 0.42, 0.1, 0.22, 0.84, 0.5)
    // Reefed sails keep the river in view between the masts.
    const H = 15.5 + 2.2 * sin(s.i * 2.1),
      u = s.i % 2 ? 5.7 : -5.7
    M.set('wood', tar).rod([u, -0.4, -0.6], [u, H, -1.3], 0.31, 0.12, 9)
    M.set('wood', timber).rod([u - 3.9, H - 2.1, -1.5], [u + 3.9, H - 1.5, -1.5], 0.13, 0.13, 7)
    M.set('cloth', [1.21, 0.86, 0.5])
    for (let k = 0; k < 8; k++) {
      const a = u - 3.6 + k * 0.9
      M.rod(
        [a, H - 2.36 + k * 0.069, -1.5],
        [a + 0.92, H - 2.3 + k * 0.069, -1.5],
        0.31 + 0.06 * sin(k * 2),
        0.33,
        7,
      )
    }
    M.set('cloth', [0.5, 0.38, 0.25])
    for (const t of sides) {
      M.rod([u, H - 0.6, -1.3], [t * 7.7, 0.4, 0.5], 0.035, 0.035, 3)
      M.rod([u + t * 3.8, H - 1.8, -1.5], [u + t * 2, 0.4, 0.4], 0.024, 0.024, 3)
    }
    if (s.i % 2 === 0) standard(M, -u, 0.2, -1.6, 7.4, 4.6, red)
  }
}

export function chibi(L, fires) {
  const { r } = L
  L.horizon([0.23, 0.089, 0.057], 42, 1.54, 418)
  const rock = [0.303, 0.096, 0.046]
  for (let i = 0; i < 23; i++) {
    const x = 17 * i - 187
    const h = 14 + r() * 23 + 25 * (1 + sin(x * 0.032 - 0.93))
    L.crag(x, -165 - 42 * r(), 22, 32, h, tint(rock, 0.61 + 0.51 * r()), -6, 0.99, [0.07, 0.084, 0.051])
  }
  for (const s of sides) {
    for (let i = 0; i < 14; i++) {
      L.crag(s * (122 + 28 * r()), -95 + i * 21, 26, 24, 29 + 32 * r(), rock, -5, 0.79)
    }
  }
  lashedFleet(L)
  // Leave a gap on the sun path. First six fires also light the water.
  ship(L, fires, -63, 21, 0.48, 0.94, true, 4.8)
  ship(L, fires, 64, 17, -0.51, 0.98, true, 5.8, true)
  ship(L, fires, -33, -14, 0.18, 1.06, true, 5.7)
  ship(L, fires, 11, -13, -0.29, 0.89, true, 6.8, true)
  ship(L, fires, 49, -20, 0.12, 0.83, true, 4.6)
  ship(L, fires, -67, -22, -0.44, 1.14, true, 4.5, true)
  for (const s of sides) {
    ship(L, fires, 62 * s, 67, s * 1.28, 0.83, true, 4.67)
    ship(L, fires, 60 * s, 108, s * 1.44, 0.94, true, 3.81, true)
    for (let i = 0; i < 4; i++) ship(L, fires, 87 * s, 5 + 36 * i, s * 0.91, 0.95, false, i % 2 ? 3.8 : 0)
  }
  for (let j = 0; j < 3; j++) {
    for (let i = -3; i <= 3; i++) {
      if (L.phone && j === 2) continue
      ship(
        L,
        fires,
        (i + 0.31 * (j % 2)) * 34,
        -49 - j * 25 + r() * 9,
        r() * 0.8 - 0.4,
        0.64 + 0.25 * r(),
        false,
        (i + j) % 3 ? 0 : 5.76,
        i % 2 === 0,
      )
    }
  }
}
