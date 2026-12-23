// A split crust of earth. Jagged stone lips rise with the general's windup.
import { THREE as B, T, mesh, mat, clip, finish, hash, U, noise } from './lib.js'
export function scree(scene) {
  const g = new B.BufferGeometry(),
    v = new B.BufferAttribute(new Float32Array(3 * 12000), 3).setUsage(B.DynamicDrawUsage)
  g.setAttribute('position', v)
  const P = T.varying(T.positionLocal)
  const m = mesh(
    g,
    mat(
      clip(T.positionLocal),
      () => {
        const n = T.normalize(T.cross(T.dFdx(P), T.dFdy(P)))
        const k = T.max(0, T.dot(n, U.sun))
        const mineral = noise(P.xz.mul(0.97).add(P.yy.mul(0.67))).r
        const dirt = T.vec3(0.135, 0.088, 0.048).mul(mineral.mul(0.89).add(0.48))
        return finish(dirt.mul(T.vec3(0.32, 0.36, 0.38).add(U.sunCol.mul(k.mul(0.4)))), P)
      },
      { side: B.DoubleSide },
    ),
    2,
  )
  scene.add(m)
  let n = 0
  function triangle(a, b, c) {
    for (let q of [a, b, c]) v.setXYZ(n++, ...q)
  }
  return {
    lip(x, y, z, X, Y, Z, dx, dz, u, j) {
      if (n + 36 > v.count) return
      const factor = hash(j, 16),
        w = (factor < 0.5 ? -1 : 1) * (0.77 + hash(j, 23) * 1.44)
      const h = (0.033 + hash(j, 33) ** 2 * 0.166) * u
      const f0 = hash(j, 83) * 0.37,
        f1 = 0.26 + hash(j, 86) * 0.64
      const sx = X - x,
        sz = Z - z
      X = x + sx * f1
      Z = z + sz * f1
      x += sx * f0
      z += sz * f0
      const shiftX = (X - x) * 0.51,
        shiftZ = (Z - z) * 0.51
      const size = 0.054 + hash(j, 43) * 0.119
      x += shiftX
      z += shiftZ
      X = x + size * Math.sin(j * 5)
      Z = z + size * Math.cos(j * 5)
      Y = y
      dx *= 1.12
      dz *= 1.12
      const a = [x + dx * w, y - 0.074, z + dz * w],
        b = [X + dx * w, Y - 0.081, Z + dz * w],
        c = [x + dx * w * 3.9, y - 0.088, z + dz * w * 3.9],
        d = [X + dx * w * 1.83, Y - 0.084, Z + dz * w * 1.83]
      const r = [x + dx * w * 1.68 + sx * 0.04, y + h, z + dz * w * 1.68 + sz * 0.04],
        s = [X + dx * w * 1.23, Y + h * 0.38, Z + dz * w * 1.23]
      triangle(a, b, r)
      triangle(b, r, s)
      triangle(r, s, c)
      triangle(s, c, d)
      triangle(c, r, a)
      triangle(b, d, s)
      if (h < 0.084) return
      const y0 = y + h * (1 + (1.8 + hash(j, 7) * 2.7) * Math.sin(u * 3.14))
      const f = [x, y0, z],
        l = [x + h * 0.43, y0 - h * 0.53, z + h * 0.37],
        p = [x - h * 0.37, y0 - h * 0.7, z + h * 0.43],
        q = [x, y0 - h * 0.49, z - h * 0.49]
      triangle(f, l, p)
      triangle(f, l, q)
      triangle(f, p, q)
      triangle(p, q, l)
    },
    flush() {
      g.setDrawRange(0, n)
      m.visible = n > 0
      if (n) {
        v.clearUpdateRanges()
        v.addUpdateRange(0, n * 3)
        v.needsUpdate = true
      }
      n = 0
    },
  }
}
