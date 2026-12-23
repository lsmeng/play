import { T, V, C, Cut, surface, group, tex, gold } from './carve.js'
import { sin, cos, rand, tau } from './game.js'
import { stream } from './atlas.js'
import { glow, foliage } from './world.js'
export function valley(scene, map, lite) {
  const { id, section, shore, rocks, cfg } = map,
    { air, tip, leaf, rock } = cfg
  const r = rand(1753 + id * 551 + section),
    root = group(scene)
  scene.background = C(air)
  scene.fog = new T.Fog(air, 16, 42)
  let key = new T.DirectionalLight(id === 0 ? 0xffedbd : cfg.sun || 0xfff4d7, 3.05)
  key.position.set(-7, 14, -6)
  key.castShadow = !lite
  const sh = key.shadow
  Object.assign(sh.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.3, far: 46 })
  sh.camera.updateProjectionMatrix()
  sh.bias = -0.00033
  sh.normalBias = 0.025
  sh.mapSize.set(1536, 1536)
  sh.autoUpdate = false
  let rim = new T.DirectionalLight(0xabe9ff, 0.78)
  rim.position.set(5, 3, 4)
  root.add(key, rim, new T.HemisphereLight(0xfff5e2, 0x719ca8, 1.18))
  let soil = new Cut(),
    bluff = new Cut(),
    scrub = new Cut(),
    timber = new Cut(),
    canopy = new Cut(),
    trees = new Cut(),
    lights = new Cut(),
    ripples = new Cut()
  let terrain = (x, z, d) => {
    if (id === 1) {
      let a = sin(z * 8 + x + sin(3 * x)) + sin(z * 16 - x * 2)
      return C(0x125072)
        .lerp(C(0x52b6a6), 0.4 + 0.29 * sin(z * 0.8 + x * 0.6) + 0.14 * a)
        .lerp(C(0xd8fff1), Math.max(0, 1 - Math.abs(d + 0.46) * 2) * 0.4)
    }
    if (id === 2) {
      let plank = Math.floor(z * 2),
        t = Math.abs(Math.sin(z * Math.PI * 2))
      return C(plank % 2 ? 0x70422e : 0x62342f)
        .lerp(C(0x53291e), t < 0.28 ? 0.8 : 0.19 + 0.15 * sin(x * 3 + z))
        .lerp(C(0xd39534), Math.abs(Math.abs(z) - 3) < 0.14 ? 0.7 : 0)
    }
    if (id === 3) {
      let d1 = Math.abs(x + 0.48 * z + 0.31 * sin(z * 1.7) + 0.13 * sin(z * 6))
      let ice = C(0x397da0).lerp(C(0x89cacd), 0.49 + 0.22 * sin(z + x) + 0.16 * cos(z * 2 - x * 3))
      return ice
        .lerp(C(0x103158), Math.max(0, 0.57 - d1))
        .lerp(
          C(0xe7ffff),
          Math.max(0, Math.min(0.91, (Math.abs(x + 0.48 * z) - 2.1) * 0.44 + 0.13 * sin(z * 4))),
        )
    }
    if (id === 4) {
      let v = Math.abs(z - 1.47 * sin(0.85 * x) - 0.12 * sin(x * 5) - 0.09 * cos(13 * x))
      return C(0x40292b)
        .lerp(C(0x6a4141), 0.5 + 0.43 * sin(x * 4 - z))
        .lerp(C(0xff4405), Math.max(0, 1 - v * 0.88))
    }
    if (id === 5) {
      let a = Math.atan2(x, z),
        l = Math.hypot(x, z)
      return C(0x272c4d)
        .lerp(C(0x45657e), 0.53 + 0.34 * cos(a * 4 + l * 1.7))
        .lerp(C(0x7ce6ff), Math.pow(0.5 + 0.5 * cos(a * 4 + l * 0.48), 6) * 0.28)
    }
    if (id === 6) {
      let k = Math.abs(x + 0.79 * sin(z * 0.88))
      return C(0x446033)
        .lerp(C(0xbcb274), Math.max(0, 1 - k * 0.37))
        .lerp(C(0x1b473b), 0.23 + 0.22 * sin(x * 4 - z * 2))
    }
    if (id === 7) {
      let k = sin(0.79 * x + sin(z)) + 0.41 * cos(z * 2 - x)
      return C(0x082e54)
        .lerp(C(0x17909c), 0.39 + 0.25 * k)
        .lerp(C(0x7fdfcf), Math.max(0, Math.min(1, 1 + d * 0.42)))
    }
    if (id === 8) {
      let f = x + 0.17 * sin(2 * z)
      return C(0x6d482d)
        .lerp(C(0xb9924a), 0.39 + 0.26 * sin(f * 0.7 + z * 0.3) + 0.23 * cos(f * 2))
        .lerp(C(0x78472f), Math.abs(sin(z * 2 + f * 0.41)) < 0.13 ? 0.44 : 0)
    }
    if (id === 9) {
      let l = Math.hypot(x, z),
        a = Math.atan2(x, z)
      return C(0x252345)
        .lerp(C(0x623360), 0.36 + 0.32 * sin(l * 2.32 - a * 3))
        .lerp(C(0x7e85b9), 0.23 + 0.22 * cos(l * 3 - a * 5))
    }
    const w = stream(x, z) + 0.12 * sin(5 * x + z) + 0.07 * cos(9 * z),
      noise = 0.2 * sin(x * 2.4 + z) + 0.17 * cos(3 * z - x) + 0.15 * sin(x * 9 + z * 3)
    let c = C(0x547f66).lerp(C(0x9a8d70), Math.max(0, 1 - Math.abs(x + 0.38 * z) * 0.18 + noise))
    if (w < 1.43) c.lerp(C(0x9eb79b), Math.min(1, (1.43 - w) * 3))
    if (w < 1.07) c.lerp(C(0x238583), Math.min(1, (1.07 - w) * 3))
    if (w < 0.65) c.lerp(C(0x165460), 0.6)
    return c
  }
  const N = lite ? 124 : 196
  soil.grid(
    N,
    N,
    (u, v) => {
      let x = 30 * u - 15,
        z = 15 - 30 * v,
        d = Math.hypot(x, z) - shore(Math.atan2(x, z))
      return [
        x,
        d < 0 ? -0.012 - (!id ? Math.max(0, 1 - stream(x, z)) * 0.14 : 0) : -0.012 - Math.min(4, d * d * 4.2),
        z,
      ]
    },
    (u, v, j, i, [x, y, z]) => {
      let d = Math.hypot(x, z) - shore(Math.atan2(x, z))
      let b = terrain(x, z, d)
      for (let o of rocks)
        b.multiplyScalar(0.61 + 0.39 * Math.min(1, Math.max(0, Math.hypot(o.x - x, o.z - z) - o.r) * 1.18))
      return b.multiplyScalar(Math.max(0.39, Math.min(1, -d * 0.43 + 0.44)) * (0.9 + 0.21 * r()))
    },
    9,
  )
  const ground = soil.mesh(root, surface(tex.grain, { bumpScale: 0.008, roughness: 0.83 }), false)
  const tide = { value: 0 }
  if (id === 7 || id === 1) {
    ground.material.transparent = true
    ground.material.opacity = id === 7 ? 0.77 : 0.86
    ground.material.roughness = 0.38
    if (!lite && (location.search.includes('gl=') || !navigator.gpu)) {
      ground.material.onBeforeCompile = (shader) => {
        shader.uniforms.tide = tide
        shader.vertexShader =
          'varying vec2 seaUV;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n seaUV=position.xz;',
          )
        shader.fragmentShader =
          'uniform float tide; varying vec2 seaUV;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          vec2 st=seaUV;
          float q=tide*.91;
          float sheet=texture2D(map, st*vec2(.126,.26)+vec2(q*.018,-q*.079)).r;
          float fold=sin(st.x*2.3+q)+.67*sin(st.x*3.9+st.y*2.-q)+.21*cos(st.x*12.-q);
          float swell=st.y*12.+fold*1.9+sheet*3.5+q*2.;
          float net=sin(swell)+.66*cos(1.6*swell+2.*q+st.x*2.4)+.43*sin(st.x*10.+st.y*24.-q*4.);
          float glint=smoothstep(1.39,2.,net);
          float light=.5+.5*sin(st.x*1.8+st.y+fold+.5*q);
          outgoingLight=outgoingLight*(.91+net*.14)+vec3(.47,.86,.9)*glint*(.19+.62*light);
          #include <opaque_fragment>`,
          )
      }
    }
  }
  function crag(x, z, y, s, h, color) {
    const a = r() * 7,
      w = s * (0.74 + 0.45 * r()),
      type = ~~(a * 10) % 4
    const tilt = [0.21, -0.07, 0.38, -0.3][type]
    bluff.grid(
      15,
      8,
      (u, v) => {
        let b = u * tau,
          k =
            s *
            (0.92 + 0.13 * sin(3 * b + a) + 0.105 * cos(5 * b - a) + 0.052 * sin(6 * v - a + 2 * b)) *
            (v === 1 ? 0 : 1 - [0.28, 0.51, 0.04, 0.19][type] * v)
        let shoulder = v > 0.72 ? 0.7 + v * 0.28 + 0.052 * cos(3 * b + a) * (1 - v) : v
        return [
          x + k * sin(b) + s * 0.21 * v * sin(a),
          y + h * shoulder + tilt * k * sin(b + a),
          z + (k * cos(b) * w) / s,
        ]
      },
      (u, v) =>
        C(color)
          .lerp(C([0, 1, 6].includes(id) ? 0x679358 : tip), Math.max(0, v - 0.69) * (id === 3 ? 1.42 : 0.84))
          .multiplyScalar(0.4 + v * 0.64 + (0.18 * sin(tau * u * 5 + a) + 0.12 * r()) * (1 - v)),
    )
  }
  function tree(x, y, z, h) {
    let a = r() * tau,
      bark = 0x452725
    const pt = (v) => [x + 0.25 * v * h * sin(a + v), y + v * h, z + 0.26 * v * h * cos(a + v)]
    timber.tube(
      [pt(0), pt(0.35), pt(0.53), pt(0.78), pt(1)],
      [h * 0.082, h * 0.049, h * 0.04, h * 0.023, 0.008],
      bark,
      7,
      8,
    )
    for (let j = 0; j < 8; j++) {
      let b = a + 2.4 * j,
        v = 0.5 + j * 0.064,
        p = pt(v),
        l = h * (1.25 - v) * 0.64
      let q = [p[0] + sin(b) * l, p[1] + h * 0.15, p[2] + cos(b) * l]
      timber.line(p, q, h * 0.033, 0.015, bark, 6)
      for (let n = 0; n < (lite ? 15 : 48); n++) {
        let t = n * 2.4,
          u = h * 0.29 * r() ** 0.5,
          X = q[0] + u * sin(t),
          Y = q[1] + h * (0.07 * r() - (0.2 * u) / h),
          Z = q[2] + u * cos(t),
          s = h * (0.028 + r() * 0.064)
        let col = C(leaf)
          .lerp(C(tip), 0.93 * r())
          .multiplyScalar(0.44 + 0.6 * v)
        canopy.grid(
          1,
          1,
          (u, v) => [
            X + 2.91 * s * ((u - 0.5) * cos(t) + (v - 0.5) * sin(t)),
            Y + s * (0.8 * u - 0.34 * v),
            Z + 2.91 * s * ((v - 0.5) * cos(t) - (u - 0.5) * sin(t)),
          ],
          col,
        )
      }
    }
  }
  function tufts(x, z, y, h, c, n = 6) {
    for (let k = 0; k < n; k++) {
      let a = k * 2.4,
        x0 = x + 0.15 * sin(a),
        z0 = z + 0.15 * cos(a),
        l = h * (0.42 + 0.64 * r())
      scrub.grid(
        1,
        3,
        (u, v) => [
          x0 + (u - 0.5) * 0.061 * (1 - v) + sin(a) * v * v * h * 0.56,
          y + l * v,
          z0 + cos(a) * v * v * h * 0.55,
        ],
        (u, v) => C(c).multiplyScalar(0.39 + v * 0.88),
      )
    }
  }
  function lamp(x, z, h) {
    timber.box(x, h * 0.5, z, 0.09, h, 0.09, 0x452425)
    timber.box(x, h + 0.3, z, 0.54, 0.078, 0.54, 0x382535)
    timber.box(x, h - 0.04, z, 0.5, 0.08, 0.5, 0x382535)
    lights.box(x, h + 0.13, z, 0.3, 0.31, 0.3, 0xffcc67)
    for (let j of [-1, 1])
      for (let k of [-1, 1]) timber.box(x + 0.157 * j, h + 0.13, z + 0.157 * k, 0.032, 0.34, 0.032, 0x562d21)
    glow(root, x, h + 0.2, z + 0.2, 1.8, 1.8, 0xff8032, 0.55)
  }
  // Broken ridgelines and a second valley floor extend beyond the camera orbit.
  const base = new T.Mesh(
    new T.PlaneGeometry(104, 104),
    new T.MeshBasicMaterial({ color: C(rock).lerp(C(air), 0.38) }),
  )
  base.position.y = -4.23
  base.rotation.x = -Math.PI / 2
  root.add(base)
  let back = rand(903 + id)
  for (let j = 0; j < (lite ? 38 : 89); j++) {
    let a = 2.4 * j,
      d = shore(a) + 3.8 + back() * 8,
      x = d * sin(a),
      z = d * cos(a)
    let w = 1.52 + back() * 2.15,
      h = z > 1 ? 1 + back() * 2 : 3 + back() * 4
    bluff.lat(
      [
        [-6, w, w, x, z],
        [-2, w * 0.86, w, x + 0.1, z],
        [h - 5, w * 0.57, w * 0.68, x + 0.32, z],
        [h - 4, w * 0.35, w * 0.34, x, z],
        [h - 4, 0, 0, x, z],
      ],
      (u, v) => C(rock).lerp(C(air), 0.12 + v * 0.22 + 0.11 * sin(25 * u)),
      12,
      0.125,
    )
    if (j % 9 === 0) glow(root, x, -1.5, z, 8.5, 3.64, air, 0.34, false)
  }
  for (let j = -12; j <= 12; j++) {
    const z = -19 - back() * 11,
      x = j * 2.36,
      h = 6.8 + back() * 6.4,
      w = 1.2 + back() * 1.75
    const drift = back() - 0.5
    bluff.lat(
      [
        [-7, w * 1.4, w, x, z],
        [-2, w, w, x, z],
        [h * 0.4, w * 0.85, w * 0.72, x + drift, z],
        [h * 0.83, w * 0.51, w * 0.49, x + drift * 3, z],
        [h, w * 0.28, w * 0.24, x + drift * 3.6, z],
        [h + 0.28, 0, 0, x + drift * 3.9, z],
      ],
      (u, v) => C(rock).lerp(C(air), 0.16 + 0.5 * (1 - v) + 0.11 * cos(22 * u)),
      16,
      0.16,
    )
    if (j % 3 === 0) glow(root, x, 1.2, z + 3, 12, 4, air, 0.32, false)
  }
  for (let i = 0; i < 102; i++) {
    let a = (tau * i) / 102,
      d = shore(a),
      s = 0.31 + r() * 1.09,
      x = sin(a) * (d + s * 0.83),
      z = cos(a) * (d + s * 0.83),
      h = z > 4 ? 0.28 * r() : r() * 2.42
    // Leave the far bank open to the mist between ridges.
    if (z < -3 && Math.abs(x) < (id === 7 ? 11 : 6)) h *= 0.08
    if (section === 1 && Math.abs(x) < 4.8) h *= 0.11
    if (section === 2 && z < 0 && x > 0) h *= 0.16
    crag(x, z, -4, s, 4.12 + h, rock)
    if (i % 3 === 0 && z < 4)
      crag(x * 1.56, z * 1.56, -7, Math.min(s * 2.9, d * 0.38), 6.8 + r() * 3.83, rock)
    if (![3, 4, 5, 6, 7, 8, 9].includes(id) && i % 5 === 0 && z < 0.2)
      tree(x * 1.12, h - 0.69, z * 1.17, 2.1 + r() * 1.69)
    if (i % 13 === 0 && [0, 1, 2, 6].includes(id)) lamp(d * sin(a), d * cos(a), z > 4 ? 0.43 : 1.15)
  }
  for (let o of rocks) {
    crag(o.x, o.z, -0.34, o.r, 1.61, rock)
    bluff.egg(o.x, 1.02, o.z, o.r * 0.73, 0.34, o.r * 0.63, rock, 9)
    for (let j = 0; j < 13; j++)
      crag(
        o.x + o.r * 0.8 * sin(j * 2.4),
        o.z + o.r * 0.8 * cos(j * 2.4),
        -0.13,
        0.12 + r() * 0.34,
        0.25 + r() * 0.47,
        rock,
      )
    for (let j = 0; j < 13; j++) tufts(o.x + sin(j) * o.r, o.z + cos(j) * o.r, 0, 0.45, tip)
  }
  for (let j = 0; j < (lite ? 242 : 630); j++) {
    let a = tau * r(),
      d = shore(a) - r() ** 3 * 2.3
    let hue = [
      0x839537, 0x449278, 0xd6a425, 0x9abdd2, 0x401d19, 0x7b7eb8, 0x539243, 0xc45733, 0xc98d25, 0x765782,
    ][id]
    tufts(
      d * sin(a),
      d * cos(a),
      -0.05,
      (0.21 + r() * 0.5) * (id === 3 || id === 4 ? 0.53 : 1),
      j % 4 ? hue : tip,
    )
  }
  for (let j = 0; j < ([0, 1, 2, 6].includes(id) ? 680 : 0); j++) {
    let a = tau * r(),
      d = shore(a) * (1 - r() ** 2 * 0.97),
      x = d * sin(a),
      z = d * cos(a),
      s = 0.025 + r() * 0.082
    trees.grid(
      10,
      1,
      (u, v, i, k) => [
        x + sin(u * tau) * v * s * (k % 2 ? 1 : 0.42),
        0.011 + 0.018 * v * sin(3 * u * tau),
        z + cos(u * tau) * v * s * (k % 2 ? 1 : 0.42),
      ],
      C(leaf).lerp(C(tip), r()),
    )
  }
  if (id === 1) {
    ground.material.transparent = true
    ground.material.opacity = 0.86
    ground.material.roughness = 0.32
    let bed = new T.Mesh(new T.PlaneGeometry(50, 50), new T.MeshBasicMaterial({ color: 0x0b4657 }))
    bed.rotation.x = -1.57
    bed.position.y = -2
    root.add(bed)
    for (let j = 0; j < 190; j++) {
      let a = tau * r(),
        d = shore(a) - r() ** 2 * 2.8,
        x = d * sin(a),
        z = d * cos(a),
        l = 0.1 + r() * 0.35
      trees.grid(
        17,
        1,
        (u, v) => [x + cos(5.9 * u) * v * l, 0.034 + 0.041 * v * sin(12 * u), z + sin(5.9 * u) * v * l],
        j % 2 ? 0x428164 : 0x749c50,
      )
      if (j % 5 === 0)
        for (let k = 0; k < 12; k++) {
          let t = k * 2.4
          trees.grid(
            5,
            7,
            (u, v) => [
              x + 0.23 * v * sin(t) + 0.095 * sin(3.14 * v) * (u * 2 - 1) * cos(t),
              0.06 + v * (0.38 - 0.013 * k) + 0.04 * sin(3.14 * v),
              z + 0.23 * v * cos(t) - 0.095 * sin(3.14 * v) * (u * 2 - 1) * sin(t),
            ],
            (u, v) => C(0xffb354).lerp(C(0xffcce3), v),
          )
        }
    }
    for (let j = 0; j < 230; j++) {
      let a = tau * r(),
        d = r() * shore(a),
        x = d * sin(a),
        z = d * cos(a)
      ripples.grid(
        9,
        1,
        (u, v) => [x + u * 0.8, 0.025, z + 0.06 * sin(4 * u + z) + 0.024 * v * sin(u * 3.14)],
        0xbefefe,
      )
    }
  }
  if (id === 2) {
    for (let o of rocks) {
      timber.lat(
        [
          [0, 0.83],
          [0.28, 0.78],
          [0.47, 0.49],
          [2.76, 0.39],
          [2.84, 0.59],
          [3.23, 0.65],
          [3.38, 0.02],
        ].map(([h, s]) => [h * 0.65, s, s, o.x, o.z]),
        (u, v, j) => (j % 2 ? gold : 0x822513),
        16,
      )
      for (let i = 0; i < 11; i++)
        timber.lat(
          [
            [1.1 + i * 0.16, 0.499],
            [1.15 + i * 0.16, 0.496],
          ].map(([h, s]) => [h * 0.65, s, s, o.x, o.z]),
          gold,
        )
      lights.egg(o.x, 2.32, o.z, 0.24, 0.41, 0.24, 0xffdf57)
    }
    for (let i = -12; i <= 12; i++) {
      let z = i * 0.5
      timber.box(0, 0.006, z, 15.9, 0.016, 0.026, 0x3d271e)
      for (let s of [-1, 1]) {
        let x = s * (4.6 + sin(i * 0.5) * 2)
        timber.box(x, 0.006, z + 0.25, 0.023, 0.017, 0.51, 0x431b17)
        timber.box(s * 7, 0.011, z, 0.065, 0.018, 0.5, gold)
      }
    }
    for (let a of [-1, 1])
      for (let j = 0; j < 4; j++)
        timber.tube(
          [
            [-10, 0, a * (6 + j * 0.3)],
            [-6, 0.04, a * 5.7],
            [-4, 0.023, a * 6],
            [0, 0.01, a * 6.4],
            [8, 0.14, a * 6],
          ],
          [0.25, 0.21, 0.14, 0.09, 0.01],
          0x5f3024,
        )
  }
  if (id === 3) {
    for (let i = 0; i < 225; i++) {
      let a = i * 2.4,
        d = shore(a) - r() ** 2 * 2.55,
        x = d * sin(a),
        z = d * cos(a)
      bluff.line([x, -0.016, z], [x + 0.08, 0.18 * r(), z + 0.13], 0.018 + r() * 0.092, 0.003, 0xbbe0ef, 5)
      if (i % 6 === 0) {
        timber.line([x, -0.02, z], [x + 0.83, 0.17, z + 0.12], 0.05, 0.017, 0x432930)
        timber.line([x + 0.45, 0.085, z + 0.08], [x + 0.79, 0.22, z - 0.24], 0.028, 0.005, 0x482729)
      }
    }
    ground.material.roughness = 0.19
    for (let j = 0; j < 180; j++) {
      let a = r() * tau,
        d = shore(a),
        x = d * sin(a),
        z = d * cos(a),
        s = 0.14 + r() * 0.84
      bluff.egg(x, -0.08, z, s, 0.33 * s, s, 0xecfeff)
      if (z < 2 && j % 3 === 0)
        bluff.line([x, -0.12, z], [x + 0.48, 1 + r() * 2.4, z - 0.6], s * 0.52, 0.002, 0x94d9ea, 5)
    }
    for (let j = 0; j < 90; j++) {
      let z = 18 * r() - 9,
        x = -z * 0.48 - 0.31 * sin(z * 1.7),
        l = 0.3 + r() * 2.5
      ripples.grid(
        7,
        1,
        (u, v, i, k) => [
          x + l * u * (j % 2 ? 1 : -1),
          0.008,
          z + u * sin(j) + 0.08 * sin(k * 8 + j) + 0.033 * v * (1 - u),
        ],
        0xffffff,
      )
    }
  }
  if (id === 4) {
    for (let i = 0; i < 92; i++) {
      let x = 16 * r() - 8,
        z = 1.47 * sin(0.85 * x),
        l = 0.66 + r() * 1.3,
        a = r() * tau
      ripples.grid(
        11,
        1,
        (u, v) => [
          x + l * sin(a) * u,
          0.014,
          z + u * l * cos(a) + 0.085 * sin(u * 29 + x) + v * 0.065 * (1 - u),
        ],
        0xff8226,
      )
    }
    for (let j = 0; j < 190; j++) {
      let x = 16 * r() - 8,
        z = 1.47 * sin(0.85 * x) + 0.54 * r() - 0.27
      lights.line([x, 0.02, z], [x + 0.13, 0.016, z + 0.13 * cos(x)], 0.013, 0.01, 0xffc42f, 4)
      if (j % 3 === 0) crag(x, z + 1.16 * (j % 2 ? 1 : -1), -0.1, r() * 0.29, 0.16, 0x3e2625)
    }
    for (let j = 0; j < 100; j++) {
      let a = j * 2.4,
        d = shore(a) + 0.38,
        x = d * sin(a),
        z = d * cos(a),
        h = z > 3 ? 0.53 : 1 + r() * 2.5
      bluff.line([x, -1, z], [x, h, z], 0.7, 0.54, 0x372531, 6)
      lights.line([x, h - 0.27, z], [x, h - 0.22, z], 0.57, 0.57, 0xff6221, 6)
      if (j % 7 === 0) glow(root, x, h, z, 3, 4, 0xff4106, 0.66)
    }
  }
  if (id === 5) {
    for (let j = 0; j < 4; j++) {
      ripples.grid(
        234,
        1,
        (u, v) => {
          let l = 0.4 + u * 8.26,
            b = (j * 6.28318 - l * 0.48) / 4 + v * 0.008
          return [l * sin(b), 0.01, l * cos(b)]
        },
        0xc4ecff,
      )
    }
    for (let i = 0; i < 220; i++) {
      let a = r() * tau,
        d = shore(a) * r() ** 0.63,
        x = sin(a) * d,
        z = cos(a) * d
      lights.egg(x, 0.015, z, 0.034, 0.024, 0.034, 0xe6faff, 5)
      if (i % 5 === 0)
        timber.line(
          [x, 0.018, z],
          [x + 0.85 * sin(a + 1), 0.018, z + 0.85 * cos(a + 1)],
          0.01,
          0.005,
          gold,
          4,
        )
    }
    for (let b of rocks) {
      for (let k = 0; k < 3; k++) {
        let h = 1.35 + k * 0.36
        timber.grid(
          42,
          5,
          (u, v) => [
            b.x + sin(u * tau) * (1 + 0.052 * sin(v * tau)),
            h + cos(v * tau) * 0.04 + 0.28 * sin(tau * u + k),
            b.z + cos(u * tau) * (1 + 0.052 * sin(v * tau)),
          ],
          gold,
        )
      }
      lights.egg(b.x, 1.86, b.z, 0.22, 0.22, 0.22, 0x69eaff)
      glow(root, b.x, 1.86, b.z, 2.5, 2.5, 0x78cafe, 0.77)
    }
  }
  if (id === 6) {
    for (let j = 0; j < 165; j++) {
      let a = tau * r(),
        d = shore(a) + r() * 1.31,
        x = sin(a) * d,
        z = cos(a) * d,
        h = z > 1 ? 1.14 : 2.8 + 3 * r(),
        lean = r() * 0.81
      let at = (v) => [x + v * lean, h * v, z - 0.23 * v]
      timber.line(at(-0.3), at(1), 0.091, 0.056, j % 2 ? 0x316035 : 0x507a3c)
      for (let i = 1; i <= 8; i++) {
        timber.line(at(i / 9), at(i / 9 + 0.013), 0.099, 0.089, 0xbebe68)
        if (i > 4)
          for (let b of [-1, 1]) {
            let [X, Y, Z] = at(i / 9)
            scrub.grid(
              2,
              3,
              (u, v) => [
                X + b * v * 0.61,
                Y + 0.25 * sin(v * 3.14),
                Z + (u - 0.5) * 0.18 * sin(v * 3.14) + v * sin(i) * 0.42,
              ],
              0x86ae46,
            )
          }
      }
    }
    for (let b of rocks) {
      timber.line([b.x, 0, b.z], [b.x, 2, b.z], 0.12, 0.09, 0x822812)
      for (let j = 0; j < 7; j++)
        lights.box(b.x + 0.12 * j, 1.9 - 0.14 * j, b.z, 0.15, 0.2, 0.055, j % 2 ? 0xf7bf35 : 0xda4423)
    }
  }
  if (id === 7) {
    for (let j = 0; j < 65; j++) {
      let a = tau * r(),
        d = shore(a) - r() * 0.5,
        x = sin(a) * d,
        z = cos(a) * d
      for (let i = 0; i < 11; i++) {
        let h = r() * 0.89 + 0.15,
          b = i * 2.4,
          c = i % 3 ? 0xc73547 : 0xff9269
        scrub.tube(
          [
            [x, 0, z],
            [x + 0.3 * sin(b), h * 0.57, z + 0.25 * cos(b)],
            [x + 0.45 * sin(b), h, z + 0.38 * cos(b)],
          ],
          [0.082, 0.061, 0.022],
          c,
          6,
          4,
        )
        scrub.egg(x + 0.45 * sin(b), h, z + 0.38 * cos(b), 0.056, 0.066, 0.056, tip, 6)
      }
    }
    const bed = new T.Mesh(new T.PlaneGeometry(76, 76), new T.MeshBasicMaterial({ color: 0x103952 }))
    bed.rotation.x = -Math.PI / 2
    bed.position.y = -2.56
    root.add(bed)
    for (let j = 0; j < 125; j++) {
      const a = tau * r(),
        d = (0.35 + 0.61 * r()) * shore(a),
        x = d * sin(a),
        z = d * cos(a)
      ripples.grid(
        12,
        1,
        (u, v) => [x + u * 0.92, 0.029, z + 0.065 * sin(u * 5 + x) + v * 0.028 * sin(Math.PI * u)],
        0xcafaff,
      )
    }
    for (let j = 0; j < 109; j++) {
      let a = tau * r(),
        d = shore(a) - 0.23 - r() * 0.7,
        x = d * sin(a),
        z = d * cos(a)
      trees.grid(
        10,
        3,
        (u, v) => [x + 0.13 * cos(u * 3.5) * v, 0.027 + sin(3 * v) * 0.054, z + 0.18 * sin(u * 3.5) * v],
        (u, v, i, k) => (k % 2 ? 0xffcf9c : 0xb3847d),
      )
    }
  }
  if (id === 8) {
    for (let b of rocks) {
      let x = b.x,
        z = b.z
      timber.lat(
        [
          [0.34, 0.87],
          [0.46, 0.94],
          [1, 0.96],
          [1.46, 0.85],
          [1.55, 0.87],
          [1.56, 0],
        ].map(([y, s]) => [y, s, s, x, z]),
        (u, v, j) => (j >= 4 ? 0xd6ae73 : 0x86291c),
      )
      for (let i = 0; i < 24; i++)
        timber.egg(
          x + 0.89 * sin((tau * i) / 24),
          1.39,
          z + 0.89 * cos((i * tau) / 24),
          0.055,
          0.058,
          0.053,
          gold,
          6,
        )
    }
    for (let j = 0; j < 1150; j++) {
      let a = tau * r(),
        d = shore(a) - r() ** 2 * 2,
        x = d * sin(a),
        z = d * cos(a),
        h = 0.31 + 0.54 * r()
      scrub.line([x, 0, z], [x + 0.38, h, z], 0.018, 0.012, 0x96713d, 4)
      scrub.line([x + 0.38, h, z], [x + 0.52, h + 0.14, z], 0.052, 0.018, j % 3 ? 0xe9b74b : 0xffe391, 5)
    }
  }
  if (id === 9) {
    for (let i = 0; i < 5; i++) {
      ripples.grid(
        88,
        1,
        (u, v) => {
          let a = i * 1.25664 + u * 3.4,
            d = 0.34 + u * 7 + 0.034 * v
          return [sin(a) * d, 0.009, cos(a) * d]
        },
        0xf4b768,
      )
    }
    for (let j = 0; j < 170; j++) {
      let a = r() * tau,
        d = shore(a) * r() ** 0.52
      lights.egg(d * sin(a), 0.029, d * cos(a), 0.025, 0.041, 0.025, 0xffecad, 5)
    }
    for (let i = 0; i < 38; i++) {
      let a = i * 2.4,
        d = shore(a) + 0.33,
        x = d * sin(a),
        z = d * cos(a),
        h = z > 1 ? 0.55 : r() * 3 + 0.82
      timber.tube(
        [
          [x, 0, z],
          [x, h * 0.6, z],
          [x - 0.36, h, z],
        ],
        [0.07, 0.052, 0.02],
        gold,
        6,
        5,
      )
      lights.lat(
        [
          [h - 0.5, 0.1],
          [h - 0.43, 0.25],
          [h - 0.2, 0.29],
          [h, 0.13],
        ].map(([y, s]) => [y, s, s, x - 0.36, z]),
        i % 2 ? 0xff6635 : 0xffd482,
        12,
      )
      if (i % 3 === 0) glow(root, x - 0.36, h - 0.31, z, 2.5, 2.5, 0xff7531, 0.54)
    }
  }
  if (!id) {
    for (let j = 0; j < 84; j++) {
      let z = r() * 18 - 9,
        x = 2.4 * sin(z * 0.5) + 0.5 + (j % 2 ? 1.15 : -1.15)
      if (Math.abs(Math.abs(z) - 4.85) < 1 || Math.hypot(x, z) > shore(Math.atan2(x, z))) continue
      tufts(x, z, -0.03, r() * 0.38, 0x728536)
      if (j % 3 === 1) bluff.egg(x, 0, z, 0.17, 0.096, 0.18, 0x486452, 8)
    }
    ripples.grid(
      9,
      125,
      (u, v) => [2.4 * sin(10 * v - 5) + 0.5 + 1.95 * (u - 0.5), -0.025, 20 * v - 10],
      (u, v) => C(0x68d6b6).lerp(C(0x176769), sin(u * 3.14)),
    )

    for (let j = 0; j < 260; j++) {
      let z = r() * 19 - 10,
        x = 2.4 * sin(0.5 * z) + 0.5 + (r() - 0.5) * 2
      if (Math.hypot(x, z) > shore(Math.atan2(x, z)) - 0.25) continue
      if (Math.abs(Math.abs(z) - 4.85) < 0.9 || section % 3 === 2) continue
      if (j % 6 === 0) {
        crag(x, z, -0.095, 0.06 + r() * 0.124, 0.13 + r() * 0.06, 0x455d53)
        continue
      }
      let len = 0.1 + r() * 0.54
      ripples.grid(
        5,
        1,
        (u, v) => [
          x + (u - 0.5) * len * cos(0.5 * z),
          0.013,
          z + len * (u - 0.5) + v * 0.026 * sin(u * 3.14),
        ],
        0xaffff6,
      )
    }
    for (let side of section % 3 === 2 ? [] : section % 3 === 1 ? [-1] : [-1, 1]) {
      let z = side * 4.85,
        x = 2.4 * sin(0.5 * z) + 0.5
      for (let j = -8; j <= 8; j++)
        timber.box(x + j * 0.238, 0.021, z, 0.22, 0.054, 1.48 + 0.13 * r(), j % 2 ? 0x985a36 : 0x865031)
      for (let j of [-1, 1]) for (let k of [-1, 1]) lamp(x + j * 1.86, z + k * 0.67, 0.54)
    }
  }
  // Procession road, quiet shrine and opposing ambush lanes.
  if (section === 12) {
    for (const side of [-1, 1])
      for (let j = -6; j <= 6; j++) {
        const x = side * (6.5 - 0.032 * j * j)
        if (j % 3 === 0) lamp(x, j, 0.85)
        else tufts(x, j, 0.02, 0.55, leaf)
      }
  }
  if (section === 13) {
    for (let j = 0; j < 18; j++) {
      const a = (j - 8.5) * 0.158,
        d = 6.5
      lamp(d * sin(a), -d * cos(a), 0.59 + 0.27 * cos(4 * a))
    }
    for (let j = -4; j <= 4; j++) {
      const y = 0.015
      timber.box(j * 0.24, y, 0, 0.178, 0.02, 7.5, j % 2 ? 0x594231 : 0x835030)
    }
  }
  if (section === 14 || section === 15)
    for (let o of rocks) {
      for (const s of [-1, 1]) {
        timber.line([o.x + s * 0.32, 1.2, o.z], [o.x + s * 0.32, 2.54, o.z], 0.046, 0.017, gold)
        trees.grid(
          5,
          8,
          (u, v) => [
            o.x + s * (0.32 + 0.64 * u),
            2.5 - v * 0.99 + 0.09 * u * sin(v * 7),
            o.z + 0.16 * sin(u * 4 + v * 3),
          ],
          (u, v) => (u < 0.12 || v < 0.1 ? gold : 0x9c2814),
        )
      }
    }
  if (section % 3 === 1 && ![3, 4, 6, 7, 9].includes(id)) {
    for (let k of [-1, 1]) {
      let d = shore(Math.PI)
      timber.box(k * 1.44, 3.54, -d, 2.89, 0.76, 0.34, 0x174342)
      timber.box(k * 1.44, 3.21, -d + 0.19, 2.89, 0.067, 0.05, gold)
      for (let i = 0; i < 7; i++) {
        let x = k * (0.5 + 0.34 * i)
        timber.box(x, 3.54, -d + 0.21, 0.15, 0.26, 0.092, gold)
        timber.box(x, 3.54, -d + 0.266, 0.068, 0.17, 0.01, 0x184132)
      }
      timber.box(k * 2.91, 1.98, -d, 0.33, 4.12, 0.32, 0x813523)
      timber.box(k * 2.91, 3.66, -d, 0.71, 0.26, 0.59, gold)
      lamp(k * 3.45, -d, 1.16)
      if (k === 1) timber.box(0, 3.08, -d, 6.5, 0.23, 0.22, 0x782720)
      for (let j = 0; j < 16; j++) {
        let x = k * j * 0.26
        timber.box(x, 4 + 0.36 * (j / 15) ** 3, -d, 0.27, 0.17, 1.21, 0x163a41)
        timber.box(x, 3.9 + 0.36 * (j / 15) ** 3, -d + 0.63, 0.27, 0.052, 0.06, gold)
      }
    }
  } else if (section % 3 === 2 && ![3, 4, 5, 7, 9].includes(id)) {
    for (let j = 0; j < 45; j++) {
      let a = j * 2.4,
        d = shore(a) - 1.44 * r(),
        x = sin(a) * d,
        z = cos(a) * d
      if (z < 0.9) {
        timber.line([x, -0.11, z], [x, 2.4, z], 0.045, 0.024, 0x482325)
        trees.grid(
          6,
          9,
          (u, v) => [
            x + u * 0.55 + 0.1,
            v * 1.45 + 0.9 + 0.17 * u * sin(u * 5 + v),
            z + u * 0.16 * cos(3 * v + j),
          ],
          (u, v) => (u < 0.18 || v < 0.05 ? gold : leaf),
        )
      }
    }
  }
  // Hand-cut fracture ribbons, kept below the foot shadows.
  if (id === 3 || id === 4) {
    const frost = id === 3
    let trace = new Cut()
    trace.grid(
      650,
      14,
      (u, v) => {
        let z = (u - 0.5) * 19,
          w = v - 0.5,
          j = 0.054 * sin(z * 16) + 0.031 * cos(z * 35) + 0.03 * cos(z * 9)
        let x = frost
          ? -0.48 * z - 0.31 * sin(z * 1.7) - 0.13 * sin(z * 6)
          : 1.47 * sin(0.85 * z) + 0.12 * sin(z * 5) + 0.09 * cos(13 * z)
        x += j + w * (frost ? 0.47 + 0.18 * cos(5 * z) : 1.21 + 0.22 * sin(4 * z) + 0.12 * sin(z * 8))
        return frost ? [x, 0.004, z] : [z, 0.004, x]
      },
      (u, v) => {
        let w = Math.abs(v - 0.5)
        let c = frost
          ? C(0x163653).lerp(C(0xc9edff), Math.pow(w * 2, 2))
          : C(0xffdd60)
              .lerp(C(0xf0450c), w * 2)
              .lerp(C(0x6e2014), Math.max(0, w * 5 - 1.63))
        return c.multiplyScalar(0.79 + 0.31 * r())
      },
      9,
    )
    trace.mesh(
      root,
      new T.MeshBasicMaterial({
        side: T.DoubleSide,
        vertexColors: true,
        map: tex.grain,
        toneMapped: false,
      }),
      false,
    )
  }
  // World-space coordinates remove the fan-shaped highlights at the poles.
  for (let i = 0, j = 0; i < bluff.p.length; i += 3, j += 2) {
    const [x, y, z] = [bluff.p[i], bluff.p[i + 1], bluff.p[i + 2]]
    bluff.uv[j] = 0.62 * x + 0.41 * z + 0.13 * sin(2.3 * y + x * 0.75)
    bluff.uv[j + 1] = 0.8 * y + 0.29 * z + 0.09 * cos(2 * x - z)
  }
  let waves = ripples.mesh(
    root,
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      opacity: 0.53,
    }),
    false,
  )
  const cliff = surface(tex.grain, { bumpScale: 0.016 })
  // The cliff geometry is fused in world coordinates. Project along all three
  // axes so the near-vertical faces never stretch a strip of the stone texture.
  if (!lite && (location.search.includes('gl=') || !navigator.gpu)) {
    cliff.onBeforeCompile = (shader) => {
      shader.uniforms.inkStone = { value: tex.rock }
      shader.vertexShader =
        'varying vec3 vCrag;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrag = position;')
      shader.fragmentShader =
        'uniform sampler2D inkStone; varying vec3 vCrag;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        vec3 cragWeights=abs(normalize(cross(dFdx(vCrag),dFdy(vCrag))));
        cragWeights*=cragWeights;
        vec3 st=vCrag*.45;
        vec3 fleck=texture2D(inkStone,st.zy).rgb*cragWeights.x+
          texture2D(inkStone,st.xz).rgb*cragWeights.y+texture2D(inkStone,st.xy).rgb*cragWeights.z;
        float ridges=0.5+0.5*sin(vCrag.y*25.0+fleck.r*6.0+vCrag.x*1.4);
        diffuseColor.rgb *= mix(texture2D(map,vMapUv).rgb, fleck, .39)*(.93+.1*ridges);
      `,
        )
    }
  }
  bluff.mesh(root, cliff, true)
  for (let q of [timber, scrub, trees]) q.mesh(root, surface(tex.grain, { bumpScale: 0.019 }), q !== scrub)
  const foliageMap = foliage()
  canopy.mesh(root, surface(foliageMap, { alphaTest: 0.42, bumpScale: 0.006 }), true)
  lights.mesh(root, new T.MeshBasicMaterial({ vertexColors: true }), false)
  const dust = new T.InstancedMesh(
      new T.OctahedronGeometry(1),
      new T.MeshBasicMaterial({ color: tip }),
      lite ? 61 : 180,
    ),
    m = new T.Object3D()
  root.add(dust)
  let last = -1
  function tick(t) {
    tide.value = t
    let step = Math.floor(t * 24)
    if (step !== last) {
      sh.needsUpdate = true
      last = step
    }
    waves.position.z = 0.061 * sin(t * 3)
    waves.material.opacity = 0.41 + 0.22 * sin(t * 4)
    for (let i = 0; i < dust.count; i++) {
      let a = t * 0.53 + i * 5.23
      m.position.set(((21 + i * 7.12 + t * 0.42) % 22) - 11, 8 - ((a * 1.4) % 8), 10 * sin(i * 6.77) + sin(a))
      m.rotation.set(a, a * 3, i)
      m.scale.set(0.043, 0.009, 0.083)
      m.updateMatrix()
      dust.setMatrixAt(i, m.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
  }
  return {
    root,
    tick,
    dispose() {
      root.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose()
          o.dispose?.()
        }
        o.material?.dispose()
      })
      sh.dispose()
      foliageMap.dispose()
      scene.remove(root)
    },
  }
}
