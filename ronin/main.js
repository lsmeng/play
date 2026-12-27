import { arms } from './oaths.js'
import { props } from './ferry.js'
import { T, quality, materials, beast, hunter, V } from './carve.js'
import { beasts, Hunt, dt, sin, cos, nearest } from './game.js'
import { valley } from './valley.js'
import { buildWorld } from './world.js'
import { layout, L, store, save } from './ui.js'
import { feedback } from './feedback.js'
import { daily, stamp, remap, selectSlot, nextPage } from './journal.js'
import { maps } from './atlas.js'
import { toggle, sound, unlock, volume, musicScene } from './sound.js'
const opt = new URLSearchParams(location.search),
  touch = opt.has('touch') || matchMedia('(pointer:coarse)').matches,
  automatic =
    opt.has('lite') || touch || (!opt.has('gl') && navigator.platform.startsWith('Mac') && !opt.has('high'))
const low = () => opt.has('lite') || store.quality === 2 || (!store.quality && automatic)
let lite = low()
const gl = opt.has('gl') || !navigator.gpu
const r = gl
    ? new T.WebGLRenderer({ antialias: /*ps+*/!!self.__ps || /*ps-*/false, powerPreference: 'high-performance' })
    : new T.WebGPURenderer({ antialias: /*ps+*/!!self.__ps || /*ps-*/!lite }),
  s = new T.Scene(),
  c = new T.PerspectiveCamera(42, 1, 0.1, 220)
await Promise.all([
  materials(),
  r.init?.(),
  document.fonts.load('24px Song'),
  document.fonts.load('40px Brush'),
])
document.body.prepend(r.domElement)
r.shadowMap.enabled = !lite
r.shadowMap.type = T.PCFShadowMap
r.toneMapping = T.ACESFilmicToneMapping
r.toneMappingExposure = 1.08
function resize() {
  c.aspect = innerWidth / innerHeight
  c.updateProjectionMatrix()
  r.setPixelRatio(/*ps+*/(self.__ps?v=>__ps.ratio(v):Number)(/*ps-*/
    Math.min(
      lite ? 1 : 1.25,
      devicePixelRatio,
      Math.sqrt((lite ? 510000 : 2280000) / (innerWidth * innerHeight)),
    )/*ps+*/)/*ps-*/,
  )
  r.setSize(innerWidth, innerHeight)
}
resize()
/*ps+*/self.__ps&&__ps.on(resize);/*ps-*/addEventListener('resize', resize)
quality(lite)
let world = buildWorld(s, 0, lite),
  land = 'title',
  player = hunter(s),
  demo = new Hunt(),
  fox = beast(s, 24),
  boss = demo.spawn(24, 3.33, -3.38)
player.root.traverse((o) => o.layers.enable(2))
const ferry = props(s)
let book,
  angle = 0
function showBeast(i) {
  if (book) {
    s.remove(book.root)
    book.m.dispose()
  }
  store.folio = (i + beasts.length) % beasts.length
  angle = -0.54
  book = beast(s, store.folio)
  book.e = demo.spawn(store.folio, 0, 0)
  book.e.rest = true
  book.e.spawn = 0
  book.e.boss = false
  demo.es = []
  demo.events = []
  view('album')
}
function checkpoint() {
  if (!g) return
  stamp(g)
  store.resume = g.snapshot()
  save()
}
let g,
  state = 'home',
  prev = 'home',
  fx = feedback(s, c),
  keys = {},
  finger = {},
  joy = {},
  aim = { x: 0, y: 0 },
  time = 0,
  acc = 0,
  last = 0,
  shake = 0,
  autoplay,
  freeze = false,
  frames = [],
  buffer = {}
const ui = layout(action, touch)
r.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  freeze = true
  document.body.dataset.state = 'lost'
  document.getElementById('ui').innerHTML =
    '<div class="load">' +
    L('图形设备中断', 'Graphics interrupted') +
    '<br><button id="recover">' +
    L('轻量模式重载', 'Reload in light mode') +
    '</button></div>'
  document.getElementById('recover').onclick = () => {
    opt.set('lite', '1')
    location.search = opt
  }
})
function resetInput() {
  keys = {}
  finger = {}
  joy = {}
  buffer = {}
}
function view(next) {
  if (state !== next) {
    resetInput()
    acc = 0
    binding = null
  }
  musicScene(g ? (g.boss ? 11 : 1 + g.land) : 0)
  state = next
  ui.render(state, g)
}
function terrain(id) {
  let code = g ? id + '-' + (g.map?.section || 0) : 'title'
  if (land !== code) {
    world.dispose()
    land = code
    world = g?.map ? valley(s, g.map, lite) : buildWorld(s, id, lite)
  }
}
function start(room = 0, w = store.w, seed = Date.now(), rush = false, journey = null) {
  fx.reset()
  g = new Hunt(w, seed, room, rush, journey)
  terrain(g.land)
  checkpoint()
  view('play')
  last = performance.now()
}
let path = [],
  binding = null
function apply() {
  volume()
  if (low() !== lite) {
    lite = low()
    r.shadowMap.enabled = !lite
    resize()
    quality(lite)
    land = ''
    terrain(g?.land || 0)
  }
}
function action(v) {
  if (v.startsWith('jobs')) {
    store.chapter = Number(v.slice(4))
    path.push(state)
    return view('contracts')
  }
  if (v.startsWith('vow')) {
    let vow = +v.slice(3),
      id = store.chapter
    path = []
    return start(0, arms[vow - 1], 819 + 13 * id + vow, false, { id, vow })
  }
  if (v === 'charm') {
    store.charm = (store.charm + 1) % (1 + Math.min(4, nextPage()))
    save()
    return view(state)
  }
  if (v === 'daily') {
    const { id, w, seed } = daily()
    return start(0, w, seed, false, { id, leg: 1, hard: 1, daily: seed })
  }
  if (v === 'classic') return start()
  if (v === 'difficulty') {
    store.hard ^= 1
    save()
    return view(state)
  }
  if (['settings', 'keys', 'credits', 'slots', 'medals', 'map'].includes(v)) {
    path.push(state)
    return view(v)
  }
  if (v === 'depart') {
    const n = store.chapter
    path = []
    return start(0, store.w, Date.now(), false, {
      id: n,
      leg: 0,
      hard: store.hard,
      charm: store.charm,
      inherit: store.legacy?.to === n ? store.legacy.boons : [],
    })
  }
  if (v.startsWith('arc') || (v === 'start' && (state === 'home' || (state === 'won' && g?.journey)))) {
    store.chapter = v === 'start' ? Math.min(nextPage(), maps.length - 1) : Number(v.slice(3))
    path.push(state)
    return view('prologue')
  }
  if (v === 'back' && path.length) {
    binding = null
    return view(path.pop())
  }
  if (v.startsWith('slot') && v !== 'slots') {
    selectSlot(+v.slice(4))
    apply()
    path = []
    return view('home')
  }
  if (v.startsWith('bind')) {
    binding = remap[+v.slice(4)]
    document.querySelector('[data-do="' + v + '"] b').textContent = '…'
    return
  }
  if (['quality', 'volume', 'large', 'steady', 'contrast', 'default'].includes(v)) {
    if (v === 'default') store.bindings = {}
    else if (v === 'volume') store.volume = (store.volume + 10) % 110
    else if (v === 'quality') store.quality = (store.quality + 1) % 3
    else store[v] ^= 1
    save()
    apply()
    return view(state)
  }
  if (v === 'start' && state === 'lost' && store.resume) return action('resume')

  if (v === 'resume' && store.resume) {
    let data = structuredClone(store.resume)
    fx.reset()
    if (data.restart) return start(0, data.w, data.seed, false, data.journey)
    g = Hunt.restore(data)
    terrain(g.land)
    return view('play')
  }
  if (v === 'trial') return view('trial')
  if (v === 'rush') return start(4, store.w, Date.now(), true)
  if (v === 'album') return showBeast(store.folio)
  if (v === 'turn') {
    angle += Math.PI / 2
    return
  }
  if (v === 'prev' || v === 'next') return showBeast(store.folio + (v === 'next' ? 1 : -1))
  if (v === 'sound') toggle()
  else if (v === 'lang') {
    store.en = +!store.en
    save()
  } else if (v === 'pause' && state === 'play') return view('pause')
  else if (v === 'start')
    return (state === 'won' || state === 'lost') && g?.rush ? start(4, g.w, Date.now(), true) : start()
  else if (v === 'guide') {
    prev = state
    return view('guide')
  } else if (v === 'lore') return view('lore')
  else if (v === 'back')
    return view(
      state === 'lore'
        ? 'guide'
        : state === 'guide'
          ? prev
          : ['album', 'trial'].includes(state)
            ? 'home'
            : 'play',
    )
  else if (v === 'home') {
    path = []
    save()
    g = null
    fx.reset()
    terrain(0)
    return view('home')
  } else if (/^w[0-3]$/.test(v)) {
    store.w = +v[1]
    save()
  } else if (v === 'risk' && state === 'gift') {
    g.risk = !g.risk
    return view('gift')
  } else if (/^b[0-2]$/.test(v)) {
    g.choose(+v[1])
    if (g.journey && g.phase === 'fork') return action(g.risk ? 'n2' : 'n1')
    return view(g.phase)
  } else if (/^n[12]$/.test(v)) {
    if (g.phase !== 'fork') return
    g.next(+v[1])
    terrain(g.land)
    checkpoint()
    fx.reset()
    return view('play')
  }
  view(state)
}
function pressed(cmd) {
  if (cmd === 'fire' || cmd === 'dash' || cmd === 'art' || cmd === 'finish') buffer[cmd] = time + 0.135
}
const codeFor = (k) => remap.find((c) => (store.bindings[c] || c) === k) || (!remap.includes(k) ? k : '')
onkeydown = (e) => {
  if (binding) {
    if (e.code !== 'Escape' && /^(Key[A-Z]|Space|Arrow(Left|Up|Right|Down)|Digit[0-9])$/.test(e.code)) {
      let other = codeFor(e.code)
      if (remap.includes(other)) store.bindings[other] = store.bindings[binding] || binding
      store.bindings[binding] = e.code
      save()
    }
    binding = null
    e.preventDefault()
    return view('keys')
  }
  if ((e.code === 'Space' || e.code === 'Enter') && e.target.tagName !== 'BUTTON') e.preventDefault()
  if (e.repeat) return
  unlock()
  if (e.code === 'Escape') {
    if (state === 'play') action('pause')
    else if (path.length || ['pause', 'guide', 'lore', 'album', 'trial'].includes(state)) action('back')
    return
  }
  if (state !== 'play') {
    if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return
    if (state === 'album' && ['ArrowLeft', 'ArrowRight'].includes(e.key))
      action(e.key === 'ArrowRight' ? 'next' : 'prev')
    if (e.key === 'Enter' && state === 'prologue') return action('depart')
    let n = Number(e.key)
    if (e.key === 'Enter' && ['home', 'lost', 'won'].includes(state)) action('start')
    if (n > 0 && n <= 4 && state === 'home') action('w' + (n - 1))
    else if (e.code === 'KeyR' && state === 'gift' && g.journey) {
      e.preventDefault()
      action('risk')
    } else if (n > 0 && n <= 3 && state === 'gift') action('b' + (n - 1))
    else if ((n === 1 || n === 2) && state === 'fork') action('n' + n)
    return
  }
  keys[codeFor(e.code)] = true
  pressed({ Space: 'dash', KeyJ: 'fire', KeyK: 'art', KeyE: 'finish' }[codeFor(e.code)])
}
onkeyup = (e) => delete keys[codeFor(e.code)]
oncontextmenu = (e) => e.preventDefault()
onblur = () => {
  resetInput()
  if (state === 'play' && !opt.has('test')) view('pause')
}
function point(e) {
  if (e.pointerType === 'mouse') {
    aim.x = e.clientX
    aim.y = e.clientY
    return
  }
  if (e.pointerId !== joy.id) return
  let x = e.clientX - joy.cx,
    z = e.clientY - joy.cy,
    l = Math.max(joy.r, Math.hypot(x, z))
  joy.x = x / l
  joy.z = z / l
  let knob = document.querySelector('#stick i')
  if (knob) knob.style.transform = 'translate(' + joy.x * joy.r + 'px,' + joy.z * joy.r + 'px)'
}
onpointerdown = (e) => {
  if (state !== 'play' || e.target.closest('#tools')) return
  unlock()
  let el = e.target.closest('#pad button')
  if (el) {
    finger[e.pointerId] = el.id
    el.classList.add('active')
    pressed(el.id)
  } else if (e.pointerType === 'mouse') {
    keys['mouse' + e.button] = true
    if (e.button === 2) pressed('art')
    if (e.button === 0) pressed('fire')
    point(e)
  } else if (e.clientX < innerWidth * 0.52) {
    const stick = document.getElementById('stick')
    if (!stick) return
    let rect = stick.getBoundingClientRect()
    joy = {
      cx: rect.x + rect.width * 0.5,
      cy: rect.y + rect.height * 0.5,
      r: rect.width * 0.32,
      id: e.pointerId,
    }
    point(e)
  }
}
onpointermove = point
onpointerup = onpointercancel = (e) => {
  delete keys['mouse' + e.button]
  document.getElementById(finger[e.pointerId])?.classList.remove('active')
  delete finger[e.pointerId]
  if (joy.id === e.pointerId) {
    joy = {}
    let knob = document.querySelector('#stick i')
    if (knob) knob.style.transform = ''
  }
}
let pad = {},
  heldPad = [],
  nav = 0
store.pad = false
function gamepad() {
  let gp = Array.from(navigator.getGamepads?.() || []).find(Boolean)
  if (!gp) {
    pad = {}
    heldPad = []
    store.pad = false
    return
  }
  store.pad = true
  let b = gp.buttons.map((o) => o.pressed),
    press = (i) => b[i] && !heldPad[i]
  let x = gp.axes[0],
    z = gp.axes[1]
  pad = {
    x: Math.abs(x) > 0.2 ? x : 0,
    z: Math.abs(z) > 0.2 ? z : 0,
    fire: b[2],
    art: b[3],
    dash: b[0],
    finish: b[1],
  }
  if (state === 'play') {
    if (press(9)) action('pause')
  } else {
    let buttons = [...document.querySelectorAll('#ui button,#tools button')].filter((e) => e.offsetWidth)
    let i = buttons.indexOf(document.activeElement)
    let d = press(12) || press(14) ? -1 : press(13) || press(15) ? 1 : 0
    if (!d && Math.abs(z) > 0.62 && time > nav) {
      nav = time + 0.23
      d = Math.sign(z)
    }
    if (d && buttons.length) buttons[(i + d + buttons.length) % buttons.length].focus()
    if (press(0)) {
      unlock()
      ;(buttons[i] || document.querySelector('.primary') || buttons[0])?.click()
    }
    if (press(1) && !['home', 'gift', 'fork'].includes(state))
      action(['won', 'lost'].includes(state) ? 'home' : 'back')
  }
  heldPad = b
}
function controls() {
  if (autoplay) return autoplay(g)
  let held = (k) => !!keys[k],
    down = (k) => pad[k] || Object.values(finger).includes(k) || buffer[k] > time,
    p = g.p
  let u = {
    x: pad.x || joy.x || +held('KeyD') - held('KeyA'),
    z: pad.z || joy.z || +held('KeyS') - held('KeyW'),
    dash: held('Space') || down('dash'),
    fire: held('mouse0') || held('KeyJ') || down('fire'),
    art: held('mouse2') || held('KeyK') || down('art'),
    finish: held('KeyE') || down('finish'),
  }
  if (held('mouse0') || held('mouse2')) {
    let [x, y] = fx.pr(p.x, p.z, 0.42)
    u.a = Math.atan2(aim.x - x, (aim.y - y) * 1.3)
    let o = nearest(p, g.es, 13, (e) => Math.cos(Math.atan2(e.x - p.x, e.z - p.z) - u.a) > 0.94)
    if (o) u.a = Math.atan2(o.x - p.x, o.z - p.z)
  }
  return u
}
function frame(now, manual = false) {
  if (!manual) {
    requestAnimationFrame(frame)
    if (freeze) return
  }
  let d = last ? Math.max(0, Math.min(0.1, (now - last) / 1000)) : 0
  last = now
  time += d
  if (!manual) {
    frames.push(now)
    while (frames[0] < now - 3000) frames.shift()
  }
  if (!manual) gamepad()
  let portrait = c.aspect < 1,
    playing = state === 'play',
    pos = V(),
    focus = V()
  if (playing) {
    acc += d
    while (acc >= dt && g.phase === 'play') {
      g.tick(controls())
      acc -= dt
    }
    if (g.phase !== 'play') {
      if (g.phase === 'won') fx.reset()
      if (['lost', 'won'].includes(g.phase)) {
        store[g.phase === 'lost' ? 'deaths' : 'wins']++
        stamp(g)
        if (g.phase === 'won') store.resume = null
        store.record = Math.max(store.record, g.room + 1)
        save()
      }
      sound(g.phase)
      if (g.phase === 'gift' && g.choices.length === 1) action('b0')
      else view(g.phase)
      acc = 0
    } else ui.hud(g)
  }
  playing = state === 'play'
  fox.root.visible = !g && state !== 'album'
  player.root.visible = state !== 'album'
  if (book) book.root.visible = state === 'album'
  if (state === 'album') {
    let id = store.folio
    book.e.a = angle + sin(time * 0.32) * 0.19
    book.pose(book.e, time)
    c.fov = portrait ? 52 : 36
    // Reserve the left margin for the field notes, including at the widest wing beat.
    const family = book.e.form
    const [distance, height] =
      id === 29
        ? [6, 0.86]
        : family === 'bird'
          ? [id === 17 ? 8.6 : 7.2, 1.28]
          : family === 'fox'
            ? [id === 22 ? 8.2 : 7.3, 1.49]
            : family === 'deer'
              ? [6.32, 1.46]
              : family === 'snake'
                ? [5.65, 1.12]
                : family === 'ox' || family === 'boar'
                  ? [6.14, 1.05]
                  : id >= 24
                    ? [6, 0.9]
                    : [4.93, 0.89]
    pos.set(0.18, 1.33, portrait ? Math.max(7.4, distance * 1.56) : distance)
    focus.set(portrait ? 0 : -distance * Math.min(0.21, 0.115 * c.aspect), portrait ? 0.12 : height, 0)
  } else if (!g) {
    let p = demo.p
    p.x = portrait ? -0.18 : -0.67
    p.z = 3.17
    p.a = 2.59
    boss.rest = true
    boss.spawn = 0
    boss.x = portrait ? 3.29 : 3.21
    boss.a = portrait ? -0.67 : -0.58
    boss.z = portrait ? -4.45 : -4.36
    c.fov = portrait ? 59 : 39
    pos.set(-0.29 + sin(time * 0.26) * 0.123, 1.69 + cos(time * 0.31) * 0.032, portrait ? 8.6 : 7.54)
    focus.set(0.4, 2.06, 0.2)
    fox.pose(boss, time)
    player.pose(p, state === 'home' ? store.w : 0, time, true)
  } else {
    let p = g.p,
      x = p.x * (portrait ? 0.87 : 0.71),
      z = p.z * (g.boss ? 0.68 : 0.77)
    let guardian = g.es.find((e) => e.boss)
    const separation = guardian ? Math.hypot(p.x - guardian.x, p.z - guardian.z) : 0
    if (guardian && playing) {
      x = p.x * 0.53 + guardian.x * 0.37
      z = p.z * 0.55 + guardian.z * 0.38
    }
    c.fov = portrait ? (guardian ? 65 : 60) : g.boss ? 49 + Math.min(10, separation * 0.94) : 42
    const vista = [0, 1, 5, 7].includes(g.land) && !portrait
    pos.set(x, portrait ? 14 : vista ? 10.35 : 11.75, z + (portrait ? 10 : vista ? 11.65 : 9.55))
    focus.set(x, 0.11, z - 0.32)
    if (!playing) {
      let offset = Math.min(1.87, c.aspect * 1.04)
      pos.set(p.x - offset - 0.52, 4.56, p.z + 5.4)
      focus.set(p.x - offset, 0.84, p.z)
    }
    if (playing && !store.steady) {
      pos.x += shake * sin(time * 154)
      pos.y += shake * cos(time * 177)
    }
    player.pose(
      playing ? p : { ...p, a: -0.54, walk: false, roll: 0, flash: 0, swing: 0 },
      g.w,
      time,
      false,
      state === 'lost',
    )
    const boat = g.quest?.boat
    if (playing && boat && !boat.cart) {
      const a = boat.a || 0,
        x = p.x - boat.x,
        z = p.z - boat.z
      const u = (x * cos(a) - z * sin(a)) / 1.1,
        v = (x * sin(a) + z * cos(a)) / 2.38
      player.root.position.y +=
        Math.min(1, Math.max(0, (1.34 - u * u - v * v) * 2)) * (0.665 + 0.04 * sin(4 * time))
    }
  }
  c.position.copy(pos)
  c.lookAt(focus)
  c.updateProjectionMatrix()
  c.updateMatrixWorld()
  world.tick(time, playing)
  ferry(playing || state === 'won' ? g : null, time)
  shake = fx.update(g, d, time, player.root)
  // Render the hunter in a separate depth pass while in combat.
  if (playing && gl) {
    player.root.visible = false
    r.render(s, c)
    player.root.visible = true
    const bg = s.background
    s.background = null
    r.autoClear = false
    r.clearDepth()
    s.traverse((o) => {
      if (o.isLight) o.layers.enable(2)
    })
    r.shadowMap.autoUpdate = false
    c.layers.set(2)
    r.render(s, c)
    c.layers.set(0)
    r.shadowMap.autoUpdate = true
    r.autoClear = true
    s.background = bg
    window.ready = true
    return
  }
  r.render(s, c)
  window.ready = true
}
if (opt.has('test'))
  window.lab = {
    step(d) {
      frame(last + d * 1000, true)
    },
    start,
    action,
    get g() {
      return g
    },
    get state() {
      return state
    },
    get fps() {
      return frames.length / 3
    },
    set auto(v) {
      autoplay = v
    },
    set freeze(v) {
      freeze = v
      frames = []
      last = performance.now()
    },
    scene: s,
    cam: c,
    r,
  }
view('home')
frame(performance.now())
