import { tide, waterLevel } from './world.js'
import { floodFront } from './river.js'
// Entry: renderer, tiers, world assembly, frame loop.
import { THREE, T, S, U, TIERS, loadShared, makeShadow, fitShadow, mesh, bytes, PI, sst } from './lib.js'
import { buildWall, archMaterial, archDepth } from './wall.js'
import {
  makeGrid,
  heightTexture,
  buildTerrain,
  terrainMaterial,
  farHills,
  skyDome,
  grass,
  trees,
  groundY,
} from './world.js'
import { loadArmy, Army } from './army.js'
import { Post } from './post.js'
import { loadFx, Fx } from './fx.js'

const Q = new URLSearchParams(location.search)
const canvas = document.getElementById('c')
const touch = matchMedia('(pointer:coarse)').matches || innerWidth < 700
const tier =
  TIERS[Q.get('q')] ?? TIERS[['', 'high', 'mid', 'phone'][book.quality]] ?? (touch ? TIERS.phone : TIERS.high)
const R = new THREE.WebGPURenderer({
  canvas,
  antialias: false,
  alpha: false,
  forceWebGL: Q.has('gl'),
  powerPreference: 'high-performance',
})
R.toneMapping = THREE.NoToneMapping
R.outputColorSpace = THREE.LinearSRGBColorSpace
await R.init()
R.setPixelRatio(1)
const G = (window.G = {
  R,
  S,
  U,
  THREE,
  backend: R.backend.isWebGPUBackend ? 'webgpu' : 'webgl2',
  ready: false,
  log: [],
})
const mark = (s, t0 = performance.now()) => {
  G.log.push([s, Math.round(performance.now())])
}
U.sun.value.set(-0.48, 0.27, -0.9).normalize()
U.fogD.value = 0.003
await loadShared(tier, Q.get('sky') ?? undefined)
await Promise.all([loadArmy(), loadFx()])
mark('assets')
S.still = makeShadow(tier.sStatic, tier.sStatic)
S.live = makeShadow(tier.sDyn, Math.max(1024, tier.sDyn / 2))
makeGrid()
heightTexture()
mark('grid')

const scene = new THREE.Scene(),
  cam = (G.cam = new THREE.PerspectiveCamera(45, 1, 0.3, 12000))
cam.rotation.order = 'YXZ'
const add = (geo, cast = true) => {
  const m = mesh(geo, archMaterial(), 1)
  scene.add(m)
  const d = mesh(geo, archDepth())
  if (cast) S.still.scene.add(d)
  return {
    toggle(v) {
      m.visible = d.visible = v
    },
  }
}
G.parts = {}
const wallM = buildWall(),
  gw = wallM.geometry()
const wall = add(gw)
mark('wall ' + gw.index.count / 3)
const gt = trees().geometry()
add(gt)
mark('trees ' + gt.index.count / 3)
const terr = buildTerrain(),
  tm = mesh(terr, terrainMaterial(), 5)
scene.add(tm)
mark('terrain ' + terr.index.count / 3)
const hills = farHills(),
  dome = skyDome()
scene.add(hills, dome)
if (tier.grass) scene.add(grass(tier.grass))
mark('far')
import { create, tick, step } from './game.js'
const army = (G.army = new Army())
scene.add(...army.blob, ...army.m)
S.live.scene.add(army.caster)
const post = (G.post = new Post(R))
const box = (x0, x1, z0, z1, y0, y1) =>
  [x0, x1].flatMap((x) => [z0, z1].flatMap((z) => [y0, y1].map((y) => [x, y, z])))
const into = (rt, sc, c) => {
  R.setRenderTarget(rt)
  R.render(sc, c)
}
fitShadow(S.still, box(-150, 150, -60, 170, -6, 42))
into(S.still.rt, S.still.scene, S.still.cam)
let res = 1
function fit() {
  const w = innerWidth,
    h = innerHeight,
    d = Math.min(devicePixelRatio || 1, 2),
    s = Math.min(d, Math.sqrt(tier.px / (w * h))) * res
  R.setSize((w * s) | 0, (h * s) | 0, false)
  cam.aspect = w / h
  cam.updateProjectionMatrix()
  post.size((w * s) | 0, (h * s) | 0, 1)
}
fit()
addEventListener('resize', () => {
  fit()
  G.prev = null
  if (G.stop) G.draw?.(0)
})
import { warrior, mount, lancer } from './warrior.js'
import { init, scout, win, hud, input, auto, current, book, yaw, level, activeCampaign } from './ui.js'
import { Drums } from './audio.js'
import { clamp, mix } from './game.js'
const fx = new Fx(scene, S.live.scene, post)
const attach = (o) => {
  scene.add(o.root)
  S.live.scene.add(o.shadow)
  return o
}
const horse = attach(mount()),
  chiefs = [],
  riders = []
let settled = 0
const show = (o, v) => (o.root.visible = o.shadow.visible = !!v)
const v = new THREE.Vector3()
function project(x, y, z) {
  v.set(x, groundY(x, z) + y, z).project(cam)
  return [0.5 + v.x * 0.5, 0.5 - v.y * 0.5]
}
import { field } from './field.js'
import { siege } from './works.js'
const defenses = siege(scene, S.live.scene)
const landscape = field(scene, wall, terr)
let g,
  pawn,
  id = '',
  acc = 0,
  elapsed = 0,
  last = 0,
  lastMap = -1
G.sound = new Drums(book)
G.setup = G.start = () => {
  const { hero: h, map: m, weapon: w, hard } = book
  if (id !== h + '-' + w) {
    pawn?.dispose()
    pawn = attach(warrior(h, w))
    id = h + '-' + w
  }
  g = G.game = create(
    h,
    m,
    w,
    level(),
    book.skills[w],
    hard,
    book.rush && current() !== 'menu',
    current() === 'fight' ? activeCampaign() : null,
  )
  // Keep just the active duel loaded across restarts. Cloak fabrics are shared.
  chiefs.forEach((chief, i) => {
    if (i !== g.enemy) {
      chief.dispose()
      delete chiefs[i]
    }
  })
  if (lastMap !== m) {
    landscape(g)
    lastMap = m
    fitShadow(S.still, box(-150, 150, -60, 170, -6, 42))
    R.setClearColor(0, 1)
    into(S.still.rt, S.still.scene, S.still.cam)
  }
  settled = 0
  lift = kick = 0
  acc = 0
  fx.ash = []
  fx.dust = []
  fx.trails = []
}
let opening = 0
const skip = () => {
  opening = 6
  document.getElementById('opening')?.remove()
}
for (const type of ['pointerdown', 'keydown']) addEventListener(type, skip, { once: true, capture: true })
let lift = 0,
  kick = 0
function frame(dt, override) {
  const mode = current(),
    fight = mode === 'fight',
    menu = mode === 'menu'
  if (!fight && !menu && G.prev === mode) {
    G.sound.update(g, false)
    return
  }
  G.prev = mode
  if (G.stop || !menu || book.steady) {
    if (opening < 6) skip()
  }
  if (menu && G.ready && opening < 6) {
    opening += dt
    if (opening >= 4.4) skip()
  }
  elapsed += dt
  if (fight) {
    acc += dt
    while (acc >= step) {
      const consume = override && g.freeze <= 0 && (override.mount || override.dodge || override.ult)
      tick(g, typeof override === 'function' ? override(g) : override || input(g))
      if (consume) override = { ...override, mount: false, dodge: false, ult: false }
      acc -= step
    }
    auto(g, dt)
  }
  const p = g.p,
    b = g.boss,
    y = groundY(p.x, p.z),
    events = g.events.splice(0),
    ride = +p.ride
  const t = menu ? elapsed : g.time
  if (menu) {
    p.facing = -2.63 + yaw() + 0.19 * Math.sin(t * 0.56)
    for (let m of g.men) m.phase = m.seed * 6 + t
  }
  show(horse, ride)
  const scouts = g.posts[0]?.riders || []
  for (let j = 0; j < Math.max(riders.length, scouts.length); j++) {
    const r = scouts[j]
    if (!r) {
      const pair = riders[j]
      pair.horse.dispose()
      pair.rider.dispose()
      continue
    }
    const pair = (riders[j] ??= { horse: attach(mount()), rider: attach(lancer()) })
    pair.rider.update(r, t, pair.horse.update(r))
  }
  riders.length = scouts.length
  const inspecting = menu && scout()
  show(pawn, !inspecting)
  if ((b.live || inspecting) && !chiefs[g.enemy])
    chiefs[g.enemy] = attach(
      warrior(
        [6, 1, 5, 3, 4, 2, 1, 3, 4, 5][g.enemy],
        [2, 1, 0, 2, 0, 1, 2, 1, 2, 1][g.enemy],
        true,
        g.enemy,
      ),
    )
  chiefs.forEach((q, i) => show(q, (b.live || inspecting) && g.enemy === i))
  if (g.end) {
    settled += dt
    const down = g.end === 'win' ? b : p
    down.move = 0
    down.attack = null
    down.skill = 0
    down.fall = sst(0.06, 0.76, settled)
  }
  if (inspecting) chiefs[g.enemy].update(p, t, 0, true)
  else pawn.update(p, t, g.posts[0]?.helm ? 2.94 - y : ride ? horse.update(p) : 0, menu)
  if (b.live) chiefs[g.enemy].update(b, t)
  const portrait = cam.aspect < 1
  if (menu) {
    const z = (portrait ? 5.45 : 4.68) * (inspecting ? 1.18 : 1)
    cam.position.set(p.x, y + (inspecting ? 1.89 : 1.64), p.z + z)
    cam.lookAt(
      p.x - (portrait ? 0 : cam.aspect * (inspecting ? 0.83 : 0.78)),
      y + (portrait ? 0.435 : inspecting ? 1.4 : 1.17),
      p.z,
    )
    const pull = 1 - sst(0, 3.7, opening)
    cam.position.z += pull * 1.9
    cam.position.x -= pull * 1.1
    cam.position.y += pull * 0.42
    cam.lookAt(
      p.x - (portrait ? 0 : cam.aspect * (inspecting ? 0.83 : 0.78)) * (1 - 0.55 * pull),
      y + (portrait ? 0.435 : inspecting ? 1.4 : 1.17) - pull * 0.2,
      p.z,
    )
    cam.fov = portrait ? 49 : 39
  } else {
    const a = p.yaw,
      shake = book.steady ? 0 : g.shake,
      dist =
        7.58 + (b.jump || 0) * 0.49 + ride * 1.29 + (portrait ? 1.17 : 0) - (b.live && !portrait ? 1.21 : 0)
    lift = mix(lift, ride * 0.68 + (b.live ? 0.33 : 0) + (p.skill ? 0.84 : 0), clamp(dt * 5))
    kick = mix(kick, p.skill ? 7 : shake * 14, clamp(dt * 8))
    const horizon = b.live ? 0 : 1 - sst(1.55, 4.5, t)
    cam.position.set(
      p.x - Math.sin(a) * dist + shake * Math.cos(t * 123),
      y + 4.7 + lift - horizon * 0.56 + shake * Math.sin(t * 92),
      p.z + Math.cos(a) * dist,
    )
    const shoulder = b.live ? 2.1 : 0.32
    cam.position.x += shoulder * Math.cos(a)
    cam.position.z += shoulder * Math.sin(a)
    cam.lookAt(
      p.x + Math.sin(a) * 2.51,
      y + 1.47 + (b.jump || 0) * 0.54 + horizon * 0.21 + ride * 0.52,
      p.z - Math.cos(a) * 2.51,
    )
    cam.fov = (portrait ? 67 : 51 + 1.4 * horizon - (b.live ? 3.2 : 0)) + kick + (p.dodge > 0 ? 3 : 0)
  }
  const focus = g.posts[0]
  if (!menu && focus && g.campaign) {
    if (g.map === 9 && focus.lamps) {
      cam.position.set(0, portrait ? 106 : 68, 75)
      cam.lookAt(0, 0, 66)
    } else if (focus.helm) {
      cam.position.set(p.x, y + 13, p.z + 11)
      cam.lookAt(p.x, y, p.z - 10)
    } else if (focus.riders) {
      const rider = focus.riders.find((r) => r.hp) || focus.riders[0]
      const x = (rider.x + p.x) / 2,
        z = (rider.z + p.z) / 2
      const span = Math.max(36, Math.hypot(rider.x - p.x, rider.z - p.z) * 1.42)
      cam.position.set(x, span * (portrait ? 1.6 : 1), z + 19)
      cam.lookAt(x, 0, z)
    } else if (g.map === 1 && focus.cut) {
      cam.position.set(13, 10, 32)
      cam.lookAt(0, 1, 53)
    } else if (focus.drifters) {
      cam.position.set(p.x, y + 13, p.z + 12)
      cam.lookAt(p.x, y, p.z - 6)
    } else if (g.map === 3 && focus.water) {
      cam.position.set(p.x + 2, y + 18, p.z + 23)
      cam.lookAt(p.x - 6, y, p.z)
    } else if (focus.aiming) {
      cam.position.set(12, y + 5.5, 86)
      cam.lookAt(12, y + 1.4, 66)
    }
  }
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  tide.value = focus?.helm ? 2.74 : g.map === 9 ? -20.6 : waterLevel
  floodFront.value = focus?.wave ?? -999
  U.time.value = t
  if (menu) fitShadow(S.live, box(p.x - 2.5, p.x + 2.5, p.z - 2.8, p.z + 2.8, y - 0.4, y + 3.9), 0.02)
  else fitShadow(S.live, box(p.x - 28, p.x + 28, p.z - 36, p.z + 16, -4, 15), 3)
  if (menu) S.live.bias.value *= 0.145
  defenses(g, cam)
  army.update(g, cam)
  fx.update(t, g, cam, dt, events, menu)
  into(S.live.rt, S.live.scene, S.live.cam)
  R.setClearColor(0, 1)
  into(post.scene, scene, cam)
  R.setClearColor(0, 0)
  into(post.fx, fx.scene, cam)
  post.camera(cam)
  post.P.focus.value = menu
    ? (portrait ? 5.45 : 4.68) + 2 * (1 - sst(0, 3.7, opening)) + 0 * (inspecting ? 1.18 : 1)
    : 7 + ride
  post.P.ap.value = menu ? 0.73 : 0
  post.P.expo.value = (menu ? 0.52 : 0.614) * [1, 1, 1, 1, 1, 1, 1.28, 0.91, 0.88, 1.14][g.map]
  post.P.flash.value = g.flash * (book.steady ? 0.15 : 1)
  post.run(menu)
  for (const e of events) G.sound.play(e.type, e)
  G.sound.update(g, fight)
  if (fight) {
    hud(g, dt, events, project)
    if (g.end && settled > 1.09) win(g)
  }
}
G.setup()
ui.removeAttribute('style')
init(G)
G.frames = 0
G.draw = frame
G.state = current
G.book = book
let avg = 16,
  cool = 3
document.addEventListener('visibilitychange', () => {
  if (document.hidden && current() === 'fight') document.querySelector('.pause')?.click()
})
function loop(t) {
  const dt = Math.min(0.1, (t - last) * 0.001)
  last = t
  if (!G.stop) {
    G.controller()
    frame(dt)
    if (++G.frames === 4) {
      G.ready = true
      if (!opening && current() === 'menu') {
        const o = document.createElement('div')
        o.id = 'opening'
        o.innerHTML = book.lang
          ? '<b>The Han falls</b>One broken seal. Ten fields of war.'
          : '<b>汉末</b>半枚木简，十处烽烟。'
        document.body.appendChild(o)
      }
    }
    avg += (dt * 1000 - avg) * 0.038
    if ((cool -= dt) < 0 && !Q.has('fixres') && avg > (touch ? 30 : 20.8) && res > (touch ? 0.56 : 0.69)) {
      res = Math.max(0.54, res * 0.89)
      fit()
      cool = 3
    }
  }
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
