import { Cut, group, surface, tex, ink, gold, red, jade } from './carve.js'
export function props(scene) {
  const wood = surface(tex.silk),
    lights = []
  const hull = group(scene),
    q = new Cut()
  // Ribbed crescent skiff, open planked deck and steering oar.
  for (let i = 0; i < 7; i++) {
    const row = (side, t) => {
      let f = Math.sin(t * Math.PI)
      return [
        side * (0.08 + 0.56 * f) * (0.55 + i * 0.075),
        0.043 + i * 0.077 + 0.54 * (1 - f) ** 2,
        3.5 * (t - 0.5),
      ]
    }
    q.grid(
      12,
      35,
      (u, t) => row(Math.sin(6.283 * u), t).map((v, j) => (j === 1 ? v + 0.06 * Math.cos(6.283 * u) : v)),
      i === 6 ? gold : i % 2 ? 0x5a1d0d : 0xa54d22,
    )
  }
  for (let s of [-1, 1]) {
    q.tube(
      [
        [0, 0.93, -1.88],
        [s * 0.5, 0.52, -0.94],
        [s * 0.64, 0.53, 0],
        [s * 0.45, 0.56, 1.1],
        [0, 0.96, 1.88],
      ],
      [0.039, 0.061, 0.062, 0.06, 0.04],
      ink,
    )
    q.line([s * 0.54, 0.68, -0.63], [s * 1.56, 0.08, -1.24], 0.036, 0.047, 0x794728)
    q.egg(s * 1.5, 0.094, -1.22, 0.21, 0.04, 0.12, 0xc64e16)
  }
  q.tube(
    [
      [0, 0.53, -0.68],
      [0, 1.88, -0.72],
      [0.46, 1.91, -0.72],
    ],
    [0.039, 0.032, 0.028],
    ink,
  )
  hull.scale.set(1.94, 1.08, 1.56)
  for (let i = -6; i <= 6; i++) {
    const z = i * 0.18
    q.box(0, 0.576, z, 1.07 - 0.45 * z * z, 0.051, 0.168, i % 2 ? 0x985428 : 0xbe7b37)
    if (i % 3 === 0)
      for (const sign of [-1, 1]) q.egg(sign * (0.45 - 0.19 * z * z), 0.61, z, 0.025, 0.018, 0.027, ink)
  }
  q.mesh(hull, wood)
  const cart = group(scene),
    sled = new Cut(),
    wheels = []
  for (let i = -3; i <= 3; i++) sled.box(i * 0.18, 0.56, 0, 0.176, 0.12, 1.78, i % 2 ? 0x8b3b22 : 0xad5c2a)
  for (let side of [-1, 1]) {
    sled.box(side * 0.54, 0.47, 0.51, 0.109, 0.14, 3.24, ink)
    for (let z of [-0.66, 0.66]) {
      sled.box(side * 0.53, 1, z, 0.07, 1.05, 0.07, red)
      sled.egg(side * 0.53, 1.56, z, 0.08, 0.115, 0.08, gold)
      let axle = group(cart, side * 0.7, 0.37, z),
        wheel = new Cut()
      wheels.push(axle)
      wheel.grid(
        10,
        36,
        (u, v) => {
          let d = 0.321 + 0.05 * Math.sin(6.283 * u)
          return [0.076 * Math.cos(6.283 * u), d * Math.sin(6.283 * v), d * Math.cos(6.283 * v)]
        },
        ink,
      )
      for (let j = 0; j < 10; j++)
        wheel.line(
          [0, 0, 0],
          [0, 0.32 * Math.sin(0.628 * j), 0.32 * Math.cos(0.628 * j)],
          0.024,
          0.019,
          0xffb358,
        )
      wheel.egg(0, 0, 0, 0.128, 0.077, 0.077, gold)
      wheel.mesh(axle, wood)
    }
    for (let y of [0.76, 0.98]) sled.box(side * 0.53, y, 0, 0.08, 0.06, 1.41, gold)
  }
  sled.lat(
    [
      [0.65, 0.37],
      [0.76, 0.43],
      [1.36, 0.43],
      [1.49, 0.35],
    ],
    (u, v) => (v === 0 ? ink : 0xff7527),
    16,
    0.03,
  )
  sled.grid(
    28,
    17,
    (u, v) => [
      (u - 0.5) * 1.66,
      1.73 + 0.39 * Math.sin(u * 3.14) + 0.16 * Math.cos(u * 6.28) + 0.09 * Math.cos(6.28 * v),
      1.9 * (v - 0.5),
    ],
    (u, v) => (v < 0.07 || v > 0.93 || u < 0.06 || u > 0.94 ? gold : v < 0.5 ? 0x9c2319 : 0xb12f22),
  )
  sled.mesh(cart, wood)
  let lamp = new Cut()
  lamp.lat(
    [
      [0.34, 0.08],
      [0.41, 0.26],
      [0.58, 0.29],
      [0.92, 0.29],
      [1.09, 0.22],
      [1.12, 0.06],
    ],
    (u, v) => (v > 0.86 || v < 0.15 ? gold : 0xff802b),
    24,
    0.023,
  )
  lamp.lat(
    [
      [1.1, 0.35],
      [1.14, 0.36],
      [1.19, 0.26],
      [1.36, 0.05],
      [1.41, 0.02],
    ],
    ink,
    8,
  )
  lamp.lat(
    [
      [0.31, 0.11],
      [0.35, 0.29],
      [0.4, 0.29],
      [0.41, 0.24],
    ],
    ink,
    8,
  )
  for (let i = 0; i < 8; i++) {
    let a = (i * Math.PI) / 4
    lamp.line(
      [0.277 * Math.sin(a), 0.39, 0.277 * Math.cos(a)],
      [0.277 * Math.sin(a), 1.12, 0.277 * Math.cos(a)],
      0.014,
      0.019,
      0x862b14,
    )
    lamp.line(
      [0.07 * Math.sin(a), 0.33, 0.07 * Math.cos(a)],
      [0.11 * Math.sin(a), 0, 0.1 * Math.cos(a)],
      0.019,
      0.011,
      red,
    )
  }
  let m = surface(tex.silk)
  m.emissive.setRGB(0.18, 0.044, 0.002)
  let first = lamp.mesh(scene, m)
  for (let i = 0; i < 8; i++) {
    let o = i ? first.clone() : first
    scene.add(o)
    lights.push(o)
  }
  // Different targets have readable silhouettes even without the ink labels.
  let forms = []
  for (let id of [1, 3, 4, 8, 9]) {
    const q = new Cut()
    if (id === 1) {
      for (let j = 0; j < 15; j++) {
        let a = j * 2.4,
          w = j < 8 ? 0.86 : 0.5
        q.grid(
          8,
          10,
          (u, v) => {
            let x = (u - 0.5) * w * Math.sin(v * 3.14) ** 0.68,
              z = v * w
            return [
              x * Math.cos(a) + z * Math.sin(a),
              0.12 + v * v * (j < 8 ? 0.39 : 0.81) + Math.abs(x) * 0.45,
              z * Math.cos(a) - x * Math.sin(a),
            ]
          },
          (u, v) =>
            new m.color.constructor(j < 8 ? 0x912965 : 0xf55274).lerp(
              new m.color.constructor(0xffefb9),
              1 - v,
            ),
        )
      }
      q.egg(0, 0.4, 0, 0.27, 0.22, 0.27, gold)
    } else if (id === 3) {
      for (let i = -2; i <= 2; i++) {
        let x = i * 0.22,
          h = 1.6 - Math.abs(i) * 0.41
        q.tube(
          [
            [x, 0.05, 0],
            [x * 1.32, h * 0.65, 0],
            [x * 1.83, h, 0],
          ],
          [0.18, 0.21, 0],
          (u, v) => (v > 0.9 ? 0xfcffee : u < 0.33 ? 0x1d92b7 : 0x88efff),
          6,
          5,
        )
      }
    } else if (id === 8) {
      q.lat(
        [
          [0, 0.52],
          [0.14, 0.67],
          [0.36, 0.74],
          [0.54, 0.69],
          [0.61, 0.65],
          [0.62, 0.01],
        ],
        (u, v) => (v > 0.66 ? 0xdfad64 : 0x9d2d13),
        32,
      )
      for (let i = 0; i < 18; i++)
        q.egg(0.695 * Math.cos(i * 0.349), 0.49, 0.695 * Math.sin(i * 0.349), 0.049, 0.049, 0.049, gold)
      for (let s of [-1, 1]) q.line([s * 0.46, 0.66, -0.55], [s * -0.16, 0.68, 0.5], 0.038, 0.074, ink)
    } else {
      for (let i = 0; i < 17; i++) {
        let a = i * 2.399
        q.tube(
          [
            [0.4 * Math.cos(a), 0.08, 0.4 * Math.sin(a)],
            [0.26 * Math.cos(a), 0.48, 0.26 * Math.sin(a)],
            [0.29 * Math.cos(a + 0.8), 0.55 + i * 0.053, 0],
          ],
          [0.16, 0.109, 0.003],
          id === 4 ? (i % 2 ? 0xff3b09 : gold) : i % 2 ? 0xab91ef : 0x5deaca,
        )
      }
    }
    let mesh = q.mesh(scene, wood)
    forms.push([id, mesh, mesh.clone()])
    if (id === 3) for (let i = 2; i < 8; i++) forms.at(-1).push(mesh.clone())
    scene.add(...forms.at(-1).slice(2))
  }
  const arch = new Cut()
  for (let side of [-1, 1]) {
    const x = side * 1.44
    arch.line([x, 0, 0], [x, 2.26, 0], 0.115, 0.079, red)
    for (const h of [0.19, 0.38, 1.89, 2.21]) arch.egg(x, h, 0, 0.17, 0.11, 0.17, gold)
    arch.egg(x, 2.46, 0, 0.12, 0.28, 0.12, 0xff8e15)
    for (let i = 0; i < 6; i++) {
      const z = 0.13 * i,
        u = x * (0.95 + i * 0.076)
      arch.tube(
        [
          [x, 2.03, 0],
          [u, 2.45, z],
          [u * 1.25, 2.54 + i * 0.153, z + 0.11],
        ],
        [0.058, 0.114, 0.005],
        i % 2 ? gold : 0xff912b,
      )
    }
  }
  arch.tube(
    Array.from({ length: 25 }, (_, i) => [
      1.44 * Math.cos((i * Math.PI) / 24),
      2.2 + 0.77 * Math.sin((i * Math.PI) / 24),
      0,
    ]),
    Array(25).fill(0.068),
    gold,
  )
  const gate = arch.mesh(scene, wood)
  return (g, t) => {
    const q = g?.phase === 'play' ? g.quest : null,
      b = q?.boat
    const end = g?.phase === 'won' && g.journey && g.land === 9
    const themed = q?.kind === 'I' ? 3 : q && 'XYZB'.includes(q.kind) ? g.land : -1
    gate.visible = q?.kind === 'F'
    if (gate.visible) {
      const o = q.marks[0]
      gate.position.set(o.x, 0, o.z)
      gate.rotation.y = o.a
    }
    for (const [id, ...models] of forms)
      for (const [i, m] of models.entries()) {
        let o = q?.marks[i]
        m.visible = id === themed && !!o && !o.done && (id !== 1 || o.flat)
        if (m.visible) {
          m.position.set(o.x, 0.03, o.z)
          m.rotation.y = t * 0.33 + i
          m.scale.y = 1 + 0.07 * Math.sin(3 * t + i)
        }
      }
    cart.visible = !!b?.cart
    hull.visible = (!!b && !b.cart) || !!end
    if (cart.visible) {
      cart.position.set(b.x, 0, b.z)
      cart.rotation.y = b.a || 0
      for (let o of wheels) o.rotation.x = (b.travel || 0) / 0.37
    }
    if (end) {
      hull.position.set(g.p.x + 0.52, 0.035, g.p.z - 0.15)
      hull.rotation.y = -0.7
    }
    if (b) {
      hull.position.set(b.x, 0.02 + 0.04 * Math.sin(4 * t), b.z)
      hull.rotation.set(0.04 * Math.sin(3 * t), b.a || 0, 0.05 * Math.sin(t * 2))
    }
    for (let [i, l] of lights.entries()) {
      let o = q?.marks[i]
      l.visible = !!o && !b?.cart && !o.done && !o.flat && ![3, 4, 8, 9].includes(themed)
      if (l.visible) {
        l.scale.setScalar(b ? 0.9 : o.prey || o.boss ? 0.68 : 1)
        l.position.set(
          b ? o.x + 0.89 * Math.cos(b.a || 0) - 1.12 * Math.sin(b.a || 0) : o.x,
          b ? 1.1 : o.boss ? 3.5 : o.prey ? 1.65 : 0.25 + 0.12 * Math.sin(t * 2 + i),
          b ? o.z - 1.12 * Math.cos(b.a || 0) - 0.89 * Math.sin(b.a || 0) : o.z,
        )
        l.rotation.z = 0.12 * Math.sin(2 * t + i)
      }
    }
  }
}
