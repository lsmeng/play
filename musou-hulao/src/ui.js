import { counters } from './turns.js'
import { styles, signature, names, trials } from './formations.js'
import { tells, advice, technique } from './duel.js'
import { rank, price, forge, checkpoint, dispatch, award, seals } from './rewards.js'
import { volumes, disciplines, specials } from './chronicle.js'
import { journal, kits, bindings, defaultStats, medals, lesson, shorten } from './journal.js'
let slot = 0,
  view = '',
  rebind = -1,
  pad = false,
  lastButtons = [],
  campaign = null
try {
  slot = Number(localStorage.riftSlot) || 0
} catch {}
const storageKey = (i) => (i ? 'riftBook' + i : 'riftBook')
import { radar } from './radar.js'
import { titles, routes } from './orders.js'
import { heroes, stages, arms, dist, clamp } from './game.js'
const $ = (id) => document.getElementById(id),
  Q = new URLSearchParams(location.search)
const saved = (i = slot) => {
  try {
    const old = JSON.parse(localStorage[storageKey(i)])
    if (old.edition === 4) return old
    return {
      ...old,
      legacy: old.seals || [],
      seals: [],
      page: 0,
      pages: {},
      honors: {},
      trail: {},
      edition: 4,
    }
  } catch {
    return null
  }
}
const loadBook = () => ({
  edition: 4,
  legacy: [],
  roll: {},
  times: {},
  branches: {},
  xp: 0,
  gold: 0,
  skills: [0, 0, 0],
  stars: [0, 0, 0, 0, 0, 0],
  lang: 0,
  sound: true,
  map: 0,
  hero: 0,
  weapon: 0,
  hard: false,
  rush: false,
  honors: {},
  pages: {},
  kit: 0,
  quality: 0,
  volume: 0.8,
  sub: 0,
  color: false,
  steady: false,
  keys: [...bindings],
  art: 0,
  seals: [],
  stats: defaultStats(),
  trail: {},
  page: 0,
  ...saved(),
})
export const book = loadBook()
while (book.stars.length < stages.length) book.stars.push(0)
export const activeCampaign = () => campaign

if (Q.has('en')) book.lang = 1
const L = (c, e) => (book.lang ? e : c),
  name = (a) => a[book.lang]
const save = () => {
  try {
    localStorage.riftSlot = slot
    localStorage[storageKey(slot)] = JSON.stringify(book)
  } catch {}
}
const key = {},
  press = {},
  touch = matchMedia('(pointer:coarse)').matches || Q.has('touch')
let mode = 'menu',
  padX = 0,
  padZ = 0,
  preview = 0,
  scouting = false,
  pop = [],
  score = 0,
  clock = 0,
  banner = 0,
  camDrag = 0,
  app
export const level = () => rank(book)
export const current = () => mode
export const scout = () => scouting
export function yaw() {
  return preview
}
const healthyFinish = (g) => g.p.hp >= g.p.max * 0.6
export function win(g) {
  mode = g.end
  if (g.campaign && mode === 'win') {
    const key = g.map * 6 + g.campaign.leg
    const clean = g.campaign.fullRun
    const signs = clean ? (healthyFinish(g) ? 1 : 0) | (g.countered ? 2 : 0) | (!g.used ? 4 : 0) : 0
    g.insignia = signs
    book.honors[key] = (book.honors[key] || 0) | signs
  }
  score = award(book, g)
  save()
  paint()
}
const button = (id, label, tip = '', c = '') =>
  '<button type="button" data-do="' +
  id +
  '" class="' +
  c +
  '" ' +
  (tip ? 'data-tip="' + tip + '"' : '') +
  '>' +
  label +
  '</button>'
const cost = () => price(book)
const counterHint = (g) =>
  g.map === 4 && g.campaign.leg === 1
    ? ['靠弩台重击，反射连弩', 'Heavy strike at the battery to return fire']
    : counters[g.map]
const tips = () => {
  const keys = pad
    ? L(
        '左杆移动　X 斩　Y 破　B 绝　A 闪　RB 马',
        'LS Move　X Light　Y Heavy　B Burst　A Evade　RB Ride',
      )
    : L(
        '移动 WASD　拖动视角　轻击 J　重击 K　绝技 L　闪避 空格　骑乘 H',
        'WASD Move　Drag camera　J Light　K Heavy　L Burst　Space Evade　H Ride',
      ).replace(/WASD|Space|空格|[JKLHQ]\b/g, (m) =>
        m === 'WASD'
          ? [0, 2, 1, 3].map((i) => shorten(book.keys[i])).join('')
          : shorten(book.keys[{ J: 4, K: 5, L: 6, H: 8, Q: 9 }[m] ?? 7]),
      )
  if (mode !== 'menu' && app.game?.campaign?.leg === 1) return keys
  const order = pad ? 'LB' : shorten(book.keys[9])
  return keys + (pad ? L('　LB 调兵', '　LB Order') : L('　调兵 ' + order, '　' + order + ' Order'))
}
const help = () =>
  L(
    '连按轻击后接重击，依次派生突刺、回旋、震地。战役中原地发令列盾，移动发令突阵。敌刃闪亮时闪身可回势。',
    'Follow 1–3 light strikes with a heavy for a lunge, spin or quake. In story mode, signal standing to screen or moving to charge. Evade on the blade flash to gain energy.',
  )
const settings = () =>
  '<nav>' +
  (mode === 'menu'
    ? button('slots', L('军籍 ', 'Slot ') + (slot + 1)) +
      button('medals', L('勋册', 'Honors')) +
      button('credits', L('制作', 'Credits'))
    : '') +
  button('settings', L('设置', 'Options')) +
  button(
    'sound',
    Q.has('mute') ? L('静音', 'Muted') : book.sound ? L('音 开', 'Audio on') : L('音 关', 'Audio off'),
  ) +
  button('lang', L('EN', '中文')) +
  '</nav>'
const stepper = (id, text, tip) =>
  '<div class="pick">' +
  button(id + '-', '‹') +
  button(id + '+', text, tip, 'choice') +
  button(id + '+', '›') +
  '</div>'
function paint() {
  const { map, hero, weapon: w, lang, skills, hard, gold } = book,
    h = heroes[hero],
    s = stages[map],
    g = app.game
  document.documentElement.lang = lang ? 'en' : 'zh'
  document.body.className = mode + (touch ? ' touch' : '')
  document.title = L('裂阵 · 十战', 'Riven Ranks')
  for (let k of Object.keys(key)) delete key[k]
  for (let k of Object.keys(press)) delete press[k]
  padX = padZ = 0
  pop = []
  banner = 0
  const head = '<div class="script">' + L('十 战 兵 书', 'CHRONICLES OF HAN') + '</div>'
  const ui = $('ui')
  document.body.classList.toggle('assist', book.color)
  document.body.style.setProperty('--scale', [1, 1.2, 1.4][book.sub])
  if (view) {
    ui.innerHTML = journal(book, view, button, L, name, slot, saved, rebind)
    return
  }
  if (mode === 'menu') {
    ui.innerHTML =
      settings() +
      '<main>' +
      head +
      '<h1>' +
      L('裂阵', 'Riven Ranks') +
      '</h1><div class="line"><span>' +
      (scouting ? L('我方出阵', 'YOUR OFFICER') : L('点　将', 'OFFICERS')) +
      '</span><span>' +
      L('军阶 ', 'LV ') +
      level() +
      '　' +
      L('功勋 ', 'Merit ') +
      gold +
      '</span></div><section>' +
      heroes
        .map((v, i) =>
          button('hero' + i, name(v), name(arms[v[4]]) + ' · ' + v[lang + 2], i === hero ? 'sel' : ''),
        )
        .join('') +
      '</section>' +
      '<div class="row"><label>' +
      L('战 场', 'Field') +
      '</label>' +
      stepper(
        'map',
        name(s) + (book.stars[map] ? '　' + (book.stars[map] === 2 ? '◆◆' : '◆') : ''),
        routes[map].map((k) => name(titles[k])).join(' / ') + ' / ' + s[2 + lang],
      ) +
      button(
        'hard',
        book.rush ? L('连斗', 'Gauntlet') : hard ? L('死战', 'Veteran') : L('常战', 'Normal'),
        L(
          '死战基础战分翻倍，功勋为战分的四分之一，向上取整 · 连斗限时连战三将',
          'Veteran doubles base score, merit = score / 4 rounded up · Gauntlet pits you against 3 bosses',
        ),
      ) +
      '</div>' +
      '<div class="row"><label>' +
      L('兵 装', 'Arms') +
      '</label>' +
      stepper(
        'arm',
        name(arms[w]) + ' +' + skills[w],
        L('枪快、刀广、戟重', 'Fast lance, wide blade, heavy halberd'),
      ) +
      button(
        'forge',
        skills[w] === 5 ? L('精炼', 'Max') : L('锻造 ', 'Forge ') + cost(),
        L('每级增加基础伤害 11%', 'Each tier adds 11% of base damage'),
      ) +
      '</div>' +
      '<div class="orders"><span>' +
      (book.rush
        ? L(
            '连战三将　初始80秒，转势回时，受伤减时',
            '3 duels · 80s start, shifts add time, hits cost time',
          )
        : routes[map].map((k) => name(titles[k])).join('　/　')) +
      '</span>' +
      button(
        'scout',
        scouting ? L('返回点将', 'Officers') : L('察敌　', 'Scout ') + s[2 + lang],
        L('察看守将与战法', 'Inspect the general'),
        scouting ? 'inspected' : '',
      ) +
      '</div>' +
      '<div class="sortie">' +
      button('story', L('十战 · 出征', 'Campaign') + (touch ? '' : ' <small>↵</small>'), '', 'cta') +
      button('go', scouting ? name(h) + L('　出阵', '  ·  Sortie') : L('快战', 'Skirmish'), '', 'quick') +
      '</div>' +
      '<div class="guide">' +
      (touch ? L('拖动武将转身 · 横屏体验更佳', 'Drag to rotate · Best in landscape') : tips()) +
      '</div></main>' +
      '<aside>' +
      (scouting ? '<b>' + L('敌方守将', 'ENEMY OFFICER') + '</b>' : '') +
      '<em>' +
      (scouting ? s[2 + lang] : name(h)) +
      '</em><span>' +
      (scouting ? name(tells[map]) : name(styles[hero])) +
      '</span></aside><div id="note"></div>'
  } else if (mode === 'fight') {
    ui.innerHTML =
      '<div id="hurt"></div>' +
      (g.campaign ? '<button id="signal" data-hold="KeyQ"></button>' : '') +
      '<div id="tutor"></div><div id="award"></div><div id="life"><div><b>' +
      name(h) +
      '</b><span id="health"></span></div><div class="bar"><i id="hp"></i></div><div class="bar energy"><i id="chi"></i></div><span id="burst"></span></div>' +
      '<div id="enemy"><b>' +
      s[lang + 2] +
      '</b><div class="bar"><i id="boss"></i></div></div>' +
      '<div id="map"><canvas id="radar" width="336" height="336"></canvas><label>' +
      name(s) +
      '</label></div>' +
      button('pause', 'Ⅱ', '', 'pause') +
      '<div id="task"><span id="goal"></span><br><span id="army"></span></div><div id="ko"><strong id="count"></strong>' +
      L('斩', 'KO') +
      '</div>' +
      '<div id="combo"></div><div id="calls"></div><div id="target"></div><div id="notice"></div><div id="feed"></div><div id="guide">' +
      tips().replace(/WASD|Space|空格|[JKLHQ]\b/g, '<kbd>$&</kbd>') +
      '</div>' +
      (touch
        ? '<div id="pad"><i></i></div><div id="acts">' +
          [
            ['KeyJ', '斩', 'Cut'],
            ['KeyK', '破', 'Smash'],
            ['KeyL', '绝', 'Burst'],
            ['Space', '闪', 'Dash'],
            ['KeyH', '马', 'Ride'],
          ]
            .map((v) => '<button data-hold="' + v[0] + '">' + v[1 + lang] + '</button>')
            .join('') +
          '</div>'
        : '')
  } else {
    const pause = mode === 'pause'
    ui.innerHTML =
      settings() +
      '<article>' +
      head +
      '<h2>' +
      (pause ? L('休战', 'Paused') : mode === 'win' ? L('大捷', 'Victory') : L('兵败', 'Defeat')) +
      '</h2><h3>' +
      name(s) +
      (g.campaign ? '　' + name(volumes[map].legs[g.campaign.leg].title) : '') +
      '　/　' +
      name(h) +
      '</h3><p>' +
      (pause
        ? (g.campaign
            ? name(g.posts[0]?.title || (g.turn && !g.turn.done ? counterHint(g) : volumes[g.map].title)) +
              '<br>' +
              L(
                '军心归零则败，杀敌、完成军令可回升。',
                'Kills and orders restore morale. Zero means defeat.',
              ) +
              '<br>' +
              lesson(g, book, touch, pad) +
              '<br>' +
              (g.campaign.leg === 1
                ? L('孤胆　无亲兵，识破回满势', 'Solo · Perfect evades refill burst')
                : g.command?.left > 0
                  ? g.command.advance
                    ? L('突阵', 'Push')
                    : g.cover
                      ? L('盾护', 'Guard')
                      : L('集结', 'Form')
                  : L('调兵', 'Order')) +
              (g.campaign.leg === 1
                ? ''
                : L('　军心满 20 可用，耗 8，反冲免费', '　Need 20, spend 8. Sally is free'))
            : help()) +
          '<br><br>' +
          (touch ? L('左侧移动 · 右侧拖动转向', 'Left to move · Drag right to aim') : tips())
        : L('斩获 ', 'Kills ') +
          g.ko +
          '　' +
          L('最高连击 ', 'Best chain ') +
          g.best +
          '　' +
          Math.round(g.time) +
          's<br>' +
          L('阅历 ', 'XP ') +
          '+' +
          score +
          '　' +
          L('功勋 ', 'Merit ') +
          '+' +
          Math.ceil(score / 4) +
          '　' +
          L('军阶 ', 'Lv ') +
          level() +
          (g.failure ? '<br>' + name(titles[g.failure]) + L('失败', ' failed') : '') +
          (g.campaign && mode === 'win'
            ? '<br>' +
              (g.firstClear ? L('收录军简　', 'Dispatch earned　') : L('再捷　', 'Cleared again　')) +
              name(volumes[map].legs[g.campaign.leg].title) +
              (g.firstClear
                ? '<br>◆ ' +
                  name(seals[g.campaign.leg]) +
                  '　' +
                  (g.legacyBonus ? L('已承袭', 'Inherited') : seals[g.campaign.leg][book.lang + 2])
                : '') +
              (g.newBest ? L('　新纪录', '　New best') : '') +
              (g.unlock
                ? '<br>' +
                  L('将谱进阶　', 'Mastery　') +
                  {
                    3: L('初始势 +10', '+10 energy'),
                    6: L('号令冷却 −2 秒', 'Orders −2s'),
                    10: L('军令恢复 +15', 'Order healing +15'),
                  }[g.mastered]
                : '') +
              (g.insignia
                ? '<br>' +
                  L('战勋　', 'Honors　') +
                  [
                    g.insignia & 1 && L('余勇', 'Vitality'),
                    g.insignia & 2 && L('逆转', 'Reversal'),
                    g.insignia & 4 && L('藏锋', 'Restraint'),
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : '') +
              (map === 9 && g.campaign.leg === 0
                ? '<br>' +
                  L(
                    '众人把最后一笔写在简上，放行百姓。城门大开，军书从此再无署名。',
                    'Together we finish the order. The gates open. No lord owns the seal.',
                  )
                : '')
            : '') +
          (g.campaign && mode === 'lose'
            ? '<br>' +
              L('从本令重来', 'Retry from this order') +
              (g.morale <= 0 && g.campaign.leg !== 1
                ? L('　慎用发令', ' · Save morale')
                : g.campaign.leg === 1
                  ? L('　识破可蓄满势', ' · Evade to refill burst')
                  : L('　可试铁衣与医队', ' · Try Iron coat and Medics'))
            : '')) +
      '</p>' +
      button(
        pause ? 'pause' : g.campaign ? (mode === 'win' ? 'continue' : 'march') : 'go',
        pause
          ? L('继续', 'Resume')
          : g.campaign && mode === 'win'
            ? L('收简进军', 'Continue')
            : L('再战', 'Retry'),
        '',
        'cta',
      ) +
      (g.campaign && mode === 'win' && map === 9
        ? button('record' + g.hero, L('查看将谱', 'Officer record'))
        : '') +
      (g.campaign && mode === 'lose' ? button('revise', L('调整兵法再战', 'Change tactics')) : '') +
      button('menu', L('返回点将', 'Officers')) +
      (mode === 'win' && !g.campaign ? button('next', L('下一战', 'Next battle')) : '') +
      '</article>'
  }
}
function toggle() {
  if (!app.game.end && (mode === 'fight' || mode === 'pause')) {
    mode = mode === 'pause' ? 'fight' : 'pause'
    paint()
  }
}
function action(a) {
  if (!a) return
  app.sound.start()
  if (['settings', 'credits', 'slots', 'medals', 'story'].includes(a)) {
    if (a === 'story' && !volumes[book.map]) book.map = 0
    view = a
  }
  if (/^record[0-5]$/.test(a)) {
    view = a
    mode = 'menu'
    campaign = null
    scouting = false
  }
  if (/^deploy[0-5]-[0-9]{1,2}$/.test(a)) {
    const [officer, k] = a.slice(6).split('-').map(Number)
    if (book.hero !== officer) book.weapon = heroes[officer][4]
    book.hero = officer
    book.map = Math.floor(k / 6)
    book.page = book.pages[book.map] = k % 6
    view = 'story'
  }
  if (a === 'revise') {
    mode = 'menu'
    campaign = null
    view = 'story'
  }
  if (a === 'back') {
    view = ''
    rebind = -1
  }
  if (a.startsWith('field')) {
    book.map = +a.slice(5)
    book.page = book.pages[book.map] || 0
  }
  if (a.startsWith('leg')) book.pages[book.map] = book.page = +a.slice(3)
  if (a === 'level') {
    book.hard = !book.hard
    book.rush = false
  }
  if (a === 'kit') book.kit = (book.kit + 1) % 3
  if (a === 'art') book.art = (book.art + 1) % Math.min(disciplines.length, 2 + book.seals.length)
  if (a === 'quality') book.quality = (book.quality + 1) % 4
  if (a === 'volume') {
    book.volume = ((Math.round(book.volume * 10) + 2) % 12) / 10
    book.sound = !!book.volume
  }
  if (a === 'sub') book.sub = (book.sub + 1) % 3
  if (a === 'color') book.color = !book.color
  if (a === 'shake') book.steady = !book.steady
  if (a.startsWith('bind')) rebind = +a.slice(4)
  if (a === 'resetKeys') {
    book.keys = [...bindings]
    rebind = -1
  }
  if (/^slot[0-2]$/.test(a)) {
    slot = +a.slice(-1)
    Object.assign(book, loadBook())
    while (book.stars.length < stages.length) book.stars.push(0)
    view = ''
    scouting = false
  }
  if (a === 'continue') {
    book.map = (book.map + 1) % volumes.length
    book.pages[book.map] = book.page
    mode = 'menu'
    view = 'story'
    campaign = null
  }
  if (a === 'march') {
    view = ''
    scouting = false
    book.rush = false
    campaign = dispatch(book)
    campaign.fullRun = campaign.index === 0
    a = 'go'
  } else if (['menu', 'go', 'next'].includes(a)) campaign = null
  if (a === 'pause') {
    toggle()
    return
  }
  if (a === 'sound') {
    if (!Q.has('mute')) book.sound = !book.sound
  }
  if (a === 'lang') book.lang = 1 - book.lang
  if (a === 'menu') mode = 'menu'
  if (a === 'hard') {
    const prev = book.hard
    book.hard = !book.hard && !book.rush
    book.rush = prev
  }
  if (a === 'scout') {
    scouting = !scouting
    preview = 0
  }
  if (['go', 'next', 'menu', 'forge'].includes(a) || a.startsWith('arm') || a.startsWith('hero'))
    scouting = false
  if (a.startsWith('hero')) {
    book.hero = +a.slice(-1)
    book.weapon = heroes[book.hero][4]
    preview = 0
  }
  if (a.startsWith('map')) book.map = (book.map + (a.endsWith('+') ? 1 : stages.length - 1)) % stages.length
  if (a.startsWith('map')) book.page = book.pages[book.map] || 0
  if (a.startsWith('arm')) book.weapon = (book.weapon + (a.endsWith('+') ? 1 : 2)) % 3
  if (a === 'forge') {
    if (book.skills[book.weapon] === 5 || book.gold < cost()) {
      $('note').textContent =
        book.skills[book.weapon] === 5
          ? L('已达上限', 'Fully forged')
          : L('功勋不足，出阵积功', 'Earn merit in battle first')
      $('note').animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], 1800)
      return
    }
    forge(book)
  }
  if (a === 'next') {
    book.map = (book.map + 1) % stages.length
    book.page = book.pages[book.map] || 0
  }
  if (a === 'go' || a === 'next') {
    mode = 'fight'
    clock = 0
    app.start()
    app.sound.play('post')
  } else if (mode === 'menu') app.setup()
  save()
  paint()
  app.sound.play('ui')
}
export function init(G) {
  app = G
  paint()
  const down = (k) => {
    if (!key[k]) press[k] = true
    key[k] = true
  }
  onkeydown = (e) => {
    if (e.repeat) return
    if (rebind >= 0) {
      e.preventDefault()
      if (/^(Key.|Digit.|Space|ShiftLeft|ShiftRight)$/.test(e.code)) {
        const old = book.keys.indexOf(e.code)
        if (old !== -1) book.keys[old] = book.keys[rebind]
        book.keys[rebind] = e.code
        save()
      }
      rebind = -1
      paint()
      return
    }
    if (view && e.code === 'Escape') {
      action(view.startsWith('record') ? 'medals' : 'back')
      return
    }
    if (view && e.code === 'Enter') {
      e.preventDefault()
      if (document.activeElement?.dataset.do) document.activeElement.click()
      else if (view === 'story') action('march')
      return
    }
    if (view) return
    if (e.code === 'Escape') {
      toggle()
      return
    }
    if (e.code === 'Enter' && mode !== 'fight') {
      e.preventDefault()
      action(
        mode === 'pause'
          ? 'pause'
          : mode === 'menu'
            ? 'story'
            : campaign
              ? mode === 'win'
                ? 'continue'
                : 'march'
              : 'go',
      )
      return
    }
    if (mode === 'menu' && e.code.startsWith('Digit') && +e.key > 0 && +e.key < 7)
      action('hero' + (+e.key - 1))
    if (mode === 'fight') {
      e.preventDefault()
      down(bindings[book.keys.indexOf(e.code)] || (!bindings.includes(e.code) ? e.code : ''))
    }
  }
  onkeyup = (e) => (key[bindings[book.keys.indexOf(e.code)] || e.code] = false)
  onblur = () => {
    if (mode === 'fight') toggle()
  }
  oncontextmenu = (e) => e.preventDefault()
  document.addEventListener('click', (e) => action(e.target.closest('[data-do]')?.dataset.do))
  app.controller = () => {
    const gp = Array.from(navigator.getGamepads?.() || []).find(Boolean)
    if (!gp) {
      if (pad) {
        pad = false
        padX = padZ = 0
        lastButtons = []
        for (const k of bindings) key[k] = false
      }
      return
    }
    pad = true
    const buttons = gp.buttons.map((b) => b.pressed)
    const edge = (n) => buttons[n] && !lastButtons[n]
    if (mode === 'fight') {
      const axis = (i) => (Math.abs(gp.axes[i]) > 0.19 ? gp.axes[i] : 0)
      padX = axis(0)
      padZ = -axis(1)
      if (axis(2)) {
        app.game.p.yaw += axis(2) * 0.058
        camDrag = 1.45
      }
      ;['Space', 'KeyL', 'KeyJ', 'KeyK', 'KeyQ', 'KeyH'].forEach((k, i) => {
        if (k) {
          if (edge(i)) down(k)
          else key[k] = !!buttons[i]
        }
      })
      if (edge(9)) toggle()
    } else {
      const list = [...document.querySelectorAll('button')].filter((x) => x.offsetWidth)
      const pos = list.indexOf(document.activeElement)
      const step = edge(12) || edge(14) ? -1 : edge(13) || edge(15) ? 1 : 0
      if (step) list[(pos + step + list.length) % list.length]?.focus()
      if (edge(0))
        pos >= 0
          ? list[pos].click()
          : action(
              view
                ? view === 'story'
                  ? 'march'
                  : 'back'
                : mode === 'menu'
                  ? 'story'
                  : mode === 'pause'
                    ? 'pause'
                    : campaign
                      ? mode === 'win'
                        ? 'continue'
                        : 'march'
                      : 'go',
            )
      if (edge(1) || edge(9)) action(view ? 'back' : mode === 'pause' ? 'pause' : 'menu')
    }
    lastButtons = buttons
  }
  const active = new Map()
  onpointerdown = (e) => {
    const b = e.target.closest('button'),
      k = b?.dataset.hold
    if (b && !k) return
    const pad = mode === 'fight' && e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.42
    const hit =
      k ||
      (mode === 'fight' && e.pointerType === 'mouse'
        ? e.button === 2
          ? 'KeyK'
          : e.button === 0
            ? 'KeyJ'
            : null
        : null)
    active.set(e.pointerId, { x: e.clientX, y: e.clientY, pad, hit })
    e.target.setPointerCapture(e.pointerId)
    if (hit) down(hit)
    if (pad) {
      $('pad').style.left = e.clientX + 'px'
      $('pad').style.top = e.clientY + 'px'
    }
  }
  onpointermove = (e) => {
    const m = active.get(e.pointerId)
    if (!m) return
    if (m.pad && $('pad')) {
      let x = e.clientX - m.x,
        y = m.y - e.clientY,
        d = Math.max(34, Math.hypot(x, y))
      padX = x / d
      padZ = y / d
      $('pad').firstChild.style.transform = 'translate(' + padX * 29 + 'px,' + -padZ * 29 + 'px)'
    } else if (!e.target.dataset.hold) {
      const dx = e.clientX - m.x
      m.x = e.clientX
      if (mode === 'menu') preview += dx * 0.009
      if (mode === 'fight' && dx) {
        app.game.p.yaw += dx * 0.006
        camDrag = 1.45
      }
    }
  }
  onpointercancel = onpointerup = (e) => {
    const m = active.get(e.pointerId)
    if (!m) return
    active.delete(e.pointerId)
    if (m.hit) key[m.hit] = false
    if (m.pad) {
      padX = padZ = 0
      if ($('pad')) $('pad').firstChild.style.transform = 'none'
    }
  }
}
export function input(g) {
  const k = (c) => +!!key[c]
  const i = {
    x: k('KeyD') - k('KeyA') + padX,
    z: k('KeyW') - k('KeyS') + padZ,
    light: key.KeyJ || press.KeyJ,
    heavy: key.KeyK || press.KeyK,
    dodge: press.Space,
    mount: press.KeyH,
    ult: press.KeyL,
    signal: press.KeyQ,
  }
  if (g.freeze <= 0) for (let c in press) press[c] = false
  if (k('ArrowLeft') || k('ArrowRight')) {
    g.p.yaw += 0.045 * (k('ArrowRight') - k('ArrowLeft'))
    camDrag = 1.45
  }
  return i
}
export function auto(g, dt) {
  camDrag -= dt
  if (g.campaign && g.phase < 2 && camDrag < 0) {
    const p = g.p,
      f = g.posts[0],
      angle = Math.atan2(f.x - p.x, p.z - f.z) - p.yaw
    if (f.helm || f.aiming || f.hide || f.water || f.drifters || f.riders) return
    if (dist(p, f) > 10) p.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, dt * 2.4)
    return
  }
  if (g.phase < 2 && camDrag < 0 && g.p.ride && g.p.move > 0) {
    const target = g.posts[g.phase],
      p = g.p
    const a = Math.atan2(target.x - p.x, p.z - target.z) - p.yaw
    if (dist(p, target) > 11 && Math.cos(a) > 0.36) p.yaw += Math.sin(a) * Math.min(0.034, dt * 0.75)
  }
  if (g.phase === 2 && camDrag < 0) {
    const p = g.p,
      d = Math.atan2(g.boss.x - p.x, p.z - g.boss.z) - p.yaw
    p.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4.5)
  }
}
export function hud(g, dt, events, project) {
  const { p, boss: b, phase: h, posts } = g,
    f = posts[h] || b,
    d = dist(p, f),
    bar = (id, k) => ($(id).style.transform = 'scaleX(' + k + ')')
  clock += dt
  banner -= dt
  $('health').textContent = p.hp + ' / ' + p.max
  bar('hp', p.hp / p.max)
  bar('chi', p.energy * 0.01)
  bar('boss', b.hp / b.max)
  $('enemy').hidden = !b.live
  $('enemy').firstChild.textContent =
    stages[g.enemy][book.lang + 2] +
    (b.stance ? (b.stance === 1 ? L('　疾攻', '　Flurry') : L('　背水', '　Last stand')) : '')
  if (f.kind === 'hunt' && f.waves && f.squad.length) {
    $('enemy').hidden = false
    $('enemy').firstChild.textContent = L('帐前亲卫　', 'Bodyguards ') + f.waves + '/3'
    bar('boss', f.squad.reduce((n, m) => n + Math.max(0, m.hp), 0) / (460 * f.squad.length))
  }
  const stored = f.aiming || f.helm
  const burstReady = !stored && p.energy >= 100
  $('burst').textContent =
    (stored
      ? L('势暂存 ', 'Stored energy ') + Math.floor(p.energy) + '%'
      : p.energy >= 100
        ? L('绝技就绪 ', 'Burst ready ') + (touch ? '' : '[' + (pad ? 'B' : shorten(book.keys[6])) + ']')
        : L('势 ', 'Energy ') + Math.floor(p.energy) + '%') + (p.ride ? L('　骑乘', '  Mounted') : '')
  const trait = signature(g, book.lang)
  if (trait && !touch) $('burst').textContent += '　' + trait
  $('burst').className = burstReady ? 'ready' : ''
  $('task').classList.toggle('snow', g.map === 8)
  $('enemy').classList.toggle('exposed', b.stun > 0)
  if (b.live) {
    const tell = b.wind > 0 ? name(technique(g)) : ''
    if (tell) $('enemy').firstChild.textContent += '　' + tell
  }
  $('goal').className = b.live ? 'duel' : f.limit && f.timeLeft < 8 ? 'urgent' : ''
  $('goal').textContent =
    h === 2
      ? L('单挑 · ', 'Duel · ') + stages[g.enemy][book.lang + 2]
      : name(f.title || titles[f.kind]) +
        (f.count ? ' ' + (f.stage + 1) + '/' + f.count : f.waves ? ' ' + f.waves : '') +
        '　' +
        (['chase', 'hunt', 'rout'].includes(f.kind) || (f.kind === 'ambush' && f.triggered)
          ? (f.kills || 0) + '/' + (f.need || 0)
          : d > 7.5
            ? Math.round(d) + ' m'
            : f.structure
              ? Math.ceil((f.structure.hp * 100) / f.structure.max) + '%'
              : f.kind === 'hold'
                ? Math.floor(f.progress * 100) + '%'
                : Math.floor(f.progress * 100) + '%') +
        (f.limit ? '　' + Math.ceil(f.timeLeft) + 's' : '')
  $('army').textContent = g.rush
    ? L('连斗 ', 'Gauntlet ') + (g.round + 1) + '/3　' + Math.ceil(g.morale * 0.8) + ' s'
    : L('军心 ', 'Morale ') + Math.ceil(g.morale) + '　' + L('军令 ', 'Orders ') + h + '/2'
  const c = g.campaign,
    s = book.stats
  s.kills += g.ko - (g.oldKO || 0)
  g.oldKO = g.ko
  s.best = Math.max(s.best, g.best)
  for (const e of events) {
    if (['perfect', 'break', 'ult', 'horse'].includes(e.type)) s[e.type]++
    if (e.type === 'perfect') g.parries = (g.parries || 0) + 1
    if (e.type === 'guard') g.guardUntil = clock + 1.65
    if (e.type === 'post' && c) {
      checkpoint(book, g)
      save()
    }
  }
  if (c) {
    if (!b.live && f.hp !== undefined)
      $('goal').textContent +=
        (f.helm ? L('　舟 ', ' Raft ') : L('　车 ', ' Cart ')) + Math.max(0, Math.ceil(f.hp)) + '%'

    if (f.hide) $('goal').textContent = name(f.title) + '　' + Math.ceil(f.timeLeft) + 's'
    if (f.status) $('goal').textContent += '　' + name(f.status)
    if (f.saved) $('goal').textContent += L('　存活 ', '　Alive ') + f.saved
    $('army').textContent =
      L('军心 ', 'Morale ') +
      (g.morale < 20 && g.morale > 19 ? '<20' : Math.ceil(g.morale)) +
      '　' +
      name(volumes[g.map].legs[c.leg].title) +
      '　' +
      L('军令 ', 'Orders ') +
      c.index +
      '/' +
      c.total
    if (b.plates > 0)
      $('army').textContent += L('　敌甲 ', '　Armor ') + b.plates + ' · ' + name(trials[g.hero])
    const ready = g.screen && g.command?.left > 0
    $('signal').textContent =
      (pad ? 'LB ' : touch ? '' : shorten(book.keys[9]) + '　') +
      (c.leg === 1
        ? name(['孤胆', 'Solo'])
        : g.command?.left > 0
          ? g.command.advance
            ? L('突阵', 'Push')
            : ready
              ? g.command.braced
                ? L('强反冲', 'Riposte')
                : L('反冲', 'Sally')
              : L('集结', 'Form')
          : L('调兵', 'Order')) +
      (ready
        ? ' ' + Math.ceil(g.command.left) + 's'
        : g.ordersCD
          ? ' ' + Math.ceil(g.ordersCD) + 's'
          : g.morale < 20 || c.leg === 1
            ? ' ×'
            : '')
    $('signal').className = !ready && (g.ordersCD || g.morale < 20 || c.leg === 1) ? 'cool' : ''
    $('tutor').textContent = b.live
      ? name(g.turn && !g.turn.done ? counterHint(g) : advice(g))
      : lesson(g, book, touch, pad)
  }
  if (!g.mark || g.mark < clock) {
    g.mark = clock + 1
    const m = medals(book),
      j = m.findIndex((v, i) => v.n >= v.limit && !s.medals.includes(i))
    if (j >= 0) {
      s.medals.push(j)
      $('award').textContent = '◆ ' + name(m[j].title)
      $('award').animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], 1850)
    }
  }
  $('count').textContent = g.ko
  $('hurt').style.opacity = Math.min(0.68, p.hit * 1.8)
  $('combo').innerHTML =
    g.timer > 0 && g.streak > 2 ? '<strong>' + g.streak + '</strong> ' + L('连击', 'Hits') : ''
  $('combo').style.opacity = Math.min(1, g.timer * 2)
  $('guide').style.opacity = h === 2 || c ? 0 : clamp(7 - clock)
  const device = g.turn && !g.turn.done && g.turn.anchor
  const point = device || f
  const pt = project(point.x, device ? 3 : h === 2 ? 3.5 : 5.8, point.z),
    angle = Math.atan2(point.x - p.x, p.z - point.z) - p.yaw,
    back = Math.cos(angle) < 0
  const target = $('target')
  target.style.left = clamp(back ? (Math.sin(angle) > 0 ? 1 : 0) : pt[0], 0.065, 0.935) * 100 + '%'
  target.style.top = clamp(back ? 0.48 : pt[1], 0.24, 0.71) * 100 + '%'
  target.style.color = g.map === 8 ? '#b82010' : g.map === 2 ? '#ccfcff' : '#ffdf98'
  target.textContent = device
    ? back || pt[0] < 0 || pt[0] > 1
      ? Math.sin(angle) > 0
        ? '▶'
        : '◀'
      : '◆'
    : f.hide || d < 7.5
      ? ''
      : back || pt[0] < 0 || pt[0] > 1
        ? Math.sin(angle) > 0
          ? '▶'
          : '◀'
        : h === 2
          ? ''
          : d > 9
            ? '◆'
            : ''
  const chain = [L('破阵', 'Cleave'), L('突刺', 'Lunge'), L('回旋', 'Spin'), L('震地', 'Quake')]
  const msg = {
    silent: L('夜袭得手　军心 +15', 'Silent raid · Morale +15'),
    flank: L('横阵　前后闪避', 'Line volley · roll ahead'),
    laststand: L('背水　贴身反制', 'Last stand · close in'),
    stars: L('守在星阵中央', 'Stay in the eye'),
    east: L('沙暴向东', 'Gust east'),
    west: L('沙暴向西', 'Gust west'),
    alarm: L('马蹄惊动巡兵', 'Patrol alerted!'),
    guard: L('盾阵　重击破防', 'Shields · use heavy'),
    current: L('逆流向西', 'Pull west'),
    pursuit: L('追兵逼近', 'Pursuit!'),
    guarded: L('列盾 · 挡下落石', 'Screen stopped the boulder'),
    reverse: L('借势破将 · 满势', 'Reversal · Full energy'),
    shift: L('敌将变招', 'Stance change'),
    push: L('亲兵 · 突阵', 'Guards · Charge'),
    screen: L('亲兵 · 列盾', 'Guards · Screen'),
    formed: L('盾阵已成 · 再发令反冲', 'Screen up · signal to charge'),
    braced: L('挡下攻势 · 反冲加倍', 'Blocked · double sally'),
    sally: L('撤盾 · 反冲', 'Guards · Sally'),
    dismount: L('落马！绕侧再冲', 'Unhorsed · Flank them'),
    arrows: L('箭雨！移步或列盾', 'Arrows · Move or screen'),
    pikes: L('枪阵！横闪', 'Pikes · Sidestep'),
    routed: L('破阵！', 'Line broken'),
    pierce: L('破军', 'Pierce'),
    signal: name(kits[g.kit ?? 0]),
    relay: L('转向下一处', 'Next marker'),
    post: L('告捷 · 恢复体力', 'Order fulfilled · Heal'),
    ambush: L('两翼伏兵！', 'Flank attack!'),
    runner: L('截住信使！', 'Stop the couriers!'),
    volley: L('火石来袭', 'Incoming fire'),
    perfect: L('识破 · 回势', 'Perfect evade'),
    duel: L('主将出阵', 'Duel begins'),
    ult: heroes[g.hero][2 + book.lang],
    milestone: '',
  }
  for (let e of events) {
    if (e.type === 'cut' && e.manual && banner <= 0) {
      $('notice').textContent = chain[e.chain]
      banner = 0.53
    }
    if (e.type in msg) {
      if (['guard', 'signature'].includes(e.type) && banner > 0) continue
      if (e.type === 'milestone' && banner > 0.47) continue
      banner = 1.24
      $('notice').textContent = msg[e.type] || e.n + L(' 斩', ' KOs')
    }
    if (['bossHit', 'hurt'].includes(e.type) || (e.type === 'cut' && e.count > 2)) {
      const a = document.createElement('b')
      a.textContent = e.guard
        ? L('挡', 'Block')
        : e.type === 'cut'
          ? '×' + e.count
          : e.type === 'hurt'
            ? '−' + e.n
            : e.n
      a.className = e.type
      $('feed').append(a)
      pop.push({ e, a, t: 0 })
    }
  }
  for (let a of pop) {
    let [x, y] = project(a.e.x, 2.55, a.e.z)
    a.t += dt
    a.a.style.cssText =
      'left:' + (x * 100 + 4) + '%;top:' + (y * 100 - a.t * 17) + '%;opacity:' + clamp(2 - a.t * 3)
    if (a.t > 0.71) a.a.remove()
  }
  pop = pop.filter((a) => a.t < 0.71)
  $('notice').style.opacity = clamp(banner * 3)
  $('calls').textContent = b.wind
    ? b.wind < (!b.alt && [3, 8].includes(g.enemy) ? b.total * 0.27 + 0.19 : 0.27)
      ? L('闪避！', 'Evade!')
      : name(technique(g))
    : b.stun > 0.26
      ? L('破绽 · 追击', 'Opening · Strike')
      : b.guard > 0
        ? L('敌将格挡 · 重击', 'Guard · Heavy strike')
        : h === 2
          ? ''
          : f.structure
            ? d < 10
              ? L('重击破障', 'Use heavy strikes')
              : ''
            : f.kind === 'chase'
              ? L('骑马追击', 'Ride them down')
              : f.kind === 'rescue'
                ? L('清敌救援　存活 ', 'Break siege　Alive ') + (f.saved ?? 12)
                : f.kind === 'ambush'
                  ? f.triggered
                    ? L('击退两翼伏兵', 'Repel flankers')
                    : ''
                  : d < 7.5
                    ? f.kind === 'hold'
                      ? L('守住旗阵', 'Hold the line')
                      : L('清除守军', 'Clear guards')
                    : ''
  $('calls').classList.toggle('response', b.live)
  $('calls').classList.toggle('danger', b.wind > 0)
  $('calls').classList.toggle('open', !b.wind && b.stun > 0.26)
  if (b.live && $('calls').textContent) {
    const [x, y] = project(b.x, 3.34, b.z)
    $('calls').style.left = clamp(x, 0.3, 0.7) * 100 + '%'
    $('calls').style.top = clamp(y, 0.214, 0.39) * 100 + '%'
    $('notice').style.opacity = 0
  } else if (!b.live) {
    $('calls').style.left = ''
    $('calls').style.top = ''
  }
  if (c && !b.live)
    $('calls').textContent =
      g.guardUntil > clock && !touch
        ? (pad ? 'Y' : shorten(book.keys[5])) + L('　破盾', '  Break shields')
        : ''
  if (touch) {
    const buttons = $('acts').children
    buttons[2].style.borderColor = burstReady ? '#fff3a1' : '#765'
    buttons[3].style.opacity = p.cd > 0 ? 0.5 : 1
    buttons[4].hidden = b.live
  }
  radar(g)
}
