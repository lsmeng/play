// Cloth solved in world space: position based links, wind on each panel, collision with
// armour, saddle and ground. Drawn as a lined garment with embroidery held in its own weave.
import { THREE as B, T, shade, noise, sunShade, mat, clip, finish, sst } from './lib.js'
const { sin, cos, abs, min, max, hypot, exp, PI, floor, atan2, sqrt } = Math
const NX = 14,
  NY = 18,
  UX = 60,
  UY = 72,
  ROW = NX + 1,
  COUNT = ROW * (NY + 1),
  SHEET = (UX + 1) * (UY + 1)
const linings = { zhao: 0x2c5960, guan: 0x5b2a1c, gan: 0x2a2130, fei: 0x4d1d18, ma: 0x5d6f7c, lu: 0x2b1518, ce: 0x33251f }
// A short riding cape flares less than a full length mantle.
const spread = (v, w, long) => w * (1.1 + 1.3 * min(1, long / 1.1) * v ** 0.8)

// ------------------------------------------------------------ embroidery
const cloths = new Map()
function weave({ name, build, length, dye, accent, trim }) {
  if (cloths.has(name)) return cloths.get(name)
  const W = 256,
    H = 320,
    data = new Uint8Array(W * H * 4),
    w = 0.239 * build
  const px = 0.0034
  const ln = (d, t) => 1 - sst(t * 0.5, t * 0.5 + px, abs(d))
  const curl = (x, y, R, s) => {
    const r = hypot(x, y),
      a = ((s * atan2(y, x)) / (2 * PI) + 1) % 1,
      gap = R / 2.6
    return r < R ? ln(((r / gap - a + 9.5) % 1) * gap - gap * 0.5, gap * 0.34) : 0
  }
  const motifs = {
    cloud(x, y) {
      const c = 0.17,
        j = floor(y / c),
        X = x / c + (j % 2) * 0.5,
        i = floor(X),
        a = (X - i - 0.5) * c,
        b = y - (j + 0.5) * c,
        s = (i + j) % 2 ? 1 : -1
      return max(curl(a - 0.02 * s, b, 0.05, s), curl(a + 0.046 * s, b + 0.02, 0.03, -s), ln(b - 0.05 - 0.012 * sin(a * 40), 0.007) * +(abs(a) < 0.07))
    },
    scale(x, y) {
      const c = 0.078,
        j = floor(y / (c * 0.5))
      let best = 0
      for (const k of [j, j - 1]) {
        const X = x / c + (abs(k) % 2) * 0.5,
          a = (X - floor(X) - 0.5) * c,
          b = y - k * c * 0.5,
          r = hypot(a, b)
        if (r < c * 0.5) {
          best = max(ln(r - c * 0.44, 0.006), 0.55 * ln(r - c * 0.27, 0.004))
          break
        }
      }
      return best
    },
    wave(x, y) {
      const c = 0.15
      for (let k = floor(y / (c * 0.25)); k > floor(y / (c * 0.25)) - 3; k--) {
        const X = x / c + (abs(k) % 2) * 0.5,
          a = (X - floor(X) - 0.5) * c,
          r = hypot(a, y - (k + 2) * c * 0.25)
        if (r < c * 0.5) return max(ln(r - 0.069, 0.007), ln(r - 0.047, 0.005), ln(r - 0.026, 0.005))
      }
      return 0
    },
    flame(x, y) {
      const a = abs(x),
        s = y * 9 - 2.4 * cos(a * 9) - 0.9 * sin(a * 23 + y * 7),
        f = abs(s - floor(s) - 0.5)
      return 1 - sst(0.13, 0.17, f + 0.16 * sst(0.1, 0.34, a) * sin(a * 31 + floor(s) * 2.1) ** 2)
    },
    lattice(x, y) {
      const c = 0.12,
        a = (x + y) / c,
        b = (x - y) / c,
        p = abs(a - floor(a) - 0.5) * c,
        q = abs(b - floor(b) - 0.5) * c
      return max(ln(p - c * 0.46, 0.006), ln(q - c * 0.46, 0.006), ln(max(p, q) - 0.021, 0.006), 1 - sst(0.006, 0.01, hypot(p, q)))
    },
  }
  const motif =
    motifs[
      { zhao: 'cloud', xun: 'cloud', mao: 'cloud', guan: 'scale', yuan: 'scale', gan: 'wave', ma: 'wave', fei: 'flame', lu: 'flame', ce: 'flame' }[name] ||
        'lattice'
    ]
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const u = (i + 0.5) / W,
        v = (j + 0.5) / H,
        half = spread(v, w, length),
        x = (2 * u - 1) * half,
        y = v * length
      const dx = half - abs(x),
        dy = length - y,
        d = min(dx, dy),
        run = dx < dy ? y : x + 3
      // Key fret between two couched gold cords.
      const cell = 0.052,
        a = run / cell - floor(run / cell) - 0.5,
        b = (d - 0.05) / 0.042,
        ring = max(abs(a), abs(b))
      const fret =
        abs(b) < 0.5
          ? max(ln((ring - 0.4) * cell, 0.006) * +!(a > 0.1 && b > 0.2), ln((ring - 0.17) * cell, 0.006) * +!(a < 0 && b < 0.1))
          : 0
      const gold = max(ln(d - 0.012, 0.013), ln(d - 0.079, 0.007), fret * 0.9)
      const body = d > 0.092 ? motif(x, y) : 0
      const fade = sst(0.2, 0.78, v) * 0.85 + 0.15
      const k = (i + j * W) * 4
      data[k] = 255 * gold
      data[k + 1] = 255 * body * fade
      data[k + 2] = 255 * (0.5 + 0.5 * sin(x * 57 + 2 * sin(y * 9)))
      data[k + 3] = 255
    }
  const tex = new B.DataTexture(data, W, H, B.RGBAFormat, B.UnsignedByteType)
  tex.magFilter = B.LinearFilter
  tex.minFilter = B.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 4
  tex.needsUpdate = true
  const base = new B.Color(name === 'zhao' ? 0xe4e3d1 : name === 'gan' ? 0xbe2617 : dye),
    thread = new B.Color(accent).lerp(new B.Color(trim), 0.45),
    lining = new B.Color(linings[name] ?? dye)
  if (!linings[name]) lining.multiplyScalar(0.46)
  const kit = fabric(tex, base, thread, new B.Color(trim), lining, 2 * spread(0.6, w, length), length, name === 'zhao' ? 0.95 : 0.62)
  cloths.set(name, kit)
  return kit
}
function fabric(tex, base, thread, trim, lining, wide, long, thin) {
  const { attribute, varying, vec2, vec3, vec4, float, mix, normalize, dot, positionLocal, normalLocal, modelWorldMatrix: M, abs, pow, max, cameraPosition, smoothstep } = T
  const w = M.mul(vec4(positionLocal, 1)).xyz,
    P = varying(w),
    N = varying(M.mul(vec4(normalLocal, 0)).xyz),
    q = varying(attribute('cloth', 'vec3'))
  const rgb = (c) => vec3(c.r, c.g, c.b)
  return mat(
    clip(w),
    () => {
      const stitch = T.texture(tex, q.xy),
        inner = T.step(0.5, q.z),
        gold = stitch.r.mul(float(1).sub(inner)),
        sewn = stitch.g.mul(float(1).sub(inner)),
        m = q.xy.mul(vec2(wide, long))
      // Threads live in cloth space, so nothing swims while the panel moves.
      const warp = noise(m.mul(vec2(31, 2.6))).r,
        weft = noise(m.mul(vec2(2.2, 37))).g,
        slub = noise(m.mul(1.7)).b,
        fleck = noise(m.mul(9)).rgb
      const facing = normalize(cameraPosition.sub(P))
      const nn = normalize(normalize(N).add(vec3(warp, weft, fleck.r).sub(0.5).mul(0.19)).add(fleck.sub(0.5).mul(gold.add(sewn).mul(0.3))))
      const n = T.select(dot(nn, facing).lessThan(0), nn.negate(), nn)
      const yarn = warp.add(weft).mul(0.34).add(slub.mul(0.24)).add(0.54)
      // Road dust climbs from the hem, wear greys the ridges.
      const dust = smoothstep(0.7, 1.04, q.y.add(slub.sub(0.5).mul(0.34))).mul(0.42)
      const dyed = mix(mix(rgb(base), rgb(thread), sewn.mul(0.62)), rgb(lining), inner)
      const cloth = mix(dyed.mul(yarn), vec3(0.23, 0.165, 0.11), dust)
      const albedo = mix(cloth, rgb(trim).mul(fleck.g.mul(0.5).add(0.62)), gold)
      const edge = float(1).sub(abs(dot(n, facing)))
      const color = shade({
        p: P,
        n,
        a: albedo,
        r: mix(float(0.83).sub(sewn.mul(0.24)), float(0.42), gold),
        m: gold.mul(0.62),
        ao: mix(float(0.58), float(1), smoothstep(0.02, 0.26, q.y)).mul(float(1).sub(inner.mul(0.38))),
        sh: sunShade(P, n, { push: 0.06 }),
        trans: float(thin).mul(float(1).sub(gold)),
        spec: mix(float(0.42), float(0.85), gold),
      })
      const nap = pow(max(edge, 0), 2.6).mul(float(1).sub(gold))
      return finish(color.add(albedo.mul(0.07)).add(albedo.mul(nap).mul(vec3(0.32, 0.27, 0.25))), P)
    },
    { side: B.DoubleSide },
  )
}

// ------------------------------------------------------------ solver
const splines = (cells, fine) =>
  Array.from({ length: fine + 1 }, (_, k) => {
    const f = min(cells - 1e-6, (k * cells) / fine),
      i = floor(f),
      t = f - i,
      t2 = t * t,
      t3 = t2 * t
    const c = [(-t3 + 2 * t2 - t) / 2, (3 * t3 - 5 * t2 + 2) / 2, (-3 * t3 + 4 * t2 + t) / 2, (t3 - t2) / 2]
    // Linear continuation past both ends of the panel.
    const at = [i - 1, i, i + 1, i + 2]
    if (i === 0) {
      c[1] += 2 * c[0]
      c[2] -= c[0]
      c[0] = 0
      at[0] = 0
    }
    if (i === cells - 1) {
      c[2] += 2 * c[3]
      c[1] -= c[3]
      c[3] = 0
      at[3] = cells
    }
    return { c, at }
  })
const across = splines(NX, UX),
  down = splines(NY, UY)
const now = new B.Matrix4(),
  inv = new B.Matrix4(),
  delta = new B.Matrix4(),
  p = new B.Vector3(),
  q = new B.Vector3()

export function mantle(style, chest, root, ground) {
  const { name, length, build, scale } = style,
    w = 0.239 * build,
    split = name === 'ce' || name === 'gan' || name === 'fei' ? 0.27 : 0.05
  const X = new Float64Array(COUNT * 3),
    O = new Float64Array(COUNT * 3),
    F = new Float64Array(COUNT * 3),
    local = new Float32Array(COUNT * 3),
    rows = new Float32Array((UX + 1) * (NY + 1) * 3)
  // Flat pattern of the garment: gathered at the shoulders, flared hem, optional swallowtail.
  const flat = (i, j) => {
    const x = (2 * i) / NX - 1,
      v = j / NY
    return [x * spread(v, w, length) * scale, -v * length * scale * (1 - split * v * (1 - abs(x)) ** 3 - 0.05 * v * x ** 4)]
  }
  const links = [],
    tether = new Float64Array(COUNT)
  for (let j = 0; j <= NY; j++)
    for (let i = 0; i <= NX; i++) {
      const [x, y] = flat(i, j)
      tether[i + j * ROW] = hypot(x - ((2 * i) / NX - 1) * w * scale, y) * 1.03
      for (const [a, b, k] of [
        [0, 1, 1],
        [1, 0, 0.9],
        [1, 1, 0.32],
        [-1, 1, 0.32],
        [2, 0, 0.055],
        [0, 2, 0.16],
      ]) {
        const I = i + a,
          J = j + b
        if (I < 0 || I > NX || J > NY || (!j && !b)) continue
        const [u, v] = flat(I, J)
        links.push([(i + j * ROW) * 3, (I + J * ROW) * 3, hypot(u - x, v - y), k, j ? 1 : 0])
      }
    }
  const pin = (i) => {
    const x = (2 * i) / NX - 1
    return p.set(x * w, 0.565 - 0.03 * x * x, 0.112 + 0.071 * cos(x * 2.94))
  }
  // Back plate, belt, then the flare of the skirt. Chest space.
  const girth = (y) => {
    const a = 1 - sst(0.36, 0.57, y),
      b = 1 - sst(-0.85, 0.08, y)
    return [(0.25 + 0.06 * a + 0.15 * b) * build, (0.155 + 0.105 * a + 0.155 * b) * build]
  }
  const old = new B.Matrix4(),
    here = new B.Vector3(),
    last = new B.Vector3(),
    speed = new B.Vector3(),
    back = new B.Vector3(),
    side = new B.Vector3()
  let prev,
    floorY = 0

  function drape() {
    for (let j = 0; j <= NY; j++)
      for (let i = 0; i <= NX; i++) {
        const k = (i + j * ROW) * 3,
          v = j / NY,
          l = v * length,
          x = (2 * i) / NX - 1
        if (j) p.set(x * spread(v, w, length) * 0.8, 0.56 - l * 0.96, 0.14 + 0.13 * min(1, v * 5) + l * 0.22 + 0.035 * cos(i * 1.85 + 0.6 * sin(v * 3)) * v ** 0.5)
        else pin(i)
        p.applyMatrix4(now)
        X[k] = O[k] = p.x
        X[k + 1] = O[k + 1] = p.y
        X[k + 2] = O[k + 2] = p.z
      }
  }
  function collide(ride) {
    const e = now.elements,
      f = inv.elements,
      turn = root.rotation.y,
      c = cos(turn),
      s = sin(turn)
    for (let n = ROW; n < COUNT; n++) {
      const k = n * 3
      let x = X[k],
        y = X[k + 1],
        z = X[k + 2]
      const a = f[0] * x + f[4] * y + f[8] * z + f[12],
        high = f[1] * x + f[5] * y + f[9] * z + f[13],
        d = f[2] * x + f[6] * y + f[10] * z + f[14]
      // Even in a full spin the weighted hem streams out below the collar, never over the head.
      const b = min(high, 0.56 - 0.2 * length * (floor(n / ROW) / NY))
      let hit = 0
      if (b > -1.2) {
        const [rx, rz] = girth(b),
          r = hypot(a / rx, d / rz)
        // The panel belongs behind the shoulders. Keep it from wrapping past the ribs.
        const behind = max(d, -0.02)
        if (r < 1 || d < -0.02 || b < high) {
          const g = max(1, 1 / max(0.05, hypot(a / rx, behind / rz))),
            A = a * g,
            D = max(behind * g, r < 0.25 ? rz * 0.97 : 0)
          x = e[0] * A + e[4] * b + e[8] * D + e[12]
          y = e[1] * A + e[5] * b + e[9] * D + e[13]
          z = e[2] * A + e[6] * b + e[10] * D + e[14]
          hit = 1
        }
      }
      if (ride) {
        // Croup of the horse, in the heading of the rider.
        const X0 = x - root.position.x,
          Z0 = z - root.position.z,
          a = (c * X0 - s * Z0) / 0.46,
          b = (y - root.position.y - 0.37) / 0.56,
          d = (s * X0 + c * Z0 - 0.36) / 0.78,
          r = hypot(a, b, d)
        if (r < 1 && r > 0.01) {
          const A = (a / r) * 0.46,
            D = (d / r) * 0.78 + 0.36
          x = root.position.x + c * A + s * D
          y = root.position.y + 0.37 + (b / r) * 0.56
          z = root.position.z - s * A + c * D
          hit = 1
        }
      }
      if (y < floorY) {
        y = floorY
        hit = 1
      }
      if (hit) {
        X[k] = x
        X[k + 1] = y
        X[k + 2] = z
        // Friction: part of the sliding speed is lost against plate and earth.
        O[k] += (x - O[k]) * 0.35
        O[k + 1] += (y - O[k + 1]) * 0.35
        O[k + 2] += (z - O[k + 2]) * 0.35
      }
    }
  }
  function step(h, t, run, spin, ride) {
    // Each panel only feels the air that strikes it square on.
    const gust = 1.25 + 0.8 * sin(t * 0.71) * sin(t * 0.37 + 1) + 0.4 * sin(t * 2.3)
    for (let j = 1; j <= NY; j++)
      for (let i = 0; i <= NX; i++) {
        const k = (i + j * ROW) * 3,
          l = i ? k - 3 : k,
          r = i < NX ? k + 3 : k,
          u = k - ROW * 3,
          d = j < NY ? k + ROW * 3 : k
        const ax = X[r] - X[l],
          ay = X[r + 1] - X[l + 1],
          az = X[r + 2] - X[l + 2],
          bx = X[d] - X[u],
          by = X[d + 1] - X[u + 1],
          bz = X[d + 2] - X[u + 2]
        let nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx
        const m = 1 / max(1e-9, hypot(nx, ny, nz))
        nx *= m
        ny *= m
        nz *= m
        const vx = (X[k] - O[k]) / h,
          vy = (X[k + 1] - O[k + 1]) / h,
          vz = (X[k + 2] - O[k + 2]) / h
        const swirl = sin(t * 3.1 + X[k] * 2.7 - X[k + 1] * 3.3 + i * 0.33) + 0.6 * sin(t * 5.7 - j * 0.52 + i * 0.7),
          sway = 0.75 * sin(t * 0.53) + 0.4 * swirl - 2.2 * spin
        const wx = back.x * (gust + 0.5 * swirl) + side.x * sway - speed.x,
          wy = 0.18 + 0.32 * swirl - speed.y * 0.3,
          wz = back.z * (gust + 0.5 * swirl) + side.z * sway - speed.z
        const push = max(-5.2, min(5.2, (wx - vx) * nx + (wy - vy) * ny + (wz - vz) * nz)) * (2.5 + run)
        F[k] = push * nx
        F[k + 1] = push * ny - 9.6
        F[k + 2] = push * nz
      }
    const drag = exp(-1.5 * h)
    for (let k = ROW * 3; k < COUNT * 3; k++) {
      const x = X[k]
      X[k] += (x - O[k]) * drag + F[k] * h * h
      O[k] = x
    }
    for (let n = 0; n < 7; n++)
      for (const [a, b, rest, k, free] of links) {
        const x = X[b] - X[a],
          y = X[b + 1] - X[a + 1],
          z = X[b + 2] - X[a + 2],
          d = sqrt(x * x + y * y + z * z) || 1e-6,
          g = ((d - rest) / d) * k,
          A = free ? g * 0.5 : 0,
          D = free ? g * 0.5 : g
        X[a] += x * A
        X[a + 1] += y * A
        X[a + 2] += z * A
        X[b] -= x * D
        X[b + 1] -= y * D
        X[b + 2] -= z * D
      }
    // A tether to the clasp stops silk from stretching like rubber in a dash.
    for (let n = ROW; n < COUNT; n++) {
      const k = n * 3,
        a = (n % ROW) * 3,
        x = X[k] - X[a],
        y = X[k + 1] - X[a + 1],
        z = X[k + 2] - X[a + 2],
        d = hypot(x, y, z)
      if (d > tether[n]) {
        const g = tether[n] / d
        X[k] = X[a] + x * g
        X[k + 1] = X[a + 1] + y * g
        X[k + 2] = X[a + 2] + z * g
      }
    }
    collide(ride)
  }

  // ---------------------------------------------------------- garment surface
  const g = new B.BufferGeometry(),
    pos = new Float32Array(SHEET * 6),
    nor = new Float32Array(SHEET * 6),
    uv = new Float32Array(SHEET * 6),
    idx = [],
    fold = new Float32Array(SHEET),
    seam = new Float32Array(SHEET)
  for (let j = 0; j <= UY; j++)
    for (let i = 0; i <= UX; i++) {
      const k = i + j * (UX + 1),
        u = i / UX,
        v = j / UY
      for (const s of [0, 1]) uv.set([u, v, s], (k + s * SHEET) * 3)
      // Stitched gathers at the collar relax into broad pleats; the hem is rolled.
      fold[k] = 0.0085 * cos(u * 2 * PI * 11 + 0.8 * sin(v * 4)) * (1 - sst(0.05, 0.75, v) * 0.75) + 0.0035 * sin(u * 43 + v * 13) * v
      const edge = min(i, UX - i, UY - j)
      seam[k] = edge === 0 ? 0 : edge === 1 ? 0.0062 : 0.0032
      if (i && j) {
        const a = k - UX - 2
        for (const s of [0, SHEET]) {
          const tri = [a, a + 1, k, a, k, k - 1].map((n) => n + s)
          idx.push(...(s ? tri : tri.reverse()))
        }
      }
    }
  g.setAttribute('position', new B.BufferAttribute(pos, 3).setUsage(B.DynamicDrawUsage))
  g.setAttribute('normal', new B.BufferAttribute(nor, 3).setUsage(B.DynamicDrawUsage))
  g.setAttribute('cloth', new B.BufferAttribute(uv, 3))
  g.setIndex(idx)
  function normals() {
    const S = (UX + 1) * 3
    for (let j = 0; j <= UY; j++)
      for (let i = 0; i <= UX; i++) {
        const k = (i + j * (UX + 1)) * 3,
          l = i ? k - 3 : k,
          r = i < UX ? k + 3 : k,
          u = j ? k - S : k,
          d = j < UY ? k + S : k
        const ax = pos[r] - pos[l],
          ay = pos[r + 1] - pos[l + 1],
          az = pos[r + 2] - pos[l + 2],
          bx = pos[d] - pos[u],
          by = pos[d + 1] - pos[u + 1],
          bz = pos[d + 2] - pos[u + 2]
        const x = by * az - bz * ay,
          y = bz * ax - bx * az,
          z = bx * ay - by * ax,
          m = 1 / max(1e-9, hypot(x, y, z))
        nor[k] = x * m
        nor[k + 1] = y * m
        nor[k + 2] = z * m
      }
  }
  function publish() {
    const f = inv.elements
    for (let k = 0; k < COUNT * 3; k += 3)
      for (let a = 0; a < 3; a++) local[k + a] = f[a] * X[k] + f[4 + a] * X[k + 1] + f[8 + a] * X[k + 2] + f[12 + a]
    for (let j = 0; j <= NY; j++)
      for (let i = 0; i <= UX; i++) {
        const { c, at } = across[i],
          o = (i + j * (UX + 1)) * 3
        for (let a = 0; a < 3; a++) {
          let s = 0
          for (let n = 0; n < 4; n++) s += c[n] * local[(at[n] + j * ROW) * 3 + a]
          rows[o + a] = s
        }
      }
    for (let j = 0; j <= UY; j++) {
      const { c, at } = down[j]
      for (let i = 0; i <= UX; i++) {
        const o = (i + j * (UX + 1)) * 3
        for (let a = 0; a < 3; a++) {
          let s = 0
          for (let n = 0; n < 4; n++) s += c[n] * rows[(i + at[n] * (UX + 1)) * 3 + a]
          pos[o + a] = s
        }
      }
    }
    normals()
    for (let k = 0; k < SHEET * 3; k++) pos[k] += nor[k] * fold[(k / 3) | 0]
    normals()
    const L = SHEET * 3
    for (let k = 0; k < L; k++) {
      const s = seam[(k / 3) | 0] * nor[k]
      pos[k + L] = pos[k] - s
      pos[k] += s
      nor[k + L] = -nor[k]
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
  }
  const mesh = new B.Mesh(g, weave(style))
  mesh.name = 'cape'
  mesh.frustumCulled = false
  return {
    mesh,
    update(t, run, spin, ride) {
      chest.updateWorldMatrix(true, false)
      now.copy(chest.matrixWorld)
      inv.copy(now).invert()
      here.setFromMatrixPosition(now)
      floorY = ground(root.position.x, root.position.z) + 0.02
      const dt = prev === undefined ? 0 : t - prev,
        fresh = prev === undefined || dt < 0 || dt > 0.6 || here.distanceTo(last) > 3
      prev = t
      back.setFromMatrixColumn(now, 2).setY(0).normalize()
      side.setFromMatrixColumn(now, 0).setY(0).normalize()
      if (fresh) {
        drape()
        speed.set(0, 0, 0)
        for (let i = 0; i < 40; i++) step(1 / 75, t - (40 - i) / 75, run, 0, ride)
      } else if (dt > 0) {
        const d = min(0.1, dt)
        // Vaulting into the saddle moves the rider in a single frame. Carry the cloth rigidly.
        const hop = abs(here.y - last.y) > 0.3
        q.copy(here).sub(last).divideScalar(d).multiplyScalar(0.6).clampLength(0, 6)
        if (!hop) speed.lerp(q, 1 - exp(-d * 11))
        // Most of the wearer's motion carries the cloth along, the remainder is felt as inertia.
        delta.copy(old).invert().premultiply(now)
        const e = delta.elements
        for (const A of [X, O])
          for (let k = ROW * 3; k < COUNT * 3; k += 3) {
            const x = A[k],
              y = A[k + 1],
              z = A[k + 2],
              c = hop ? 1 : 0.86 - (0.3 * k) / (COUNT * 3)
            A[k] += c * (e[0] * x + e[4] * y + e[8] * z + e[12] - x)
            A[k + 1] += c * (e[1] * x + e[5] * y + e[9] * z + e[13] - y)
            A[k + 2] += c * (e[2] * x + e[6] * y + e[10] * z + e[14] - z)
          }
        for (let i = 0; i <= NX; i++) {
          pin(i).applyMatrix4(now)
          X.set([p.x, p.y, p.z], i * 3)
        }
        const n = min(6, max(1, Math.ceil(d * 100)))
        for (let i = 1; i <= n; i++) step(d / n, t - d + (i * d) / n, run, spin, ride)
      }
      old.copy(now)
      last.copy(here)
      publish()
    },
  }
}
