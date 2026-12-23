import { cause, health, nextStop, starsFor, merit } from './report.js'
import { Watch } from './rewind.js'
const watch = new Watch()
import { signals, detail } from './signals.js'
import { offers, offer } from './orders.js'
import { create } from './view.js'
import { Sim, pack, revive, forecast } from './sim.js'
import { stages, clamp, idx, W, H } from './maps.js'
import { fx, music, volume, rain } from './music.js'
const touches = new Map()
let pinch = 0
const $ = (id) => document.getElementById(id),
  ui = $('ui'),
  nodes = $('nodes'),
  world = $('world'),
  params = new URLSearchParams(location.search)
const overlay = document.createElement('canvas')
overlay.id = 'overlay'
world.after(overlay)
const ctx = overlay.getContext('2d'),
  get = (k, d) => JSON.parse(localStorage.getItem('rw2' + k) || 'null') ?? d,
  put = (k, o) => localStorage.setItem('rw2' + k, JSON.stringify(o))
let opt = get('opt', {
  en: false,
  vol: 45,
  slot: 1,
  low: matchMedia('(pointer:coarse)').matches,
  safe: false,
  calm: false,
  big: false,
  keys: ['Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyF', 'KeyZ', 'KeyR'],
})
const v = await create(
    world,
    params.has('gl') || !navigator.gpu,
    opt.low,
    !opt.fixed && !params.has('capture'),
  ),
  tr = (str = '') => str.split('|')[+opt.en] || str.split('|')[0],
  num = (x) => x.toFixed(1),
  pct = (x) => Math.round(x) + '%'
const crest =
  '<svg class="crest" viewBox="0 0 100 30" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M0 27 Q22 27 32 10T55 6Q44 6 46 14T64 20Q80 10 96 22M9 29Q25 26 34 13T46 5M24 28Q33 23 38 12Q39 30 61 25T89 24M43 9Q38 29 64 22"/></svg>'
const names = [
  '开渠|Dig',
  '筑堤|Bank',
  '水闸|Gate',
  '护坡|Stone',
  '专工|Skill',
  '移镜|Pan',
  '撤回|Undo',
  '试水|Test',
  '调队|Send',
]
const hints = [
  '每格 1 工，降 1.15，得一土。可叠挖三次|1 labor. Cut 1.15, recover one soil. Up to three cuts.',
  '每格 1 工一土，升 1.28。漫顶会冲毁|1 labor and soil. Raise 1.28. Overtopping erodes.',
  '4 工竖闸，挡高 4。再点免费开关|4 labor for a closed gate, height 4. Tap to toggle free.',
  '3 工石护，减缓冲刷，不增高|3 labor. Resists erosion without adding height.',
  '',
  '拖动平移，滚轮缩放，按住 Shift 拖动旋转。双击此键复位|Drag to pan, wheel to zoom, Shift drag to orbit. Double tap to reset.',
  '退回同一时刻的上一笔工程|Undo the last stroke at this instant.',
  '青点是积水超过 0.13 的区域。拖动查看未来，实走会推进水钟|Blue marks exceed 0.13 depth. Scrub to preview. Run to commits time.',
  '调队免费，行军时仍可在原地施工。首笔自带驻地|Free dispatch. Work at origin until arrival. First action sets camp.',
]
const icons = [
  'M5 22l5-5m0 0l-4-4 4-4 7 7-4 4zM13 12L22 3m-4 0 4 4',
  'M2 19h23M5 18l5-11h6l5 11M3 11h4m-5 3h4M10 18l3-7',
  'M4 21V5h18v16M2 4h22M9 9h8v8H9zM13 9V2M2 21q3-3 6 0t6 0 6 0 5 0',
  'M3 19v-6h19v6zM8 13V7h10v6M12 13v6M4 22h18',
  'M12 2v21M3 13h19M5 5l15 15M5 20L20 5',
  'M13 2v21M2 13h21M10 5l3-3 3 3M5 10l-3 3 3 3M10 20l3 3 3-3M20 10l3 3-3 3',
  'M6 5L2 10l4 5M3 10h12a6 6 0 010 12h-4',
  'M3 18q3-4 6 0t6 0 6 0M3 13q3-4 6 0t6 0 6 0M13 2v7m-3-3 3 3 3-3',
  'M6 23V3Q12 6 21 4L19 14Q10 16 6 12',
]
const btn = (id, label, cls = '', extra = '') =>
  '<button id="' + id + '" class="' + cls + '" ' + extra + '>' + tr(label) + '</button>'
let save = get(opt.slot, { stars: {}, awards: [], wins: 0 }),
  s,
  mode = 0,
  screen = '',
  parent = 'title',
  speed = 1,
  cursor = -1,
  tool = 0,
  prior = [],
  check,
  preview = null,
  tip = $('tip'),
  toast = $('toast'),
  toastTimer,
  drag = null,
  locked = null,
  slot = opt.slot,
  simAcc = 0,
  nowTime = 0,
  prev = 0,
  frameCount = 0,
  begin = 0,
  gamepad = false,
  px = 0,
  py = 0,
  track = -1
const vol = () => (params.has('mute') ? 0 : opt.vol / 100)
function sound(id) {
  if (track !== id) {
    track = id
    music(id, vol())
  }
}
function say(text) {
  toast.textContent = tr(text)
  toast.style.display = 'block'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.style.display = 'none'), 2600)
}
const rules = ['河官初任|Apprentice', '重汛|Spate', '省工|Frugal', '每日|Daily', '巡堤|Patrol']
const reward = [
  '增援 · 多 12 工|Crew · 12 extra labor',
  '料场 · 6 工 14 土|Quarry · +6 labor +14 soil',
  '修村 · 6 工 多修 55|Restore · +6 labor +55 health',
]
const achieves = [
  '第一锹|Groundbreaking',
  '十方土|Ten cuts',
  '第一次筑堤|Embankment',
  '初建水闸|Sluice',
  '石砌护坡|Masonry',
  '临洪施工|Emergency work',
  '首汛告捷|First flood',
  '村落无损|Untouched',
  '余工二十|Thrift',
  '五汛告捷|Five floods',
  '双星|Two stars',
  '三星|Three stars',
  '重汛过关|Spate master',
  '省工过关|Frugal master',
  '每日过关|Daily master',
  '十二川归海|All rivers',
]
function award(i) {
  if (!save.awards.includes(i)) {
    save.awards.push(i)
    say(tr('印记 · |Seal · ') + tr(i < 16 ? achieves[i] : stages[i - 16].title))
  }
}
function settings() {
  document.documentElement.lang = opt.en ? 'en' : 'zh'
  document.documentElement.className = (opt.safe ? 'safe ' : '') + (opt.calm ? 'calm' : '')
  document.documentElement.style.setProperty('--fs', opt.big ? '1.26em' : '1em')
  put('opt', opt)
}
function persist() {
  if (s && screen !== 'title' && check) {
    save.run = pack(s)
    save.check = check
  }
  put(slot, save)
}
function change(id, html) {
  screen = id
  ui.innerHTML = html
  nodes.innerHTML = ''
  ctx.clearRect(0, 0, overlay.width, overlay.height)
  tip.style.display = 'none'
  preview = null
  drag = null
  locked = null
  if (gamepad) ui.querySelector('button:not([disabled])')?.focus()
}
function title() {
  s = new Sim()
  check = null
  v.load(s, true)
  change(
    'title',
    '<div class="cover"><h1>' +
      tr('治水|Riverwright') +
      '<span class="seal">' +
      tr('十二<br>川|XII') +
      '</span></h1><nav>' +
      (save.run ? btn('resume', '接续河务|Continue', 'hot') : '') +
      btn('play', save.run ? '重走桃溪|New journey' : '初任河官|Begin', save.run ? '' : 'hot') +
      btn('map', '十二川舆图|River atlas') +
      btn('files', tr('河档 · |Archives · ') + slot) +
      btn('ach', '治水印记|Seals') +
      '</nav><footer>' +
      btn('options', '设置|Settings') +
      btn('credits', '制作|Credits') +
      btn('lang', 'English|中文') +
      '</footer></div>',
  )
  if (track >= 0) {
    rain(0)
    sound(0)
  }
}
function panel(id, name, content, back = '返回|Back', wide = false) {
  change(
    id,
    '<section class="pane ' +
      (wide ? 'wide' : '') +
      '"><h2>' +
      crest +
      tr(name) +
      '</h2>' +
      content +
      (back ? btn('back', back) : '') +
      '</section>',
  )
}
function map() {
  let daily = new Date().toISOString().slice(0, 10),
    i = Math.floor(Date.parse(daily) / 86400000) % stages.length
  panel(
    'map',
    '十二川|River atlas',
    '<div class="row">' +
      rules.map((a, j) => btn('mode' + j, a, j === mode ? 'on' : '')).join('') +
      '</div><p>' +
      tr(
        [
          '主线 · 过关开启下一段|Campaign · Clear to unlock the next river',
          '来水峰值增幅 20%（脉冲部分）|20% stronger river pulses',
          '开场少 10 工|Start with 10 less labor',
          'UTC ' + daily + ' · ' + tr(stages[i].title) + ' · ' + tr('单段同题|One river today'),
          '首笔设营。仅能在营地 11 格内施工，用调队赶路，放水后才行军。|First action sets camp. Work within 11 tiles. Send crew to move after launch.',
        ][mode],
      ) +
      '</p><div class="list">' +
      stages
        .map((m, j) =>
          btn(
            'lv' + j,
            String(j + 1).padStart(2, '0') +
              '　' +
              tr(m.title) +
              '　<small>' +
              tr(m.name) +
              ' ' +
              '★'.repeat(save.stars[mode + '-' + j] || 0) +
              '</small>',
            '',
            mode === 3 ? (j === i ? '' : 'disabled') : j && !save.stars['0-' + (j - 1)] ? 'disabled' : '',
          ),
        )
        .join('') +
      '</div>',
    '返回|Back',
    true,
  )
}
function menu(id) {
  parent = screen === 'pause' ? 'pause' : 'title'
  if (id === 'files')
    panel(
      id,
      '河档|Archives',
      '<p>' +
        tr('切换档位，各自保留进度|Each slot keeps its own journey.') +
        '</p>' +
        [1, 2, 3]
          .map((i) => {
            let d = get(i, {}).run
            return (
              '<p>' +
              btn(
                'slot' + i,
                i + '　' + (d ? tr(stages[d.level].title) + ' / ' + (d.phase + 1) : tr('空档|Empty')),
                slot === i ? 'on' : '',
              ) +
              '</p>'
            )
          })
          .join(''),
    )
  if (id === 'credits')
    panel(
      id,
      '制作|Credits',
      '<p>' +
        tr(
          '治水 · 十二川<br>河谷造景、模拟、声乐与程序　Codex<br>引擎　Three.js<br>题字　马善政　正文　朱雀仿宋<br>本作河流与水文均属虚构。|Riverwright · Twelve Rivers<br>Design, simulation, art, audio and code by Codex<br>Three.js · Ma Shan Zheng · Zhuque Fangsong<br>Fictional rivers. Simplified physics.',
        ) +
        '</p>',
    )
  if (id === 'ach')
    panel(
      id,
      '治水印记|Seals',
      '<p>' +
        save.awards.length +
        ' / ' +
        (16 + stages.length) +
        '</p><div class="list">' +
        [...achieves, ...stages.map((m) => m.title)]
          .map(
            (a, i) =>
              '<span class="' +
              (save.awards.includes(i) ? 'stamp' : 'muted') +
              '">' +
              (save.awards.includes(i) ? '◆ ' : '◇ ') +
              tr(a) +
              '</span>',
          )
          .join('') +
        '</div>',
      '返回|Back',
      true,
    )
  if (id === 'options')
    panel(
      id,
      '设置|Settings',
      '<div class="row">' +
        tr('音量|Volume') +
        '<input id="vol" type="range" value="' +
        opt.vol +
        '"></div>' +
        ['low', 'fixed', 'big', 'safe', 'calm']
          .map(
            (a, i) =>
              '<div class="row">' +
              tr(
                [
                  '轻量画质（重载生效）|Low graphics (reload)',
                  '锁原画质（关闭轻量后重载）|Native quality (disable Low and reload)',
                  '大字幕|Large captions',
                  '色弱辅助|Color assist',
                  '减少晃动|Reduce motion',
                ][i],
              ) +
              btn(a, opt[a] ? '开|On' : '关|Off') +
              '</div>',
          )
          .join('') +
        '<p>' +
        tr('点键位后按新键|Select a binding, then press a key') +
        '</p><div class="list">' +
        ['停走|Run', ...names.slice(0, 4), names[7], names[6], '重试|Retry']
          .map((a, i) =>
            btn('bind' + i, tr(a) + '　' + opt.keys[i].replace('Digit', '').replace('Key', '')),
          )
          .join('') +
        '</div>' +
        btn('lang', 'English|中文') +
        btn('reload', '重载|Reload'),
    )
}
function load(level = 0, m = mode) {
  toast.style.display = 'none'
  cursor = -1
  s = new Sim(level, m)
  check = pack(s)
  speed = 1
  tool = 0
  prior = []
  sound(level + 1)
  v.load(s)
  hud()
  persist()
}
function resume() {
  s = revive(save.run)
  check = save.check
  mode = s.mode
  prior = []
  tool = 0
  speed = 1
  v.load(s)
  sound(s.level + 1)
  if (s.status === 'run') s.status = 'pause'
  if (['win', 'lose'].includes(s.status)) result(false)
  else hud()
}
function retry() {
  s = revive(check)
  v.load(s)
  prior = []
  tool = 0
  hud()
  persist()
}
function recallButton() {
  let seconds = watch.seconds(s)
  return seconds ? btn('recall', tr('回溯 |Rewind ') + seconds + ' s') : ''
}
function pause() {
  if (s.status === 'run') s.status = 'pause'
  rain(0)
  persist()
  panel(
    'pause',
    '停汛|Paused',
    '<h3>' +
      tr(s.m.title) +
      ' · ' +
      (s.phase + 1) +
      '</h3><p>' +
      tr(s.m.intro) +
      '</p><p>' +
      tr(
        'N 预览下一变，回车实走。桃溪第二汛起可在试水中选工具，拖至汛中，点预约后点地图。点 × 撤令。鱼嘴渡、白卤荡各多一令。拖画施工，右拖移镜，Shift 拖转，滚轮缩放。手柄左杆移动，A 施工，肩键换工具，Y 试水，X 停走，开始键菜单。试水中方向键左右拖动、上跳事件、下到汛末，A 预约，X 实走，Y 返回。|N previews events, Enter commits. From wave two choose a tool, scrub, Time, then tap the map. × cancels. Extra seals at Fishmouth and Salt Marsh. Drag to build. Right drag to pan, Shift drag to orbit, wheel zoom. Pad: stick, A build, shoulders tools, Y test, X run, Start menu. Preview: D-pad left/right scrubs, up seeks, down ends, A schedules, X commits, Y returns.',
      ) +
      '</p>' +
      btn('back', '回到河岸|Resume', 'hot') +
      recallButton() +
      btn('retry', '本汛重来|Retry') +
      btn('options', '设置|Settings') +
      btn('guide', '河工簿|Manual') +
      btn('home', '存档退出|Save & quit'),
    '',
  )
}
function guide() {
  parent = 'pause'
  panel(
    'guide',
    '河工簿|Manual',
    '<p>' +
      tr(
        '村心水深超过 0.12 就损村，归零立即败。田心每秒按水深累计，最多 0.64。结算看未舍入数值。两汛间河水回落，土、闸、淤积都留下。结算余工至多带走 16，补 4 土并修村 15。|Depth above 0.12 at home causes damage. Zero health loses. Fields collect up to 0.64 per second by depth. Raw values determine victory. Terrain and gates persist as water recedes. Keep up to 16 labor and get 4 soil and 15 repairs.',
      ) +
      '</p>' +
      hints
        .map((a, i) => (a ? '<p><strong>' + tr(names[i]) + '</strong> ' + tr(a) + '</p>' : ''))
        .join('') +
      '<p>' +
      tr(
        '过关一星，村力 ≥75 加一星。末汛达成专长或本川完成过河令再加一星。|Clear for one star. +1 with 75 health. +1 for the last wave feat or a completed order in this river.',
      ) +
      '</p>',
  )
}
function stats() {
  return tr('村|Home') + ' ' + health(s.hp) + '　' + objective(s)
}
function objective(a) {
  return (
    tr(a.m.unit || '田|Field') +
    ' ' +
    (a.level === 5 ? a.aux : a.gain).toFixed(2) +
    ' / ' +
    a.target +
    (isFinite(a.upper) ? '–' + a.upper : '')
  )
}
function result(fresh = true) {
  let won = s.status === 'win',
    end = s.phase === s.m.waves.length - 1,
    stars = starsFor(s)
  if (fresh) {
    if (won) {
      save.wins++
      award(6)
      if (s.hp === 100) award(7)
      if (s.work >= 20) award(8)
      if (save.wins >= 5) award(9)
      if (end) {
        let k = s.mode + '-' + s.level
        save.stars[k] = Math.max(stars, save.stars[k] || 0)
        award(16 + s.level)
        if (stars >= 2) award(10)
        if (stars === 3) award(11)
        if (s.mode && s.mode < 4) award(11 + s.mode)
        if (Object.keys(save.stars).filter((k) => k.startsWith('0-')).length === 12) award(15)
      }
    }
    persist()
    fx(won ? 5 : 4)
  }
  let tail = s.level === stages.length - 1 && end && s.mode !== 3
  panel(
    'end',
    !won ? '失守|Flooded' : end ? '河定|River tamed' : '汛退|Waters recede',
    '<h3>' +
      tr(s.m.title) +
      '　' +
      (s.phase + 1) +
      ' / ' +
      s.m.waves.length +
      '</h3><p>' +
      stats() +
      '</p><p>' +
      tr('冲刷|Scour') +
      ' ' +
      num(s.scour) +
      '　' +
      tr('淤积|Silt') +
      ' ' +
      num(s.silt) +
      '</p>' +
      (!won
        ? '<p>' + cause(s, tr) + '</p>' + btn('retry', '本汛重来|Retry', 'hot') + recallButton()
        : end
          ? '<h2>' +
            '★'.repeat(stars) +
            '☆'.repeat(3 - stars) +
            '</h2><small>' +
            (s.hp >= 75 ? '✓ ' : '○ ') +
            tr('村力 ≥75|Health ≥75') +
            '　' +
            (s.deeds || merit(s)[1] ? '✓ ' : '○ ') +
            tr(merit(s)[0]) +
            tr(' 或成令| or order') +
            '</small>' +
            (tail
              ? '<p>' +
                tr(
                  '十二川归海，旧河图上添了你的字。村里最后一盏守夜灯，终于可以熄了。|Twelve rivers reach the sea. Your cuts are ink on the atlas. The last night watch goes home.',
                ) +
                '</p>'
              : s.mode === 3
                ? ''
                : btn('forward', '下一川|Next river', 'hot'))
          : '<p>' +
            tr('河床保留。下一汛选一项增补|Keep the riverbed. Choose one bonus.') +
            '</p>' +
            [...reward, tr('接令 · |Take · ') + tr(offers[offer(s, s.phase + 1).n][0])]
              .map((a, j) => '<div>' + btn('choice' + j, a, j ? '' : 'hot') + '</div>')
              .join('') +
            '<small>' +
            tr(
              '接令放弃增补，完成得 22 工、8 土、修村 25。|Order replaces bonus. Success gives 22 labor, 8 soil, 25 repairs.',
            ) +
            ' ' +
            tr(offers[offer(s, s.phase + 1).n][1]) +
            '</small>') +
      btn('home', '回标题|Title'),
    '',
  )
}
function hud() {
  bursts = []
  change(
    'hud',
    '<div class="shade"></div><div class="top"><div><div class="name">' +
      tr(s.m.title) +
      '　<small>' +
      tr(s.m.name) +
      '</small></div><p>' +
      tr('第 |Wave ') +
      (s.phase + 1) +
      ' / ' +
      s.m.waves.length +
      tr(' 汛| ') +
      '</p></div><div class="lac ribbon"><span id="status"></span><canvas id="plot" width="340" height="66"></canvas><strong id="clock"></strong></div><div class="strap lac">' +
      btn('run', '放水|Run', 'hot') +
      btn('speed', speed + '×') +
      btn('pause', '菜单|Menu') +
      '</div></div><div class="side" id="objective"></div><div id="verdict" class="lac" hidden></div><div class="lac control"><div class="inventory" id="materials"></div>' +
      names
        .map((a, i) =>
          (i === 4 && !s.m.skill) || (i === 8 && s.mode !== 4)
            ? ''
            : btn(
                'tool' + i,
                '<svg viewBox="0 0 26 26"><path d="' + icons[i] + '"/></svg>' + tr(i === 4 ? s.m.skill : a),
                tool === i ? 'on' : '',
                'data-hint="' + tr(i === 4 ? s.m.help : hints[i]) + '"',
              ),
        )
        .join('') +
      '</div>',
  )
  nodes.innerHTML =
    '<div class="pin" id="village"></div><div class="pin" id="field"></div><div class="pin" id="extra"></div>'
  update()
}
function lesson(s) {
  if (s.level !== 0)
    return (
      ((s.status === 'plan' || s.time < 5) && !(s.phase && [1, 5, 6, 8, 10].includes(s.level))
        ? tr(s.m.intro) + '<br>'
        : '') +
      '<b>' +
      detail(s, tr) +
      '</b>'
    )
  if (s.phase === 0) {
    if (s.status === 'plan' && !s.cut)
      return tr(
        '师父留你守村引水。沿青点从河向田拖挖两遍，挖土留作堤料。|Drag down the dots twice to dig. Keep the soil for banks.',
      )
    if (s.status === 'plan' && s.cut < 14)
      return tr('深渠过山脊，同一路可以再挖。|Cut the same ridge twice.')
    if (s.fill < 18 && s.status === 'plan')
      return tr('选筑堤，沿村西南的折线拖一遍。|Bank along the bend by the village.')
    if (s.status === 'plan')
      return tr('点试水看预测，再放水。改动后需重算。|Test, then run. Test again after edits.')
    return tr(
      '等洪峰越过石桥。村心水深超过 0.12 就受损。|Watch the bridge. Depth above 0.12 at home causes damage.',
    )
  }
  return (
    (s.order ? detail(s, tr) + '<br>' : '') +
    tr(
      s.phase === 1
        ? '山坡要塌！用护坡保住橙线上的渠底，或等塌后重挖。|Landslide! Line the cut at the orange line with Stone or dig it out after impact.'
        : '试水看过量多少。先在橙点筑一格堤，或用闸控制水量。|Test for excess. Start with one bank on the orange dot or try a gate.',
    )
  )
}
function queueText(s) {
  if (!s.seals) return ''
  let order = s.events.find((e) => e.tick > s.tick)
  return order
    ? '<br><strong>' +
        tr('定时 |Timed ') +
        tr(order.k === 4 ? s.m.skill : names[order.k]) +
        ' · ' +
        Math.ceil((order.tick - s.tick) / 8) +
        's</strong>'
    : ''
}
function scheduleBar() {
  if (!s.seals) return ''
  return (
    '<div class="orders">' +
    (s.events.length < s.seals
      ? btn(
          'arrange',
          preview.setting
            ? '点图下令|Tap map'
            : tr('预约|Time ') +
                tr(tool === 4 ? s.m.skill : names[tool]) +
                ' ' +
                (s.seals - s.events.length),
          preview.setting ? 'hot' : '',
        )
      : '') +
    s.events
      .map((e, n) =>
        btn(
          'drop' + n,
          e.tick / 8 +
            's ' +
            tr(e.k === 4 ? s.m.skill : names[e.k]) +
            (e.tick > s.tick ? ' ×' : e.ok ? ' ✓' : ' !'),
          '',
          e.tick > s.tick ? '' : 'disabled',
        ),
      )
      .join('') +
    '<small id="dispatch">' +
    tr('执行时扣料，失效不退令|Pay on use. Misses spend a seal.') +
    '</small></div>'
  )
}
function refreshOrders() {
  const n = preview.index
  preview = { ...forecast(s, true), index: 0 }
  preview.index = Math.min(n, preview.frames.length - 1)
  update()
  persist()
}
function dispatch(i) {
  if (!preview?.setting) return
  if (!s.schedule(preview.frames[preview.index], i, tool)) {
    $('dispatch').textContent = tr('该时刻不能施工，检查工具和位置|Check time, supplies and site')
    return
  }
  fx(6)
  refreshOrders()
}
function update() {
  if (screen !== 'hud') return
  const future = preview?.index ? preview.frames[preview.index] : null
  readings(future || s, s)
  $('run').textContent = tr(
    s.status === 'run' ? '暂停|Pause' : s.status === 'plan' ? '放水|Run' : '继续|Run',
  )
  let flood = s.w[s.town] > 0.12,
    damaged = Math.round(((100 - s.hp) * 18) / 100)
  $('village').innerHTML =
    tr(v.visiting ? '↩ 全川 |↩ Valley ' : flood ? '水入村 |Flood ' : '⌖ 守村 |⌖ Home ') +
    '<b>' +
    health(s.hp) +
    '</b>' +
    (damaged ? ' · ' + tr('损 |Lost ') + damaged : '')
  $('village').title = tr('点击近看村庄或返回全川 · V|Visit village or return · V')
  $('village').className = 'pin' + (s.w[s.town] > 0.12 ? ' hit' : '')
  $('field').textContent = objective(s)
  $('field').hidden = !!s.level
  $('extra').hidden = true
  $('verdict').hidden = !preview
  if (preview) toast.style.display = 'none'
  if (preview) {
    let r = preview.trial,
      frame = preview.frames[preview.index]
    $('verdict').innerHTML =
      tr('若不再施工 · |No further work · ') +
      '<b class="' +
      (r.status === 'win' ? '' : 'danger') +
      '">' +
      tr(r.status === 'win' ? '可过|Pass' : '未过|Short') +
      '</b>　' +
      tr('村 |Home ') +
      health(r.hp) +
      '　' +
      objective(r) +
      (r.marks.some((m) => m.lost) ? tr(' · 溢仓| · Overflow') : '') +
      (preview.firstDamage >= 0 ? ' · ' + tr('首损 |Hit ') + Math.ceil(preview.firstDamage) + 's' : '') +
      (r.status === 'lose' ? '<div class="explain">' + cause(r, tr) + '</div>' : '') +
      '<div class="ruler"><span id="when">' +
      (preview.index ? frame.time + 's' : tr('水迹|Extent')) +
      '</span>' +
      '<input id="seek" type="range" aria-label="' +
      tr('拖动预演，下一变跳到事件附近|Drag to preview. Event seeks to the next change.') +
      '" min="0" max="' +
      (preview.frames.length - 1) +
      '" value="' +
      preview.index +
      '">' +
      btn('nextStop', '下一变|Event') +
      btn('limit', '汛末|End') +
      btn('follow', preview.index ? tr('实走至 |Run to ') + frame.time + 's' : '拖动预演|Scrub') +
      '</div>' +
      scheduleBar()
  }
}
function readings(s, live) {
  const future = s !== live
  $('objective').innerHTML =
    '<p>' +
    (s.mode === 4
      ? '<strong>' +
        tr(
          s.crew < 0
            ? '首笔设营|First action sets camp'
            : s.dest >= 0
              ? '调队 |Travelling '
              : '施工半径 11|Radius 11',
        ) +
        (s.dest >= 0 ? Math.ceil((s.arrival - s.tick) / 8) + ' s' : '') +
        '</strong><br>'
      : '') +
    (future
      ? '<strong>' +
        tr('预演 |Preview ') +
        s.time +
        's</strong><br>' +
        (s.level ? detail(s, tr) : objective(s))
      : lesson(s)) +
    (s.status === 'plan' && s.phase === s.m.waves.length - 1 && !s.deeds
      ? '<br><small>★ ' + tr(merit(s)[0]) + '</small>'
      : '') +
    queueText(s) +
    '</p>'
  $('status').textContent = tr('村|Home') + ' ' + health(s.hp) + '　' + objective(s)
  $('clock').textContent = Math.ceil(s.wave[0] - s.time) + ' s'
  $('materials').innerHTML =
    '<span>' +
    tr('工 |Labor ') +
    '<b>' +
    s.work +
    '</b></span><br><span>' +
    tr('土 |Soil ') +
    '<b>' +
    s.earth +
    '</b></span>'
  let c = $('plot').getContext('2d')
  c.clearRect(0, 0, 340, 66)
  c.strokeStyle = '#b7eee4'
  c.lineWidth = 3
  c.beginPath()
  for (let x = 0; x < 340; x++) c.lineTo(x, 63 - (59 * s.flow((s.wave[0] * x) / 340)) / (s.power + 0.2))
  c.stroke()
  if (future) {
    c.strokeStyle = '#ed9363'
    c.strokeRect((live.time * 340) / s.wave[0], 1, 2, 64)
  }
  c.strokeStyle = future ? '#fff3bd' : '#f98454'
  c.strokeRect((s.time * 340) / s.wave[0], 1, 2, 64)
}
function run() {
  if (s.status === 'run') s.status = 'pause'
  else {
    s.start()
    prior = []
  }
  preview = null
  simAcc = 0
  update()
}
function test() {
  if (s.status === 'run') run()
  preview = preview ? null : { ...forecast(s, true), index: 0 }
  fx(6)
  update()
}
function select(i) {
  if (i === 6) {
    let h = prior.pop()
    if (h) {
      s = revive(h)
      v.load(s)
      preview = null
      update()
    } else say('当前无可撤回工程|Nothing to undo now')
    return
  }
  if (i === 7) {
    test()
    return
  }
  if (preview) preview.setting = false
  if (i === 4 && s.level === 2)
    say(
      '在限量站三格内免费切换取水，别处 5 工筑分水脊|Within 3 of a limited station toggle intake free. Else build a 5 labor ridge.',
    )
  else if (i === 4 && s.m.help) say(s.m.help)
  else if (matchMedia('(pointer:coarse)').matches && hints[i]) say(hints[i])
  if ((i === 4 && !s.m.skill) || (i === 8 && s.mode !== 4)) return
  tool = i
  if (preview) update()
  for (let n = 0; n < 9; n++) $('tool' + n)?.classList.toggle('on', n === tool)
}
function seek(n) {
  if (!preview) return
  preview.index = clamp(n, 0, preview.frames.length - 1)
  const frame = preview.frames[preview.index]
  readings(preview.index ? frame : s, s)
  if ($('seek')) $('seek').value = preview.index
  $('when').textContent = preview.index ? frame.time + 's' : tr('水迹|Extent')
  $('follow').textContent = preview.index ? tr('实走至 |Run to ') + frame.time + 's' : tr('拖动预演|Scrub')
}
function action(id) {
  if (id === 'arrange' && preview) {
    if (!preview.index || preview.frames[preview.index].status !== 'run' || tool > 4) {
      $('dispatch').textContent = tr('选施工工具，拖至汛中|Select a tool and a time before the end')
      return
    }
    preview.setting = !preview.setting
    update()
    return
  }
  if (id.startsWith('drop') && preview) {
    if (s.cancel(+id.slice(4))) refreshOrders()
    return
  }
  if ((id === 'nextStop' || id === 'limit') && preview) {
    seek(id === 'limit' ? preview.frames.length - 1 : nextStop(preview.frames, preview.index))
    $('seek').value = preview.index
    return
  }
  if (id === 'follow' && preview) {
    if (!preview.index) {
      seek(1)
      $('seek').value = 1
      return
    }
    let elapsed = preview.frames[preview.index].time - s.time
    run()
    advance(elapsed / speed)
    if (s.status === 'run') run()
    persist()
    return
  }
  fx(6)
  if (id === 'play') {
    mode = 0
    load(0)
    return
  }
  if (id === 'resume') {
    resume()
    return
  }
  if (id === 'map') {
    map()
    return
  }
  if (id.startsWith('mode')) {
    mode = +id.slice(4)
    map()
    return
  }
  if (id.startsWith('lv')) {
    load(+id.slice(2))
    return
  }
  if (id.startsWith('slot')) {
    opt.slot = slot = +id.slice(4)
    save = get(slot, { stars: {}, awards: [], wins: 0 })
    settings()
    title()
    return
  }
  if (['options', 'ach', 'files', 'credits'].includes(id)) {
    menu(id)
    return
  }
  if (id === 'lang') {
    opt.en = !opt.en
    settings()
    if (screen === 'options') {
      screen = parent
      menu('options')
    } else title()
    return
  }
  if (['low', 'fixed', 'safe', 'big', 'calm'].includes(id)) {
    opt[id] = !opt[id]
    settings()
    screen = parent
    menu('options')
    return
  }
  if (id === 'reload') {
    persist()
    location.reload()
    return
  }
  if (id.startsWith('bind')) {
    locked = +id.slice(4)
    $(id).textContent = '…'
    return
  }
  if (id === 'back') {
    if (screen === 'pause') {
      hud()
      return
    }
    if ((screen === 'guide' || screen === 'options') && parent === 'pause') pause()
    else title()
    return
  }
  if (id === 'guide') {
    guide()
    return
  }
  if (id === 'home') {
    persist()
    title()
    return
  }
  if (id === 'retry') {
    retry()
    return
  }
  if (id === 'recall') {
    let old = watch.recover(s)
    if (old) {
      s = old
      prior = []
      v.load(s)
      hud()
      persist()
      say('已回溯，本汛机会已用|Rewound. No more this wave.')
    }
    return
  }
  if (id === 'forward') {
    load(s.level + 1, s.mode)
    return
  }
  if (id.startsWith('choice')) {
    if (s.next(+id.slice(6))) {
      s.recalled = false
      check = pack(s)
      v.load(s)
      prior = []
      tool = 0
      hud()
      persist()
    }
    return
  }
  if (id === 'pause') {
    pause()
    return
  }
  if (id === 'run') {
    run()
    return
  }
  if (id === 'speed') {
    speed = speed === 1 ? 2 : speed === 2 ? 4 : 1
    $('speed').textContent = speed + '×'
    return
  }
  if (id.startsWith('tool')) select(+id.slice(4))
}
function visit() {
  v.visit()
  update()
}
nodes.onclick = (e) => {
  if (screen === 'hud' && e.target.closest('#village')) visit()
}
ui.onclick = (e) => {
  let a = e.target.closest('button')
  tip.style.display = 'none'
  if (a && !a.disabled) action(a.id)
}
ui.oninput = (e) => {
  if (e.target.id === 'seek') return seek(+e.target.value)
  if (e.target.id === 'vol') {
    let was = opt.vol
    opt.vol = +e.target.value
    settings()
    if (track < 0) sound(0)
    else if (!was) music(track, vol())
    else volume(vol())
  }
}
ui.onpointerover = (e) => {
  let a = e.target.closest('[data-hint]')
  if (!a || e.pointerType === 'touch' || (preview && a.id === 'tool7')) return
  tip.innerText = a.dataset.hint
  tip.style.display = 'block'
  tip.style.left = clamp(e.clientX - 100, 4, innerWidth - tip.offsetWidth - 6) + 'px'
  tip.style.top = a.getBoundingClientRect().top - tip.offsetHeight - 9 + 'px'
}
ui.onpointerout = () => (tip.style.display = 'none')
ui.ondblclick = (e) => {
  if (e.target.closest('#tool5')) {
    v.reset()
    update()
  }
}
function place(i) {
  if (i < 0 || drag.hit.has(i) || (tool === 8 && drag.hit.size)) return
  drag.hit.add(i)
  if (!drag.changed && s.status !== 'run') {
    prior.push(pack(s))
    if (prior.length > 18) prior.shift()
  }
  if (s.act(i, tool)) {
    drag.changed = true
    preview = null
    fx(tool === 8 ? 6 : tool)
    bursts.push({ i, t: nowTime, tool })
    if (s.cut) award(0)
    if (s.cut >= 10) award(1)
    if (s.fill) award(2)
    if (tool === 2) award(3)
    if (tool === 3) award(4)
    if (s.status === 'run') award(5)
    update()
  } else {
    if (!drag.changed && s.status !== 'run') prior.pop()
    if (drag.hit.size === 1)
      say(
        s.escort(i, tool)
          ? s.detour
            ? '已用过绕道，改用虹吸|Road used. Try Siphon'
            : '绕道需 8 土|Reroute needs 8 soil'
          : tool === 0 && s.delta[i] <= -3
            ? '已挖到底，可拓宽两侧|Cut limit. Widen the sides.'
            : s.cost(tool, i) > s.work
              ? '工数不足|Out of labor'
              : tool === 1 && !s.earth
                ? '土料不足，开渠得土|Dig to recover soil'
                : '保护区或工具不适用|Protected area or invalid tool',
      )
  }
}
function point(x, y) {
  let next = v.pick(x, y, tool)
  if (drag && !drag.pan && next >= 0) {
    if (cursor >= 0 && cursor !== next && tool !== 4) {
      let a = cursor % 64,
        b = (cursor / 64) | 0,
        c = next % 64,
        d = (next / 64) | 0
      while (a !== c || b !== d) {
        if (Math.abs(c - a) > Math.abs(d - b)) a += Math.sign(c - a)
        else b += Math.sign(d - b)
        place(idx(a, b))
      }
    } else place(next)
  }
  cursor = next
}
world.onpointerdown = (e) => {
  if (preview?.setting && e.button === 0) {
    dispatch(v.pick(e.clientX, e.clientY, tool))
    return
  }
  if (preview?.index && tool !== 5 && e.button === 0) {
    preview = null
    update()
    say('已回当前河床，再点施工|Live river. Tap again to build.')
    return
  }
  if (screen !== 'hud') return
  world.setPointerCapture(e.pointerId)
  gamepad = false
  cursor = -1
  if (e.pointerType === 'touch') {
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size === 2) {
      let [a, b] = touches.values()
      pinch = Math.hypot(a[0] - b[0], a[1] - b[1])
      drag = null
      return
    }
    if (touches.size > 2) return
  }
  drag = { pan: e.button !== 0 || tool === 5 || e.shiftKey, x: e.clientX, y: e.clientY, hit: new Set() }
  if (e.pointerType === 'touch' && !drag.pan) drag.pending = true
  else point(drag.x, drag.y)
}
world.onpointermove = (e) => {
  if (screen !== 'hud') return
  if (touches.has(e.pointerId)) {
    touches.set(e.pointerId, [e.clientX, e.clientY])
    if (touches.size >= 2) {
      let [a, b] = touches.values(),
        d = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (pinch > 0) v.move(0, 0, d / pinch)
      pinch = d
      return
    }
    if (drag?.pending) {
      point(drag.x, drag.y)
      drag.pending = false
    }
  }
  if (drag?.pan) {
    let x = drag.x - e.clientX,
      y = drag.y - e.clientY
    drag.x = e.clientX
    drag.y = e.clientY
    if (e.shiftKey) v.move(0, 0, 1, x * 0.008, y * 0.008)
    else v.move((x * 70) / innerWidth, (y * 83) / innerWidth)
  } else if (drag || e.pointerType !== 'touch') point(e.clientX, e.clientY)
}
world.onpointerup = world.onpointercancel = (e) => {
  if (e.type === 'pointerup' && drag?.pending && touches.size === 1) point(drag.x, drag.y)
  drag = null
  touches.delete(e.pointerId)
  pinch = 0
}
world.oncontextmenu = (e) => e.preventDefault()
world.onwheel = (e) => {
  if (screen === 'hud') v.move(0, 0, Math.exp(-0.0013 * e.deltaY))
}
onkeydown = (e) => {
  if (locked !== null) {
    let x = opt.keys.indexOf(e.code)
    if (x >= 0) opt.keys[x] = opt.keys[locked]
    opt.keys[locked] = e.code
    settings()
    screen = parent
    menu('options')
    return
  }
  if (screen !== 'hud') {
    if (e.code === 'Escape') $('back')?.click()
    return
  }
  if (
    e.target?.id === 'seek' &&
    ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.code)
  )
    return
  if (e.repeat) return
  e.preventDefault()
  let j = opt.keys.indexOf(e.code)
  if (j === 0) run()
  else if (j === 7) retry()
  else if (j > 0) select([0, 0, 1, 2, 3, 7, 6][j])
  else if (e.code === 'Escape') pause()
  else if (e.code === 'Digit5') select(4)
  else if (e.code === 'KeyG') select(8)
  else if (e.code === 'BracketLeft' && preview) {
    seek(preview.index - 1)
    $('seek').value = preview.index
  } else if (e.code === 'BracketRight' && preview) {
    seek(preview.index + 1)
    $('seek').value = preview.index
  } else if (e.code === 'Enter' && preview) action('follow')
  else if (e.code === 'KeyN') {
    if (!preview) test()
    action('nextStop')
  } else if (e.code === 'KeyV') visit()
  else if (e.code === 'KeyC') {
    v.reset()
    update()
  }
}
let held = []
function pad(dt) {
  let p = navigator.getGamepads?.()[0]
  if (!p) return
  let keys = p.buttons.map((a) => a.pressed),
    hit = (i) => keys[i] && !held[i],
    x = p.axes[0],
    y = p.axes[1]
  if (keys.some(Boolean) || Math.hypot(x, y) > 0.2) gamepad = true
  if (screen === 'hud' && gamepad) {
    px = clamp(px + (Math.abs(x) > 0.16 ? x : 0) * dt * 560, 0, innerWidth)
    py = clamp(py + (Math.abs(y) > 0.16 ? y : 0) * dt * 560, 0, innerHeight)
    if (hit(4) || hit(5))
      select(
        (tool + (hit(5) ? 1 : 5)) % 6 === 4 && !s.m.skill
          ? tool === 3
            ? 5
            : 3
          : (tool + (hit(5) ? 1 : 5)) % 6,
      )
    if (preview) {
      if (hit(14) || hit(15)) seek(preview.index + (hit(14) ? -1 : 1))
      if (hit(12)) action('nextStop')
      if (hit(13)) action('limit')
      if (hit(2)) action('follow')
      else if (hit(3) || hit(1)) test()
      else if (hit(9)) pause()
      else if (hit(0)) {
        if (!preview.setting) action('arrange')
        if (preview.setting) dispatch(v.pick(px, py, tool))
      } else if (hit(6) && s.events.length) action('drop' + s.events.findLastIndex((e) => e.tick > s.tick))
      cursor = v.pick(px, py, tool)
      held = keys
      return
    }
    if (hit(12) && s.mode === 4) select(8)
    if (hit(9) || hit(1)) pause()
    else if (hit(2)) run()
    else if (hit(3)) test()
    else if (hit(6)) select(6)
    else if (hit(7)) action('speed')
    else {
      if (hit(0)) drag = { hit: new Set(), pan: tool === 5 }
      if (!keys[0]) drag = null
      if (Math.abs(p.axes[3] || 0) > 0.18) v.move(0, 0, Math.exp(-dt * p.axes[3]))
      if (tool === 5 && keys[0]) v.move(x * dt * 25, y * dt * 25)
      point(px, py)
    }
  } else if (screen !== 'hud') {
    let a = Array.from(ui.querySelectorAll('button:enabled')),
      n = a.indexOf(document.activeElement)
    if (hit(12) || hit(14)) a[(n + a.length - 1) % a.length]?.focus()
    if (hit(13) || hit(15)) a[(n + 1) % a.length]?.focus()
    if (hit(0)) a[max0(n)]?.click()
    if (hit(1)) $('back')?.click()
  }
  held = keys
}
function max0(i) {
  return Math.max(0, i)
}
function dot(i, r, color) {
  let [x, y] = v.project(i, 0.08)
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 6.29)
  ctx.fillStyle = color
  ctx.fill()
}
let bursts = [],
  taken = []
function labels(survey = null) {
  ctx.clearRect(0, 0, overlay.width, overlay.height)
  for (let [name, i] of [
    ['village', s.town],
    ['field', s.pond],
  ]) {
    let [x, y] = v.project(i, name === 'village' ? 3.3 : 1)
    if (name === 'village' && v.visiting) {
      x = innerWidth * 0.5
      y = innerHeight * 0.24
    }
    if (name === 'village') {
      let margin = innerWidth < 680 ? (innerHeight < 500 ? 117 : 155) : innerHeight < 620 ? 83 : 115
      let old = y
      y = Math.max(y, margin)
      if (old < margin && old > -15) {
        ctx.beginPath()
        ctx.moveTo(x, old)
        ctx.lineTo(x, y)
        ctx.strokeStyle = '#ffeea8'
        ctx.lineWidth = 1.4
        ctx.stroke()
      }
      x = clamp(x, 66, innerWidth - 66)
    }
    $(name).style.left = x + 'px'
    $(name).style.top = y + 'px'
  }
  taken = []
  if (s.level || s.phase) {
    for (let el of [
      $('objective'),
      $('village'),
      $('verdict'),
      ui.querySelector('.control'),
      ui.querySelector('.ribbon'),
      ui.querySelector('.strap'),
    ]) {
      if (el && !el.hidden && el.getBoundingClientRect) taken.push(el.getBoundingClientRect())
    }
  }
  for (let e of s.events) if (e.tick > (survey || s).tick) dot(e.i, 6, '#ffd970')
  if (survey) {
    $('village').textContent = tr('预演 · 村 |Preview · Home ') + health(survey.hp)
    $('field').textContent = objective(survey)
    signals(survey, tr, pin, dot)
    cursorInfo(survey)
    return
  }
  if (s.mode === 4 && s.crew >= 0) {
    let [x, y] = v.project(s.crew)
    ctx.lineWidth = 2
    ctx.strokeStyle = '#ffd782'
    ctx.beginPath()
    for (let j = 0; j <= 64; j++) {
      let a = (j * Math.PI) / 32,
        X = Math.round((s.crew % 64) + 11 * Math.cos(a)),
        Y = Math.round((s.crew >> 6) + 11 * Math.sin(a))
      if (X < 0 || Y < 0 || X >= 64 || Y >= 36) {
        ctx.stroke()
        ctx.beginPath()
        continue
      }
      ctx.lineTo(...v.project(idx(X, Y)))
    }
    ctx.stroke()
    dot(s.crew, 7, '#ffdf79')
    if (s.dest >= 0) {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(...v.project(s.dest))
      ctx.stroke()
      dot(s.dest, 6, 'white')
    }
  }
  if (preview) {
    $('village').innerHTML = tr('守村 |Home ') + '<b>' + health(s.hp) + '</b>'
    $('field').textContent = objective(s)
  }
  if (preview)
    preview.flood.forEach((a, i) => {
      if (a > 0.13) dot(i, 2.45, '#9cffff')
    })
  if (s.level === 0 && s.phase === 2 && s.status === 'plan' && !preview) {
    if (!s.gate[idx(24, 22)] && s.wall[idx(24, 22)] < 0.1) dot(idx(24, 22), 5, '#ffc478')
  }
  if (!s.level && s.status === 'plan' && s.phase === 0 && !preview) {
    if (s.cut < 14) for (let j = 18; j <= 24; j++) dot(idx(24, j), 4, '#9dffff')
    else if (s.fill < 18) {
      for (let x = 38; x < 49; x++) dot(idx(x, 10), 3, '#fcdd9c')
      for (let y = 3; y < 10; y++) dot(idx(38, y), 3, '#fcdd9c')
    }
  }
  bursts = bursts.filter((b) => nowTime >= b.t && nowTime - b.t < 0.62).slice(-8)
  if (!opt.calm) {
    for (let b of bursts) {
      let u = (nowTime - b.t) / 0.62,
        [x, y] = v.project(b.i)
      ctx.globalAlpha = 1 - u
      for (let j = 0; j < 11; j++) {
        let a = j * 2.4
        ctx.fillStyle = b.tool === 0 ? '#ebbf8c' : b.tool === 1 ? '#cfad69' : '#d9ffff'
        ctx.fillRect(x + Math.cos(a) * u * 28, y + Math.sin(a) * u * 17 - 23 * Math.sin(u * 3.14), 3, 3)
      }
    }
    ctx.globalAlpha = 1
  }
  signals(s, tr, pin, dot)
  cursorInfo(s)
}
function pin(i, text, red = false) {
  let [x, y] = v.project(i, 0.45)
  ctx.font = 'bold ' + (innerWidth < 700 ? 11 : 15) + 'px system-ui'
  let w = ctx.measureText(text).width + 12
  let x0 = x,
    y0 = y
  if (s.level === 7 && red) y -= 44
  if (x < -4 || x > innerWidth + 4 || y < 0 || y > innerHeight + 4) return
  x = clamp(x, w / 2 + 3, innerWidth - w / 2 - 3)
  // Keep a leader to the tile if a nearby label or the ruler covers it.
  let options = [0, -26, 26, -52, 52, -78, 78, -104, 104, -130, 130]
  for (let dy of options) {
    if (y + dy < 30 || y + dy > innerHeight - 4) continue
    if (
      !taken.some(
        (b) =>
          x + w / 2 > b.left - 2 &&
          x - w / 2 < b.right + 2 &&
          y + dy - 26 < b.bottom + 2 &&
          y + dy - 4 > b.top - 2,
      )
    ) {
      y += dy
      break
    }
  }
  taken.push({ left: x - w / 2, right: x + w / 2, top: y - 26, bottom: y - 4 })
  if (x !== x0 || y !== y0) {
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x, y - 14)
    ctx.lineWidth = 1.3
    ctx.strokeStyle = red ? '#ffb46a' : '#bbfff4'
    ctx.stroke()
  }
  ctx.fillStyle = red ? (opt.safe ? '#964900' : '#a7321d') : '#182827'
  ctx.fillRect(x - w / 2, y - 26, w, 22)
  ctx.fillStyle = 'white'
  ctx.fillText(text, x - w / 2 + 6, y - 10)
  dot(i, 4, red ? '#ffa46d' : '#bff8fb')
}
function cursorInfo(s) {
  if (cursor >= 0 && tool !== 5) {
    let [x, y] = v.project(cursor, 0.14)
    ctx.strokeStyle = s.valid(cursor, tool) ? '#fff' : '#f3633d'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(x, y, 12, 9, 0, 0, 6.3)
    ctx.stroke()
    ctx.fillStyle = '#13100cdd'
    x = clamp(x, 0, innerWidth - 171)
    ctx.fillRect(x + 14, y - 12, 157, 24)
    ctx.font = '13px system-ui'
    ctx.fillStyle = '#fff'
    ctx.fillText(
      tr('列|X') +
        (cursor % 64) +
        '/' +
        (cursor >> 6) +
        '  ▲' +
        num(s.b[cursor]) +
        '  ≋' +
        s.w[cursor].toFixed(2),
      x + 18,
      y + 5,
    )
  }
  if (gamepad) {
    ctx.strokeStyle = 'white'
    ctx.strokeRect(px - 6, py - 6, 12, 12)
  }
}
function advance(dt) {
  if (screen !== 'hud' || s.status !== 'run') return
  simAcc += dt * speed
  let dirty = false
  while (simAcc >= 0.125 && s.status === 'run') {
    watch.remember(s)
    if (s.marks.some((m) => m.again === s.time)) say('冰凌复冻！|Ice jam returns!')
    let hp = s.hp,
      win = s.gain >= s.target,
      prev = s.order?.state,
      old = s.time
    let checked = s.inspections
    s.step()
    if (s.level === 1 && s.inspections !== checked) {
      fx(6)
      say(
        s.inspections === 1
          ? '撤离完成！开东口|Evacuated! Open east now'
          : '分洪完成，守住北堤|Storage met. Hold the levee',
      )
    }
    simAcc -= 0.125
    dirty = true
    for (const e of s.events)
      if (e.tick === s.tick) {
        say(
          e.ok
            ? '定时令已执行|Timed work done'
            : '定时令失效，检查工料和位置|Order lapsed. Check supplies and site.',
        )
        bursts.push({ i: e.i, t: nowTime, tool: e.k })
        fx(e.ok ? 6 : 4)
      }
    if (s.hp < hp && Math.ceil(hp / 10) !== Math.ceil(s.hp / 10)) {
      fx(4)
      bursts.push({ i: s.town, t: nowTime, tool: 3 })
    }
    if (!win && s.gain >= s.target) fx(6)
    if (s.level === 4 && s.stop === s.gain && s.docked !== s.stop) {
      s.docked = s.stop
      say('靠岸 · 用筑堤接货，或用拖船卸货|Docked. Bank to load or Tow to unload')
    }
    if (s.level === 2 && s.fishStart === old && old)
      say('鱼群来了，关两站 6 秒|Migration! Shut both for 6 s')
    if (s.level === 8 && s.marks.some((m) => m.load && m.at === s.time))
      say('驿队到了！用虹吸点驿站|Caravan in! Siphon at camp')
    if (s.level === 6 && s.quake && old === s.quake) {
      say('余震封坝！重新开口|Slide! Reopen the dam')
      fx(4)
      bursts.push({ i: s.marks[1].i, t: nowTime, tool: 1 })
    }
    if (s.level === 5 && s.phase >= 2 && old === 38) say('返盐！排浅再引深水|Brine! Drain then refill')
    if (s.jam?.at === old) say('航道淤堵，检查吃水|Check the shoal ahead')
    if (s.level === 5 && s.phase >= 3 && s.wave[0] - 12 === old)
      say('涌泉停机，重新排水|Spring burst. Restart drainage')
    if (s.level === 2 && s.marks.some((m) => m.lost && !m.warned)) {
      s.marks.forEach((m) => {
        if (m.lost) m.warned = true
      })
      say('水仓满溢，可在菜单回溯|Overflow. Rewind in Menu')
    }
    if (s.order?.state !== prev)
      say(s.order.state > 0 ? '河令已兑付|Order paid' : '未赶上河令期限|Order expired')
    for (let m of s.marks)
      if ((m.at === old && m.at > 0) || m.after === old) {
        if (m.after === old) say('堤顶滑塌，快补缺口！|Crest lost. Repair the gap!')
        if (!s.level) say('滑坡过了，查水路！|Slide passed. Check the cut!')
        fx(4)
        bursts.push({ i: m.i, t: nowTime, tool: 2 })
      }
  }
  if (s.status === 'lose' || s.status === 'win') {
    rain(0)
    result()
    return
  }
  if (dirty) {
    update()
    rain(s.flow(s.time))
    if (s.tick % 80 === 0) persist()
  }
}
function size() {
  overlay.width = innerWidth
  overlay.height = innerHeight
  v.size()
  px = innerWidth / 2
  py = innerHeight / 2
}
function paint(t, dt) {
  const survey = preview?.index ? preview.frames[preview.index] : null
  v.draw(t, dt, survey || s)
  if (screen === 'hud') labels(survey)
}
function frame(now) {
  let dt = clamp((now - prev) / 1000, 0, 0.18)
  prev = now
  nowTime += dt
  frameCount++
  pad(dt)
  if (!params.has('capture')) advance(dt)
  paint(nowTime, dt)
  requestAnimationFrame(frame)
}
onresize = size
onpagehide = persist
settings()
title()
size()
begin = performance.now()
requestAnimationFrame(frame)
window.game = {
  ready: true,
  get s() {
    return s
  },
  get screen() {
    return screen
  },
  info() {
    return [(frameCount * 1000) / (prev - begin), s.status, s.time, s.hp, s.gain]
  },
  project: (i) => v.project(i),
  ...(params.has('test')
    ? {
        load,
        advance,
        action,
        v,
        select,
        run,
        update,
        seek,
        render(t) {
          nowTime = t
          paint(t, 0.125)
        },
        dispatch,
        place(i) {
          drag = { hit: new Set() }
          place(i)
          drag = null
        },
        demo() {
          for (let y = 18; y <= 24; y++) for (let j = 0; j < 2; j++) this.place(24 + y * 64)
          run()
          advance(26)
        },
      }
    : {}),
}
