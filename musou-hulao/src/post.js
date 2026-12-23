// Own post chain: scene (HDR, alpha = view distance) -> sprites -> sun shafts -> bloom -> depth of field -> grade.
import { THREE, T, S, U, noise, dither, shadowOf, mat, PI } from './lib.js'
const {
  Fn,
  texture,
  uv,
  vec2,
  vec3,
  vec4,
  float,
  uniform,
  mix,
  smoothstep,
  clamp,
  max,
  min,
  abs,
  pow,
  exp,
  dot,
  fract,
  sin,
  length,
  normalize,
  screenCoordinate,
  step,
  screenUV,
  int,
  select,
  floor,
} = T
const H = THREE.HalfFloatType
const RT = (w, h, o = {}) => {
  const r = new THREE.RenderTarget(w, h, { type: H, format: THREE.RGBAFormat, depthBuffer: false, ...o })
  r.texture.minFilter = r.texture.magFilter = THREE.LinearFilter
  r.texture.generateMipmaps = false
  return r
}
export class Post {
  constructor(R) {
    this.R = R
    const s = S.tier
    this.scene = RT(4, 4, { depthBuffer: true, samples: s.msaa, resolveDepthBuffer: false })
    this.fx = RT(4, 4)
    this.vol = RT(4, 4, { type: THREE.HalfFloatType })
    this.vol2 = RT(4, 4)
    this.half = RT(4, 4)
    this.dof = RT(4, 4)
    this.ao = RT(4, 4)
    this.ao2 = RT(4, 4)
    this.b = [0, 1, 2, 3, 4].map(() => RT(4, 4))
    this.u = [0, 1, 2, 3].map(() => RT(4, 4))
    const P = (this.P = {
      focus: uniform(30),
      ap: uniform(1),
      fov: uniform(0.8),
      asp: uniform(1.7),
      bloom: uniform(0.05),
      expo: uniform(0.62),
      px: uniform(new THREE.Vector2()),
      fxpx: uniform(new THREE.Vector2()),
      hpx: uniform(new THREE.Vector2()),
      fr: uniform(0),
      cr: uniform(new THREE.Vector3()),
      cu: uniform(new THREE.Vector3()),
      cf: uniform(new THREE.Vector3()),
      cp: uniform(new THREE.Vector3()),
      fade: uniform(1),
      flash: uniform(0),
      shaft: uniform(1),
    })
    const q = (n) =>
      new THREE.QuadMesh(
        Object.assign(new THREE.NodeMaterial(), {
          fragmentNode: n,
          depthTest: false,
          depthWrite: false,
          fog: false,
          lights: false,
        }),
      )
    const uvn = uv()
    const tx = (t, u) => texture(t.texture, u).level(0)
    const ray = (u) =>
      P.cf
        .add(P.cr.mul(u.x.mul(2).sub(1).mul(P.fov).mul(P.asp)))
        .add(P.cu.mul(float(1).sub(u.y.mul(2)).mul(P.fov)))
    this.ray = ray
    // sun shafts: march the still shadow map
    {
      const d0 = tx(this.scene, uvn).a,
        dir = ray(uvn)
      const L = length(dir)
      const maxD = min(d0, float(360))
      const n = s.volume
      const j = fract(dither().add(P.fr.mul(0.618)))
      let acc = float(0)
      for (let i = 0; i < n; i++) {
        const f = float(i).add(j).div(n)
        const t = maxD.mul(f.mul(f).mul(0.7).add(f.mul(0.3)))
        const p = P.cp.add(dir.div(L).mul(t))
        const dens = exp(max(p.y, 0).mul(-0.045)).mul(
          noise(p.xz.mul(0.006).add(U.time.mul(0.004)))
            .r.mul(1.1)
            .add(0.25),
        )
        acc = acc.add(shadowOf(S.still, p, 1).mul(dens).mul(f.mul(1.4).add(0.3)))
      }
      const m = max(dot(dir.div(L), U.glow), 0)
      const ph = pow(m, 5).mul(0.85).add(pow(m, 22).mul(1.2)).add(0.085)
      const o = float(1).sub(exp(maxD.mul(-0.004)))
      this.qVol = q(vec4(U.sunCol.mul(acc.div(n).mul(ph).mul(o).mul(0.42)), 1).toVar())
    }
    const blur = (t, px, k) => {
      let c = vec3(0),
        w = 0
      for (let y = -1; y <= 1; y++)
        for (let x = -1; x <= 1; x++) {
          const g = (2 - Math.abs(x)) * (2 - Math.abs(y))
          c = c.add(tx(t, uvn.add(vec2(x, y).mul(px).mul(k))).rgb.mul(g))
          w += g
        }
      return c.div(w)
    }
    this.vpx = uniform(new THREE.Vector2())
    this.qV2 = q(vec4(blur(this.vol, this.vpx, 1.4), 1))
    // half-res combine used by bloom + dof ( rgb, a=signed coc )
    const coc = (d) => clamp(d.sub(P.focus).div(max(d, 0.1)).mul(P.ap), -1, 1)
    const joined = (u) => {
      const a = tx(this.scene, u),
        f = tx(this.fx, u)
      return vec4(a.rgb.mul(float(1).sub(f.a)).add(f.rgb).add(tx(this.vol2, u).rgb.mul(P.shaft)), a.a)
    }
    {
      const o = P.px.mul(0.5)
      let c = vec4(0)
      const ds = []
      for (const [x, y] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        const k = joined(uvn.add(o.mul(vec2(x, y))))
        c = c.add(vec4(max(vec3(0), min(k.rgb, vec3(24))), 0))
        ds.push(k.a)
      }
      const d = min(min(ds[0], ds[1]), min(ds[2], ds[3]))
      this.qHalf = q(vec4(c.rgb.div(4), coc(d)))
    }
    // gather blur
    {
      const R0 = float(0.0125)
      const c0 = tx(this.half, uvn)
      let col = c0.rgb.toVar(),
        w = float(1).toVar(),
        cm = abs(c0.a).toVar()
      const n = s.dof,
        rot = dither().mul(6.283)
      const cs = vec2(T.cos(rot), T.sin(rot))
      let cc = c0.rgb,
        ww = float(1),
        mx = abs(c0.a)
      for (let i = 0; i < n; i++) {
        const r = Math.sqrt((i + 0.7) / n),
          a = i * 2.39996,
          ox = Math.cos(a) * r,
          oy = Math.sin(a) * r
        const o = vec2(cs.x.mul(ox).sub(cs.y.mul(oy)), cs.x.mul(oy).add(cs.y.mul(ox))).mul(
          vec2(R0, R0.mul(P.asp)),
        )
        const t = tx(this.half, uvn.add(o))
        const reach = select(t.a.greaterThan(c0.a.add(0.02)), min(abs(t.a), abs(c0.a)), abs(t.a))
        const k = smoothstep(r - 0.22, r + 0.05, reach.add(0.0))
        const br = dot(t.rgb, vec3(0.3, 0.6, 0.1))
          .mul(0.12)
          .add(1)
        cc = cc.add(t.rgb.mul(k).mul(br))
        ww = ww.add(k.mul(br))
        mx = max(mx, k.mul(abs(t.a)).mul(step(t.a, c0.a.add(0.02))))
      }
      this.qDof = q(vec4(cc.div(ww), mx))
    }
    // v5: contact shading for the battle camera. Half resolution, normals from
    // depth, twelve taps spread from boot to body scale, then a blur that
    // stays on one surface.
    {
      const at = (v) => normalize(ray(v)).mul(tx(this.scene, v).a)
      const h = P.px.mul(2)
      const d = tx(this.scene, uvn).a.toVar(),
        p0 = at(uvn).toVar()
      const e1 = at(uvn.add(vec2(h.x, 0))).sub(p0).toVar(),
        e2 = p0.sub(at(uvn.sub(vec2(h.x, 0)))).toVar()
      const f1 = at(uvn.add(vec2(0, h.y))).sub(p0).toVar(),
        f2 = p0.sub(at(uvn.sub(vec2(0, h.y)))).toVar()
      const ex = select(dot(e1, e1).lessThan(dot(e2, e2)), e1, e2),
        ey = select(dot(f1, f1).lessThan(dot(f2, f2)), f1, f2)
      const n0 = normalize(T.cross(ex, ey)).toVar(),
        n = n0.mul(T.sign(dot(n0, p0)).negate()).toVar()
      const c = screenCoordinate.xy.floor(),
        rot = fract(fract(c.x.mul(0.06711056).add(c.y.mul(0.00583715))).mul(52.9829189)).mul(6.2832)
      const taps = s.name === 'phone' ? 6 : 12
      const flat = d.mul(P.fov).mul(2)
      let sum = float(0)
      for (let i = 0; i < taps; i++) {
        const k = (i + 0.5) / taps,
          r = 0.05 + 1.15 * k * k,
          a = rot.add(i * 2.39996)
        const o = vec2(T.cos(a).div(P.asp), sin(a)).mul(min(float(r).div(flat), 0.16 * (0.15 + k)))
        const q = at(uvn.add(o)).sub(p0).toVar(),
          l2 = dot(q, q)
        sum = sum.add(
          max(dot(q, n).sub(d.mul(0.0022).add(0.012)), 0)
            .div(l2.add(0.012))
            .mul(r)
            .mul(smoothstep(4 * r * r + 0.5, 1.2 * r * r, l2)),
        )
      }
      const fade = smoothstep(95, 38, d)
      this.qAo = q(vec4(mix(1, exp(sum.mul(-3.6 / taps)), fade), d, 0, 1))
      const s0 = tx(this.ao, uvn)
      let acc = float(0),
        w = float(0)
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const t = tx(this.ao, uvn.add(h.mul(vec2(x - 1.5, y - 1.5))))
          const g = exp(abs(t.y.sub(s0.y)).div(s0.y.mul(0.012).add(0.04)).negate()).add(0.0001)
          acc = acc.add(t.x.mul(g))
          w = w.add(g)
        }
      this.qAo2 = q(vec4(acc.div(w), 0, 0, 1))
    }
    // bloom pyramid
    const k13 = (t, px) => {
      const s = (x, y) => tx(t, uvn.add(vec2(x, y).mul(px))).rgb
      return s(0, 0)
        .mul(0.125)
        .add(s(-1, -1).add(s(1, -1)).add(s(-1, 1)).add(s(1, 1)).mul(0.125))
        .add(s(-2, 0).add(s(2, 0)).add(s(0, 2)).add(s(0, -2)).mul(0.0625))
        .add(s(-2, -2).add(s(2, -2)).add(s(-2, 2)).add(s(2, 2)).mul(0.03125))
    }
    this.bp = this.b.map(() => uniform(new THREE.Vector2()))
    this.qDown = this.b.map((_, i) => {
      const src = i ? this.b[i - 1] : this.half
      let c = k13(src, this.bp[i])
      if (!i) {
        const l = max(c.x, max(c.y, c.z))
        c = c.mul(smoothstep(0.9, 2.6, l).mul(0.92).add(0.08))
      }
      return q(vec4(c, 1))
    })
    this.qUp = [3, 2, 1, 0].map((i) => {
      const lo = i == 3 ? this.b[4] : this.u[i + 1]
      return [
        i,
        q(vec4(tx(this.b[i], uvn).rgb.add(blur(lo, this.bp[i + 1], 1).mul([0.9, 0.95, 1.0, 1.05][i])), 1)),
      ]
    })
    // The field camera has deep focus. Only gather defocus and local
    // occlusion for the portrait lens. The UI is composed after both.
    for (const [portrait, warm] of [[true, false], [false, false], [true, true], [false, true]]) {
      const u = uvn
      const c = u.sub(0.5),
        r2 = dot(c.mul(vec2(P.asp.min(1.9), 1)), c.mul(vec2(P.asp.min(1.9), 1)))
      const ca = c.mul(r2).mul(0.0011)
      const main = (u) => {
        const s0 = tx(this.scene, u)
        const f = tx(this.fx, u)
        return vec4(max(vec3(0), s0.rgb).mul(float(1).sub(f.a)).add(f.rgb), s0.a)
      }
      const m = main(u)
      const sharp = vec3(main(u.add(ca)).r, m.g, main(u.sub(ca)).b).add(tx(this.vol2, u).rgb.mul(P.shaft))
      let x = sharp
      if (portrait) {
        // Obscurance from the signed slopes to opposing samples in view space.
        // A flat plane cancels. Reject discontinuities behind the silhouette.
        const d0 = m.a.toVar()
        const unit = d0.mul(P.fov).mul(2).mul(P.px.y)
        const rings = s.name === 'phone' ? 5 : 10
        let ao = float(0)
        for (let i = 0; i < rings; i++) {
          const a = i * 1.94161
          const r = 2.2 + 19 * (i / rings) ** 2
          const offset = P.px.mul(vec2(Math.cos(a) * r, Math.sin(a) * r))
          const slope = (v) => {
            const h = d0.sub(tx(this.scene, v).a).toVar()
            return clamp(h.div(max(unit.mul(r), 0.0001)), -1, 1).mul(
              float(1).sub(smoothstep(0.085, 0.236, abs(h))),
            )
          }
          ao = ao.add(
            max(
              slope(u.add(offset))
                .add(slope(u.sub(offset)))
                .sub(0.108),
              0,
            ),
          )
        }
        const shade = float(1).sub(
          min(0.59, ao.mul(0.86 / rings)).mul(float(1).sub(smoothstep(4.6, 5.8, d0))),
        )
        let d = tx(this.dof, u).mul(4)
        for (const [x, y, w] of [
          [1, 0, 2],
          [-1, 0, 2],
          [0, 1, 2],
          [0, -1, 2],
          [1, 1, 1],
          [-1, 1, 1],
          [1, -1, 1],
          [-1, -1, 1],
        ])
          d = d.add(tx(this.dof, u.add(P.hpx.mul(vec2(x, y)).mul(1.25))).mul(w))
        d = d.div(16).toVar()
        const k = smoothstep(0.1, 0.38, max(d.a, abs(coc(m.a))))
        x = mix(sharp.mul(shade), d.rgb, k)
      }
      if (warm && !portrait) {
        const k = tx(this.ao2, u).x
        // creases lose sky light first; sunlit faces keep most of theirs
        x = x.mul(mix(k, T.sqrt(k), smoothstep(0.08, 0.75, dot(x, vec3(0.3, 0.6, 0.1)))))
      }
      x = x.add(tx(this.u[0], u).rgb.mul(P.bloom)).mul(P.expo).mul(P.flash.add(1))
      x = x.mul(float(1).sub(smoothstep(0.12, 1.05, r2).mul(warm ? 0.46 : 0.55)))
      // v5: a cooler white balance keeps the dusk gold in the lights only
      if (warm) x = x.mul(vec3(0.79, 0.85, 0.965))
      // filmic curve per channel on a slightly desaturated mix, then split tone
      const L = dot(x, vec3(0.2126, 0.7152, 0.0722))
      x = mix(vec3(L), x, warm ? 0.9 : 1.1)
      const cv = (v) => {
        const y = max(v, 0)
        return y.mul(y.mul(2.51).add(0.03)).div(y.mul(y.mul(2.43).add(0.59)).add(0.14))
      }
      let g = clamp(cv(x.mul(0.86)), 0, 1)
      const lg = dot(g, vec3(0.25, 0.65, 0.1))
      g = mix(g, g.mul(warm ? vec3(0.95, 1.0, 1.08) : vec3(0.86, 0.985, 1.1)), smoothstep(0.42, 0.0, lg).mul(0.8))
      g = mix(g, g.mul(warm ? vec3(1.03, 1.0, 0.93) : vec3(1.045, 1.0, 0.915)), smoothstep(0.35, 0.95, lg).mul(0.8))
      g = pow(g, vec3(1 / 2.2))
      // v5: open the shadows so the fight reads on an ordinary screen; highlights stay put
      if (warm) g = g.add(g.mul(pow(max(float(1).sub(g), vec3(0)), vec3(3))).mul(0.45))
      g = mix(g, g.mul(g).mul(float(3).sub(g.mul(2))), warm ? 0.34 : 0.16)
      const gr = fract(
        sin(dot(screenCoordinate.xy.add(P.fr.mul(17.3)), vec2(12.9898, 78.233))).mul(43758.5453),
      ).sub(0.5)
      g = g.add(gr.mul(mix(0.018, 0.009, lg)))
      this[(portrait ? 'qPortrait' : 'qOut') + (warm ? '5' : '')] = q(vec4(g.mul(P.fade), 1))
    }
  }
  size(w, h, scale) {
    const W = Math.max(2, Math.round(w * scale)),
      Hh = Math.max(2, Math.round(h * scale))
    this.W = W
    this.H = Hh
    const P = this.P,
      f = S.tier.fx
    this.scene.setSize(W, Hh)
    const fw = Math.round(W * f),
      fh = Math.round(Hh * f)
    this.fx.setSize(fw, fh)
    const hw = W >> 1,
      hh = Hh >> 1
    this.half.setSize(hw, hh)
    this.dof.setSize(hw, hh)
    this.ao.setSize(hw, hh)
    this.ao2.setSize(hw, hh)
    const vw = W >> 2,
      vh = Hh >> 2
    this.vol.setSize(vw, vh)
    this.vol2.setSize(vw, vh)
    this.vpx.value.set(1 / vw, 1 / vh)
    P.px.value.set(1 / W, 1 / Hh)
    P.fxpx.value.set(1 / fw, 1 / fh)
    P.hpx.value.set(1 / hw, 1 / hh)
    let a = hw,
      b = hh
    this.bp[0].value.set(1 / a, 1 / b)
    for (let i = 0; i < 5; i++) {
      a = Math.max(2, a >> 1)
      b = Math.max(2, b >> 1)
      this.b[i].setSize(a, b)
      if (i < 4) {
        this.u[i].setSize(a, b)
        this.bp[i + 1].value.set(1 / a, 1 / b)
      }
    }
  }
  camera(c) {
    const P = this.P,
      e = c.matrixWorld.elements
    P.cr.value.set(e[0], e[1], e[2])
    P.cu.value.set(e[4], e[5], e[6])
    P.cf.value.set(-e[8], -e[9], -e[10])
    P.cp.value.copy(c.position)
    P.fov.value = Math.tan((c.fov * PI) / 360)
    P.asp.value = c.aspect
    P.fr.value = (P.fr.value + 1) % 64
  }
  pass(q, t) {
    this.R.setRenderTarget(t)
    q.render(this.R)
  }
  run(portrait = false) {
    this.pass(this.qVol, this.vol)
    this.pass(this.qV2, this.vol2)
    this.pass(this.qHalf, this.half)
    if (portrait) this.pass(this.qDof, this.dof)
    else if (this.v5) {
      this.pass(this.qAo, this.ao)
      this.pass(this.qAo2, this.ao2)
    }
    this.qDown.forEach((q, i) => this.pass(q, this.b[i]))
    this.qUp.forEach(([i, q]) => this.pass(q, this.u[i]))
    this.pass(this[(portrait ? 'qPortrait' : 'qOut') + (this.v5 ? '5' : '')], null)
  }
}
