// Indexed, continuous surfaces for bluffs, talus, distant ridges and foliage.
// Colours are linear reflectances. The fourth component selects leaf shading.
import { THREE as B, S, T, U, noise, mat, clip, finish, shadowOf, lerp, sst } from './lib.js'
import { fbm } from './world.js'

const { cos, sin, PI, abs, pow } = Math
export const tint = (c, k) => c.map((v) => v * k)
const blend = (a, b, k) => a.map((v, i) => lerp(v, b[i], k))
export const sides = [-1, 1]

export function landMaterial() {
  const { attribute, varying, positionLocal, normalize, vec2, vec3, max, dot, mix, smoothstep } = T
  const P = varying(positionLocal),
    N = varying(attribute('normal', 'vec3'))
  const albedo = varying(attribute('pigment', 'vec4'))
  return mat(
    clip(positionLocal),
    () => {
      const n = normalize(N).toVar()
      const uv = vec2(P.x.add(P.z.mul(0.71)), P.y.add(P.z.mul(0.16)))
      const lut = noise(uv.mul(vec2(0.084, 0.18))).toVar()
      const can = albedo.w
      const stoneUV = mix(
        vec2(P.x, P.z),
        vec2(mix(P.x, P.z, T.abs(n.x)), P.y.negate()),
        smoothstep(0.85, 0.53, T.abs(n.y)),
      )
      const grain = T.texture(S.tex.c, stoneUV.mul(0.24)).depth(7).rgb
      const streak = noise(uv.mul(vec2(0.16, 0.022))).r
      const band = noise(vec2(uv.x.mul(0.018), P.y.mul(0.31).add(lut.r.mul(0.153)))).r
      const details = mix(
        grain.mul(1.25).add(0.66).mul(streak.mul(0.72).add(0.57)).mul(band.mul(0.53).add(0.71)),
        lut.g
          .mul(0.55)
          .add(0.5)
          .add(noise(uv.mul(0.63)).r.mul(0.43)),
        can,
      )
      const spray = noise(uv.mul(vec2(2.3, 1.9))).toVar()
      const leaves = noise(uv.yx.mul(vec2(3.7, 4.3))).toVar()
      const broken = lut.r.mul(0.24).add(spray.g.mul(0.4)).add(leaves.g.mul(0.36)).toVar()
      // Near branches open into separate sprays; far crowns hold their mass.
      const range = T.length(P.sub(T.cameraPosition))
      T.Discard(can.greaterThan(0.5).and(broken.lessThan(mix(0.52, 0.42, smoothstep(25, 130, range)))))
      const a = albedo.rgb
        .mul(2)
        .mul(details)
        .mul(mix(1, smoothstep(0.42, 0.82, broken).mul(0.95).add(0.36), can))
      const nn = normalize(n.add(lut.rgb.sub(0.5).mul(0.49)).add(spray.rgb.sub(0.5).mul(can.mul(1.7))))
      const sun = max(dot(nn, U.sun).add(can.mul(0.38)), 0)
      const sh = shadowOf(S.still, P.add(n.mul(0.24)), 1)
      const sky = vec3(0.47, 0.57, 0.69).mul(U.amb).mul(n.y.mul(0.42).add(0.99))
      return finish(a.mul(sky.add(U.sunCol.mul(sun.mul(sh).mul(0.35)))), P)
    },
    { side: B.DoubleSide },
  )
}

export class Land {
  constructor(M, r) {
    this.M = M
    this.r = r
    this.phone = S.tier.name === 'phone'
    this.p = []
    this.c = []
    this.i = []
  }
  geometry() {
    const g = new B.BufferGeometry()
    g.setAttribute('position', new B.Float32BufferAttribute(this.p, 3))
    g.setAttribute('pigment', new B.Uint8BufferAttribute(this.c, 4, true))
    g.setIndex(this.i)
    g.computeVertexNormals()
    return g
  }
  grid(cols, rows, point, form = 'sheet') {
    const wrap = form !== 'sheet',
      leaf = form === 'leaf'
    const stride = cols + (wrap ? 0 : 1)
    // Closed rings meet at a single vertex at the crown. Foliage is also
    // closed underneath, rock bases extend below the ground.
    let prev = 0
    for (let j = 0; j <= rows; j++) {
      const start = this.p.length / 3
      const top = (leaf || form === 'rock') && j === rows
      for (let i = 0; i < stride; i++) {
        const [x, y, z, col, ao = 1] = point(i / cols, j / rows, i, j)
        if (i && (top || (leaf && !j))) continue
        this.p.push(x, y, z)
        this.c.push(...col.map((q) => Math.min(255, q * 510 * ao)), leaf ? 255 : 0)
      }
      if (j)
        for (let i = 0; i < cols; i++) {
          const b = (i + 1) % stride
          if (top) this.i.push(prev + i, prev + b, start)
          else if (leaf && j === 1) this.i.push(prev, start + b, start + i)
          else this.i.push(prev + i, prev + b, start + i, prev + b, start + b, start + i)
        }
      prev = start
    }
  }
  // Successive ridgelines overlap at different elevations and distances.
  horizon(col, elevation, rough, distance = 250) {
    const phase = this.r() * 17
    for (let k = 0; k < 2; k++) {
      this.grid(
        this.phone ? 164 : 320,
        this.phone ? 6 : 11,
        (u, v) => {
          // Wind the enclosing ridge inward so the slope facing the valley is lit.
          const t = 2 * PI * u,
            a = cos(t),
            b = sin(t)
          const x = a * 6 + phase,
            z = b * 6 + k * 11
          const f = fbm(x, z, 4, 5),
            detail = fbm(x * 3, z * 3 + v * 3, 9, 4)
          const h = (0.24 + pow(f, rough) * 2.3 + detail * 0.36) * elevation * (1 + k * 0.8)
          const radius = distance * (0.56 + 0.55 * v + 0.81 * k + detail * 0.17)
          return [radius * a, -6 + h * v, 55 + radius * b, col, (0.67 + v * 0.32) * (0.55 + detail)]
        },
        'ring',
      )
    }
  }
  // A continuous apron on each side of the field. Return the exact profile
  // so roads, cottages and trees can follow the slope.
  slope(s, edge, height, dirt, turf, road = false) {
    const seed = this.r() * 19
    const profile = (x, z) => {
      const d = s * x - edge - 3 * sin(z * 0.083 + s) - 1.5 * cos(z * 0.21)
      const f = fbm(x * 0.06 + seed, z * 0.047, 3)
      const track = abs(d - 16 - 6 * sin(z * 0.061 + seed))
      const h = sst(-3, 31, d) * (0.64 + 0.65 * f + 0.17 * sin(z * 0.067 + seed))
      return (
        height * h +
        (f - 0.5) * 2.1 +
        0.43 * sin(d * 1.25 + f * 6) * sst(-1, 12, d) -
        0.7 -
        (road ? sst(5, 1, track) * 0.85 : 0)
      )
    }
    this.grid(this.phone ? 30 : 56, this.phone ? 81 : 148, (u, v) => {
      const x = s * (edge - 8 + u * 85)
      const z = 58 + (113 - 226 * v) * s
      const y = profile(x, z)
      const f = fbm(x * 0.13, z * 0.18, 19, 3)
      const d = s * x - edge - 3 * sin(z * 0.083 + s) - 1.5 * cos(z * 0.21)
      const rut = road ? sst(2, 5, abs(d - 16 - 6 * sin(z * 0.061 + seed))) : 1
      const green = sst(0.34, 0.63, f + 0.17 * cos(y * 1.9)) * rut
      return [x, y, z, blend(dirt, turf, green), 0.64 + f * 0.69]
    })
    return profile
  }
  // Weathered rock masses. Vertical fluting stays coherent through the
  // fault lines while the stepped beds, cap and lean vary per outcrop.
  crag(x, z, rx, rz, h, col, base = -3, grade = 1, moss = null) {
    const r = this.r,
      seed = r() * 23
    const lean = r() * 0.38 - 0.19,
      run = r() * 0.34 - 0.17
    const seg = Math.max(6, Math.ceil((this.phone ? 13 : 21) * grade))
    const rows = Math.max(3, Math.ceil((this.phone ? 8 : 14) * grade))
    this.grid(
      seg,
      rows,
      (u, v, i, j) => {
        const a = PI * 2 * u,
          dx = cos(a),
          dz = -sin(a)
        const f = fbm(dx * 2.5 + seed, dz * 2.5 + v * 0.81, 1, 3)
        const bed = sin(27 * v + seed + dx * 0.54)
        const radius =
          (1.15 - v * 0.51 + 0.11 * cos(v * 8 + seed) + (f - 0.5) * 0.77 + 0.044 * bed + 0.067 * r()) *
          (1 - pow(v, 8))
        const offset = (f - 0.5) * 0.15 + 0.027 * sin(4 * a + seed)
        const y = base + (h - base) * (v + offset * v * (j === rows ? 0 : 1))
        const crown = moss ? sst(0.81, 0.995, v + (f - 0.51) * 0.39) : 0
        return [
          x + rx * (lean * v + radius * dx),
          y,
          z + rz * (run * v + radius * dz),
          moss ? blend(col, moss, crown) : col,
          (0.54 + v * 0.52) * (0.47 + f + 0.13 * bed),
        ]
      },
      'rock',
    )
  }
  tuft(x, y, z, w, h, d, color, fine = false) {
    const r = this.r,
      phase = r() * 6.28
    const count = fine && !this.phone ? 10 : 6
    this.grid(
      count,
      fine && !this.phone ? 5 : 3,
      (u, v) => {
        const a = PI * 2 * u + phase + 0.67 * v
        const k = sin(v * PI) * (0.77 + 0.46 * r())
        return [
          x + w * k * cos(a),
          y + h * (v * 2 - 1 + k * (r() - 0.5) * 0.39),
          z - d * k * sin(a),
          color,
          (0.44 + v * 0.76) * (0.69 + 0.53 * r()),
        ]
      },
      'leaf',
    )
  }
  tree(x, y, z, h, color, pine = false, fine = false, bare = false) {
    const M = this.M,
      r = this.r
    const lean = h * (r() - 0.5) * (pine ? 0.45 : 0.22)
    M.at(x, y, z, r() * 6.28)
    M.set(bare ? 'char' : 'wood', [0.39, 0.27, 0.2])
    const root = [0, -h * 0.1, 0],
      bend = [lean * 0.25, h * 0.37, 0],
      tip = [lean, h * 0.94, 0]
    M.rod(root, bend, h * 0.032, h * 0.021, fine ? 7 : 4)
    M.rod(bend, tip, h * 0.021, h * 0.004, 5)
    const n = fine ? (this.phone ? 7 : 11) : 4
    const e = M.m.elements
    for (let i = 0; i < n; i++) {
      const t = i / n,
        a = i * 2.4
      const b = [lean * (0.25 + 0.75 * t), h * (0.37 + t * 0.57), 0]
      const w = h * (0.19 + r() * 0.16) * (1 - pow(t, pine ? 1.7 : 5))
      const p = [b[0] + w * cos(a), b[1] + h * (pine ? 0.06 : 0.13) * r(), w * sin(a)]
      const q = [p[0] + w * cos(a) * 0.24, p[1] + 0.078 * h, p[2] + w * sin(a) * 0.24]
      M.rod(b, p, h * 0.011, h * 0.005, 4)
      if (fine || bare) M.rod(p, q, h * 0.006, h * 0.0016, 3)
      if (bare) {
        M.rod(p, [p[0] - w * sin(a) * 0.41, p[1] + h * 0.14, p[2] + w * cos(a) * 0.48], h * 0.005, 0.009, 3)
        continue
      }
      const size = h * (fine ? 0.157 : 0.21) * (0.81 + r() * 0.4)
      this.tuft(
        x + p[0] * e[0] + p[2] * e[8],
        y + q[1],
        z + p[0] * e[2] + p[2] * e[10],
        size * 1.2,
        size * (pine ? 0.43 : 1.21),
        size,
        tint(color, 0.7 + r() * 0.48),
        fine,
      )
      // Outlying sprays break the silhouette around each bough.
      if (!fine || this.phone) continue
      for (let k = 0; k < 2; k++) {
        const b = r() * 6.28,
          w = size * (0.42 + 0.22 * r())
        this.tuft(
          x + p[0] * e[0] + p[2] * e[8] + size * 1.13 * cos(b),
          y + q[1] + size * (r() - 0.35) * 0.9,
          z + p[0] * e[2] + p[2] * e[10] + size * 1.13 * sin(b),
          w * 1.3,
          w * (pine ? 0.4 : 0.86),
          w,
          tint(color, 0.8 + r() * 0.62),
        )
      }
    }
  }
}
