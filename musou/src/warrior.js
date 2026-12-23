// Parametric armourer. Geometry is batched once per rigid joint. Character looks down -Z.
import { THREE as B, T, S, shade, noise, sunShade, mat, clip, depthMat, finish } from './lib.js'
import { clamp, mix } from './game.js'
import { groundY } from './world.js'
import { joint, grid, ell, rod, shell, band, line, crest } from './warrior-sculpt.js'
import { portrait } from './warrior-face.js'
import { crown } from './warrior-crown.js'
import { design, dress, armParts, legParts } from './warrior-dress.js'
import { weapon } from './warrior-blade.js'
import { pose } from './warrior-motion.js'
import { mantle } from './warrior-cape.js'
const { sin, cos, abs } = Math,
  vec = (...a) => new B.Vector3(...a),
  sides = [-1, 1]
const gold = 0xc29953,
  bronze = 0x935328,
  black = 0x211c23,
  steel = 0x303746,
  cord = 0x922d17,
  white = 0xe4e3d1,
  hair = 0x1d1416
let clothMat, shadowMat
function surface() {
  const {
    varying,
    vec3,
    vec4,
    float,
    mix,
    normalize,
    dot,
    attribute,
    positionLocal,
    normalLocal,
    modelWorldMatrix: M,
    abs,
    pow,
    max,
    cameraPosition,
  } = T
  const w = M.mul(vec4(positionLocal, 1)).xyz,
    P = varying(w),
    N = varying(M.mul(vec4(normalLocal, 0)).xyz),
    c = varying(attribute('pigment', 'vec4')),
    v = varying(positionLocal)
  return mat(
    clip(w),
    () => {
      const uv = v.xy.add(v.zx.mul(0.555)),
        grain = noise(uv.mul(8)),
        patina = noise(uv.mul(1.12))
      // Negative material codes isolate flesh, hair and the wet eye from the
      // metal corrosion and coarse weave on the costume.
      const organic = T.step(0.5, c.a.negate()),
        skin = organic.sub(T.step(1.5, c.a.negate())),
        eye = T.step(2.5, c.a.negate()),
        metal = max(c.a, 0),
        thread = T.texture(S.tex.c, uv.mul(4.8)).depth(6).r
      const facing = normalize(cameraPosition.sub(P))
      const nn = normalize(N.add(grain.xyz.sub(0.5).mul(mix(0.17, 0.061, organic))))
      const n = T.select(dot(nn, facing).lessThan(0), nn.negate(), nn)
      const tarnish = T.smoothstep(0.48, 0.79, noise(uv.mul(3)).b.mul(0.42).add(patina.r.mul(0.58)))
      // Fine warp and weft in two directions, broken by patches of wear.
      const warp = noise(uv.mul(T.vec2(11.7, 1.82)).add(patina.r.mul(0.063))).g
      const weft = noise(uv.mul(T.vec2(0.92, 14.8))).b
      const silk = warp.mul(0.19).add(weft.mul(0.135)).add(0.699)
      const edge = T.smoothstep(0.78, 0.98, noise(uv.mul(T.vec2(33, 0.52))).r)
      const armour = vec3(0.87, 0.92, 0.96)
        .mul(mix(silk, edge.mul(0.39).add(0.94), metal))
        .mul(
          mix(c.rgb, c.rgb.mul(vec3(0.32, 0.23, 0.21)), tarnish)
            .mul(patina.g.mul(0.41).add(0.77))
            .mul(mix(thread.mul(0.73).add(0.646), grain.r.mul(0.64).add(0.54), metal)),
        )
      const fibre = organic.sub(skin).sub(eye)
      const pore = grain.b.mul(0.134).add(patina.r.mul(0.16)).add(0.844)
      const staple = noise(v.xy.mul(T.vec2(67, 3.1)).add(v.zx.mul(1.6))).r
      const pigment = c.rgb.mul(pore).mul(mix(1, staple.mul(1.6).add(0.56), fibre))
      const albedo = mix(armour, pigment, organic)
      const rim = pow(max(float(1).sub(abs(dot(n, facing))), 0), 3)
      const color = shade({
        p: P,
        n,
        a: albedo,
        r: mix(mix(0.806, 0.387, metal).add(patina.r.sub(0.5).mul(0.24)), eye.mul(-0.41).add(0.726), organic),
        m: metal.mul(0.72),
        sh: sunShade(P, n, { push: 0.035 }),
        spec: float(0.79).sub(fibre.mul(0.69)).sub(skin.mul(0.48)),
      })
        .add(albedo.mul(0.087))
        .add(
          albedo
            .mul(skin.mul(0.32).add(eye.mul(0.48)))
            .mul(max(dot(n, normalize(facing.add(vec3(1.2, 0.93, -0.28)))), 0.14)),
        )
        .add(albedo.mul(vec3(0.09, 0.027, 0.015)).mul(skin))
        .add(
          rim
            .mul(vec3(0.35, 0.205, 0.125))
            .mul(metal.mul(0.54).add(0.21))
            .mul(organic.mul(-0.84).add(1)),
        )
      // Warm raking key and cool reflected sky on the opposite cheek.
      const crossLight = dot(n, normalize(vec3(-0.84, 0.47, 0.34)))
      const sideKey = T.smoothstep(-0.18, 0.87, crossLight)
      const sculpt = color.mul(mix(1, sideKey.mul(0.79).add(0.57), skin))
      const frost = pow(max(dot(n, normalize(vec3(0.87, 0.56, -0.14))), 0), 3).mul(fibre)
      return finish(sculpt.add(vec3(0.052, 0.059, 0.067).mul(frost).mul(staple)), P)
    },
    { side: B.DoubleSide },
  )
}
// Expressions are sparse offsets from the resting mood, mixed straight into the buffers.
function blender(g, { v, n, targets }) {
  const { position: P, normal: N } = g.attributes,
    p0 = P.array.slice(),
    n0 = N.array.slice(),
    last = new Float32Array(targets.length).fill(-1)
  for (const t of targets) {
    if (t.at) continue
    t.at = []
    for (let i = 0; i < v.length; i += 3)
      if (abs(t.v[i] - v[i]) + abs(t.v[i + 1] - v[i + 1]) + abs(t.v[i + 2] - v[i + 2]) > 2e-5) t.at.push(i)
    t.d = new Float32Array(t.at.length * 6)
    t.at.forEach((i, k) => {
      for (let q = 0; q < 3; q++) {
        t.d[k * 6 + q] = t.v[i + q] - v[i + q]
        t.d[k * 6 + 3 + q] = t.n[i + q] - n[i + q]
      }
    })
    t.v = t.n = null
  }
  return (w) => {
    if (w.every((x, i) => abs(x - last[i]) < 0.004)) return
    last.set(w)
    P.array.set(p0)
    N.array.set(n0)
    targets.forEach(({ at, d }, i) => {
      const k = w[i]
      if (abs(k) < 0.004) return
      for (let a = 0, q = 0; a < at.length; a++, q += 6) {
        const j = at[a]
        P.array[j] += k * d[q]
        P.array[j + 1] += k * d[q + 1]
        P.array[j + 2] += k * d[q + 2]
        N.array[j] += k * d[q + 3]
        N.array[j + 1] += k * d[q + 4]
        N.array[j + 2] += k * d[q + 5]
      }
    })
    P.needsUpdate = N.needsUpdate = true
  }
}
function bake(root) {
  const shadow = new B.Group(),
    pairs = []
  root.traverse((j) => {
    if (!j.v?.length) return
    const g = new B.BufferGeometry()
    for (let [a, data, size] of [
      ['position', j.v, 3],
      ['normal', j.n, 3],
      ['pigment', j.c, 4],
    ])
      g.setAttribute(a, new B.Float32BufferAttribute(data, size))
    g.setIndex(j.idx)
    if (j.targets) j.blend = blender(g, j)
    delete j.targets
    delete j.v
    delete j.n
    delete j.c
    delete j.idx
    clothMat ??= surface()
    shadowMat ??= depthMat(clip(T.modelWorldMatrix.mul(T.vec4(T.positionLocal, 1)).xyz))
    const obj = new B.Mesh(g, clothMat),
      cast = new B.Mesh(g, shadowMat)
    cast.matrixAutoUpdate = false
    shadow.add(cast)
    pairs.push([j, obj, cast])
  })
  for (const [j, o] of pairs) j.add(o)
  return {
    root,
    shadow,
    sync() {
      root.updateMatrixWorld()
      for (const [j, o, s] of pairs) {
        s.visible = j.visible
        s.matrix.copy(o.matrixWorld)
        s.matrixWorldNeedsUpdate = true
      }
    },
    dispose() {
      root.removeFromParent()
      shadow.removeFromParent()
      for (const [, o, cast] of pairs) {
        o.dispose()
        cast.dispose()
        o.geometry.dispose()
      }
    },
  }
}
// A guard captain can inherit a school of movement without inheriting
// the officer's proportions, headgear, brocade, skin or beard colour.
const officers = [
  {
    title: 'qiong',
    crown: 'gan',
    build: 1.29,
    scale: 1.19,
    dye: 0xb05b24,
    hair: 0x412b22,
    metal: 0x403128,
    skin: 0xa35c39,
    face: [1.13, 0.92, 1.06],
  },
  {
    title: 'huang',
    crown: 'zhao',
    build: 1.18,
    scale: 1.27,
    dye: 0x584837,
    hair: 0x281e20,
    metal: 0x68727f,
    skin: 0xcc8751,
    face: [1.05, 1.04, 0.96],
  },
  {
    title: 'huai',
    crown: 'ren',
    build: 1.02,
    scale: 1.16,
    dye: 0x265e7b,
    hair: 0x766256,
    metal: 0xb0bfc3,
    skin: 0xbf8e73,
    face: [0.96, 1.07, 1.04],
  },
  {
    title: 'yi',
    crown: 'xun',
    build: 0.93,
    scale: 1.23,
    dye: 0x402343,
    hair: 0x857c72,
    metal: 0x2f3039,
    skin: 0xc9a085,
    face: [0.92, 1.12, 0.97],
  },
]
export function warrior(id, w, enemy = false, general = -1) {
  const variation = officers[general - 6]
  const style = { ...design(id, enemy || id === 6), ...variation }
  const root = joint(),
    body = joint(root),
    chest = joint(body)
  const head = joint(chest, 0, 0.798, -0.074)
  const pole = joint(chest)
  root.name = style.title || style.name
  chest.name = 'chest'
  head.name = 'head'
  const lengths = { guan: 1.09, fei: 0.93, ce: 0.955, zhao: 1.035, lu: 1.06, gan: 1.03, ma: 0.98 }
  head.scale.y = lengths[style.name] || 1
  if (variation) head.scale.set(...style.face)
  head.scale.multiplyScalar(0.918)
  head.position.y -= 0.012
  pole.name = 'weapon'
  const face = portrait(head, style),
    headdress = crown(head, variation ? { ...style, name: variation.crown } : style)
  const skirt = dress(body, chest, style)
  const legs = sides.map((s) => legParts(body, s, style))
  const arms = sides.map((s) => armParts(chest, s, style))
  const glint = weapon(pole, w, style)
  const kit = bake(root),
    cape = mantle(style, chest, root, groundY),
    drop = new B.Mesh(cape.mesh.geometry, shadowMat)
  drop.matrixAutoUpdate = drop.frustumCulled = false
  kit.shadow.add(drop)
  const state = { body, chest, head, pole, face, crown: headdress, skirt, arms, legs, cape }
  chest.add(cape.mesh)
  root.scale.setScalar(style.scale)
  const dispose = kit.dispose
  kit.dispose = () => {
    cape.mesh.dispose()
    drop.dispose()
    cape.mesh.geometry.dispose()
    dispose()
  }
  kit.update = (p, t, dy = 0, preview = false) => {
    const fall = p.fall || 0
    root.position.set(p.x, groundY(p.x, p.z) + dy + (p.jump || 0) + 0.153 * fall, p.z)
    root.rotation.set(1.48 * fall, -p.facing, 0, 'YXZ')
    pose(style, state, p, t, preview)
    kit.sync()
    drop.matrix.copy(cape.mesh.matrixWorld)
    drop.matrixWorldNeedsUpdate = true
    // Publish after matrix propagation. Each combatant owns a stable vector.
    if (!p.edge?.isVector3) p.edge = vec()
    p.edge.copy(glint).applyMatrix4(pole.matrixWorld)
  }
  return kit
}
function max0(x) {
  return Math.max(0, x)
}
export function mount() {
  const root = joint(),
    body = joint(root),
    neck = joint(body, 0, 1.32, -0.565),
    brown = 0x713322,
    hide = 0x40211b,
    legs = []
  ell(body, 0, 1.145, 0, 0.386, 0.462, 0.876, brown)
  ell(body, 0, 1.184, -0.488, 0.392, 0.48, 0.45, brown)
  ell(body, 0, 1.222, 0.505, 0.32, 0.401, 0.436, brown)
  ell(body, 0, 1.45, 0.093, 0.45, 0.227, 0.57, cord)
  ell(body, 0, 1.61, 0.036, 0.36, 0.141, 0.48, black)
  for (let s of sides) {
    ell(body, 0, 1.671, s * 0.34, 0.331, 0.106, 0.08, bronze, 0.59)
    ell(body, s * 0.184, 1.202, 0.588, 0.233, 0.436, 0.385, brown, 0.08, -0.21)
    line(
      body,
      [
        [s * 0.37, 1.34, 0.28],
        [s * 0.418, 1.24, 0.58],
        [s * 0.36, 1.16, 0.8],
        [s * 0.23, 1.13, 0.935],
        [0, 1.12, 0.95],
      ],
      0.034,
      hide,
    )
    for (let j = 0; j < 8; j++) {
      const t = j * 0.203
      const x = s * (0.407 * Math.cos(t) + 0.015),
        z = 0.47 + Math.sin(t) * 0.47
      ell(body, x, 1.28 - 0.12 * Math.sin(t), z, 0.024, 0.026, 0.025, bronze, 0.76)
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (0.396 - j * 0.042),
        y = 1.33 + j * 0.069
      line(
        body,
        [
          [x, y, 0.3],
          [x * 1.03, y + 0.022, 0.57],
          [x * 0.868, y - 0.032, 0.8],
        ],
        0.054,
        j === 3 ? bronze : steel,
        0.62,
      )
    }
    line(
      body,
      [
        [s * 0.41, 1.32, 0.5],
        [s * 0.42, 1.09, 0.06],
        [s * 0.36, 1.02, -0.63],
        [0, 1, -0.939],
      ],
      0.029,
      black,
    )
    for (let i = 0; i < 9; i++) ell(body, s * 0.398, 1.14, -0.53 + 0.122 * i, 0.027, 0.028, 0.027, gold, 0.9)
  }
  shell(
    neck,
    [
      [-0.32, 0.28, 0.291],
      [0.012, 0.312, 0.41],
      [0.327, 0.244, 0.3, -0.147],
      [0.698, 0.153, 0.19, -0.406],
      [0.83, 0.123, 0.16, -0.477],
    ],
    brown,
    0.03,
  )
  for (let i = 0; i < 13; i++) {
    const y = 0.216 + i * 0.05
    ell(neck, 0, y, -y * 0.94 + 0.446, 0.11, 0.093, 0.298, hair, 0.05, 0.45)
  }
  const skull = joint(neck, 0, 0.719, -0.49)
  ell(skull, 0, -0.087, -0.182, 0.167, 0.203, 0.361, brown, 0.06, -0.61)
  ell(skull, 0, -0.241, -0.394, 0.14, 0.132, 0.194, hide, 0.1, -0.58)
  ell(skull, 0, -0.316, -0.428, 0.135, 0.095, 0.13, black)
  ell(skull, 0, -0.195, -0.341, 0.151, 0.143, 0.07, gold, 0.77, -0.66)
  ell(skull, 0, 0.05, -0.18, 0.177, 0.085, 0.244, steel, 0.86, -0.69)
  crest(skull, 0, 0.047, -0.326, 0.087)
  for (let s of sides) {
    rod(skull, [s * 0.078, 0.11, -0.05], [s * 0.144, 0.345, -0.084], 0.063, 0.004, brown)
    ell(skull, s * 0.137, 0.015, -0.224, 0.038, 0.034, 0.043, black, 0.53)
    ell(skull, s * 0.164, 0.028, -0.241, 0.014, 0.014, 0.016, gold, 0.9)
    ell(skull, s * 0.094, -0.256, -0.504, 0.024, 0.034, 0.061, black)
    line(
      skull,
      [
        [s * 0.111, 0.121, -0.077],
        [s * 0.176, -0.112, -0.14],
        [s * 0.131, -0.206, -0.357],
      ],
      0.018,
      black,
    )
    line(
      neck,
      [
        [s * 0.144, 0.498, -0.838],
        [s * 0.281, 0.165, -0.103],
        [s * 0.14, 0.589, 0.489],
      ],
      0.014,
      hide,
    )
    for (const d of sides) {
      const rear = d > 0,
        thigh = joint(body, s * 0.239, 1.155, d * 0.584),
        knee = joint(thigh, 0, -0.51),
        hoof = joint(knee, 0, -0.433)
      ell(thigh, 0, -0.013, 0, 0.169, 0.421, 0.244, brown)
      rod(thigh, [0, -0.19, 0], [0, -0.53, 0], 0.114, 0.063, brown)
      ell(knee, 0, 0, 0, 0.081, 0.105, 0.082, hide)
      rod(knee, [0, 0, 0], [0, -0.45, 0], 0.06, 0.046, black)
      band(knee, -0.37, 0.066, 0.067, 0.112, white, 0.14)
      ell(hoof, 0, -0.06, 0, 0.063, 0.124, 0.07, black)
      ell(hoof, 0, -0.145, -0.032, 0.079, 0.075, 0.103, black, 0.4, 0.24)
      legs.push({ s, d, thigh, knee, hoof, rear })
    }
  }
  const tail = joint(body, 0, 1.416, 0.889)
  for (let i = -11; i < 12; i++)
    line(
      tail,
      [
        [0, 0, 0],
        [i * 0.006, -0.131, 0.21 + 0.026 * cos(i)],
        [i * 0.009, -0.511, 0.426 + 0.038 * sin(i * 3)],
        [i * 0.013, -0.98 + abs(i) * 0.022, 0.611 + 0.07 * cos(i)],
      ],
      0.017,
      i % 4 ? hair : 0x3e291d,
    )
  const kit = bake(root)
  kit.update = (p) => {
    const k = clamp(abs(p.move) / 13),
      t = p.walk
    root.position.set(p.x, groundY(p.x, p.z), p.z)
    root.rotation.y = -p.facing
    root.rotation.x = p.fall ? 1.48 * p.fall : 0
    body.position.y = 0.062 * k * sin(t * 2)
    neck.rotation.x = 0.111 * k * sin(t)
    tail.rotation.x = -0.48 * k
    tail.rotation.y = 0.23 * sin(t)
    for (const { s, d, thigh, knee, hoof, rear } of legs) {
      const a = t + s * 0.76 + d * 1.38
      thigh.rotation.x = (rear ? 0.25 : -0.086) + k * 0.78 * sin(a)
      knee.rotation.x = (rear ? -0.42 : 0.11) + k * (rear ? -1 : 0.84) * max0(cos(a))
      hoof.rotation.x = rear ? 0.22 : -0.23
    }
    kit.sync()
    return 0.793 + body.position.y
  }
  return kit
}

// Riders in the pit encounter are always viewed from the strategic camera.
// Keep the silhouette, a pennant, reins, a two-handed lance and the saddle
// animation. Face blend shapes and the full cape solver aren't visible here.
export function lancer() {
  const root = joint(),
    body = joint(root, 0, 0.96, 0),
    mantle = joint(body, 0, 0.63, 0.16)
  const red = 0x9c2d21
  ell(body, 0, 0.35, 0, 0.32, 0.44, 0.22, steel, 0.49)
  ell(body, 0, 0.7, -0.06, 0.28, 0.16, 0.23, red)
  ell(body, 0, 0.86, -0.09, 0.143, 0.194, 0.146, 0x9a6041)
  ell(body, 0, 0.946, -0.088, 0.181, 0.171, 0.176, black, 0.63)
  ell(body, 0, 0.916, -0.133, 0.224, 0.049, 0.246, bronze, 0.68)
  rod(body, [0, 1.03, -0.1], [0, 1.28, 0.038], 0.058, 0.111, red)
  rod(body, [0, 1.28, 0.038], [0, 1.14, 0.37], 0.108, 0.018, red)
  for (let j = 0; j < 4; j++)
    ell(body, 0, 0.033 + j * 0.13, 0.012, 0.307, 0.112, 0.232, j === 1 ? bronze : steel, 0.59)
  for (const side of sides) {
    const knee = [side * 0.416, -0.19, -0.32],
      boot = [side * 0.463, -0.561, -0.19]
    rod(body, [side * 0.167, 0, 0], knee, 0.163, 0.12, steel, 0.33)
    rod(body, knee, boot, 0.12, 0.088, black)
    ell(body, ...boot, 0.116, 0.105, 0.189, black)
    const shoulder = [side * 0.29, 0.56, 0],
      elbow = [side * 0.359, 0.319, side * 0.122],
      grip = [side > 0 ? 0.37 : 0.107, 0.27, side > 0 ? -0.197 : -0.62]
    rod(body, shoulder, elbow, 0.109, 0.079, red)
    rod(body, elbow, grip, 0.093, 0.066, steel, 0.57)
    ell(body, ...grip, 0.079, 0.084, 0.076, black)
    ell(body, ...shoulder, 0.154, 0.155, 0.238, bronze, 0.68)
    ell(mantle, side * 0.135, -0.28, 0.2, 0.201, 0.481, 0.046, red, 0.12, -0.55)
  }
  rod(body, [0.504, 0.31, 1.21], [-0.02, 0.205, -2.2], 0.033, 0.026, bronze)
  rod(body, [-0.02, 0.205, -2.2], [-0.115, 0.15, -2.9], 0.111, 0.006, white, 0.67)
  rod(body, [0.212, 0.511, 0.192], [0.212, 1.75, 0.63], 0.024, 0.019, bronze)
  rod(body, [0.212, 1.67, 0.61], [0.18, 1.35, 1.69], 0.167, 0.008, red)
  const kit = bake(root)
  kit.update = (r, t, y = 0) => {
    const run = clamp(r.move / 18),
      fall = r.fall || 0
    root.position.set(r.x, groundY(r.x, r.z) + y + fall * 0.26, r.z + fall * 0.7)
    root.rotation.set(1.57 * fall, -r.facing, 0.29 * fall, 'YXZ')
    body.rotation.x = -0.183 - run * 0.26 + 0.055 * run * sin(r.walk)
    mantle.rotation.x = -0.13 - 0.47 * run + 0.089 * sin(t * 8)
    kit.sync()
  }
  return kit
}
