import { T, V, C, Cut, surface, group, tex, gold, red, ink, bone } from './carve.js'
import { sin, cos, rand, tau } from './game.js'
export function radial() {
  let c = document.createElement('canvas')
  c.width = c.height = 128
  let ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let [p, a] of [
    [0, 1],
    [0.15, 0.86],
    [0.4, 0.48],
    [0.72, 0.14],
    [1, 0],
  ])
    g.addColorStop(p, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
export const halo = radial()
export function glow(parent, x, y, z, w, h, color, opacity, add = true) {
  let sp = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      depthWrite: false,
      transparent: true,
      opacity,
      color,
      fog: false,
      blending: add ? T.AdditiveBlending : T.NormalBlending,
    }),
  )
  sp.scale.set(w, h, 1)
  sp.position.set(x, y, z)
  parent.add(sp)
  return sp
}
export function foliage() {
  let c = document.createElement('canvas')
  c.width = c.height = 256
  let ctx = c.getContext('2d'),
    r = rand(736)
  for (let i = 0; i < 245; i++) {
    let a = r() * tau,
      d = Math.sqrt(r()) * 111,
      x = 128 + cos(a) * d,
      y = 127 + sin(a) * d
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a + r())
    let v = 125 + ~~(130 * r())
    ctx.fillStyle = 'rgb(' + [v, v, v] + ')'
    ctx.beginPath()
    for (let j = 0; j < 14; j++) {
      let f = (j * tau) / 14,
        w = j % 2 ? 5 : 10 + r() * 11
      ctx.lineTo(cos(f) * w, sin(f) * w)
    }
    ctx.fill()
    ctx.restore()
  }
  let t = new T.CanvasTexture(c)
  t.anisotropy = 4
  return t
}
const palettes = [
  // air, summit, foothills, leaf, tips, sky, sun
  [0xb6e1d5, 0x35ac94, 0x092749, 0xbc0906, 0xff740c, 0x287498, 0xfff0b0],
  [0x89d8ed, 0x378ea4, 0x101d44, 0x237461, 0x8be896, 0x144485, 0xb0e7ff],
  [0xffdd99, 0x289781, 0x232746, 0xc56909, 0xffed35, 0x368384, 0xffcd71],
  [0xc5e1ed, 0xcdefff, 0x24396b, 0xb3dcea, 0xffffff, 0x678fbc, 0xfff4e1],
  [0xff9771, 0x973c29, 0x271c3e, 0xc51a14, 0xffb120, 0x6d2442, 0xffab56],
  [0x90babe, 0x286982, 0x1f1645, 0xbd7998, 0xffdeb4, 0x1a294e, 0xbee1ff],
]
export function buildWorld(scene, land = 0, lite = false) {
  let canopy = new Cut(),
    root = group(scene),
    r = rand(7241 + land),
    [air, top, base, leaf, tip, sky, sun] = palettes[land]
  let distantCut = new Cut(),
    hill = new Cut(),
    cliff = new Cut(),
    plants = new Cut(),
    stone = new Cut(),
    brass = new Cut(),
    fire = new Cut(),
    leaves = new Cut(),
    props = new Cut(),
    glows = []
  scene.background = C(air)
  scene.fog = new T.Fog(air, 14, 63)
  let hemi = new T.HemisphereLight(0xe5f8ff, 0x659090, 1.12)
  root.add(hemi)
  const key = new T.DirectionalLight(sun, 3.75)
  key.position.set(7, 12, -8)
  root.add(key)
  key.castShadow = !lite
  let sh = key.shadow
  Object.assign(sh.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 0.2, far: 47 })
  sh.camera.updateProjectionMatrix()
  sh.bias = -0.00034
  sh.normalBias = 0.028
  sh.mapSize.set(1280, 1280)
  sh.radius = 3.8
  sh.autoUpdate = false
  let lastShadow = -1
  let rim = new T.DirectionalLight(0xb0eaff, 0.54)
  rim.position.set(-3, 5, 7)
  root.add(rim)
  const dome = new Cut()
  dome.grid(
    48,
    42,
    (u, v) => [
      145 * sin(u * tau) * cos(v * 2.05 - 0.5),
      145 * sin(v * 2.05 - 0.5),
      145 * cos(u * tau) * cos(v * 2.05 - 0.5),
    ],
    (u, v) => C(air).lerp(C(sky), Math.min(1, Math.max(0, v - 0.22) * 2.38)),
  )
  dome.mesh(root, new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true, fog: false }), false)
  let solar = new T.Mesh(
    new T.SphereGeometry(6.9, 48, 24),
    new T.MeshBasicMaterial({ color: 0xfff7c8, fog: false }),
  )
  solar.position.set(-4, 20, -67)
  root.add(solar)
  glow(root, -4, 20, -66, 40, 40, 0xffcd73, 0.67)
  function peak(q, x, y, z, w, h, n, m, hi, lo) {
    // Ascending fractured strata; a broken table top with several saddles.
    let seed = r() * 183,
      front = q === cliff,
      tip = h + y,
      drift = cos(seed) * 0.26 * w
    function strata(b, v) {
      let k = b + 0.31 * v + 0.043 * sin(7 * v + seed),
        t = k * 3 + seed
      return (
        0.79 +
        0.123 * sin(t) +
        0.08 * sin(5 * k + seed * 3) +
        0.094 * cos(k * 7 + seed) +
        0.052 * sin(k * 13 + seed) +
        0.064 * cos(9 * k + seed + sin(13 * v + seed)) +
        0.04 * sin(k * 19 + sin(9 * v + seed)) +
        0.07 * cos(4 * b + 11 * v + seed)
      )
    }
    const hiC = C(hi),
      loC = C(lo),
      mid = C(top).lerp(C(0x125887), 0.47)
    q.grid(
      n,
      m,
      (u, v, j, i) => {
        let b = u * tau,
          bend = sin(5 * v + seed) * 0.18 * w,
          t = Math.min(1, v * 1.21)
        let fold =
          sin(b * 4 + seed) + 0.44 * cos(6 * b + seed) + 0.41 * sin(9 * b + seed) + 0.17 * cos(19 * b)
        let roof = Math.max(0, (v - 0.825) / 0.175),
          notch = 0.115 * Math.max(0, sin(7 * b + seed))
        let R = w * strata(b, v) * (1.24 - 0.47 * v - 0.17 * Math.tanh((v - 0.61) * 11)) * (1 - roof ** 1.32)
        let cap = 1 - 0.17 * roof * roof + 0.042 * fold * (1 - roof)
        let Y =
          y +
          h * Math.min(1, v * 1.18) +
          w *
            ((0.23 * fold - notch) * (1 - roof) * t +
              0.08 * sin(5 * b + seed + v * 17) * (1 - roof) -
              0.13 * roof)
        return [x + R * sin(b) + drift * v + bend, Y, z + R * cos(b) + 0.16 * w * cos(v * 6 + seed)]
      },
      (u, v, j, i) => {
        let b = u * tau,
          rock =
            0.5 +
            0.22 * sin(7 * b + seed) +
            0.21 * sin(11 * b + v * 3) +
            0.17 * cos(b * 19 + seed) -
            0.38 * (0.5 + 0.5 * sin(6 * b + seed + v)) ** 4
        let col = loC
          .clone()
          .lerp(mid, Math.min(0.94, v * 0.81))
          .lerp(hiC, Math.min(1, Math.max(0, (v - 0.41) * 2.4)))
        if (v > 0.81 + 0.036 * sin(5 * b + seed))
          col.lerp(C(land === 3 ? 0xedffff : 0x578643), 0.35 + 0.29 * sin(8 * b))
        return col.multiplyScalar(0.53 + rock * 0.81 + 0.14 * sin(i * 221 + j * 167 + seed))
      },
      front ? 1.4 : 2.38,
    )
  }
  function pine(x, y, z, h, col, crown, rust = false) {
    let k = (r() - 0.5) * h * 0.78,
      pt = (f, dx = 0, dz = 0) => [x + k * f * f + dx, y + h * f, z + dz],
      bark = 0x392725
    plants.tube(
      [pt(0), pt(0.26, 0.07 * h), pt(0.57, -0.05 * h), pt(1)],
      [h * 0.068, h * 0.049, h * 0.034, 0.009],
      bark,
      7,
      7,
    )
    for (let i = 0; i < (lite ? 6 : 9); i++) {
      let a = i * 2.39 + r(),
        f = 0.36 + i * 0.072,
        d = h * (rust ? 0.41 : 0.31) * (1 - f * 0.42),
        dx = sin(a) * d,
        dz = cos(a) * d,
        b = pt(f + 0.091, dx, dz)
      plants.tube(
        [pt(f - 0.1, -0.03 * h), pt(f, dx * 0.52, dz * 0.52), b],
        [0.034 * h, 0.014 * h, 0.001],
        bark,
        5,
        3,
      )
      for (let j = 0; j < (lite ? 14 : h < 2 ? 28 : 73); j++) {
        let l = r() * tau,
          t = Math.sqrt(r()),
          w = h * (rust ? 0.28 : 0.23),
          u = b[0] + cos(l) * t * w,
          v = b[1] + h * (0.16 * (1 - t) + 0.072 * r()),
          s = b[2] + sin(l) * w * t,
          rad = h * (0.064 + r() * 0.096),
          c = (land === 3 && j % 3 ? C(0xe8fbff) : C(col).lerp(C(crown), r() ** 2)).multiplyScalar(
            0.58 + r() * 0.72,
          )
        let phi = 0.31 + r() * 1.14
        canopy.grid(
          2,
          2,
          (a, b) => [
            u + (a - 0.5) * rad * 1.77 * cos(l) - (b - 0.5) * rad * sin(l) * cos(phi) * 1.72,
            v + rad * (b - 0.47) * sin(phi) * 1.75 - 0.43 * Math.abs(a - 0.5) * rad,
            s + (a - 0.5) * rad * 1.77 * sin(l) + (b - 0.5) * rad * cos(l) * cos(phi) * 1.72,
          ],
          c,
        )
      }
    }
  }
  for (let i = 0; i < (lite ? 28 : 66); i++) {
    let a = i * 2.4,
      d = 22 + r() * 47,
      w = 3 + r() * 6,
      x = d * sin(a),
      z = d * cos(a),
      h = (22 + r() * 29) * (1 - 0.34 * Math.max(0, -cos(a * 2)))
    if (Math.abs(x) < 8 && z < 0) h *= 0.5
    peak(distantCut, x, -23, z, w, h, lite ? 26 : 43, lite ? 12 : 24, top, base)
  }
  for (let j = 0; j < 16; j++) {
    let a = j * 0.39 + 0.3,
      d = 17 + r() * 6,
      x = sin(a) * d,
      z = cos(a) * d,
      h = z > 1 ? -0.5 - r() * 4 : r() * 10 + 1.1
    peak(hill, x, -13, z, 1.66 + r() * 2.21, 13 + h, lite ? 26 : 46, lite ? 12 : 20, top, base)
    if (z < 0 && j % 3 && !lite) pine(x, h - 1.14, z, 0.54 + r() * 2.48, 0x043f3a, 0x5f9852)
    if (j % 2) glow(root, x, h - 1.89, z, 13, 2.44, air, 0.52, false)
    if (z < 0 && !lite) {
      let se = rand(672 + j),
        original = r
      r = rand(274 + j)
      for (let k = 0; k < 3; k++) {
        let b = se() * tau,
          d = (0.12 + 0.42 * se()) * 2.24
        pine(x + sin(b) * d, h - 0.56 + se() * 0.48, z + cos(b) * d, 0.47 + se() * 1.46, 0x062d30, 0x37816c)
      }
      r = original
      glow(root, x, h - 2.6, z + 2, 13.33, 3.19, air, 0.83, false)
    }
    if (!lite && z < 0)
      for (let k = 0; k < 4; k++) {
        let d = 1.29 + k * 0.72
        peak(
          hill,
          x + d * sin(j + k * 0.83),
          -12,
          z + d * cos(j + k * 0.83),
          0.7 + k * 0.35,
          11.66 + h - 0.86 * k,
          26,
          17,
          top,
          base,
        )
        glow(
          root,
          x + d * sin(j + k * 0.83),
          h - 1.91 - k * 0.75,
          z + d * cos(j + k * 0.83) + 1,
          9.75,
          1.57,
          air,
          0.39,
          false,
        )
      }
    glow(root, x, h * 0.3 - 2, z, 17, 6, air, 0.66, false)
  }
  // lacquered parapet lanterns and pagoda stones
  function shrine(x, z, s, tiers = 1) {
    const block = (y, w, d, h, c) => props.box(x, y * s, z, w * s, h * s, d * s, c)
    let basalt = 0x203c47,
      wood = 0x5e2117
    for (let j = 0; j < 3; j++) block(0.107 + j * 0.172, 1.1 - j * 0.157, 1.1 - j * 0.157, 0.19, basalt)
    block(0.82, 0.422, 0.422, 0.87, basalt)
    block(1.24, 0.85, 0.85, 0.149, 0x9a773f)
    for (let j = 0; j < tiers; j++) {
      let y = 1.36 + j * 1.22,
        w = 1 - 0.064 * j
      fire.box(x, (y + 0.31) * s, z, s * w * 0.55, 0.602 * s, 0.55 * s * w, 0xffcd65)
      for (let a of [-1, 1])
        for (let b of [-1, 1])
          props.box(
            x + a * w * 0.319 * s,
            (y + 0.34) * s,
            z + b * w * 0.319 * s,
            0.083 * s,
            0.7 * s,
            0.083 * s,
            wood,
          )
      for (let k = 0; k < 4; k++) block(y + k * 0.161, 0.66 * w, 0.66 * w, 0.026, wood)
      block(y + 0.69, 1.06 * w, 1.06 * w, 0.122, wood)
      for (let i = 0; i < 4; i++) {
        let a = (i * tau) / 4
        props.grid(
          24,
          7,
          (u, v) => {
            let f = (u - 0.5) * 2,
              d = 0.825 * s * w * (1 - 0.736 * v)
            return [
              x + d * (cos(a) + sin(a) * f),
              s * (y + 0.69 + 0.194 * f * f * (1 - v) + 0.469 * v * v + 0.028 * cos(12 * u * tau)),
              z + d * (-sin(a) + cos(a) * f),
            ]
          },
          (u, v, j, i) => (j === 0 ? gold : i % 2 ? 0x224d52 : 0x142b3c),
        )
      }
    }
    brass.line([x, (1.3 + tiers * 1.22) * s, z], [x, (1.9 + tiers * 1.22) * s, z], s * 0.135, 0.003, gold)
    if (tiers === 1) glows.push(glow(root, x, 1.64 * s, z + 0.25, 3 * s, 3 * s, 0xff7316, 0.66))
  }
  for (let j of [-1, 1]) {
    shrine(12 * j, -13, 1.72, 4 + (land % 3))
    shrine(j * 20, -25, 2.36, 6)
    for (let [x, z] of [
      [j * 12, -13],
      [j * 20, -25],
    ])
      peak(hill, x, -20, z, 4.9, 20.34, 35, 25, top, base)
  }
  for (let j = 0; j < 35; j++) {
    let a = ((j + r() * 0.65) * tau) / 35,
      x = sin(a) * 11.45,
      z = cos(a) * 11.45,
      h = -0.58 + r() ** 2 * (z > 5 ? 1.02 : 2.39)
    let radius = 0.66 + r() * 1.55
    peak(cliff, x, -5, z, radius, h + 5, 27, 14, top, base)
    for (let j = 0; j < (lite ? 1 : 4); j++) {
      let xx = x * 1.13 + r() * 1.9 - 1,
        zz = z * 1.13 + r() * 1.9 - 1
      peak(cliff, xx, -7, zz, 0.6 + r() * 0.98, h + 5.7 + r() * 1.76, 18, 11, j % 2 ? 0x6a8e71 : top, base)
    }
    if (j % 2 === 0 && z < 1) glow(root, x * 1.05, h - 0.6, z * 1.05, 7.1, 1.45, air, 0.31, false)
    if (j % 4 === 0 && z < 4) pine(x * 1.09, h - 0.39, z * 1.09, 2.91 + r() * 1.75, leaf, tip, true)
    else if (j % 2 && z < 6) pine(x, h - 0.24, z, 1.6 + r() * 2.2, 0x123c31, 0x87a742)
  }
  for (let i = 0; i < 10; i++) {
    let a = (tau * (i + 0.5)) / 10
    if (land === 0 || i % 2) shrine(9.97 * sin(a), 9.97 * cos(a), cos(a) > 0.48 ? 0.48 : 0.91)
  }
  regalia(root, land, lite)

  for (let j = 0; j < (lite ? 275 : 900); j++) {
    let a = r() * tau,
      d = 9.45 + r() * 1.39,
      x = sin(a) * d,
      z = cos(a) * d,
      h = 0.13 + r() * 0.6
    for (let k = -2; k <= 2; k++)
      plants.grid(
        1,
        2,
        (u, v) => [
          x + (u - 0.5) * 0.054 * (1 - v) + v * v * k * 0.091,
          v * h - 0.07,
          z + v * 0.14 * sin(k * 3.72 + a),
        ],
        (u, v) => C(0x1f4734).lerp(C(0xd4c859), v),
      )
  }
  for (let j = 0; j < ([1, 3, 4, 5].includes(land) ? 0 : lite ? 280 : 950); j++) {
    let a = r() * tau,
      d = 9.94 - r() ** 3 * 6,
      x = d * sin(a),
      z = d * cos(a),
      f = r() * 0.09 + 0.022
    let tint = C(leaf)
      .lerp(C(tip), r())
      .multiplyScalar(0.43 + r() * 0.58)
    leaves.grid(
      10,
      1,
      (u, v, k, i) => {
        let b = a + u * tau,
          w = v * f * (i % 2 ? 0.5 : 1)
        return [x + w * sin(b), 0.017 + v * 0.018 * (1 + cos(3 * b)), z + w * cos(b)]
      },
      tint,
    )
  }
  stone.lat(
    [
      [-5, 9.75],
      [-0.76, 10],
      [-0.43, 10.19],
      [-0.24, 10],
      [-0.16, 10.1],
      [-0.054, 10.1],
      [0, 10],
    ],
    (u, v, j) => (j === 3 ? gold : base),
    144,
  )
  let distant = distantCut.mesh(root, surface(tex.rock), false)
  for (let q of [stone, cliff, plants, leaves, props, brass, fire, hill])
    q.mesh(
      root,
      q === fire
        ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
        : surface(q === hill || q === cliff ? tex.rock : tex.grain, {
            bumpScale: q === hill ? 0.22 : 0.045,
            metalness: q === brass ? 0.41 : 0,
          }),
      !lite && [cliff, props].includes(q),
    )
  let crownTex = foliage()
  canopy.mesh(root, surface(crownTex, { alphaTest: 0.42, bumpScale: 0.012 }), true)
  let wet = land === 1,
    waterNormal,
    mask
  if (wet) {
    let map = document.createElement('canvas')
    map.width = map.height = 512
    let c = map.getContext('2d'),
      img = c.createImageData(512, 512),
      noise = rand(1927)
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 512; x++) {
        let u = (x / 512) * tau,
          v = (y / 512) * tau,
          i = (y * 512 + x) * 4
        let f =
          0.51 +
          0.14 * sin(7 * u + sin(v * 17) * 2 + v * 25) +
          0.13 * sin(22 * u + sin(9 * v) + v * 36) +
          0.08 * cos(u * 16 + v * 38) +
          0.04 * noise()
        img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.floor(f * 255)
        img.data[i + 3] = 255
      }
    c.putImageData(img, 0, 0)
    waterNormal = new T.CanvasTexture(map)
    waterNormal.wrapS = waterNormal.wrapT = T.RepeatWrapping
    waterNormal.repeat.set(1.35, 1.36)
    let plane = new T.Mesh(
      new T.CircleGeometry(10, 132),
      new T.MeshBasicMaterial({ map: tex.lagoon, color: 0x207072 }),
    )
    plane.rotation.x = -Math.PI / 2
    plane.position.y = -2.3
    root.add(plane)
  }
  const ground = [tex.altar, tex.lagoon, tex.gilt, tex.glacier, tex.caldera, tex.void][land]
  const floor = new T.Mesh(
    new T.CircleGeometry(10, 144),
    new T.MeshStandardMaterial({
      map: ground,
      bumpMap: wet ? waterNormal : land ? ground : tex.relief,
      transparent: wet,
      opacity: wet ? 0.62 : 1,
      bumpScale: [0.087, 0.069, 0.04, 0.038, 0.061, 0.021][land],
      roughness: [0.61, 0.49, 0.73, 0.57, 0.85, 0.47][land],
      metalness: 0.11,
      emissiveMap: ground,
      emissive: land === 4 ? 0xb5420b : land === 5 ? 0x124871 : 0x000000,
      color: land === 3 ? 0xbce3fa : 0xffffff,
    }),
  )
  root.add(floor)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  let maple = new T.BufferGeometry(),
    verts = []
  for (let j = 0; j < 14; j++) {
    let vertex = (i) => {
      let a = (tau * i) / 14,
        d = i % 2 ? 0.36 : 0.87 + 0.21 * cos(a)
      return [sin(a) * d, 0.25 * cos(a * 3), cos(a) * d]
    }
    verts.push(0, 0, 0, ...vertex(j), ...vertex(j + 1))
  }
  maple.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  let drifts = new T.InstancedMesh(
    land > 0 ? new T.OctahedronGeometry(1) : maple,
    new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }),
    lite ? 62 : land === 3 ? 573 : 223,
  )
  let M = new T.Object3D()
  root.add(drifts)
  for (let i = 0; i < drifts.count; i++)
    drifts.setColorAt(
      i,
      land === 3
        ? C(0xffffff)
        : C(leaf)
            .lerp(C(tip), r())
            .multiplyScalar(land === 4 ? 1.33 : 0.54 + 0.45 * r()),
    )
  function tick(t, playing) {
    if (wet) {
      waterNormal.offset.set(0.015 * t, 0.039 * t)
    }
    if (land === 4) floor.material.emissiveIntensity = 0.69 + 0.19 * sin(t * 2.34) + 0.08 * sin(t * 4.1)
    // Shadow pass runs at 24 Hz. Character poses and contact shadows update every frame.
    const shadowStep = Math.floor(t * 24)
    if (!lite && lastShadow !== shadowStep) {
      sh.needsUpdate = true
      lastShadow = shadowStep
    }
    distant.visible = !playing

    glows.forEach((m, i) => (m.material.opacity = 0.59 + 0.1 * sin(i + 9 * t)))
    for (let i = 0; i < drifts.count; i++) {
      let k = t * (0.25 + (i % 7) * 0.044),
        l = 0.038 + 0.04 * sin(i * 181) ** 2
      M.position.set(
        ((i * 8.753 + k * 1.86) % 26) - 13,
        10 - ((i * 4.37 + k * 0.82) % 10),
        11 * sin(i * 1573) + cos(k),
      )
      M.rotation.set(i + t, k * 7, i + k * 3)
      M.scale.setScalar(
        (land === 3 ? 0.36 : land ? 0.32 : 1) * l * Math.min(1, Math.abs(M.position.z - 7) * 0.49),
      )
      M.updateMatrix()
      drifts.setMatrixAt(i, M.matrix)
    }
    drifts.instanceMatrix.needsUpdate = true
  }
  function dispose() {
    root.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose()
        o.dispose?.()
      }
      o.material?.dispose()
    })
    waterNormal?.dispose()
    crownTex.dispose()
    sh.dispose()
    scene.remove(root)
  }
  return { root, tick, dispose }
}
// Regional offerings, cast gold constellations, and shore vegetation.
function regalia(root, id, lite) {
  const r = rand(149 + id),
    decor = new Cut(),
    ore = new Cut(),
    light = new Cut(),
    mark = new Cut()
  if (!id) {
    for (let j = 0; j < 17; j++) {
      let d = 18 + r() * 10,
        x = r() * 33 - 16,
        y = r() * 5 + 2
      glow(root, x, y, -d, 10 + r() * 8, 0.7 + r() * 0.92, 0xfff8d9, 0.39, false)
    }
    return
  }
  for (let i = 0; i < 10; i++) {
    let a = ((i + 0.5) * tau) / 10,
      x = sin(a) * 10.8,
      z = cos(a) * 10.8,
      front = z > 5,
      s = front ? 0.43 : 1
    if (id === 1) {
      for (let k = 0; k < (lite ? 3 : 8); k++) {
        let X = x + sin(k * 2.37) * 0.72,
          Z = z + cos(k * 2.37) * 0.52,
          h = (1.98 + r() * 3.63) * s,
          dx = (r() - 0.5) * s,
          pt = (v) => [X + v * dx, v * h, Z + 0.2 * v]
        decor.line(pt(-0.17), pt(1), 0.047, 0.028, 0x338454)
        for (let j = 0; j < 8; j++) {
          let v = j * 0.12
          decor.line(pt(v), pt(v + 0.009), 0.055, 0.048, 0xaad368)
          if (j < 2) continue
          for (let i = 0; i < 5; i++) {
            let b = i * 1.45 + k,
              side = 0.27 + r() * 0.47
            decor.grid(
              2,
              3,
              (u, t) => {
                let [x, y, z] = pt(v)
                return [
                  x + sin(b) * side * t,
                  y + 0.09 * sin(t * 3.14) + t * (i - 1) * 0.066 + (u - 0.5) * 0.099 * sin(3.14 * t),
                  z + cos(b) * side * t + (u - 0.5) * 0.073 * sin(t * 3.14),
                ]
              },
              i % 2 ? 0x63b990 : 0x185741,
            )
          }
        }
      }
    } else if (id === 2) {
      let h = 3.71 * s
      decor.line([x, -1, z], [x, h, z], 0.129, 0.09, 0x82291a)
      ore.egg(x, h, z, 0.136, 0.26, 0.136, gold)
      for (let q of [-1, 1]) {
        ore.line([x, h - 0.13, z], [x + q * 0.61, h - 0.13, z], 0.039, 0.033, gold)
        decor.grid(
          10,
          17,
          (u, v) => {
            let w = (u - 0.5) * 0.421
            return [
              x + q * 0.29 + w + v * v * 0.31,
              h - 0.15 - v * (1.9 + u * 0.18) * s,
              z + v * 0.46 + 0.117 * sin(v * 10 + u),
            ]
          },
          (u, v, j, k) => (j === 15 || k === 1 || k === 9 ? gold : 0xad2513),
        )
      }
    } else if (id === 3) {
      for (let k = 0; k < 16; k++) {
        let X = x + sin(k * 2.39) * 0.74,
          Z = z + cos(k * 2.39) * 0.68,
          h = (0.57 + r() * 2.76) * s,
          d = (r() - 0.5) * h * 0.56
        decor.grid(
          6,
          3,
          (u, v, j) => [
            X + sin(u * tau) * 0.24 * (1 - v ** 3) + v * d,
            h * v - 0.16,
            Z + cos(u * tau) * 0.24 * (1 - v ** 3),
          ],
          (u, v, j, k) => C(k % 2 ? 0x3778a4 : 0x408895).lerp(C(0xe6fffe), v * 0.86),
        )
      }
    } else if (id === 4) {
      for (let k = 0; k < 9; k++) {
        let X = x + sin(k * 2.39) * 0.59,
          Z = z + cos(k * 2.39) * 0.64,
          h = (0.6 + r() * 2.36) * s,
          d = (r() - 0.5) * h * 0.34
        decor.line([X, -0.43, Z], [X + d, h, Z], 0.245, 0.207, 0x312431, 6)
        decor.egg(X + d, h, Z, 0.208, 0.081, 0.198, 0x382f38, 7)
        light.line([X + d * 0.91, h * 0.911, Z], [X + d * 0.94, h * 0.936, Z], 0.22, 0.221, 0xff4611, 6)
      }
      glow(root, x, s, z + 0.41, 3, 4, 0xff3c0b, 0.56)
    } else {
      let height = 1.93 * s
      ore.line([x, -0.52, z], [x, height, z], 0.076, 0.066, gold)
      for (let b of [0, 1.3, 2.13]) {
        let p = Array.from({ length: 36 }, (_, n) => [
          x + sin((tau * n) / 35) * s * cos(a + b),
          height + s * cos((tau * n) / 35),
          z + sin((tau * n) / 35) * s * sin(a + b),
        ])
        ore.tube(p, [0.032], gold, 5, 34)
      }
      light.egg(x, height, z, 0.17, 0.17, 0.17, 0xa9f6f9)
      glow(root, x, height, z, 2, 2, 0x6eeefa, 0.72)
    }
  }
  // realm-dependent engraved orbital motifs
  let petals = [0, 9, 12, 6, 8, 5][id]
  for (let j = 0; j < petals; j++) {
    let a = (tau * j) / petals
    for (let sign of [-1, 1])
      mark.grid(
        1,
        36,
        (u, v) => {
          let d = 3.71 + v * 3.87,
            b = a + (sign * (sin(v * Math.PI) * 0.67 + v * 0.92) * Math.PI) / petals + (u - 0.5) * 0.006
          return [sin(b) * d, 0.012, cos(b) * d]
        },
        id === 3 ? 0xdafaf7 : gold,
      )
    for (let k = 0; k < 5; k++) {
      let b = a - 0.06 + 0.03 * k,
        d = 6.98 - 0.33 * Math.abs(k - 2)
      mark.egg(d * sin(b), 0.013, d * cos(b), 0.046, 0.009, 0.046, gold, 6)
    }
  }
  if (id === 1) {
    for (let j = 0; j < 57; j++) {
      let a = r() * tau,
        d = 8.47 + r() * 1.44,
        x = sin(a) * d,
        z = cos(a) * d,
        w = 0.13 + r() * 0.28
      decor.grid(
        21,
        3,
        (u, v) => {
          let b = a + u * 5.98
          return [x + sin(b) * w * v, 0.02 + 0.034 * v * v, z + cos(b) * w * v]
        },
        (u, v) => C(0x165739).lerp(C(0x90b55e), v),
      )
      if (j % 4 === 0)
        for (let k = 0; k < 9; k++) {
          let b = k * 2.4
          decor.egg(
            x + 0.05 * sin(b),
            0.097,
            z + 0.05 * cos(b),
            0.038,
            0.078,
            0.045,
            k % 2 ? 0xffdacd : 0xff7e97,
            8,
            sin(b) * 0.057,
            cos(b) * 0.057,
          )
        }
    }
  }
  if (decor.p.length) decor.mesh(root, surface())
  if (ore.p.length) ore.mesh(root, surface(tex.grain, { metalness: 0.3 }))
  if (light.p.length)
    light.mesh(root, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), false)
  mark.mesh(
    root,
    new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: true,
      opacity: id === 4 ? 0.18 : 0.37,
      depthWrite: false,
    }),
    false,
  )
}
