import * as T from '../vendor/three.webgpu.js'
import { W, H, N, idx, clamp } from './maps.js'
const { sin, cos, abs, floor, hypot, max, min } = Math,
  mix = (a, b, k) => a + (b - a) * k
const V = (...v) => new T.Vector3(...v),
  C = (a) => new T.Color(a)
let seed = 712
function rnd() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
const lut = Float32Array.from({ length: 65536 }, () => rnd() - 0.5)
function noise(x, y) {
  let X = floor(x),
    Y = floor(y),
    u = x - X,
    v = y - Y,
    i = (X + Y * 317) & 65535
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  return mix(
    mix(lut[i], lut[(i + 1) & 65535], u),
    mix(lut[(i + 317) & 65535], lut[(i + 318) & 65535], u),
    v,
  )
}
function fb(x, z) {
  return (
    noise(x, z) +
    0.47 * noise(x * 2.2, z * 2.2) +
    0.24 * noise(x * 4.65, z * 4.65) +
    0.108 * noise(x * 9.4, z * 9.4)
  )
}
function sample(a, x, y) {
  let X = x | 0,
    Y = y | 0,
    u = x - X,
    v = y - Y,
    i = X + Y * W
  return mix(mix(a[i], a[i + 1], u), mix(a[i + W], a[i + W + 1], u), v)
}
function texture(water) {
  let n = 512,
    a = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let i = (y * n + x) * 4,
        k = water
          ? fb(x * 0.064, y * 0.25) * 1.18 +
            0.33 * sin(0.39 * y + 14 * noise(x * 0.023, y * 0.035)) +
            0.52 * noise(x * 0.129, y * 0.417)
          : fb(x * 0.09, y * 0.09) + rnd() * 0.69
      a[i] = a[i + 1] = a[i + 2] = clamp((water ? 166 : 175) + k * (water ? 48 : 87), 0, 255)
      a[i + 3] = 255
    }
  let t = new T.DataTexture(a, n, n)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.generateMipmaps = true
  t.minFilter = T.LinearMipMapLinearFilter
  t.magFilter = T.LinearFilter
  t.needsUpdate = true
  t.anisotropy = 4
  return t
}
const groundTex = texture(false),
  ripples = texture(true)
function plane(x, z, w, d, n, mat) {
  let g = new T.PlaneGeometry(w, d, w * n, d * n)
  g.rotateX(-Math.PI / 2)
  g.translate(x + w / 2, 0, z + d / 2)
  let a = g.attributes
  for (let i = 0; i < a.uv.count; i++) a.uv.setXY(i, a.position.getX(i) / 10, a.position.getZ(i) / 10)
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(a.position.count * 3), 3))
  let m = new T.Mesh(g, mat)
  m.frustumCulled = false
  m.receiveShadow = true
  return m
}
// PlaneGeometry uses two triangles per square. Accumulate their exact
// area-weighted cross products using just the heights on the regular grid.
// Keeping normals in the same buffer avoids traversing 190k indices twice.
function surfaceNormals(g) {
  const cols = g.parameters.widthSegments + 1,
    rows = g.parameters.heightSegments + 1
  const dx = g.parameters.width / (cols - 1)
  const { normal, position } = g.attributes,
    a = position.array,
    n = normal.array
  n.fill(0)
  for (let y = 0; y < rows - 1; y++)
    for (let i = y * cols * 3, stop = i + (cols - 1) * 3; i < stop; i += 3) {
      const b = i + cols * 3,
        c = b + 3,
        d = i + 3
      const x = a[i + 1] - a[d + 1],
        z = a[i + 1] - a[b + 1]
      const u = a[b + 1] - a[c + 1],
        v = a[d + 1] - a[c + 1]
      n[i] += x
      n[i + 1] += dx
      n[i + 2] += z
      n[b] += x + u
      n[b + 1] += 2 * dx
      n[b + 2] += z + v
      n[d] += x + u
      n[d + 1] += 2 * dx
      n[d + 2] += z + v
      n[c] += u
      n[c + 1] += dx
      n[c + 2] += v
    }
  for (let j = 0; j < n.length; j += 3) {
    let k = 1 / Math.sqrt(n[j] * n[j] + n[j + 1] * n[j + 1] + n[j + 2] * n[j + 2])
    n[j] *= k
    n[j + 1] *= k
    n[j + 2] *= k
  }
  normal.needsUpdate = true
}
const elm = C(0x5c8038),
  straw = C(0xb9a740),
  soil = C(0x865232),
  rock = C(0x675947),
  moss = C(0x263d23),
  sand = C(0xc5aa77),
  snow = C(0xe3f1f5)
const sea = C(0x38b6a5),
  deep = C(0x003349),
  sky = C(0x72b4c5),
  foam = C(0xe2ffef),
  clay = C(0xae7545),
  loam = C(0x452719),
  slurry = C(0),
  ice = C(0xccebff)
const temp = C(0),
  A = V(),
  B = V()
function profile(s, x, z) {
  let u = clamp(x, 0, W - 1.001),
    v = clamp(z, 0, H - 1.001),
    dist = hypot(x - u, z - v),
    h = sample(s.b, u, v)
  // Flatten the crest and invert without moving any cell centre. Steepen
  // the cut faces so their strata remain legible from the survey camera.
  if (!dist) {
    const X = floor(u),
      Z = floor(v),
      i = X + Z * W
    if (s.delta[i] || s.delta[i + 1] || s.delta[i + W] || s.delta[i + W + 1]) {
      let fx = u - X,
        fz = v - Z
      h = sample(s.b, X + fx * fx * (3 - 2 * fx), Z + fz * fz * (3 - 2 * fz))
    }
  }
  if (dist > 0.01) {
    let ridge = clamp((abs(z - s.m.river(u)) - 5) * 0.14)
    h +=
      min(1, dist / 6) *
      (ridge * (2 + min(20, dist * 0.65) + fb(x * 0.082, z * 0.08) * min(dist * 2, 24)) +
        (u === 0 ? 1 : -1) * min(3, dist * 0.08))
  }
  return h
}
function roofGeo() {
  let g = new T.BoxGeometry(1, 0.14, 1, 10, 1, 10),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      z = p.getZ(i)
    p.setY(
      i,
      p.getY(i) + 0.54 * (1 - 2 * max(abs(z), abs(x) - 0.25)) ** 2 + 0.14 * (16 * x * x * z * z) ** 2,
    )
  }
  g.computeVertexNormals()
  return g
}
function foliageGeo() {
  let g = new T.IcosahedronGeometry(1, 1),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      r = 1 + 0.34 * noise(x * 8 + y * 5, z * 7)
    p.setXYZ(i, x * r, y * r, z * r)
  }
  g.computeVertexNormals()
  return g
}
// One spray, with a forked stem and many small leaflets. Each tree has
// several tiers in different planes, with gaps between neighbouring boughs.
function crown(cedar) {
  let canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  let c = canvas.getContext('2d')
  const twig = (x, y, u, v, w) => {
    c.lineWidth = w
    c.strokeStyle = '#59412b'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  twig(129, 256, 125, 53, 6)
  for (let j = 0; j < 14; j++) {
    let side = j % 2 ? 1 : -1,
      y = 195 - 11 * j
    let u = 124 + side * (cedar ? (14 - j) * 6.8 : 30 + rnd() * 56),
      v = y - (cedar ? -2 : 24) - rnd() * 22
    twig(127, y + 37, u, v, 3.4)
    for (let f = 0; f < 9; f++) {
      let k = 0.36 + 0.64 * rnd(),
        x = mix(127, u, k),
        z = mix(y + 37, v, k)
      let tx = x + side * (rnd() * 32 - 6),
        tz = z - rnd() * 39
      twig(x, z, tx, tz, 1.6)
      let b = 0.4 + 0.33 * rnd() - tz * 0.0014
      for (let l = 0; l < 19; l++) {
        let q = ~~(255 * clamp(b + rnd() * 0.52))
        c.fillStyle = 'rgb(' + [q, q, q] + ')'
        c.beginPath()
        c.ellipse(
          tx + rnd() * 32 - 16,
          tz + rnd() * 26 - 13,
          5 + rnd() * 6,
          cedar ? 1.65 : 2 + rnd() * 3,
          side * (rnd() - 0.8),
          0,
          6.29,
        )
        c.fill()
      }
    }
  }
  let mat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    side: T.DoubleSide,
    alphaTest: 0.39,
  })
  return mat
}
const leaf = crown(false),
  pine = crown(true)
const geos = [
  new T.BoxGeometry(),
  foliageGeo(),
  new T.CylinderGeometry(0.72, 1, 1, 7),
  roofGeo(),
  new T.BoxGeometry(),
  new T.IcosahedronGeometry(1, 1),
  new T.PlaneGeometry(),
  new T.PlaneGeometry(),
  new T.CylinderGeometry(0.12, 1, 1, 5),
  new T.BoxGeometry(),
]
const matte = new T.MeshStandardMaterial({ roughness: 0.9 }),
  lit = new T.MeshBasicMaterial({ color: 0xffda71 })
function batch(group) {
  const items = geos.map(() => []),
    O = new T.Object3D()
  function add(type, x, y, z, w, h, d, col, angle = 0, tilt = 0) {
    O.position.set(x, y, z)
    O.scale.set(w, h, d)
    O.rotation.set(type === 6 || type === 7 ? -0.48 : 0, angle, tilt, 'YXZ')
    O.updateMatrix()
    items[type].push([O.matrix.clone(), C(col)])
  }
  add.finish = () =>
    items.forEach((list, k) => {
      if (!list.length) return
      const m = new T.InstancedMesh(
        geos[k],
        k === 4 ? lit : k === 6 ? leaf : k === 7 ? pine : matte,
        list.length,
      )
      list.forEach(([mat, c], i) => {
        m.setMatrixAt(i, mat)
        m.setColorAt(i, c)
      })
      m.castShadow = m.receiveShadow = k !== 4 && k !== 6 && k !== 7
      m.frustumCulled = false
      group.add(m)
    })
  return add
}
function village(draw, x, h, z, u, stories = 1, ruined = false, dark = false) {
  const a = (type, u0, v, w, ...args) => {
    if (ruined) {
      if (type === 0 && v > h + 0.21) return
      if (type === 4 || type === 2) return
      if (type === 3) {
        args[3] = 0x45372c
        args[4] = 0.25
        args[5] = 0.38
      }
      v = h + (v - h) * 0.35
    }
    if (type === 4 && dark) args[3] = 0x30221b
    draw(type === 4 && dark ? 9 : type, u0, v, w, ...args)
  }
  let width = 1.4 * u
  a(0, x, h - 0.3, z, width * 1.12, 0.8, u * 1.13, 0x766b55)
  for (let k = 0; k < stories; k++) {
    let y = h + (0.52 + k * 0.91) * u,
      w = width * (1 - k * 0.09)
    a(0, x, y, z, w, 0.96 * u, u, k ? 0x913623 : 0xe5c699)
    for (let j of [-0.38, -0.16, 0.16, 0.38]) {
      a(0, x + j * w, y, z + u * 0.51, 0.048 * u, u, 0.05 * u, 0x502d17)
      a(4, x + j * w, y + 0.06 * u, z + u * 0.55, 0.125 * u, 0.3 * u, 0.06 * u, 0xffab49)
    }
    a(0, x, y - 0.11 * u, z + u * 0.585, w, 0.039 * u, 0.03 * u, 0x391e17)
    a(0, x, y - 0.13 * u, z + u * 0.53, 0.26 * u, 0.68 * u, 0.07 * u, 0x49201a)
    a(3, x, y + 0.39 * u, z, w * 1.32, u, 1.46 * u, k ? 0x30383c : rnd() < 0.33 ? 0x754433 : 0x29363c)
    a(0, x, y + 0.94 * u, z, w * 0.76, 0.09 * u, 0.09 * u, 0x514437)
    for (let j of [-1, 1])
      a(4, x + j * w * 0.56, y + 0.23 * u, z + 0.54 * u, 0.11 * u, 0.21 * u, 0.11 * u, 0xff641c)
  }
}
function decorate(s, group, low) {
  seed = s.level * 19 + 198983
  let a = batch(group),
    [tx, tz] = s.m.town,
    [px, pz] = s.m.pool
  const winter = s.level === 3,
    dry = s.level === 8
  // A gap between the two rows is the path to the watchtower.
  for (let j of [-1, 1]) {
    let x = tx + 2.44 * j
    a(0, x, profile(s, x, tz), tz, 4.15, 0.096, 0.55, 0xbc915d)
    for (let k = -1; k <= 1; k++) {
      let z = tz + k * 1.49 - 0.64
      for (let i = 0; i < 4; i++) {
        let x = tx + j * (1.02 + i * 1.07)
        let y = profile(s, x, z)
        if (i % 2 || (i === 0 && k === 0)) continue
        a(2, x, y + 0.36, z, 0.031, 0.86, 0.031, 0x61381b)
        a(4, x, y + 0.71, z, 0.14, 0.22, 0.14, 0xff982d)
      }
    }
  }
  if ([0, 5, 8, 11].includes(s.level))
    for (let n = -4; n <= 4; n++)
      for (let j = -3; j <= 3; j++) {
        let x = px + n * 0.81,
          z = pz + j * 0.93
        if (hypot(x - px, z - pz) > 3.25) continue
        let y = profile(s, x, z)
        a(0, x, y + 0.03, z, 0.77, 0.1, 0.89, rnd() > 0.4 ? 0xada62f : 0x729233)
        for (let q = -2; q <= 2; q++)
          a(0, x + q * 0.14, y + 0.112, z, 0.07, 0.108, 0.84, rnd() < 0.4 ? 0xcadb53 : 0xffc351)
      }
  for (let j = 0; j < (low ? 4600 : 7800); j++) {
    let x = rnd() * 130 - 32,
      z = rnd() * 87 - 36,
      y = profile(s, x, z),
      d = abs(z - s.m.river(clamp(x, 0, 63)))
    let xx = clamp(Math.round(x), 0, 63),
      zz = clamp(Math.round(z), 0, 35)
    let island = (s.level === 2 || s.level === 4) && x > 20 && x < 51 && d < 4
    if (
      (x >= 0 &&
        x < 64 &&
        z >= 0 &&
        z < 36 &&
        (s.w[xx + 64 * zz] > 0.06 || s.b[xx + 64 * zz] < (64 - xx) * 0.052 + 1.8)) ||
      (!island && d < 5.1) ||
      (s.level === 1 && z > 19 && z < 33 && (abs(x - 14) < 5 || abs(x - 29) < 5)) ||
      (abs(x - (s.level === 11 ? 39 : s.level === 7 ? 18 : 10)) < 1.3 && d < 8.3) ||
      hypot(x - tx, z - tz) < 5.6 ||
      ([0, 5, 8, 11].includes(s.level) && hypot(x - px, z - pz) < 5.9) ||
      y > 18 ||
      noise(x * 0.26, z * 0.26) < -0.12
    )
      continue
    if (
      (s.level === 5 && rnd() < 0.52) ||
      (s.level === 8 && rnd() < 0.74) ||
      (s.level === 10 && rnd() < 0.38)
    )
      continue
    let u = (0.25 + rnd() ** 2 * 0.85) * (d < 10 ? 0.65 : 1),
      t = rnd()
    if (t < 0.19 || (s.level === 6 && t < 0.54)) {
      a(5, x, y, z, u, u * 0.74, u * 0.8, 0x716e5c, rnd() * 3)
      continue
    }
    let c = C(
      winter ? 0x346360 : dry ? 0x9a7624 : t > 0.94 ? 0xcf5313 : t > 0.86 ? 0xe9a831 : 0x365c22,
    ).multiplyScalar(0.55 + rnd() * 0.84)
    let conifer = winter || s.level === 6 || (t < 0.67 && d > 9)
    let rot = rnd() * 6.28,
      h = u * (conifer ? 3.2 : 2.29),
      count = low ? 4 : conifer ? 8 : 7
    let trunk = conifer ? 0x402b22 : 0x533224
    a(8, x, y + h * 0.32, z, u * 0.112, h * 1.16, u * 0.112, trunk)
    for (let j = 0; j < count; j++) {
      let q = j / (count - 1),
        b = rot + j * 2.399,
        spread = conifer ? 0.78 * (1 - q) ** 0.79 : 0.86 * (1 - q) ** 0.55,
        r = u * spread,
        y0 = y + h * (0.19 + q * 0.55),
        lift = u * (conifer ? 0.26 : 0.39 + rnd() * 0.24),
        len = hypot(r, lift),
        scale = u * (conifer ? 1.35 - 0.47 * q : 1.29 + rnd() * 0.31)
      if (!low && j < count - 1)
        a(
          8,
          x + cos(b) * r * 0.5,
          y0 + lift * 0.5,
          z - sin(b) * r * 0.5,
          u * 0.057,
          len,
          u * 0.057,
          trunk,
          b,
          -Math.atan2(r, lift),
        )
      let color = c.clone().multiplyScalar((0.58 + q * 0.98 + rnd() * 0.43) * (conifer ? 0.86 : 1))
      if (winter && j % 2) color.lerp(snow, 0.35 + 0.48 * q)
      a(
        conifer ? 7 : 6,
        x + cos(b) * r * 0.86,
        y0 + lift + scale * 0.18,
        z - sin(b) * r * 0.86,
        scale * (conifer ? 1.08 : 1),
        scale * (conifer ? 0.97 : 0.78),
        1,
        color,
        b,
        -spread * 0.99,
      )
    }
  }
  // Pebble bars and reed clumps follow the natural low terrace, not the
  // high-water contour. Leave the bottom of constructed canals free.
  let toe = batch(group)
  for (let n = 0; n < (low ? 330 : 950); n++) {
    let x = rnd() * 63,
      z = s.m.river(x) + (rnd() > 0.5 ? 1 : -1) * (2.6 + rnd() * 2.8)
    let y = profile(s, x, z),
      i = Math.round(x) + Math.round(z) * W,
      above = y - (64 - x) * 0.052,
      u = 0.05 + rnd() ** 3 * 0.26
    if (s.delta[i] || above < 0.72 || above > 2.55 || noise(x * 0.56, z * 0.83) < -0.13) continue
    if (above < 1.8 || rnd() < 0.6)
      toe(1, x, y, z, u * 1.44, u * 0.8, u, rnd() < 0.6 ? 0x967a58 : 0x5d5441, rnd() * 0.85)
    else
      for (let j = -2; j <= 2; j++)
        toe(
          0,
          x + j * 0.069,
          y + 0.04,
          z + sin(j) * 0.07,
          0.038,
          0.23 + u * 1.4,
          0.032,
          j % 2 ? 0xa69237 : 0x60621f,
          0,
          -j * 0.31,
        )
  }
  toe.finish()
  // Arch the spans well over the central floodway. Each pier and
  // abutment runs down through the local bed, even after scour.
  if ([0, 3, 7, 11].includes(s.level)) {
    let x = s.level === 11 ? 39 : s.level === 7 ? 18 : 10,
      z = s.m.river(x)
    let ends = [-1, 1].map((k) => profile(s, x, z + k * 6.6) + 0.34)
    for (let n = -22; n <= 22; n++) {
      const u = n / 22,
        v = z + 0.3 * n,
        y = mix(...ends, (u + 1) / 2) + (s.level === 11 ? 2.45 : 1.9) * (1 - u * u)
      a(0, x, y, v, 1.28, 0.19, 0.34, n % 4 ? 0x995631 : 0xae7444)
      for (let l of [-1, 1]) {
        const q = x + l * 0.58
        a(0, q, y + 0.51, v, 0.085, 0.105, 0.34, 0xa3361c)
        a(0, q, y - 0.22, v, 0.18, 0.31, 0.36, 0x5b3018)
        if (n % 3 === 0) {
          a(2, q, y + 0.22, v, 0.078, 0.89, 0.078, 0x692115)
          a(0, q, y + 0.7, v, 0.16, 0.1, 0.16, 0xf4bc57)
        }
        if (n % 9 === 0) {
          a(2, q, y - 4, v, 0.21, 8, 0.21, 0x63422b)
          a(0, q, y - 0.62, v, 0.42, 0.61, 0.47, 0x786558)
          a(2, q, y + 0.86, v, 0.055, 1.7, 0.055, 0x551e0a)
          a(0, q + l * 0.18, y + 1.6, v, 0.47, 0.08, 0.11, 0x4a2416)
          a(4, q + l * 0.37, y + 1.31, v, 0.28, 0.46, 0.26, 0xff620a)
          a(0, q + l * 0.37, y + 1.61, v, 0.38, 0.1, 0.38, 0x562e1b)
        }
      }
    }
  }
  // Regional landmarks, with stepped stone foundations and walkways.
  const sites = [
    [],
    [[27, 7, 3]],
    [
      [32, 17, 2],
      [41, 17, 1],
    ],
    [[19, 26, 2]],
    [[24, 18, 2]],
    [
      [33, 24, 1],
      [36, 24, 1],
    ],
    [[46, 27, 3]],
    [[30, 26, 3]],
    [[35, 24, 2]],
    [
      [55, 7, 4],
      [55, 25, 2],
    ],
    [[36, 29, 1]],
    [[33, 7, 4]],
  ]
  for (let [x, z, floors] of sites[s.level]) {
    let y = profile(s, x, z) + 0.22
    a(0, x, y - 2.53, z, 3.25, 5.2, 2.78, 0x716855)
    a(0, x, y + 0.08, z, 3.45, 0.19, 2.91, 0xb6a37f)
    for (let j = 0; j < floors; j++) {
      let r = 1 - j * 0.09
      a(0, x, y + 0.71, z, 1.84 * r, 1.29, 1.54 * r, 0xa1562f)
      for (let k of [-1, 1]) {
        for (let l = -1; l <= 1; l++) {
          a(4, x + l * 0.54 * r, y + 0.83, z + k * 0.78 * r, 0.36 * r, 0.54, 0.06, 0xffaf45)
          a(4, x + k * 0.92 * r, y + 0.83, z + l * 0.43 * r, 0.06, 0.54, 0.3 * r, 0xffad52)
        }
        for (let l of [-1, 1])
          a(2, x + k * 1.11 * r, y + 0.73, z + l * 0.91 * r, 0.098, 1.56, 0.098, 0x79220c)
      }
      a(0, x, y + 1.39, z, 2.55 * r, 0.18, 2.05 * r, 0x772414)
      a(3, x, y + 1.54, z, 3.3 * r, 1.29, 2.93 * r, s.level === 3 ? 0xe8efff : 0x233841)
      y += 1.96
    }
    a(2, x, y + 0.58, z, 0.11, 1.12, 0.11, 0xffb338)
  }
  if (s.level === 5 || s.level === 8) {
    let x = px - 5.75,
      z = pz,
      y = profile(s, x, z) + 1.89
    for (let l of [-1, 1]) {
      a(0, x, y - 2.16, z + l * 0.75, 0.34, 4.69, 0.26, 0x6c401e)
      a(0, x, y, z, 0.33, 0.35, 2.37, 0x382116)
    }
  }
  a.finish()
}
function clear(g) {
  for (let m of g.children) m.dispose?.()
  g.clear()
}
export async function create(canvas, forceWebGL, low, adaptive = false) {
  let renderer = new T.WebGPURenderer({ canvas, forceWebGL, antialias: /*ps+*/!!self.__ps || /*ps-*/!low && !(adaptive && crisp.touch), alpha: false })
  await renderer.init()
  renderer.shadowMap.enabled = !low
  renderer.shadowMap.type = adaptive && crisp.touch ? T.BasicShadowMap : T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  let scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 0.4, 320)
  scene.background = C(0xffdeae)
  scene.fog = new T.FogExp2(0xffedca, 0.004)
  let sun = new T.DirectionalLight(0xffe3b3, 3.7),
    hemi = new T.HemisphereLight(0xe2f4ff, 0xaa8768, 1.75)
  sun.position.set(-6, 39, -12)
  sun.target.position.set(32, 0, 18)
  Object.assign(sun.shadow.camera, { left: -43, right: 43, bottom: -39, top: 39, near: 0.1, far: 120 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.castShadow = true
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.045
  let terrainMat = new T.MeshStandardMaterial({
    vertexColors: true,
    map: groundTex,
    bumpMap: groundTex,
    bumpScale: 0.12,
    roughness: 0.96,
  })
  let waterMat = new T.MeshPhongMaterial({
    vertexColors: true,
    bumpMap: ripples,
    bumpScale: 0.087,
    map: ripples,
    shininess: 88,
    specular: C(0x365664),
    side: T.DoubleSide,
  })
  let land = plane(-6, -6, 75, 47, low ? 2 : 3, terrainMat),
    water = plane(-6, -6, 75, 47, low ? 2 : 3, waterMat)
  let hills = [
    plane(-75, -94, 214, 88, 1, terrainMat),
    plane(-75, 41, 214, 32, 1, terrainMat),
    plane(-75, -6, 69, 47, 1, terrainMat),
    plane(69, -6, 70, 47, 1, terrainMat),
  ]
  land.castShadow = true
  let dec = new T.Group(),
    build = new T.Group()
  let glows = new T.Group()
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  let dc = cv.getContext('2d'),
    grad = dc.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, '#ffcd74')
  grad.addColorStop(0.27, '#ff803198')
  grad.addColorStop(1, '#e4510000')
  dc.fillStyle = grad
  dc.fillRect(0, 0, 64, 64)
  const lightMat = new T.SpriteMaterial({
    map: new T.CanvasTexture(cv),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const lamps = []
  for (let j = 0; j < 18; j++) {
    let sp = new T.Sprite(lightMat)
    sp.scale.set(1.54, 1.54, 1)
    glows.add(sp)
    lamps.push(sp)
  }
  scene.add(glows)
  const houses = new T.Group(),
    people = new T.Group()
  scene.add(houses, people)
  const households = []
  let homeState = -1,
    visiting = false
  const smoke = new T.Group()
  const wisps = []
  const vapor = new T.SpriteMaterial({
    map: lightMat.map,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    color: 0xc3e1ed,
  })
  // A neutral soft alpha mask for cooking smoke.
  const mask = document.createElement('canvas')
  mask.width = mask.height = 64
  const pen = mask.getContext('2d')
  const puff = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
  puff.addColorStop(0, '#ffffffe0')
  puff.addColorStop(1, '#ffffff00')
  pen.fillStyle = puff
  pen.fillRect(0, 0, 64, 64)
  vapor.map = new T.CanvasTexture(mask)
  for (let j = 0; j < 30; j++) {
    let sp = new T.Sprite(vapor)
    smoke.add(sp)
    wisps.push(sp)
  }
  scene.add(smoke)
  function kitchens(t) {
    for (let j = 0; j < wisps.length; j++) {
      let k = 3 * (j % 6),
        o = households[k],
        f = (j * 1.37 + t * 0.32) % 1
      let sp = wisps[j]
      sp.visible = lamps[k].visible && s.w[s.town] < 0.12
      if (!sp.visible) continue
      sp.position.set(
        o.x - 0.3 + f * f * 1.35 + 0.07 * sin(10 * f + k),
        lamps[k].position.y + 0.47 + f * 2.45,
        o.z - 0.2,
      )
      sp.scale.setScalar(0.26 + f * 0.91)
    }
  }
  function settle() {
    let [tx, tz] = s.m.town
    households.length = 0
    for (let [k, row] of [
      [1.54, [-3.7, -2.45, 2.32, 3.62]],
      [-0.01, [-3.54, -2.05, 1.87, 3.35]],
      [-1.54, [-3.67, -2.42, -1.22, 0, 1.28, 2.45, 3.7]],
      [-2.83, [-2.78, -0.71, 1.53]],
    ]) {
      for (let u of row) {
        let x = tx + u,
          z = tz + k + (rnd() - 0.5) * 0.32
        households.push({
          x,
          z,
          i: idx(Math.round(x), Math.round(z)),
          size: 0.48 + rnd() * 0.21,
          levels: rnd() < 0.21 && k < 0 ? 2 : 1,
        })
      }
    }
    homeState = -1
  }
  function rebuild() {
    let [tx, tz] = s.m.town
    let damaged = Math.min(households.length, Math.floor(((100 - s.hp) * households.length) / 100 + 0.5))
    let mask = 0
    for (let [j, m] of households.entries()) if (s.w[m.i] > 0.12) mask |= 1 << j
    if (homeState === mask + damaged * 67108864) return
    homeState = mask + damaged * 67108864
    clear(houses)
    let a = batch(houses),
      prev = seed
    seed = 718 + s.level
    for (let [j, { x, z, i, size, levels }] of households.entries()) {
      let y = profile(s, x, z),
        ruin = j < damaged,
        dark = ruin || s.w[i] > 0.12
      village(a, x, y, z, size, levels, ruin, dark)
      lamps[j].position.set(x, y + 0.54, z + 0.38)
      lamps[j].visible = !dark
      if (!dark && j % 3 === 0) {
        a(0, x - 0.3, y + 0.43, z - 0.2, 0.12, 0.96, 0.13, 0x674733)
      }
      if (ruin)
        for (let q of [-1, 1])
          a(0, x + 0.23 * q, y + 0.2, z + 0.31, 0.63, 0.103, 0.1, 0x81553e, q * 0.64, 0.27 * q)
    }
    let h = profile(s, tx, tz)
    village(a, tx, h, tz, 0.91, 3, false, s.hp <= 0)
    // Steps to the square, a river landing and market awnings.
    for (let k = 0; k < 4; k++) {
      a(0, tx, h + 0.12 - 0.045 * k, tz + 0.52 + 0.094 * k, 1.12, 0.106, 0.15, 0xa48f70)
    }
    for (let j of [-1, 1]) {
      let x = tx + j * 1.56,
        z = tz + 1.46,
        y = profile(s, x, z)
      for (let k of [-1, 1]) {
        a(2, x + k * 0.277, y + 0.38, z, 0.026, 0.88, 0.026, 0x3b2517)
        a(0, x + k * 0.277, y + 0.86, z, 0.075, 0.25, 0.079, 0x6b321b)
      }
      for (let k = -2; k <= 2; k++) {
        a(0, x + k * 0.138, y + 0.75, z, 0.14, 0.04, 0.58, k % 2 ? 0xf4cd88 : j > 0 ? 0xa12712 : 0x17666c)
        a(1, x + k * 0.113, y + 0.32, z, 0.081, 0.106, 0.091, k % 2 ? 0xb92814 : 0xe2a72c)
      }
      a(0, x, y + 0.18, z, 0.61, 0.22, 0.4, 0x6c4221)
    }
    for (let k = 0; k < 8; k++) a(0, tx, h + 0.19, tz + 2.51 + 0.182 * k, 1.44, 0.13, 0.16, 0x815339)
    for (let k of [-1, 1])
      for (let n = 0; n < 3; n++) {
        a(2, tx + k * 0.65, h - 0.26, tz + 2.44 + n * 0.65, 0.063, 1.26, 0.063, 0x482510)
      }
    seed = prev
    a.finish()
    sun.shadow.needsUpdate = true
  }
  // Animated residents share three instanced meshes, including their carried lights.
  const citizens = new T.InstancedMesh(geos[0], matte, 196),
    hats = new T.InstancedMesh(geos[8], matte, 32),
    lanterns = new T.InstancedMesh(geos[4], lit, 32),
    actor = new T.Object3D()
  people.add(citizens, hats, lanterns)
  for (let m of people.children) m.frustumCulled = false
  function residents(t) {
    let [tx, tz] = s.m.town
    for (let m of people.children) m.count = 0
    function part(m, x, y, z, w, h, d, color, tilt = 0) {
      actor.position.set(x, y, z)
      actor.rotation.z = tilt
      actor.scale.set(w, h, d)
      actor.updateMatrix()
      m.setMatrixAt(m.count, actor.matrix)
      m.setColorAt(m.count++, temp.set(color))
    }
    let locals = low ? 12 : 22
    const evac = s.level === 1 && s.phase >= 2 && !s.inspections
    for (let j = 0; j < locals + (evac ? 8 : 0); j++) {
      let side = j % 2 ? -1 : 1,
        row = (j % 3) - 1
      let danger = s.w[s.town] > 0.08 || s.hp < 98 || s.marks.some((m) => s.level === 7 && m.state === 1)
      let x = tx + side * (0.47 + (row === 1 ? 1.33 : 3.36) * (0.5 + 0.5 * sin(t * 0.68 + j * 4.08))),
        z = tz + 0.798 + row * 1.55 + 0.1 * sin(j)
      if (j % 4 === 0) {
        x = tx + 1.16 * sin(t * 0.76 + j)
        z = tz + 1.52 + 0.23 * cos(j)
      }
      let flood = sample(s.w, x, z)
      let shelter = clamp((100 - s.hp - j * 2.2) / 13 + flood * 0.97)
      if (danger || shelter) {
        x = mix(x, tx + side * (0.41 + (j % 5) * 0.41), shelter)
        z = mix(z, tz - 3.42 - ((j >> 1) % 2) * 0.34, shelter)
      }
      if (j >= locals) {
        const step = j - locals
        x =
          (s.phase === 2 ? 14 : 29) +
          clamp((s.time / (s.phase === 3 ? 46 : 36)) * 1.42 - step * 0.061) * 10 -
          5
        z = 29 + ((step % 2) - 0.5) * 0.68
        danger = true
      }
      let y = profile(s, x, z),
        stride = sin(t * (danger ? 14 : 8) + j)
      y += 0.026 + 0.02 * abs(stride)
      let col = [0x228498, 0xb51d10, 0xffd171, 0x36394a, 0xeee4cb][j % 5]
      for (let l of [-1, 1]) {
        part(citizens, x + l * 0.047, y + 0.112, z, 0.066, 0.21, 0.081, 0x272029, stride * l * 0.57)
        part(
          citizens,
          x + l * 0.115,
          y + 0.32,
          z,
          0.055,
          0.186,
          0.084,
          col,
          l * (danger ? 1.1 : 0.4) + stride * 0.25,
        )
      }
      part(citizens, x, y + 0.288, z, 0.18, 0.246, 0.143, col)
      part(citizens, x, y + 0.456, z, 0.126, 0.144, 0.124, 0xf4b885)
      part(hats, x, y + 0.554, z, 0.173, 0.138, 0.173, j % 4 ? 0xdfa449 : 0x2b2521)
      if (j % 3 === 0 || danger)
        part(
          lanterns,
          x + side * 0.19,
          y + (danger ? 0.52 : 0.28) + 0.06 * stride,
          z + 0.08,
          0.111,
          0.154,
          0.105,
          0xffac41,
        )
    }
    for (let m of people.children) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true
  }
  let boat = new T.Group(),
    fire = new T.Group(),
    hull = batch(boat)
  hull(0, 0, 0, 0, 3, 0.35, 1.3, 0x572412)
  for (let j of [-1, 1]) {
    hull(0, j * 1.66, 0.15, 0, 0.79, 0.31, 1.17, 0x854829, 0, j * 0.34)
    hull(4, j * 1.1, 0.56, 0, 0.15, 0.35, 0.21, 0xff6123)
    hull(0, 0, 0.25, j * 0.62, 3.25, 0.23, 0.08, 0x582913)
  }
  hull(0, 0, 1, 0, 0.08, 2.7, 0.08, 0x472e22)
  hull(0, 0, 1.55, 0.04, 1.72, 1.32, 0.07, 0xf0cd97, 0.35)
  for (let j = 0; j < 5; j++) hull(0, 0, 0.97 + j * 0.3, 0.09, 1.82, 0.046, 0.1, 0x985427, 0.35)
  hull(0, 0.43, 2.39, 0, 0.86, 0.28, 0.1, 0xb52e1b)
  hull.finish()
  scene.add(boat, fire)
  let rainGeom = new T.BufferGeometry(),
    drops = new Float32Array((low ? 320 : 1850) * 6)
  rainGeom.setAttribute('position', new T.BufferAttribute(drops, 3))
  // A shared atlas of soft ember cores and billowing soot, advected by wind.
  const sparks = []
  const flameCanvas = document.createElement('canvas')
  flameCanvas.width = 96
  flameCanvas.height = 160
  const painter = flameCanvas.getContext('2d'),
    texels = painter.createImageData(96, 160)
  for (let y = 0; y < 160; y++)
    for (let x = 0; x < 96; x++) {
      const index = (y * 96 + x) * 4,
        u = x / 48 - 1,
        v = y / 160
      const tongues = fb(x * 0.063, y * 0.025) * 0.31
      let heat =
        clamp((v * 0.83 + 0.07 - abs(u + sin(y * 0.087) * 0.135) - tongues) * 2.2) * clamp((1 - v) * 8)
      texels.data.set([255, 36 + 204 * heat, 8 + 127 * heat * heat, 255 * clamp(heat * 1.45)], index)
    }
  painter.putImageData(texels, 0, 0)
  const tongues = new T.SpriteMaterial({
    map: new T.CanvasTexture(flameCanvas),
    depthWrite: false,
    transparent: true,
    opacity: 0.76,
    blending: T.AdditiveBlending,
  })
  const halo = new T.SpriteMaterial({
    map: lightMat.map,
    depthWrite: false,
    transparent: true,
    opacity: 0.23,
    blending: T.AdditiveBlending,
  })
  const coal = new T.SpriteMaterial({
    map: lightMat.map,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
  })
  const soot = new T.SpriteMaterial({
    map: lightMat.map,
    depthWrite: false,
    transparent: true,
    color: 0x342e34,
    opacity: 0.66,
  })
  for (let j = 0; j < 8 * 26; j++) {
    const q = new T.Sprite(j % 26 > 19 ? soot : j % 26 === 0 ? halo : j % 26 < 15 ? tongues : coal)
    fire.add(q)
    sparks.push(q)
  }
  function blaze(t) {
    fire.visible = s.level === 7
    if (!fire.visible) return
    let n = 0
    for (let m of s.marks)
      if (m.state === 1) {
        for (let j = 0; j < 26; j++) {
          const q = sparks[n++],
            smoke = j > 19
          let u = (0.277 * j + t * (smoke ? 0.37 : 0.93 + 0.1 * sin(j))) % 1
          let w = smoke ? 1.25 + u * 2.3 : j === 0 ? 4.5 : j < 15 ? 0.19 + (1 - u) * 0.87 : 0.12
          q.scale.set(w, j === 0 ? 4.9 : smoke ? w : w * 2.05, 1)
          q.position.set(
            (m.i % 64) + sin(j * 14) * 0.54 + (smoke ? u * 2.4 : 0.38 * u * u),
            s.b[m.i] + (j === 0 ? 0.38 : smoke ? 1.8 + u * 3 : 0.48 + u * (j < 15 ? 1.68 : 3.33)),
            (m.i >> 6) + cos(j * 5) * 0.48 + 0.11 * sin(t * 7 + j),
          )
          q.visible = true
        }
      }
    while (n < sparks.length) sparks[n++].visible = false
  }
  const rain = new T.LineSegments(
    rainGeom,
    new T.LineBasicMaterial({ color: 0xe2ffff, transparent: true, opacity: 0.32 }),
  )
  rain.frustumCulled = false
  let flowgeom = new T.BufferGeometry(),
    streams = new Float32Array((low ? 340 : 940) * 18),
    particles = new Float32Array(streams.length / 9)
  // Advected tapered streaks. Use the direction of the local flux, including
  // side channels and reverse tides. Quiescent water has no white streaks.
  flowgeom.setAttribute('position', new T.BufferAttribute(streams, 3))
  const lines = new T.Mesh(
    flowgeom,
    new T.MeshBasicMaterial({
      color: 0xfff8da,
      transparent: true,
      depthWrite: false,
      opacity: 0.47,
      side: T.DoubleSide,
    }),
  )
  lines.frustumCulled = false
  function streamers(dt, t) {
    let k = 0
    for (let j = 0; j < particles.length; j += 2) {
      let x = particles[j],
        z = particles[j + 1]
      if (x <= 0 || x >= 62.97 || z <= 0 || z >= 34.97 || sample(s.w, x, z) < 0.095 || rnd() < dt * 0.46) {
        x = rnd() * 62.85
        z = rnd() < 0.58 ? s.m.river(x) + rnd() * 9 - 4.5 : rnd() * 34.95
        particles[j] = x
        particles[j + 1] = z
        continue
      }
      let d = sample(s.w, x, z),
        vx = sample(s.vx, x, z),
        vz = sample(s.vy, x, z)
      let mag = Math.sqrt(vx * vx + vz * vz)
      if (mag < 0.001) continue
      let v = mag / (d + 0.055),
        dx = vx / mag,
        dz = vz / mag,
        f = clamp((v - 0.02) * 6 + mag * 0.68),
        r = sin(j * 3.4 + t * 3) * 0.5 + 0.5
      if (s.status === 'run' || menu) {
        particles[j] += dx * v * dt * 8
        particles[j + 1] += dz * v * dt * 8
      }
      if (f < 0.09 || r < 0.08) continue
      let len = (0.35 + f * 1.43) * (0.25 + r * 0.75),
        wid = (0.014 + 0.044 * f) * r,
        u = x + dx * len,
        b = z + dz * len
      if (u < 0 || u >= 63 || b < 0 || b >= 35 || sample(s.w, u, b) < 0.09) continue
      let h = sample(s.b, x, z) + d + 0.064,
        end = sample(s.b, u, b) + sample(s.w, u, b) + 0.064,
        m = x + dx * len * 0.69,
        n = z + dz * len * 0.69,
        y = mix(h, end, 0.69) + 0.033 * f
      if (abs(end - h) > 0.46) continue
      streams[k++] = x
      streams[k++] = h
      streams[k++] = z
      streams[k++] = m + dz * wid
      streams[k++] = y
      streams[k++] = n - dx * wid
      streams[k++] = u
      streams[k++] = end
      streams[k++] = b
      streams[k++] = x
      streams[k++] = h
      streams[k++] = z
      streams[k++] = m - dz * wid
      streams[k++] = y
      streams[k++] = n + dx * wid
      streams[k++] = u
      streams[k++] = end
      streams[k++] = b
    }
    lines.visible = k > 0
    flowgeom.setDrawRange(0, k / 3)
    flowgeom.attributes.position.needsUpdate = true
  }
  scene.add(land, water, dec, build, sun, sun.target, hemi, rain, lines, ...hills)
  const wheel = new T.Group(),
    carts = [new T.Group(), new T.Group()]
  {
    const a = batch(wheel)
    for (let l of [-1, 1])
      for (let j = 0; j < 24; j++) {
        let k = (j * Math.PI) / 12
        a(0, cos(k) * 1.76, sin(k) * 1.76, l * 0.4, 0.49, 0.14, 0.143, 0x612b12, 0, k + 1.57)
        if (j % 2 === 0 && j < 12) a(0, 0, 0, l * 0.4, 3.46, 0.095, 0.1, 0xaa6027, 0, k)
        if (l > 0) a(0, cos(k) * 1.77, sin(k) * 1.77, 0, 0.167, 0.49, 0.98, 0xbd7434, 0, k + 1.57)
      }
    a.finish()
    for (const cart of carts) {
      const b = batch(cart)
      b(0, 0, 0.63, 0, 1.93, 0.22, 1.15, 0x693920)
      for (let j of [-1, 1]) {
        b(0, 0, 0.85, 0.55 * j, 1.9, 0.44, 0.12, 0x8e4f24)
        b(0, 1.12, 0.53, 0.39 * j, 1.66, 0.083, 0.083, 0x562814)
        for (let i = 0; i < 12; i++) {
          const t = (i * Math.PI) / 6
          b(0, cos(t) * 0.445, 0.49 + sin(t) * 0.445, 0.65 * j, 0.095, 0.26, 0.12, 0x47251a, 0, t)
          if (i % 2 === 0) b(0, 0, 0.49, 0.65 * j, 0.88, 0.045, 0.075, 0xd89544, 0, t)
        }
        for (let i of [-1, 1]) b(0, i * 0.82, 1.15, j * 0.55, 0.08, 1.37, 0.08, 0x51260c)
      }
      for (let i = -4; i <= 4; i++)
        b(0, 0, 1.89 - i * i * 0.022, 0.15 * i, 2.06, 0.14, 0.19, i % 3 ? 0xe6ad4b : 0xb7331d)
      b(4, 0.87, 1.41, 0.52, 0.22, 0.35, 0.21, 0xff850e)
      b.finish()
    }
    scene.add(wheel, ...carts)
  }
  let s,
    lastTick = -1,
    lastAction = -1,
    pitch = 0.86,
    rot = 0.09,
    cx = 31.5,
    cz = 17.5,
    zoom = 1,
    menu = false,
    wet = 0
  let frameCost = 0,
    elapsed = 0,
    count = 0,
    scale = 1
  // The HUD and picking remain at full display resolution. Scale only the 3D framebuffer.
  function tune(dt) {
    if (!crisp.touch /*ps+*/||self.__ps /*ps-*/|| !adaptive || low || !dt || document.hidden) return
    elapsed += dt
    count++
    if (elapsed < 1.6) return
    frameCost = elapsed / count
    let next = scale
    if (frameCost > 1 / 53) next = max(0.64, scale * 0.91)
    else if (frameCost < 1 / 59.6 && elapsed > 1.55) next = min(1, scale + 0.012)
    if (abs(next - scale) > 0.01) {
      scale = next
      renderer.setPixelRatio(scale)
    }
    elapsed = count = 0
  }
  function size() {
    renderer.setSize(innerWidth, innerHeight, false)
    renderer.setPixelRatio(low/*ps+*/ && !self.__ps/*ps-*/ ? Math.min(1, 1100 / innerWidth) : crisp.touch ? /*ps+*/(self.__ps?v=>__ps.ratio(v,0,0,0.64):Number)(/*ps-*/scale/*ps+*/)/*ps-*/ : adaptive ? crisp.ratio(1) : min(devicePixelRatio, 2))
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  size()
  crisp.on(size)
  for (let m of [land, ...hills]) {
    let p = m.geometry.attributes.position
    m.userData.f = Float32Array.from({ length: p.count }, (_, j) => fb(p.getX(j) * 0.33, p.getZ(j) * 0.33))
    m.userData.n = Float32Array.from({ length: p.count }, (_, j) => fb(p.getX(j) * 1.7, p.getZ(j) * 1.7))
  }
  // A vertex samples a 2x2 stencil. Repaint only where those columns or
  // neighbours changed. Do not reuse the cache between replays or valleys.
  const changed = new Uint8Array(N),
    lastBed = new Float32Array(N),
    lastDelta = new Float32Array(N),
    lastWet = new Float32Array(N),
    lastFlag = new Uint8Array(N)
  let cacheOwner = null
  function dirtyTerrain() {
    const full = cacheOwner !== s
    cacheOwner = s
    changed.fill(full ? 1 : 0)
    let pending = full
    for (let i = 0; i < N; i++) {
      let b = s.b[i],
        wet = s.wet[i],
        d = s.delta[i],
        flag = +(s.wall[i] > 4) + (s.ice[i] ? 2 : 0)
      if (!full && lastBed[i] === b && lastWet[i] === wet && lastDelta[i] === d && lastFlag[i] === flag)
        continue
      if (!full) {
        for (let j = i - W; j <= i + W; j += W) changed[j - 1] = changed[j] = changed[j + 1] = 1
      }
      lastBed[i] = b
      lastWet[i] = wet
      lastFlag[i] = flag
      lastDelta[i] = d
      pending = true
    }
    return pending
  }
  function updateLand(mesh) {
    const active = mesh === land
    if (active && !dirtyTerrain()) return
    let a = mesh.geometry.attributes,
      { position: p, color: c } = a
    for (let j = 0; j < p.count; j++) {
      let x = p.getX(j),
        z = p.getZ(j),
        u = clamp(x, 0, 62.998),
        v = clamp(z, 0, 34.998),
        i = Math.round(u) + 64 * Math.round(v)
      if (active && !changed[i]) continue
      let h = profile(s, x, z),
        f = mesh.userData.f[j],
        d = abs(z - s.m.river(u)),
        bed = sample(s.delta, u, v)
      let edge =
          (s.level === 2 || s.level === 4) && x > 18 && x < 54
            ? clamp((h - (64 - x) * 0.052 - 1) * 0.66)
            : clamp((d - 4) * 0.55),
        n = mesh.userData.n[j]
      let terrace = h - (64 - x) * 0.052
      let cut = clamp(-bed * 1.45),
        fill = clamp(bed * 1.45)
      if (d < 6 && terrace > 0.9 && terrace < 2.65 && !bed && x > 0 && x < 63)
        h += 0.061 * sin(terrace * 10 + n * 0.82)
      h += (n * (0.095 + clamp((h - 4) / 5) * 0.53) + f * 0.1) * (1 - 0.78 * (cut + fill))
      p.setY(j, h)
      temp
        .copy(moss)
        .lerp(s.level === 8 ? straw : elm, clamp(0.67 + f))
        .lerp(straw, clamp(0.36 + f * 0.94))
      temp.lerp(rock, clamp((h - 4) * 0.23 + n * 0.6)).lerp(sand, 1 - edge)
      if (d < 6.1) {
        temp.lerp(soil, clamp(1 - (terrace - 1.0) * 2.3 + n * 0.39))
        if (terrace > 1.21 && terrace < 2.58)
          temp.multiplyScalar(0.91 + 0.25 * sin(terrace * 10 + 0.4 * f) + 0.12 * n)
      }
      if (s.level === 3 || h > 13)
        temp.lerp(snow, clamp((s.level === 3 ? 0.82 : (h - 13) * 0.1) + f * 0.65))
      let road = abs(z - s.m.town[1] + sin(x * 0.41) * 0.75)
      if (x > 8 && x < s.m.town[0] && road < 0.78 + n * 0.18) temp.lerp(sand, 0.77)
      if (s.level === 2 && x > 19 && x < 50 && d < 4) temp.lerp(rock, 0.58)
      if (s.level === 8 || s.level === 10) temp.lerp(soil, 0.31)
      if (s.level === 5 && d > 6) temp.lerp(snow, 0.4)
      if (s.ice[i]) temp.copy(ice).lerp(sky, clamp(0.35 + n * 0.8 + sin(5.1 * h + f) * 0.12))
      if (s.level === 7) {
        let r = hypot(x - s.m.town[0], z - s.m.town[1])
        if (r < 6) temp.lerp(sand, 0.7).multiplyScalar(2.5)
      }
      temp
        .lerp(soil, cut)
        .lerp(sand, fill)
        .lerp(rock, s.wall[i] > 4 ? 0.92 : 0)
        .multiplyScalar(
          (1 + n * 0.54) * (1 - s.wet[i] * 0.54) * (1 - cut * 0.58 + (cut + fill) * sin(h * 12) * 0.16),
        )
      c.setXYZ(j, temp.r, temp.g, temp.b)
    }
    p.needsUpdate = c.needsUpdate = true
    surfaceNormals(mesh.geometry)
  }
  function updateWater(t) {
    let { position: p, color: c } = water.geometry.attributes
    for (let j = 0; j < p.count; j++) {
      let x = p.getX(j),
        z = p.getZ(j),
        u = clamp(x, 0, 62.998),
        v = clamp(z, 0, 34.998),
        i = Math.round(u) + 64 * Math.round(v)
      // Continue the last interior section through the outlet apron. The sink cell
      // contains only the remainder after discharge and would draw a vertical seam.
      if (u > 62 && s.level !== 9 && s.level !== 11) u = 62
      let a = sample(s.w, u, v)
      if (a < 0.003 && x > 0 && x < 63) {
        p.setY(j, land.geometry.attributes.position.getY(j) - 0.24)
        c.setXYZ(j, 0.04, 0.18, 0.17)
        continue
      }
      let h = sample(s.b, u, v),
        spd
      let xi = floor(u),
        zi = floor(v),
        ii = xi + 64 * zi,
        fx = u - xi,
        fz = v - zi
      let sum = 0,
        wh = 0
      for (let k = 0; k < 4; k++) {
        let q = ii + (k & 1) + (k >> 1) * 64,
          wt = (k & 1 ? fx : 1 - fx) * (k & 2 ? fz : 1 - fz) * clamp(s.w[q] * 13)
        sum += wt
        wh += wt * (s.b[q] + s.w[q])
      }
      if (sum > 0.001) h = wh / sum - a
      if (x > u || x < 0) h -= (x - u) * 0.052
      if (a < 0.003 || abs(z - v) > 1) {
        p.setY(j, profile(s, x, z) - 0.34)
        c.setXYZ(j, 0.03, 0.12, 0.12)
        continue
      }
      let vx = sample(s.vx, u, v),
        vz = sample(s.vy, u, v)
      spd = Math.sqrt(vx * vx + vz * vz)
      let speed = spd / (a + 0.09),
        run = clamp((speed - 0.045) * 5.5),
        chop = clamp((spd - 0.08) * 3 + run * 0.58)
      let n = noise(x * 2.1 - t * 1.4, z * 3.5 + t * 0.26),
        wave = noise(x * 0.74 - t * 0.84, z * 1.83),
        crest = max(0, wave + 0.62 * n)
      p.setY(j, h + a + 0.027 + (n * 0.07 + wave * 0.09) * (0.5 + chop * 1.9))
      let load = sample(s.mud, u, v) / (a + 0.01)
      let dirty = clamp((load - 0.023 + n * 0.006 + wave * 0.009) * (s.level === 10 ? 38 : 26))
      dirty = dirty * dirty * (3 - 2 * dirty) * (0.89 - 0.1 * wave)
      const depth = 1 - 1 / (1 + a * 2.2)
      slurry.copy(clay).lerp(loam, 1 - 1 / (1 + a * 1.2))
      temp
        .copy(sea)
        .lerp(deep, 1 - (1 - depth) ** 1.5)
        .lerp(slurry, dirty)
        .multiplyScalar(1 + 0.39 * wave + 0.22 * n)
        .lerp(sky, clamp((n + wave - 0.08) * 0.38 + 0.08) * (1 - dirty * 0.52))
        .lerp(foam, clamp((0.16 - a) * 4) * clamp(spd * 11 + 0.24) * clamp(1 + wave * 2.4))
        .lerp(foam, clamp((crest - 0.135) * 3.4) * chop + 0.17 * clamp(1 - a * 7) * run)
        .lerp(ice, clamp(s.ice[i]))
      c.setXYZ(j, temp.r, temp.g, temp.b)
    }
    p.needsUpdate = c.needsUpdate = true
    surfaceNormals(water.geometry)
  }
  function engineering() {
    clear(build)
    let a = batch(build)
    for (let i = 0; i < N; i++) {
      let x = i % W,
        z = (i / W) | 0,
        h = s.b[i]
      // Cold blue undersides and overlapping plates follow the real jam.
      if (s.ice[i]) {
        for (let j = -2; j <= 2; j++) {
          const u = sin(i * 2.61 + j * 6.91),
            v = sin(i * 1.47 + j * 2.86)
          const dx = j * 0.36 + v * 0.12,
            dz = u * 0.34
          const y = profile(s, x + dx, z + dz)
          a(0, x + dx, y, z + dz, 0.69, 0.53, 0.74, u > 0 ? 0x64adbe : 0x93cfd6, v * 0.57, u * 0.52)
          a(
            0,
            x + dx - 0.13 * u,
            y + 0.26,
            z + dz,
            0.72,
            0.11,
            0.76,
            u > 0 ? 0xd5f3f3 : 0xeff9fa,
            v * 0.57,
            u * 0.52,
          )
        }
      }
      const bank = s.wall[i] > 0,
        cut = s.delta[i] < -0.1
      if (!(s.gate[i] || bank || cut)) continue
      let along = (j) => (s.gate[i] ? s.gate[j] : bank ? s.wall[j] : s.delta[j] < -0.1)
      let turn = !!along(i + 64) + !!along(i - 64) > !!along(i + 1) + !!along(i - 1)
      const place = (kind, t, y, q, w, r, d, color, tilt = 0) =>
        a(
          kind,
          x + (turn ? q : t),
          h + y,
          z + (turn ? t : q),
          w,
          r,
          d,
          color,
          turn ? -Math.PI / 2 : 0,
          tilt,
        )
      if (s.gate[i]) {
        for (let l of [-1, 1]) {
          place(0, l * 0.43, 0.92, 0, 0.14, 3.65, 0.27, 0x391c11)
          place(0, l * 0.43, 2.75, 0, 0.17, 0.13, 0.33, 0xdeae5b)
        }
        let shut = s.gate[i] === 1
        for (let n = 0; n < (shut ? 7 : 2); n++)
          place(0, 0, 2.33 - n * 0.376, 0, 0.77, 0.35, 0.18, shut ? 0xb72a11 : 0x206461)
        place(0, 0, 2.55, 0, 1.04, 0.13, 0.37, 0xe5c99a)
      } else if (bank) {
        let stone = s.wall[i] > 4
        // Retaining cribs on tall exposed faces. The cap stays at bed height.
        for (let side of [-1, 1]) {
          const base = s.b[i + side * (turn ? 1 : W)]
          const rows = min(8, floor((h - base) / 0.52))
          for (let j = 1; j <= rows; j++) {
            const dz = side * (0.36 + j * 0.046)
            place(0, 0, -j * 0.48, dz, 1.03, 0.49, 0.34, j % 2 ? 0x845736 : 0x62412b)
            for (let k of [-1, 1])
              place(0, k * 0.38, -j * 0.48, dz + side * 0.18, 0.093, 0.55, 0.106, 0x432b23)
          }
        }
        // Two bonded rows behind paired timber rails.
        place(0, 0, -0.08, 0, 0.99, 0.38, 0.7, stone ? 0x454746 : 0x74431c)
        for (let j of [-1, 1]) {
          place(0, 0, 0.09, j * 0.34, 1.01, 0.12, 0.095, stone ? 0x333939 : 0x522811)
          place(0, 0.41, 0.02, 0.33 * j, 0.1, 0.57, 0.1, 0x442511)
          place(0, 0.41, 0.31, 0.33 * j, 0.098, 0.06, 0.105, 0xf5d083)
          for (let n of [-1, 1])
            place(0, 0.228 * n, 0.166, j * 0.15, 0.43, 0.172, 0.28, stone ? 0xbac1bc : 0xddac60)
        }
        if ((x + z) % 4 === 0 || !along(i + (turn ? 64 : 1))) {
          place(2, 0, 0.84, 0, 0.036, 1.5, 0.036, 0x402519)
          place(0, 0.31, 1.37, 0, 0.61, 0.34, 0.046, stone ? 0x17687b : 0xed3815)
          place(0, 0.16, 1.37, 0, 0.08, 0.35, 0.056, 0xffdb84)
        }
      } else {
        // Survey stakes on the actual cut lip, including in the dry phase.
        for (let j of [-1, 1]) {
          let k = i + j * (turn ? 1 : 64)
          if (s.delta[k] < -0.1 || s.wall[k] || s.b[k] < h + 0.36) continue
          let y = profile(s, x + (turn ? 0.8 * j : 0), z + (turn ? 0 : 0.8 * j)) - h
          place(2, 0, y + 0.15, j * 0.8, 0.065, 0.93, 0.065, 0x48231a)
          place(0, 0, y + 0.55, j * 0.8, 0.14, 0.19, 0.14, 0xffe7a6)
          place(0, 0, y + 0.4, j * 0.8, 0.14, 0.11, 0.14, 0xdc3b0d)
          place(0, 0, y + 0.02, j * 0.8, 0.98, 0.13, 0.15, 0xc68143)
        }
      }
    }
    if (s.level === 1 && s.phase) {
      // Reeds and depth poles on the two storage banks.
      for (let mid of [14, 29]) {
        for (let n = 0; n < 36; n++) {
          const x = mid + (n % 2 ? 1 : -1) * (3.17 + 0.23 * sin(n * 1.8)),
            z = 24 + n * 0.2
          const y = profile(s, x, z)
          for (let j = -1; j <= 1; j++)
            a(
              8,
              x + 0.08 * j,
              y + 0.16,
              z,
              0.058,
              0.59 + 0.24 * sin(n + j),
              0.052,
              n % 3 ? 0x948034 : 0xbca256,
              0,
              j * 0.36,
            )
        }
        for (let j = 0; j < 10; j++)
          a(
            2,
            mid - 2.8,
            s.b[mid - 3 + 64 * 29] + j * 0.45,
            29,
            0.068,
            0.46,
            0.068,
            j % 2 ? 0xb6361b : 0xffe4a0,
          )
      }
    }
    // Local works are visible even after their HUD label is out of frame.
    for (let m of s.marks) {
      const x = m.i % 64,
        z = m.i >> 6,
        y = s.b[m.i]
      if (m.pipe || s.level === 10) {
        for (let j of [-1, 1]) {
          a(2, x + 0.44 * j, y + 0.25, z, 0.09, 1.68, 0.09, 0x462316)
          a(0, x + 0.44 * j, y + 1.06, z, 0.21, 0.11, 0.21, m.blocked || m.full ? 0xb5240b : 0xf3cf96)
        }
        for (let j = 0; j < 5; j++)
          a(0, x, y + 0.09 + j * 0.186, z, 1.01, 0.125, 0.39, m.pipe ? 0x4f837c : 0xa37436)
      }
      if (s.level === 2 && m.cap) {
        for (let j of [-1, 1]) a(2, x, y + 1.1, z + j * 0.74, 0.12, 3, 0.12, 0x54261c)
        a(0, x, y + 2.43, z, 0.4, 0.24, 1.84, 0xeacd98)
        a(
          0,
          x,
          y + (m.closed ? 1.14 : 2),
          z,
          0.21,
          m.closed ? 2.22 : 0.52,
          1.49,
          m.closed ? 0xae2c18 : 0x226974,
        )
      }
    }
    a.finish()
  }
  let shot = null
  function vantage() {
    rot = [0.055, -0.14, 0.11, 3.02, -0.13, 3.27, 0.18, -0.16, -0.07, 3.02, 0.21, -0.06][s.level]
    pitch = [1.045, 1.13, 1.27, 0.96, 1.21, 1.03, 1.03, 0.94, 1.16, 1.18, 1.04, 1.24][s.level]
  }
  function load(sim, title = false) {
    s = sim
    cacheOwner = null
    menu = title
    particles.fill(0)
    wet = 0
    wheel.rotation.z = 0
    lastTick = lastAction = -1
    visiting = false
    fire.visible = false
    slip.t = -1
    clods.visible = false
    clear(dec)
    decorate(s, dec, low)
    settle()
    hills.forEach(updateLand)
    zoom = 1
    cx = 31.5
    cz = 17.5
    shot = null
    vantage()
  }
  function draw(t, dt, current = s) {
    if (current !== s) {
      s = current
      lastTick = lastAction = homeState = -1
      particles.fill(0)
    }
    tune(dt)
    let f = menu ? 0 : s.status === 'plan' && !s.first ? 0 : (s.first ? 0.8 : 1) * clamp((s.flow(s.time) - 0.27) * 1.6)
    wet = mix(wet, f, clamp(dt * 2))
    scene.fog.density = menu ? 0.0072 : camera.aspect < 0.86 ? 0.00175 : 0.0037
    let night =
      s.level === 7 ? 0.87 : menu ? 0.12 : (s.phase === s.m.waves.length - 1 ? 0.29 : 0) + wet * 0.47
    let l = clamp(night)
    sun.intensity = 4.3 * (1 - l)
    hemi.intensity = 1.42 - l * 0.82
    sun.color
      .set(s.level === 3 ? 0xd2e8ff : s.level === 8 ? 0xffb15d : s.level === 10 ? 0xffb389 : 0xffddb0)
      .lerp(C(0x9dbcf1), l)
    hemi.color.set(0xe5f7ff).lerp(C(0x749acd), l)
    scene.fog.color
      .set(s.level === 3 ? 0xd1ecff : s.level === 8 ? 0xffbe6a : 0xffeacd)
      .lerp(C(0x4e7296), l * 1.2)
    scene.background.copy(scene.fog.color)
    leaf.color.setScalar(1.27 - night * 1.15)
    pine.color.copy(leaf.color)
    sun.position.x = menu ? -6 : 3 + sin(s.level * 3) * 17
    if (shot && !menu) {
      const k = 1 - Math.exp(-dt * shot.rate)
      cx = mix(cx, shot.cx, k)
      cz = mix(cz, shot.cz, k)
      zoom = mix(zoom, shot.zoom, k)
      rot = mix(rot, shot.rot, k)
      pitch = mix(pitch, shot.pitch, k)
    }
    let a = menu ? 0.32 + sin(t * 0.07) * 0.07 : rot,
      e = menu ? 0.45 : pitch,
      d = menu ? 30 : clamp(97 / camera.aspect, 48, 102) / zoom
    let x = menu ? 37 : cx,
      z = menu ? 12 : cz
    let look = visiting ? profile(s, ...s.m.town) + 0.58 : 2
    camera.position.set(x + sin(a) * cos(e) * d, look + sin(e) * d, z + cos(a) * cos(e) * d)
    camera.lookAt(x, look, z)
    camera.updateMatrixWorld()
    if (lastTick !== s.tick || lastAction !== s.actions) {
      if (lastAction !== s.actions || s.tick % 16 === 0) sun.shadow.needsUpdate = true
      if (
        lastAction !== s.actions ||
        ((s.actions || s.marks.length) && floor(lastTick / 8) !== floor(s.tick / 8))
      )
        engineering()
      rebuild()
      updateLand(land)
      updateWater(t)
      lastTick = s.tick
      lastAction = s.actions
    }
    motion(t)
    blaze(t)
    boat.visible = s.level === 4
    if (boat.visible) {
      let i = s.marks[0].i
      boat.position.set(i % 64, s.b[i] + s.w[i] + 0.22 + sin(t * 3) * 0.066, i >> 6)
      boat.rotation.z = sin(t * 2) * 0.079
    }
    lightMat.opacity = 0.095 + night * 0.66
    residents(t)
    kitchens(t)
    lit.color.set(0xffebb7)
    ripples.offset.set(-t * 0.041, t * 0.006)
    rain.visible = wet > 0.08
    if (rain.visible) {
      rain.material.opacity = wet * 0.42
      for (let i = 0; i < drops.length; i += 6) {
        let x = ((i * 11.229 + t * 4) % 78) - 7,
          z = ((i * 3.542) % 42) - 4,
          y = 22 - ((t * 19 + i * 5.649) % 23)
        drops[i] = x
        drops[i + 1] = y
        drops[i + 2] = z
        drops[i + 3] = x + 0.15
        drops[i + 4] = y - 0.8
        drops[i + 5] = z
      }
      rainGeom.attributes.position.needsUpdate = true
    }
    streamers(dt, t)
    tumble(t, dt)
    renderer.render(scene, camera)
  }
  function motion(t) {
    wheel.visible = s.level === 5 || s.level === 8
    if (wheel.visible) {
      const x = s.m.pool[0] - 5.75,
        z = s.m.pool[1]
      wheel.position.set(x, profile(s, x, z) + 1.89, z)
      if (
        s.level === 5
          ? s.pump || s.intake >= 0
          : s.time < s.limit && s.marks.some((m) => m.pipe && !m.blocked)
      )
        wheel.rotation.z = t * (s.pump ? 1.18 : -0.83)
    }
    let n = 0
    if (s.level === 8)
      for (let m of s.marks) {
        if (!m.load || s.time < m.at - 12 || s.time >= m.due + 10) continue
        const k = carts[n++],
          approach = clamp((m.at - s.time) / 12),
          leave = clamp((s.time - m.due) / 10)
        const x = (m.i % 64) + (leave - approach) * 6,
          z = s.m.river(x) + 6.1
        k.position.set(x, profile(s, x, z), z)
        k.rotation.y = -Math.atan((s.m.river(x + 0.1) - s.m.river(x - 0.1)) * 5)
        k.visible = true
      }
    while (n < carts.length) carts[n++].visible = false
  }
  // Boulders and clods coming off both shoulders of the cut.
  const slideMat = new T.MeshStandardMaterial({ color: 0x8a6243, roughness: 1, flatShading: true }),
    clods = new T.InstancedMesh(new T.DodecahedronGeometry(0.5, 0), slideMat, 90),
    slip = { t: -1, i: 0, held: false },
    Q = new T.Object3D()
  clods.castShadow = true
  clods.visible = false
  clods.frustumCulled = false
  scene.add(clods)
  function tumble(t, dt) {
    if (slip.t < 0) return
    slip.t += dt
    const u0 = slip.t
    clods.visible = u0 < 4.6
    if (!clods.visible) {
      slip.t = -1
      return
    }
    const cx0 = slip.i % 64,
      cz0 = (slip.i / 64) | 0
    for (let j = 0; j < 90; j++) {
      const side = j % 3 ? 1 : -1,
        a = Math.abs(sin(j * 12.99) * 43758.5) % 1,
        c = Math.abs(sin(j * 78.23) * 12345.6) % 1,
        u = clamp((u0 - a * 0.9) / 1.25),
        k = u * u * (1.6 - 0.6 * u),
        far = 3.6 + c * 5,
        // Lined cuts stop the slide at the kerb; bare ones swallow it.
        near = slip.held ? 1.25 + c * 1.1 : (c - 0.5) * 1.5,
        x = cx0 + side * mix(far, near, k),
        z = cz0 + (a - 0.5) * 7 + sin(j) * 0.3,
        h = 0.42 + 0.75 * c * c
      Q.position.set(x, profile(s, x, z) + h * 0.25 + Math.abs(sin(u * 9 + j)) * (1 - u) * 1.1 * (u > 0), z)
      Q.rotation.set(j + k * 7, j * 2, k * 9 * -side)
      Q.scale.setScalar(h * clamp((4.5 - u0) * 1.4) * (u > 0 || u0 > 0.05 ? 1 : 0))
      Q.updateMatrix()
      clods.setMatrixAt(j, Q.matrix)
    }
    clods.instanceMatrix.needsUpdate = true
  }
  const ray = new T.Raycaster()
  function pick(x, y, tool, snap = null) {
    if (snap) {
      let best = 27,
        j = -1
      for (const i of snap) {
        const [a, b] = project(i, 0),
          d = hypot(a - x, b - y)
        if (d < best) {
          best = d
          j = i
        }
      }
      if (j >= 0) return j
    }
    if (tool === 4 && s.m.skill) {
      for (let m of s.marks) {
        let [u, v] = project(m.i, 0.45)
        if (abs(u - x) < 21 && y > v - 30 && y < v + 9) return m.i
      }
    }
    ray.setFromCamera({ x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 }, camera)
    let p = ray.intersectObject(land, false)[0]?.point
    if (tool === 0 && s.level === 0 && s.phase === 0 && s.status === 'plan' && s.cut < 14) {
      let nearest = s.first ? 38 : 18,
        j = -1
      for (let n = s.first ? 17 : 18; n <= (s.first ? 25 : 24); n++) {
        const i = idx(24, n),
          [a, b] = project(i, 0),
          d = hypot(a - x, b - y)
        if (d < nearest) {
          nearest = d
          j = i
        }
      }
      if (j >= 0) return j
    }
    return p && p.x >= 0 && p.x < 63 && p.z >= 0 && p.z < 35 ? idx(Math.round(p.x), Math.round(p.z)) : -1
  }
  function project(i, dh = 0) {
    let p = A.set(i % 64, s.b[i] + s.w[i] + dh, (i / 64) | 0).project(camera)
    return [((1 + p.x) * innerWidth) / 2, ((1 - p.y) * innerHeight) / 2]
  }
  function move(dx, dz, scale = 1, angle = 0, tilt = 0) {
    shot = null
    zoom = clamp(zoom * scale, 0.74, 4)
    cx = clamp(cx + (dx * cos(rot) + dz * sin(rot)) / zoom, 4, 59)
    cz = clamp(cz + (dz * cos(rot) - dx * sin(rot)) / zoom, 4, 31)
    rot += angle
    pitch = clamp(pitch + tilt, 0.32, 1.52)
  }
  return {
    load,
    slide(i, held) {
      Object.assign(slip, { t: 0, i, held })
    },
    // Ease to a framing; rate 0 cuts there. Any manual pan or zoom lets go.
    frame(o, rate = 1) {
      if (rate) shot = { cx, cz, zoom, rot, pitch, ...o, rate }
      else {
        shot = null
        cx = o.cx ?? cx
        cz = o.cz ?? cz
        zoom = o.zoom ?? zoom
        rot = o.rot ?? rot
        pitch = o.pitch ?? pitch
      }
    },
    draw,
    pick,
    project,
    move,
    size,
    renderer,
    get visiting() {
      return visiting
    },
    visit() {
      if (visiting) {
        this.reset()
        return
      }
      visiting = true
      shot = null
      ;[cx, cz] = s.m.town
      cz += 1.05
      zoom = 3.9
      pitch = 0.745
      rot = -0.18
    },
    reset() {
      visiting = false
      shot = null
      cx = 31.5
      cz = 17.5
      zoom = 1
      vantage()
    },
  }
}
