import { T, V, C, Cut, beast, group } from './carve.js'
import { tau, sin, cos, D, beasts } from './game.js'
import { halo } from './world.js'
import { L, store } from './ui.js'
import { sound } from './sound.js'
export function feedback(scene, cam) {
  let hotBoard = false,
    molten = false,
    root = group(scene),
    cache = new Map(),
    fx = [],
    flair = 0,
    shake = 0,
    overlay = document.getElementById('overlay'),
    ctx = overlay.getContext('2d'),
    W,
    H
  let lamp = new T.PointLight(0xffae4f, 0, 6)
  root.add(lamp)
  const shadow = new T.MeshBasicMaterial({
    color: 0x001217,
    transparent: true,
    depthWrite: false,
    opacity: 0.84,
    map: halo,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  let pool = new Map(),
    mirrors = group(scene)
  // Copies share geometry, including the animated scarf, but never cast another shadow.
  function poseCopy(source, parent, material) {
    const clone = source.clone(),
      pairs = []
    function pair(a, b) {
      pairs.push([a, b])
      if (b.isMesh) {
        b.castShadow = b.receiveShadow = false
        if (material) {
          b.material = material
          b.renderOrder = 6
        }
      }
      a.children.forEach((child, i) => pair(child, b.children[i]))
    }
    pair(source, clone)
    parent.add(clone)
    return {
      clone,
      sync() {
        for (let [a, b] of pairs) {
          b.position.copy(a.position)
          b.quaternion.copy(a.quaternion)
          b.scale.copy(a.scale)
          b.visible = a.visible
        }
      },
    }
  }
  function reflect(o, t) {
    if (!pool.has(o)) pool.set(o, poseCopy(o, mirrors))
    let { clone, sync } = pool.get(o)
    sync()
    clone.position.y = -0.022 - o.position.y
    clone.scale.y *= -0.71
    clone.rotation.z += 0.016 * sin(t * 7 + o.position.x)
  }
  // A second depth test shows gold only behind the guardian. The offset along the
  // viewing ray avoids highlighting the back of the hunter's own cloak.
  let echo
  const silhouette = new T.MeshBasicMaterial({
    color: 0xffde89,
    transparent: true,
    opacity: 0.37,
    toneMapped: false,
    depthFunc: T.GreaterDepth,
    depthWrite: false,
  })
  function locate(hero) {
    if (!echo) echo = poseCopy(hero, root, silhouette)
    echo.sync()
    echo.clone.position.lerp(cam.position, 0.077)
    echo.clone.scale.multiplyScalar(0.923)
  }
  let plane = new T.PlaneGeometry(1, 1)
  plane.rotateX(-Math.PI / 2)
  const contact = (x, z, size) => {
    let m = new T.Mesh(plane, shadow)
    root.add(m)
    m.scale.set(size, 1, size * 1.24)
    m.position.set(x, 0.021, z)
    return m
  }
  let feet = contact(0, 0, 1.84)
  const vec = V()
  function pr(x, z, y = 0.047) {
    let v = vec.set(x, y, z).project(cam)
    return [(1 + v.x) * W * 0.5, (1 - v.y) * H * 0.5]
  }
  function shape(arr, color, fill, width = 2) {
    ctx.beginPath()
    arr.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    if (fill) {
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  }
  function ring(o, r, col, f, y = 0.057, width = 2) {
    let ar = []
    for (let j = 0; j <= 80; j++) {
      let a = (j * tau) / 80,
        R = r * (1 + 0.003 * sin(a * 7) + 0.002 * sin(a * 13))
      ar.push(pr(o.x + sin(a) * R, o.z + cos(a) * R, y))
    }
    shape(ar, col, f, width * 0.78)
    for (let j = 0; j < 4; j++) shape(ar.slice(1 + j * 20, 15 + j * 20), col, null, width * 1.66)
  }
  // Paint once, then project into the arena. The depth buffer masks the player and beasts.
  const decals = [],
    inks = new Map()
  let cursor = 0
  function stamp(kind) {
    let hot = kind === 'ember'
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 512
    const saved = ctx
    ctx = canvas.getContext('2d')
    const x = 256,
      y = 256,
      d = 218,
      scale = 1.24
    const circle = (r, border, wash, width) => {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, tau)
      ctx.fillStyle = wash
      ctx.fill()
      ctx.strokeStyle = border
      ctx.lineWidth = width
      ctx.stroke()
    }
    if (kind === 'faint') {
      circle(d, '#361921ae', '#9a211316', 5)
      circle(d - 4, '#ff744cda', '#00000000', 2)
    } else if (kind === 'timer') {
      circle(d, '#ffb13eec', '#c12e122e', 4.8)
    } else {
      let wash = ctx.createRadialGradient(x, y, 0, x, y, d * 1.03)
      wash.addColorStop(0, '#ba240c0f')
      wash.addColorStop(0.66, '#ab210e38')
      wash.addColorStop(0.92, '#e5450e60')
      wash.addColorStop(1, '#f0751614')
      if (!hot) circle(d + 2, '#431321b9', '#00000000', 5)
      if (hot) circle(d, '#351626eb', '#260d2c5e', 6)
      circle(d, hot ? '#fff5b3' : '#b52a11cf', wash, 2.8)
      let point = (a, r) => [x + sin(a) * d * r, y + cos(a) * d * r]
      for (let j = 0; j < 4; j++) {
        let a = (j * tau) / 4 + 0.64
        let arc = (b, rad) => point(a + b * 1.53, rad)
        let pts = []
        for (let n = 0; n <= 24; n++) {
          let u = n / 24
          pts.push(arc(u, 1.005 + 0.017 * sin(31 * u) + 0.013 * sin(n * 3.12 + j)))
        }
        for (let n = 24; n >= 0; n--) {
          let u = n / 24
          pts.push(arc(u, 0.995 - 0.106 * (1 - u) ** 3 + 0.012 * sin(n * 18)))
        }
        shape(pts, hot ? '#ffe1a0' : '#cb3915aa', hot ? '#fed351' : '#e24618ae', 0.72)
        shape(
          Array.from({ length: 17 }, (_, i) => arc(i / 18, 0.943 + (0.034 * i) / 18)),
          '#ffbc50ce',
          null,
          scale,
        )
        for (let n = 0; n < 29; n++) {
          let b = n * 12.834 + j * 4,
            p = point(b, 1 + 0.15 * sin(7 * b))
          let w = scale * (1.15 + sin(b * 15))
          ctx.fillStyle = n % 2 ? '#ffdb70' : '#cf3817'
          ctx.fillRect(p[0], p[1], w * 1.27, w)
          if (n % 4 === 0)
            shape([point(b, 0.85), point(b + 0.077, 0.879), point(b + 0.23, 0.886)], '#d22e1488', null, w)
        }
      }
    }
    if (!['timer', 'ember', 'cinnabar', 'faint'].includes(kind)) {
      // A distinct seal at the source indicates the shape and origin of the attack.
      ctx.save()
      ctx.translate(x, y)
      ctx.strokeStyle = '#fee499'
      ctx.lineWidth = 6
      ctx.fillStyle = '#8e1c1788'
      ctx.beginPath()
      if (kind === 'drum') {
        for (let [u, v] of [
          [32, -119],
          [-73, 9],
          [-7, 9],
          [-42, 116],
          [78, -18],
          [11, -18],
        ])
          ctx.lineTo(u, v)
      } else if (kind === 'frost') {
        for (let j = 0; j < 6; j++) {
          ctx.rotate(tau / 6)
          ctx.moveTo(0, 0)
          ctx.lineTo(0, -123)
          ctx.moveTo(-31, -95)
          ctx.lineTo(0, -57)
          ctx.lineTo(31, -95)
        }
      } else if (kind === 'claw') {
        for (let j = -1; j <= 1; j++) {
          ctx.moveTo(j * 43 - 34, 89)
          ctx.quadraticCurveTo(j * 43, 47, j * 43 + 33, -88)
          ctx.lineTo(j * 43 + 6, 29)
        }
      } else if (kind === 'wave') {
        for (let j = -1; j <= 1; j++) {
          ctx.moveTo(-124, j * 54)
          ctx.bezierCurveTo(-9, j * 54 - 99, 9, j * 54 + 99, 124, j * 54)
        }
      } else {
        for (let j = 0; j < 94; j++) {
          let r = 1 + j * 1.45
          ctx.lineTo(r * sin(j * 0.155), r * cos(j * 0.155))
        }
      }
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }
    ctx = saved
    let map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  }
  function printInk(o, r, kind) {
    if (!inks.has(kind)) inks.set(kind, stamp(kind))
    let m = decals[cursor]
    if (!m) {
      m = new T.Mesh(plane, inks.get(kind))
      m.renderOrder = 2
      decals.push(m)
      root.add(m)
    }
    m.material = inks.get(kind)
    m.visible = true
    m.position.set(o.x, kind === 'timer' ? 0.045 : 0.037, o.z)
    m.scale.setScalar(Math.max(0.001, (r * 512) / 218))
    cursor++
  }
  function warning(o, R, f, seal) {
    printInk(o, R, molten ? 'ember' : seal || 'cinnabar')
    printInk(o, R * f, 'timer')
    if (molten || hotBoard || f > 0.74) {
      ring(o, R, '#140e19f5', molten ? '#110c232e' : null, 0.06, 3.4)
      ring(o, R, molten ? '#fffdf0' : f > 0.74 ? '#fff4a4' : '#ff9960', null, 0.06, 1.4)
    }
  }
  function orb(x, y, sz, color) {
    let a = ctx.createRadialGradient(x, y, 0, x, y, sz)
    a.addColorStop(0, 'white')
    a.addColorStop(0.25, color)
    a.addColorStop(1, color + '00')
    ctx.fillStyle = a
    ctx.fillRect(x - sz, y - sz, sz * 2, sz * 2)
  }
  function text(str, x, y, color, size) {
    ctx.font = 'bold ' + size + 'px Song'
    ctx.textAlign = 'center'
    ctx.fillStyle = color
    ctx.lineWidth = 3
    ctx.strokeStyle = '#20181abe'
    ctx.strokeText(str, x, y)
    ctx.fillText(str, x, y)
  }
  function arc(e, d) {
    let q = new Cut(),
      w = e.w,
      a = e.a,
      k = e.combo === 1 ? -1 : 1,
      l = e.dir,
      r = e.r
    if (w === 2) return
    q.grid(
      56,
      7,
      (u, v) => {
        let b = a + (u - 0.5) * 2 * l * k,
          taper = sin(Math.PI * u) ** 0.63,
          edge = (v - 0.5) * taper * (1 + 0.08 * sin(u * 86)),
          h = w === 1 ? 0.15 + u * r : r * (0.905 + 0.223 * edge) * (0.84 + 0.16 * sin(u * Math.PI))
        if (w === 1) b = a + 0.24 * edge
        return [sin(b) * h, 0.43 + 0.67 * sin(u * Math.PI) + 0.21 * edge, cos(b) * h]
      },
      (u, v) => (v > 0.8 ? 0xffffdb : v > 0.45 ? (e.type === 'art' ? 0x90ffe6 : 0xffdf8c) : 0x246b7f),
    )
    e.blade = q.mesh(
      root,
      new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      false,
    )
    e.blade.position.set(e.x, 0, e.z)
  }
  function remove(e) {
    if (e.blade) {
      root.remove(e.blade)
      e.blade.geometry.dispose()
      e.blade.material.dispose()
    }
  }
  function reset() {
    pool.clear()
    mirrors.clear()
    fx.forEach(remove)
    fx = []
    for (let o of cache.values()) {
      root.remove(o.root, o.sh)
      o.m.dispose()
    }
    cache.clear()
    shake = 0
    lamp.intensity = 0
  }
  function update(g, delta, t, hero) {
    W = innerWidth
    H = innerHeight
    if (overlay.width !== W || overlay.height !== H) {
      overlay.width = W
      overlay.height = H
    }
    ctx.clearRect(0, 0, W, H)
    overlay.style.boxShadow = ''
    mirrors.visible = g?.land === 1 || g?.land === 7
    for (let i = 0; i < cursor; i++) decals[i].visible = false
    cursor = 0
    if (echo) echo.clone.visible = false
    root.visible = !!g
    if (!g) return 0
    let p = g.p,
      scale = Math.min(W, H) / 800
    molten = g.land === 4
    hotBoard = g.land === 2
    if (g.land === 1 || g.land === 7) {
      for (let o of [p, ...g.es]) {
        if (o === p && hero.position.y > 0.38) continue
        let f = (t * 1.26 + o.x * 0.019 + o.z * 0.024) % 1
        ctx.globalAlpha = 0.66 * (1 - f)
        ring(o, 0.4 + f * 1.15, '#c8fffc', null, 0.07, 1.1 * scale)
        ctx.globalAlpha = 0.35 * (1 - f)
        ring(o, 0.32 + f * 0.95, '#d8fff6', null, 0.072, scale * 0.88)
      }
      ctx.globalAlpha = 1
    }
    feet.position.set(p.x, 0.025, p.z)
    for (let e of g.es)
      if (!cache.has(e)) {
        let o = beast(root, e.id)
        o.sh = contact(e.x, e.z, e.rad * 3.93)
        cache.set(e, o)
      }
    for (let [e, o] of cache) {
      if (e.dead || !g.es.includes(e)) {
        o.age = (o.age || 0) + delta
        if (o.age > 0.46) {
          root.remove(o.root, o.sh)
          o.m.dispose()
          if (pool.has(o.root)) {
            mirrors.remove(pool.get(o.root).clone)
            pool.delete(o.root)
          }
          cache.delete(e)
          continue
        }
      }
      const anchor = o.hunterView.value
      if (g.phase === 'play' && (e.boss || e.mirage || e.elite) && D(p, e) < 6.3)
        anchor
          .set(p.x, hero.position.y + 0.33, p.z)
          .applyMatrix4(cam.matrixWorldInverse)
          .negate()
      else anchor.set(0, 0, -1)
      o.pose(e, t, (o.age || 0) / 0.46)
      o.sh.position.set(e.x, 0.027, e.z)
    }
    if (g.land === 1 || g.land === 7) {
      reflect(hero, t)
      for (let o of cache.values()) reflect(o.root, t)
    }
    lamp.intensity *= Math.exp(-13 * delta)
    shake *= Math.exp(-18 * delta)
    let heard = new Set()
    for (let e of g.events.splice(0)) {
      let k = e.type
      if (!heard.has(k)) {
        sound(k, e.w)
        heard.add(k)
      }
      e.age = 0
      e.life =
        {
          strike: 0.22,
          art: 0.33,
          hit: 0.55,
          finish: 0.53,
          ouch: 0.45,
          dash: 0.27,
          die: 0.47,
          heal: 0.86,
          perfect: 0.78,
          bolt: 0.23,
          spawn: 0.58,
          gem: 0.82,
          ritual: 1.36,
        }[k] || 0.43
      if (k === 'strike' || k === 'art') arc(e)
      if (k === 'hit' || k === 'finish' || k === 'art' || k === 'ouch' || k === 'perfect') {
        lamp.position.set(e.x, 1.36, e.z)
        lamp.color.set(k === 'ouch' ? 0xff2112 : k === 'art' ? 0x19e9ff : 0xffab36)
        lamp.intensity = k === 'hit' ? 2 : 7
        shake = Math.max(shake, k === 'hit' ? (e.force > 0.4 ? 0.104 : 0.043) : 0.17)
      }
      if (k === 'die' || k === 'hit' || k === 'art' || k === 'finish') {
        e.bits = Array.from({ length: k === 'hit' ? 10 : 25 }, () => [
          Math.random() * tau,
          0.44 + Math.random() * 1.39,
          0.32 + Math.random() * 1.6,
        ])
      }
      e.offset = (Math.random() - 0.5) * 43
      fx.push(e)
    }
    // Leave the silhouette clear under large area attacks.
    const [hx, hy] = pr(p.x, p.z, hero.position.y + 1.05)
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, W, H)
    ctx.ellipse(hx, hy, Math.max(12, 40 * scale), Math.max(23, 74 * scale), 0, 0, 6.284)
    ctx.clip('evenodd')
    let hazards =
      g.hazards.length > 5
        ? [...g.hazards].sort((a, b) => a.ttl + D(a, p) * 0.08 - (b.ttl + D(b, p) * 0.08))
        : g.hazards
    let emphasized = 0
    for (let h of hazards) {
      if (h.safe) {
        ring(h, h.r, '#8bf9d0', '#3cb78627')
        continue
      }
      if (++emphasized > 5 && h.ttl > 0.53) {
        printInk(h, h.r, 'faint')
        continue
      }
      let f = 1 - h.ttl / h.total
      warning(
        h,
        h.r,
        f,
        h.drum
          ? 'drum'
          : g.land === 3
            ? 'frost'
            : g.land === 1 || g.land === 7
              ? 'wave'
              : g.land === 9 || g.land === 5
                ? 'vortex'
                : null,
      )
    }
    let names = L(['雷', '气', '护'], ['Bolt', 'Qi', 'Ward'])
    for (let o of g.gems) {
      let color = ['#ffda58', '#37ffe1', '#a3afff'][o.k],
        size = Math.max(16, 18 * scale)
      let [x, y] = pr(o.x, o.z, 0.74 + 0.1 * sin(5 * t))
      ring(o, 0.6 + 0.14 * sin(t * 5), color, color + '32')
      orb(x, y, size * 2, color)
      shape(
        [
          [x, y - size * 1.33],
          [x + size * 1.18, y],
          [x, y + size * 1.33],
          [x - size * 1.18, y],
        ],
        color,
        '#0c262c',
        2,
      )
      text(names[o.k], x, y + size * 0.32, color, size * (store.en ? 0.55 : 1))
    }
    if (g.quest?.boat && !g.quest.boat.cart) {
      const b = g.quest.boat
      for (const side of [-1, 1]) {
        let ar = []
        for (let i = 0; i < 12; i++) {
          const a = b.a || 0,
            d = i * 0.33,
            w = side * (1.04 + 0.24 * d + 0.048 * sin(4 * t + i))
          ar.push(pr(b.x - d * sin(a) + w * cos(a), b.z - d * cos(a) - w * sin(a)))
        }
        shape(ar, '#dafffecc', null, 2.1 * scale)
      }
    }
    if (p.inv > 0.95) ring(p, 0.96, '#b6e8ff', '#6fcbfa21', 0.65, 3 * scale)
    for (let e of g.es) {
      if (e.ice > 0 || e.burn > 0) {
        const [x, y] = pr(e.x, e.z, e.boss ? 3.5 : 1.72)
        if (e.ice > 0) orb(x + 16 * scale, y, 9 * scale, '#80dcff')
        if (e.burn > 0) orb(x - 16 * scale, y, 9 * scale, '#ff982e')
      }
      if (e.elite && !e.boss) ring(e, e.rad * 1.23, '#ff8754', null)
      if (e.wind) {
        let f = 1 - e.wind / e.full,
          a = e.a,
          R = e.R
        if (e.k === 'rush') {
          let ar = [
            [-1, 0],
            [1, 0],
            [1, 8.4],
            [-1, 8.4],
          ].map(([x, z]) => pr(e.x + cos(a) * x * e.rad + sin(a) * z, e.z - sin(a) * x * e.rad + cos(a) * z))
          let trail = ctx.createLinearGradient(...ar[0], ...ar[3])
          trail.addColorStop(0, '#c42c0a55')
          trail.addColorStop(0.75, '#e2351435')
          trail.addColorStop(1, '#b0160400')
          shape(ar, '#d5351533', trail)
          for (let sign of [-1, 1]) {
            let path = (x, z) =>
              pr(e.x + cos(a) * x * e.rad + sin(a) * z, e.z - sin(a) * x * e.rad + cos(a) * z)
            if (molten) shape([path(sign, 0), path(sign, 8.32)], '#151222', null, scale * 5)
            shape([path(sign, 0), path(sign, 8.32)], molten ? '#ffffff' : '#ed6a26', null, scale * 2)
            for (let j = 0; j < 4; j++) {
              let l = (f * 1.9 + j * 2) % 8
              shape(
                [path(0.75 * sign, l), path(0, l + 0.52), path(sign * 0.65, l + 0.13)],
                '#ef993e',
                '#ffdf83',
                1.4,
              )
            }
          }
        } else if (['fan', 'pulse', 'orb'].includes(e.k)) {
          let n = e.k === 'pulse' ? (e.boss ? 22 : 10) : e.k === 'fan' ? (e.boss ? 9 : 3) : 1
          for (let i = 0; i < n; i++) {
            let b = a + (i - (n - 1) / 2) * (e.k === 'pulse' ? tau / n : 0.28)
            let len = n > 9 ? 2.5 : 4.12
            let line = (x, z) => pr(e.x + sin(b) * z + cos(b) * x, e.z + cos(b) * z - sin(b) * x)
            let grad = ctx.createLinearGradient(...line(0, 0), ...line(0, len))
            grad.addColorStop(0, '#9f100609')
            grad.addColorStop(0.7, '#dc390ea4')
            grad.addColorStop(1, '#ffbd50')
            shape(
              [
                line(-0.041, 0.58),
                line(-0.078, len * 0.68),
                line(0, len),
                line(0.078, len * 0.68),
                line(0.038, 0.58),
              ],
              molten ? '#ffdb73' : '#be38152e',
              grad,
              1.2,
            )
            orb(...line(0, 0.57 + f * 1.2), Math.max(3, 5 * scale), '#e74810')
          }
        } else {
          warning(e.target, R, f, e.k === 'dive' ? 'claw' : null)
        }
      }
      let [x, y] = pr(e.x, e.z, e.boss ? 3.5 : e.form === 'bird' ? 1.97 : 1.66),
        width = 45 * scale
      if (!e.boss && e.hp < e.max) {
        ctx.fillStyle = '#250f11df'
        ctx.fillRect(x - width * 0.5 - 1, y - 1, width + 2, 5 * scale)
        ctx.fillStyle = e.ice > 0 ? '#71ddec' : e.burn > 0 ? '#ff9432' : '#ff5c34'
        ctx.fillRect(x - width * 0.5, y, width * Math.max(0, e.hp / e.max), 3 * scale)
      }
      if (e.armored || (e.mark && !e.prey) || e.shade)
        text(
          e.mark ? L('魁', 'Hunt') : e.armored ? L('甲', 'Armor') : L('疾', 'Swift'),
          x,
          y - 14,
          '#ffd377',
          Math.max(15, 19 * scale),
        )
      if (g.can(e)) text(L('斩', 'End'), x, y - 6, '#ffdf65', Math.max(19, 24 * scale))
      if (e.stun > 0) text('✦', x, y - 7, '#ffda58', 21)
      if (x < 6 || x > W - 6 || y < 5 || y > H - 6) {
        let u = Math.max(19, Math.min(W - 19, x)),
          v = Math.max(23, Math.min(H - 23, y))
        ctx.save()
        ctx.translate(u, v)
        ctx.rotate(Math.atan2(y - v, x - u))
        shape(
          [
            [8, 0],
            [-6, -6],
            [-2, 0],
            [-6, 6],
          ],
          '#ffe9a1',
          '#d03b15',
        )
        ctx.restore()
      }
    }
    // A gold player seal remains visible when a guardian crosses the camera.
    if (
      g.phase === 'play' &&
      g.es.some((o) => o.boss && Math.abs(o.x - p.x) < 1.78 && o.z >= p.z - 0.4 && o.z < p.z + 3.6)
    ) {
      if (!hero.children[0]?.material?.polygonOffset && !location.search.includes('gl=')) locate(hero)
      let [x, y] = pr(p.x, p.z, 2.48)
      let s = Math.max(0.8, scale)
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(s, s)
      shape(
        [
          [-13, -24],
          [-6, -21],
          [0, -29],
          [6, -21],
          [13, -24],
          [0, -5],
        ],
        '#183432',
        '#ffdc70',
        1.55,
      )

      ctx.restore()
    }
    if (g.lure) {
      let o = g.lure,
        [x, y] = pr(o.x, o.z, 0.74)
      ring(o, 2.75, '#92e8f6', '#c3f3ff16', 0.038, 1.64 * scale)
      orb(x, y, 26 * scale, '#99eaff')
      text(L('影', 'Decoy'), x, y - 14 * scale, '#edffff', 20 * scale)
    }
    if (g.shrine) {
      let [x, y] = pr(g.shrine.x, g.shrine.z, 0.56)
      ring(g.shrine, 1.51, '#76ffe7', '#23eac13f', 0.02, 2.4 * scale)
      text(L('引雷', 'Storm'), x, y, '#83ffe1', 21 * scale)
    }
    for (let q of g.balls) {
      let [x, y] = pr(q.x, q.z, 0.82),
        col = q.ally ? '#97e2cf' : '#f33211',
        v = pr(q.x - 0.74 * sin(q.a), q.z - 0.74 * cos(q.a), 0.82)
      let tangent = Math.atan2(y - v[1], x - v[0])
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(tangent)
      let sz = Math.max(0.67, scale) * (q.ally ? 0.7 : 1)
      ctx.scale(sz, sz)
      if (!q.ally && [1, 3, 6, 7, 9].includes(g.land)) {
        if (g.land === 6) {
          shape(
            [
              [-34, -5],
              [-14, -8],
              [0, -5],
              [9, 0],
              [-11, 8],
              [-22, 6],
              [-15, 3],
              [-32, 4],
              [-26, 0],
            ],
            '#8e2114',
            '#e83d28',
            1.7,
          )
          shape(
            [
              [-38, 0],
              [9, 0],
              [0, -4],
            ],
            '#fff0ba',
            null,
            2,
          )
          for (let j = -19; j < 2; j += 5)
            shape(
              [
                [j, 0],
                [j - 6, 5],
              ],
              '#ffbe69',
              null,
              1,
            )
        } else if (g.land === 3) {
          shape(
            [
              [-33, -1],
              [-6, -7],
              [10, 0],
              [-7, 9],
            ],
            '#ba2815',
            '#fd9465',
            2,
          )
          shape(
            [
              [-26, -1],
              [-5, -6],
              [8, 0],
            ],
            '#ffefd4',
            '#ffeed8',
            1,
          )
        } else {
          shape(
            [
              [-19, 0],
              [-2, -9],
              [6, -6],
              [10, 0],
              [6, 6],
              [-2, 9],
            ],
            '#702514',
            g.land === 9 ? '#da386f' : '#ec5440',
            2,
          )
          shape(
            [
              [-12, 1],
              [0, -5],
              [6, -2],
            ],
            '#ffe3ba',
            null,
            2,
          )
        }
        ctx.restore()
        continue
      }
      if (molten && !q.ally) orb(0, 0, 19 * sz, '#fff597')
      shape(
        [
          [-29, 3],
          [-12, -4],
          [-20, -6],
          [-3, -8],
          [7, -4],
          [10, 2],
          [3, 8],
          [-14, 7],
          [-6, 3],
        ],
        q.ally ? '#38797a' : '#8e1913',
        col,
        1.2,
      )
      shape(
        [
          [-16, 0],
          [0, -4],
          [8, 1],
          [-2, 4],
        ],
        '#ffec9f',
        '#fff5c1',
        1.4,
      )
      ctx.restore()
      orb(x, y, 10 * sz, '#ffab39')
    }
    const labels = []
    const [hatX, hatY] = pr(p.x, p.z, 2.27)
    for (let e of fx) {
      e.age += delta
      let f = Math.min(1, e.age / e.life),
        k = e.type,
        [x, y] = pr(e.x, e.z, 0.98)
      ctx.globalAlpha = Math.min(0.94, 2.6 * (1 - f))
      if (e.blade) {
        e.blade.rotation.y = (f - 0.5) * (e.w === 1 ? 0 : 1.68)
        e.blade.material.opacity = 0.67 * (1 - f) ** 0.83
      }
      if (e.bits) {
        for (let [a, v, h] of e.bits) {
          let d = f * v * (k === 'hit' ? 1 : 2.43)
          let pt = (n) => pr(e.x + sin(a) * d * n, e.z + cos(a) * d * n, 0.74 + f * n * 3 * h - f * f * 3)
          shape(
            [pt(0.74), pt(1)],
            k === 'die' ? '#ffa622' : k === 'art' ? '#8affee' : '#ffec97',
            null,
            Math.max(1, (1 - f) * 3 * scale),
          )
        }
      }
      if (e.v > 0 && (k === 'hit' || k === 'heal' || k === 'ouch')) {
        const side = x < hatX ? -1 : 1
        let dx = x + (e.offset * 0.7 + side * 38) * scale
        let dy = y - (22 + 59 * f) * scale
        // Keep rapid multi-hit numbers off the straw hat and out of the same line.
        if (Math.abs(dx - hatX) < 76 * scale && dy > hatY - 28 * scale && dy < hatY + 119 * scale)
          dx = hatX + side * 76 * scale
        for (
          let j = 0;
          j < 4 && labels.some(([a, b]) => Math.abs(a - dx) < 48 * scale && Math.abs(b - dy) < 22 * scale);
          j++
        )
          dy -= 24 * scale
        labels.push([dx, dy])
        text(
          (k === 'heal' ? '+' : k === 'ouch' ? '−' : '') + e.v,
          dx,
          dy,
          k === 'heal' ? '#8affb8' : k === 'ouch' ? '#ff7461' : e.crit ? '#ffe353' : '#fff5da',
          Math.max(14, (e.crit ? 26 : 17) * scale),
        )
      }
      if (k === 'gem') text(names[e.k], x, y - (51 + 43 * f) * scale, '#aaffdc', 26 * scale)
      if (k === 'ritual')
        text(
          L(
            [
              '狐火连灯',
              '八方潮涌',
              '天火一线',
              '霜十字',
              '七星猎阵',
              '回天涡',
              '回风笼',
              '双潮',
              '雷鼓',
              '梦蚀',
            ],
            [
              'Fox Lanterns',
              'Tidal Ring',
              'Solar Rift',
              'Frost Cross',
              'Seven Stars',
              'Sky Vortex',
              'Cage of Wind',
              'Twin Tides',
              'Drum Roll',
              'Eclipse',
            ],
          )[e.land],
          W * 0.5,
          H * 0.173,
          '#ffdc81',
          Math.max(18, 24 * scale),
        )
      if (k === 'riposte')
        text(
          e.art ? L('回气', 'Refund') : L('返闪', 'Roll reset'),
          x + 86 * scale,
          y - 72 * scale,
          '#acefdb',
          Math.max(18, 19 * scale),
        )
      if (k === 'perfect' || k === 'finish')
        text(
          k === 'perfect' ? L('擦影', 'Perfect') : L('断命', 'Execute'),
          x,
          y - (105 + 35 * f) * scale,
          '#ffe082',
          Math.max(22, 28 * scale),
        )
      if (k === 'dash')
        for (let i = 0; i < 7; i++) {
          let d = f * i * 0.5
          orb(...pr(e.x + sin(e.a) * d, e.z + cos(e.a) * d, 0.61), 10 * scale, '#e1b35b')
        }
      if (k === 'bolt') {
        let [u, v] = pr(e.to.x, e.to.z, 1)
        let ar = Array.from({ length: 9 }, (_, i) => [
          x + ((u - x) * i) / 8,
          y + ((v - y) * i) / 8 + sin(i * 2.36) * 18,
        ])
        shape(ar, '#ef8c20', null, 6 * scale)
        shape(ar, 'white', null, 2 * scale)
      }
      if (e.r && k !== 'strike') {
        let col = ['spawn', 'crash', 'fury'].includes(k) ? '#ff5129' : '#79f7de'
        // After impact, taper the echo rapidly so it cannot mask an incoming attack.
        ctx.save()
        ctx.globalAlpha *= (1 - f) * (k === 'spawn' ? 1 : 0.74)
        ring(e, e.r * (k === 'spawn' ? 1 - f : f), col, null, 0.18, 2.25 * scale)
        ctx.restore()
        if (k === 'finish' || k === 'thunder') {
          orb(x, y, 29 * scale, col)
          shape(
            [
              [x + 108, y - 360],
              [x + 40, y - 140],
              [x + 57, y - 160],
              [x, y],
            ],
            '#fffac1',
            null,
            (1 - f) * 6,
          )
        }
      }
      ctx.globalAlpha = 1
    }
    fx = fx.filter((e) => {
      if (e.age >= e.life) {
        remove(e)
        return false
      }
      return true
    })
    ctx.restore()
    if (g.phase === 'play')
      for (const o of g.quest?.marks || []) {
        if (o.done) continue
        let [x, y] = pr(o.x, o.z, o.boss ? 4.6 : o.prey ? 2.6 : o.flat ? 1.35 : 1.92)
        let u = Math.min(W - 35, Math.max(35, x)),
          v = Math.min(H * 0.81, Math.max(H * 0.16, y))
        const col = o.prey || o.boss ? '#ffdb72' : o.danger ? '#ff7040' : '#abfff3'
        if (g.quest.kind === 'I' && !o.danger && x === u && y === v) continue
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, W, H)
        ctx.ellipse(hx, hy, Math.max(13, 42 * scale), Math.max(24, 74 * scale), 0, 0, tau)
        ctx.clip('evenodd')
        if (g.land === 4 && o.danger) ring(o, o.r, '#151022', null, 0.035, 4 * scale)
        ring(o, o.r, g.land === 4 && o.danger ? '#fffde8' : col, null, 0.035, 1.65 * scale)
        ctx.restore()
        if (g.quest.order?.[g.quest.step] === o && g.quest.hold > 0) {
          ctx.beginPath()
          ctx.arc(u, v - 6, 20 * scale, -1.57, 7.66 * g.quest.hold - 1.57)
          ctx.lineWidth = 3
          ctx.strokeStyle = col
          ctx.stroke()
        }
        if (x !== u || y !== v) {
          let a = Math.atan2(y - v, x - u)
          ctx.save()
          ctx.translate(u, v)
          ctx.rotate(a)
          shape(
            [
              [27, -9],
              [37, 0],
              [27, 9],
            ],
            col,
            null,
            3,
          )
          ctx.restore()
        }
        text(o.label[store.en], u, v, col, Math.max(16, 22 * scale))
      }
    if (g.phase === 'play') {
      // World contact, unaffected by the roll animation or the depth of a guardian.
      const deck =
        g.quest?.boat && !g.quest.boat.cart ? Math.max(0, hero.position.y - (p.roll ? 0.26 : 0)) : 0
      const [px, py] = pr(p.x, p.z, deck + 0.055)
      const sc = Math.max(0.73, scale)
      const c = p.counter > 0 ? '#76ffef' : p.roll ? '#bdffff' : '#ffe49e'
      ctx.save()
      ctx.translate(px, py)
      ctx.scale(sc, sc)
      shape(
        [
          [0, -5.7],
          [5.7, 0],
          [0, 5.7],
          [-5.7, 0],
          [0, -5.7],
        ],
        '#061e22',
        c,
        2,
      )
      const rim = (a, b, col, width) => {
        ctx.beginPath()
        ctx.ellipse(0, 0, 18, 11, 0, a, b)
        ctx.lineWidth = width
        ctx.strokeStyle = col
        ctx.stroke()
      }
      for (const a of [0.34, Math.PI + 0.34]) {
        rim(a, a + 2.46, '#08181bd6', 3.6)
        rim(a, a + 2.46, c, 1.6)
      }
      if (p.counter > 0) {
        rim(-1.57, -1.57 + (tau * p.counter) / 1.28, c, 3.5)
        text(L('反击 ', 'Counter ') + p.counter.toFixed(1), 0, 33, c, 17)
      }
      ctx.restore()
    }
    overlay.style.boxShadow = p.flash ? 'inset 0 0 12vh rgba(245,28,5,' + p.flash * 2 + ')' : ''
    return shake
  }
  return { update, reset, pr }
}
