import { vows } from './oaths.js'
import { objective, nextObjective, crossing, oathLabel } from './passage.js'
import { arts, weapons, boons, realms, beasts, nearest } from './game.js'
import { mute, toggle, sound, unlock } from './sound.js'
const $ = (id) => document.getElementById(id),
  ui = $('ui'),
  tools = $('tools')
import {
  daily,
  charms,
  store,
  save,
  L,
  journal,
  relic,
  keyName,
  slot,
  nextPage,
  pageName,
} from './journal.js'
import { maps } from './atlas.js'
export { store, save, L }
const paths = [
  'M4 32L12 24M8 20L17 29M12 23Q28 14 32 4Q32 15 15 26Z',
  'M5 31L25 11M20 12L24 16M22 11L32 4L25 14Z',
  'M5 9Q17 4 23 13T27 32L5 9ZM7 29L31 5M24 6L31 5L30 12',
  'M5 31L22 14M13 7L19 2L34 17L28 23ZM17 11L23 6M24 18L30 13',
]
const crest =
  '<svg class="crest" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#0c3539" stroke="#e9bd65" stroke-width="2"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ddab58" stroke-dasharray="1 4"/>' +
  ['', 'translate(100)scale(-1 1)']
    .map(
      (s) =>
        '<g transform="' +
        s +
        '"><path fill="#ffdc8c" d="M50 76L37 60L25 55L33 53L15 36L40 47L23 26L41 37L36 16L48 40L41 42L50 58V69L33 48L36 57L41 58Z"/><path fill="#df3926" d="M50 56L45 44L50 32Z"/></g>',
    )
    .join('') +
  '</svg>'
const memories = [
  [
    '渡口的老妪递回你的笠。她说，笠沿多了一道刻痕，像个没写完的「山」。',
    'The ferryman hands back your hat. A new cut on its rim looks like half a mountain.',
  ],
  [
    '你认出了刻痕。儿时阿姊用这把小刀，把你们的名字刻在同一块石上。',
    'You know the stroke. As children, your sister carved both your names into one stone.',
  ],
  [
    '九尾托梦，衔来半块石。刻着你名字的那一面，已经被河水磨平了。',
    'The fox brings half a stone in a dream. Water has worn your own name away.',
  ],
  [
    '老妪说，兽主替人保管遗忘的姓名。每杀一头，就有一个生人想起故乡。',
    'The guardians keep forgotten names. Each fallen guardian reminds someone of home.',
  ],
  [
    '笠沿排满六座小山。最后一山的背后，阿姊的声音喊你回家。',
    'Six peaks line your hat. Beyond the last, your sister calls you home.',
  ],
  [
    '你终于听清了自己的名字，叫「归」。从此再渡河，老妪不收船钱。',
    'At last you hear your name. Return. You never pay for the crossing again.',
  ],
]
const pairs = [
  [1, 8, '霜影', 'Frost twin', '闪后留影诱敌，延迟爆裂减速', 'Roll to leave a decoy that bursts into frost'],
  [6, 12, '返照', 'Reversal', '极限闪避弹回身边飞火', 'Perfect dodges reflect nearby projectiles'],
  [0, 1, '沸雪', 'Scald', '霜火相遇，爆开蒸汽', 'Steam bursts on burning and frozen foes'],
  [2, 8, '奔雷', 'Flash', '极闪震雷并重置闪避', 'Perfect dodges strike and refresh roll'],
  [10, 13, '燎原', 'Blaze', '处决时追加十道飞火', 'Executions release ten firebolts'],
  [11, 1, '寒潮', 'Cold snap', '绝技冻结近身小兽', 'Arts freeze nearby lesser beasts'],
]
function controlsLabel(short = false) {
  const move = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(keyName).join('')
  const keys = keyName('KeyJ') + ' / ' + keyName('KeyK')
  const roll = keyName('Space'), end = keyName('KeyE')
  return short
    ? L(`${move} 移动　${keys} 连击 / 绝技　${roll} 闪避　${end} 处决`,
        `${move} move　${keys} strike / art　${roll} roll　${end} execute`)
    : L(`${move} 走位，左键指向连击，右键绝技。${keys} 自动瞄准。${roll} 闪避，${end} 处决，Esc 暂停。`,
        `${move} move. Mouse aims, left attacks, right casts. ${keys} auto-aim. ${roll} dodges, ${end} executes, Esc pauses.`)
}
function combo(b, k) {
  let e = store.en
  return pairs
    .filter((a) =>
      k === undefined ? b[a[0]] && b[a[1]] : (a[0] === k && b[a[1]]) || (a[1] === k && b[a[0]]),
    )
    .map((a) => '<small style="color:var(--cyan)">✦ ' + a[2 + e] + ' · ' + a[4 + e] + '</small>')
    .join('')
}
const colors = ['#ff9869', '#a9edff', '#ffda83', '#9aedd1', '#ffce94']
export function layout(action, touch) {
  const button = (cmd, label, cl = '') =>
    '<button data-do="' + cmd + '" class="' + cl + '">' + label + '</button>'
  document.body.classList.toggle('touch', touch)
  document.addEventListener('click', (e) => {
    let v = e.target.closest('[data-do]')?.dataset.do
    if (!v) return
    unlock()
    sound('choose')
    action(v)
  })
  function render(state, g) {
    let { en, w } = store,
      home = state === 'home',
      play = state === 'play'
    document.documentElement.lang = en ? 'en' : 'zh'
    document.title = L('山海猎妖', 'Hunt of the Ten Lands')
    document.body.dataset.state = state
    document.body.classList.toggle('larger', !!store.large)
    document.body.classList.toggle('alt', !!store.contrast)
    tools.innerHTML = play
      ? button('pause', 'Ⅱ')
      : button('sound', mute ? L('静音', 'Muted') : L('有声', 'Sound')) +
        button('lang', en ? '中文' : 'EN') +
        (home
          ? button('settings', L('设置', 'Options')) +
            button('slots', L('卷匣', 'Slot ') + (slot + 1)) +
            button('medals', L('功名', 'Honors')) +
            button('trial', L('试炼', 'Trials')) +
            button('album', L('异兽志', 'Bestiary')) +
            button('guide', L('猎录', 'Guide'))
          : '')
    const extra = journal(state, g, button, store.chapter || 0, button('back', L('返回', 'Back'), 'primary'))
    if (extra) {
      ui.innerHTML = extra
      return
    }
    if (home) {
      ui.innerHTML =
        (en
          ? '<div class="logo en"><b>Hunt of the</b>Ten Lands</div>'
          : '<div class="logo"><span>山海</span><span>猎妖</span><b class="seal">异兽志</b></div>') +
        '<div class="armory"><div class="kicker">' +
        L('择兵', 'Choose a weapon') +
        '</div><div class="row">' +
        weapons
          .map((a, i) =>
            button(
              'w' + i,
              '<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2"><path d="' +
                paths[i] +
                '"/></svg>' +
                a[en],
              i === w ? 'on' : '',
            ),
          )
          .join('') +
        '</div>' +
        weapons[w][en + 2] +
        '</div><div class="begin">' +
        (store.resume
          ? button(
              'resume',
              store.resume.restart
                ? L('旧档 · 本地重启', 'Restart land')
                : L('续猎', 'Continue') + ' · ' + (store.resume.room + 1),
            )
          : '') +
        button('map', L('山海行卷', 'Map'), 'atlasBtn') +
        button('start', L('入 山', 'Begin'), 'primary') +
        '<div class="keys">' +
        L('回车启程　·　数字键换兵器', 'Enter to begin · 1–4 to equip') +
        '</div></div>'
      return
    }
    if (play) {
      ui.innerHTML =
        '<div class="hud">' +
        crest +
        '<div class="gauges"><div class="tally"><b id="life"></b><span id="energy"></span></div><div class="hp"><i id="hp"></i></div><div class="qi"><i id="qi"></i></div><div class="tally" id="charge"></div></div></div><div id="location"></div><div id="chief"></div><div id="hint"></div>'
      if (g.learned != null && g.time < 2.6) {
        let k = g.learned
        const tag = document.createElement('div')
        tag.id = 'learned'
        tag.innerHTML =
          L('承招 · ', 'Learned · ') +
          boons[k][en + 2] +
          (combo(g.b, k) || '<small>' + boons[k][en + 4] + '</small>')
        ui.append(tag)
      }
      $('pad').innerHTML =
        '<div id="stick"><i></i></div>' +
        ['fire', 'art', 'dash', 'finish']
          .map(
            (v, i) =>
              '<button id="' +
              v +
              '">' +
              L(['击', '技', '闪', '斩'][i], ['Hit', 'Art', 'Roll', 'End'][i]) +
              '</button>',
          )
          .join('')
      hud(g)
      return
    }
    let label = L('山海猎妖', 'Ten Lands'),
      title = '',
      content = '',
      close = button('back', L('返回', 'Back'), 'primary')
    let row = (cmd, icon, name, sub, desc, n, i = 0) =>
      button(
        cmd,
        '<span class="sigil" style="color:' +
          colors[i % 5] +
          '">' +
          icon +
          '</span><span><em>' +
          n +
          '</em><b>' +
          name +
          '</b><i>' +
          sub +
          '</i><small>' +
          desc +
          '</small></span>',
        'option',
      )
    let stats = () =>
      '<p>' +
      (g.cfg?.name || realms[g.land])[en] +
      '　' +
      L('第 ' + (g.room + 1) + ' 室', 'Room ' + (g.room + 1)) +
      '　' +
      L('猎杀 ', 'Kills ') +
      g.kills +
      '　' +
      L('处决 ', 'Finishers ') +
      g.finishes +
      '　' +
      Math.floor(g.t / 60) +
      ':' +
      String(~~g.t % 60).padStart(2, '0') +
      '</p>'
    if (state === 'trial') {
      title = L('六镇连战', 'Guardian gauntlet')
      label = weapons[store.w][en]
      content =
        '<p>' +
        L(
          '按山序直面六位兽主。起始 200 气血，自带开锋和逐风。战间另选赐福与路线。入室额外恢复 66 气血，开锋、逐风自动各加一重(可过三重)。',
          'Defy all six guardians in succession. Start with 200 life, Edge and Tailwind. Pick a blessing and path between fights. Gain 66 extra life and another Edge and Tailwind rank, even past three.',
        ) +
        '</p>' +
        button('rush', L('赴战', 'Start trial'), 'primary') +
        button('classic', L('旧道 · 六山三十室', 'Classic · 30 rooms')) +
        button('back', L('返回', 'Back')) +
        '<h2>' +
        L('每日险境', 'Daily hunt') +
        '</h2><p>' +
        daily().seed +
        '　' +
        maps[daily().id].name[en] +
        ' · ' +
        weapons[daily().w][en] +
        '<br>' +
        L(
          '固定兵器与种子，挑战今日十室，记录最佳战斗时间。',
          'Fixed weapon and seed. Complete ten rooms on Hard for a personal best.',
        ) +
        (store.dailyRecord?.date === daily().seed ? '　' + Math.round(store.dailyRecord.seconds) + 's' : '') +
        '</p>' +
        button('daily', L('赴约', 'Start daily'), 'primary')
    } else if (state === 'album') {
      let id = store.folio,
        a = beasts[id],
        realm = maps[id < 24 ? ~~(id / 4) : id - 24]?.name || realms[0]
      let tactics = {
        rush: ['突袭', 'Charge', '红纹锁定后，横闪躲过冲撞。', 'Roll sideways after the red lane locks.'],
        dive: ['扑杀', 'Pounce', '诱它扑空，再回身追击。', 'Bait the leap and punish the landing.'],
        slam: ['撼地', 'Slam', '拉开距离，等地面红印散去。', 'Back away until the ground clears.'],
        pulse: ['环射', 'Nova', '退至外圈，在两枚飞火之间穿行。', 'Weave through the widening gaps.'],
        fan: ['散羽', 'Fan', '别贴脸，侧移避开正面飞羽。', 'Keep your distance and strafe.'],
        orb: ['贯日', 'Bolt', '直线弹速极快，在蓄力时绕到身后。', 'Circle behind during the windup.'],
        bomb: ['落火', 'Embers', '落点会留红圈，切勿折返。', 'Keep moving away from the marked spot.'],
      }[a[3]]
      ui.innerHTML =
        '<div class="folio"><div class="kicker">' +
        realm[en] +
        '　' +
        (id >= 24 ? L('兽主', 'Guardian') : L('山灵', 'Spirit')) +
        '　' +
        (id + 1) +
        ' / ' +
        beasts.length +
        '</div><h1>' +
        a[en] +
        '</h1><p>' +
        (id < 24
          ? tactics[en] + '　·　' + tactics[en + 2]
          : L(
              [
                '分身时真火仍在，认准金灯出手。',
                '趁潮头未到，夺避水灯反震。',
                '升空时遁入柱荫，落地时抢攻。',
                '以闪避击碎双晶，打断封冻。',
                '站火口另一侧，引穷奇撞进来。',
                '睁眼停步收刀，闭眼时猛攻。',
                '迎着飞羽闪避，借风击落青鸾。',
                '随风向换礁，待退潮攻腹。',
                '在鼓面留雷，红圈一出便闪。',
                '在旧影留下脚印，让梦境反噬。',
              ],
              [
                'Find the true flame among the doubles.',
                'Snatch the lamp to reverse the surge.',
                'Hide in shade and punish the landing.',
                'Roll through both crystals before the freeze.',
                'Bait a charge into the central vent.',
                'Freeze under its gaze. Attack with eyes closed.',
                'Roll into a feather to bring the bird down.',
                'Change reefs with the tide. Attack at low water.',
                'Stand on a drum. Roll when the bolt locks.',
                'Leave your footprint on the echo and escape.',
              ],
            )[id - 24]) +
        '</p><div>' +
        button('prev', '◀') +
        button('turn', L('转身', 'Rotate')) +
        button('next', '▶') +
        button('back', L('归卷', 'Back')) +
        '</div></div>'
      return
    } else if (state === 'guide') {
      title = L('猎录', 'Field notes')
      content =
        '<p>' +
        L(
          '十地各有一位兽主。每地十室。第四、八室的赐福附带遗珍。朱红是杀招，青碧为助力。',
          'Ten lands of ten rooms. Earn relics at rooms four and eight. Red means danger, jade means aid.',
        ) +
        '</p><p>' +
        (touch
          ? L('左拇指控制方向。按住「击」自动索敌。', 'Steer on the left. Hold Hit to auto-aim.')
          : controlsLabel()) +
        '</p><p>' +
        L(
          '击中聚气，满 40 放技。见「斩」靠近处决，突进回血。择路后两室自动承招，赐福最多三重。',
          'Hits charge arts. Spend 40 to cast. Get close to execute marked enemies to lunge and heal. Paths auto-grant the next two blessings. Picks stack to three.',
        ) +
        '</p><p>' +
        L(
          '十室行程中，擦影后 1.28 秒内反击。连击增伤八成并刷新闪避，绝技增伤 42%，消耗前回气 20 (上限 100)。赐福页按 R 或点题签切换下室路线。',
          'In ten-room hunts, counter within 1.28 s of a perfect roll. Strike for +80% and reset roll, or use an art for +42% and regain 20 qi before spending (cap 100). Switch paths with R.',
        ) +
        '</p>' +
        pairs
          .map(
            (a) =>
              '<small>' +
              boons[a[0]][en + 2] +
              ' + ' +
              boons[a[1]][en + 2] +
              '　' +
              a[en + 2] +
              ' · ' +
              a[en + 4] +
              '</small><br>',
          )
          .join('') +
        '<br>' +
        button('lore', L('渡口残篇 ', 'Fragments ') + Math.min(6, store.deaths) + '/6') +
        close
    } else if (state === 'lore') {
      title = L('渡口残篇', 'River memories')
      content =
        memories
          .slice(0, store.deaths)
          .map((a) => '<p>' + a[en] + '</p>')
          .join('') || '<p>' + L('待渡人归来。', 'Waiting for your return.') + '</p>'
      content += close
    } else if (state === 'gift') {
      label =
        (g.cfg?.name || realms[g.land])[en] +
        '　' +
        L('第 ' + (g.room + 1) + ' 室 · 已平', 'Room ' + (g.room + 1) + ' cleared')
      title = L('神灵赐福', 'Choose a blessing')
      if (g.chains)
        title = g.forms.length ? L('合修第二式', 'Pair a second art') : L('择一路三招', 'Choose a path')
      const detour = crossing(g, g.room + 1)
      const pathPick = g.journey
        ? button(
            'risk',
            L('下室 · ', 'Next · ') +
              (g.risk && detour ? detour[en] : nextObjective(g, en)) +
              '　' +
              (g.risk
                ? detour
                  ? L('限时闪穿金门', 'Timed gate run')
                  : oathLabel(g, en)
                : L('饮泉　气血 +18', 'Spring · +18 life')) +
              '<small>' +
              (detour && !g.risk ? L('改走 ', 'Take ') + detour[en] : L('切换', 'Switch')) +
              '</small>',
            'routePick' + (g.risk ? ' bloody' : ''),
          )
        : ''
      content =
        (g.journey && g.room === 4 ? pStory(g.cfg.turn[en]) : '') +
        pathPick +
        (g.risk ? pStory(g.room === 8
          ? L('胜后血契 +1', 'Clear for +1 oath rank')
          : L('胜后本程兵器增伤 2.8%', 'Clear for +2.8% weapon power this run')) : '') +
        g.choices
          .map((k, j) => {
            let a = boons[k]
            return row(
              'b' + j,
              en ? a[1][0] : a[0][0],
              g.chains ? arts[k][en] : a[2 + en],
              g.chains
                ? g.chains[j].map((i) => ' → ' + boons[i][2 + en]).join('')
                : a[en] + '  ·  ' + (g.b[k] + 1) + '/3',
              (g.chains
                ? arts[k][2 + en] + '<small class="bond">' + a[2 + en] + ' · ' + a[4 + en] + '</small>'
                : a[4 + en] + combo(g.b, k) + preview(g.b, k, en)) +
                (g.journey && [3, 7].includes(g.room) ? '　◆ ' + relic(g.relicFor(k)) : ''),
              j + 1,
              k,
            )
          })
          .join('')
    } else if (state === 'fork') {
      label = L('下一室', 'Next room') + '　' + (g.journey ? g.cfg.name : realms[~~((g.room + 1) / 5)])[en]
      title = L('择径', 'Choose your path')
      content =
        row(
          'n1',
          L('泉', '+'),
          L('饮泉', 'Spring'),
          L('休养', 'Shelter'),
          L('额外恢复 18 气血', 'Restore 18 extra life'),
          1,
          3,
        ) +
        row(
          'n2',
          L('血', '×'),
          L('歃血', 'Blood oath'),
          L('鏖战', 'Trial'),
          L('此室兽血 +27%，兵器 +14%。', 'Enemy life +27%, weapon power +14%. ') +
            (g.room + (g.rush ? 5 : 1) === 29
              ? L('胜后血契 +1', 'Clear for +1 oath rank')
              : L('胜后本局兵器增伤 2.8%', 'Clear for +2.8% weapon power this run.')),
          2,
        )
    } else if (state === 'pause') {
      title = L('驻足', 'Rest')
      label = (g.rush ? L('连战 · ', 'Trial · ') : '') + weapons[g.w][en]
      content =
        stats() +
        combo(g.b) +
        '<p>' +
        L('血契 ', 'Oaths ') +
        g.blood +
        '</p>' +
        button('back', L('继续', 'Resume'), 'primary') +
        button('guide', L('猎录', 'Guide')) +
        button('settings', L('设置', 'Settings')) +
        button('home', L('存档归卷', 'Save and quit')) +
        (g.vow ? pStory(vows[g.vow - 1][en] + ' · ' + vows[g.vow - 1][en + 2]) : '') +
        g.relics.map((i) => '<p>◆ ' + relic(i) + '</p>').join('') +
        '<p>' +
        g.b
          .map((n, i) => (n ? boons[i][2 + en] + ' ×' + n + '　' + boons[i][4 + en] + '<br>' : ''))
          .join('') +
        '</p>'
    } else {
      let won = state === 'won'
      if (g.vow && won) {
        title = L('如约而至', 'Contract fulfilled')
        label = vows[g.vow - 1][en]
        content = stats() + button('home', L('归卷', 'Home'), 'primary')
      } else if (g.journey?.daily && won) {
        title = L('应约而归', 'Promise kept')
        label = L('每日险境', 'Daily hunt')
        content = stats() + button('home', L('归卷', 'Home'), 'primary')
      } else if (g.journey && won) {
        let n = g.land
        label = pageName(n)
        title = n === 9 ? L('山河归名', 'Restored') : L('渡灯已明', 'Lantern lit')
        content =
          stats() +
          pStory(g.cfg.end[en]) +
          (n < 4 ? pStory(L('传承已得　', 'Legacy acquired　') + charms()[n + 1]) : '') +
          (n + 1 < maps.length
            ? button('arc' + (n + 1), L('下一地', 'Next'), 'primary')
            : button('credits', L('制作名单', 'Credits'), 'primary')) +
          button('home', L('归卷', 'Home'))
      } else {
        title = won ? L('补天归名', 'A name restored') : L('又见渡口', 'Back at the ford')
        label = won
          ? L('六山已平', 'Six peaks sealed')
          : L('残篇 ', 'Memory ') + Math.min(store.deaths, 6) + '/6'
        content =
          stats() +
          '<p>' +
          (won
            ? L(
                '六块石片严丝合缝，山川各得其名。你翻过石头，背面只刻了两个小字。回家。',
                'The six pieces fit. Every river has a name again. On the back, two words remain. Come home.',
              )
            : memories[Math.min(store.deaths, 6) - 1][en]) +
          '</p>' +
          button('start', L('再猎', 'Retry'), 'primary') +
          button('home', L('换兵器', 'Change weapon'))
      }
    }
    ui.innerHTML =
      '<div class="sheet"><article><span class="kicker">' +
      label +
      '</span><h1>' +
      title +
      '</h1>' +
      content +
      '</article></div>'
  }
  function hud(g) {
    let p = g.p,
      en = store.en
    const put = (id, v) => {
      let e = $(id)
      if (e._v !== v) {
        e.innerHTML = v
        e._v = v
      }
    }
    put('life', p.hp + ' / ' + p.max)
    put('energy', L('气 ', 'Qi ') + p.energy)
    $('hp').style.width = (100 * p.hp) / p.max + '%'
    $('qi').style.width = p.energy + '%'
    put(
      'charge',
      (p.dash ? L('闪 ', 'Roll ') + p.dash.toFixed(1) : L('闪 · 就绪', 'Roll ready')) +
        '<span>' +
        (g.vow === 1
          ? L('孤刃', 'Solo')
          : p.counter > 0
            ? L('反击 ', 'Counter ') + p.counter.toFixed(1)
            : p.energy >= 40
              ? L('绝技可用', 'Art ready')
              : L('聚气', 'Build qi')) +
        '</span>',
    )
    put(
      'location',
      '<b>' +
        (g.cfg?.name || realms[g.land])[en] +
        '　' +
        (g.journey ? g.room + 1 + '/10' : (g.room % 5) + 1 + '/5') +
        '</b><span>' +
        (g.quest
          ? g.quest.title[en] +
            (g.quest.limit
              ? '  ' + g.quest.step + '/' + g.quest.limit
              : g.waves > 1
                ? '  ' + Math.max(1, g.wave) + '/' + g.waves
                : '')
          : g.boss
            ? L('兽主', 'Guardian')
            : L('兽潮 ', 'Wave ') + Math.max(g.wave, 1) + '/' + g.waves) +
        '</span>',
    )
    if (g.forms.length && !$('artNames')) {
      const el = document.createElement('div')
      el.id = 'artNames'
      el.textContent = g.forms.map((k) => arts[k][en]).join('  ·  ')
      ui.querySelector('.hud').append(el)
    }
    let boss = g.es.find((e) => e.boss)
    if (g.learned != null && g.time >= 2.6) {
      $('learned')?.remove()
      g.learned = undefined
    }
    put(
      'chief',
      boss
        ? beasts[boss.id][en] +
            (g.journey ? '  ' + ['Ⅰ', 'Ⅱ', 'Ⅲ'][boss.stage] : '') +
            '<div class="bar"><i style="width:' +
            Math.max(0, (boss.hp / boss.max) * 100) +
            '%"></i></div>'
        : '',
    )
    let able = nearest(p, g.es, 4.6, (e) => g.can(e))
    $('finish').classList.toggle('ready', !!able)
    $('art').classList.toggle('ready', g.vow !== 1 && p.energy >= 40)
    $('dash').style.opacity = p.dash ? 0.48 : 1
    put(
      'hint',
      able && !g.quest?.marks.length
        ? (store.pad ? 'B' : touch ? '' : keyName('KeyE')) + L('　处决回血', '　Execute to heal')
        : g.vow && g.time < 3
          ? vows[g.vow - 1][en + 2]
          : g.journey
            ? !g.land && !g.room && !g.vow && g.time < 35
              ? lesson(g, touch)
              : objective(g, en)
            : g.time < 14 && g.room === 0
              ? controlsLabel(true)
              : weapons[g.w][en] + '　·　' + L('猎杀 ', 'Kills ') + g.kills,
    )
  }
  return { render, hud }
}
function preview(b, k, en) {
  let a = pairs.find((a) => (a[0] === k || a[1] === k) && !b[a[0] === k ? a[1] : a[0]])
  if (!a) return ''
  return (
    '<small class="bond">＋ ' +
    boons[a[a[0] === k ? 1 : 0]][2 + en] +
    ' → ' +
    a[2 + en] +
    '　' +
    a[4 + en] +
    '</small>'
  )
}
function pStory(s) {
  return '<p>' + s + '</p>'
}
function lesson(g, touch) {
  const labels = store.pad
    ? ['L', 'X', 'A', 'Y', 'B']
    : touch
      ? L(['摇杆', '击', '闪', '技', '斩'], ['Stick', 'Hit', 'Roll', 'Art', 'End'])
      : [
          ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(keyName).join(''),
          keyName('KeyJ'),
          keyName('Space'),
          keyName('KeyK'),
          keyName('KeyE'),
        ]
  let i = g.room === 0 ? Math.min(4, Math.floor(g.time / 7)) : g.room
  if (g.shrine && g.time < 10) return L('踏入青圈 · 引雷回血', 'Step into jade circles to heal and strike')
  return (
    labels[i] +
    '   ' +
    L(
      [
        '靠近野兽',
        '按住连击 · 自动瞄准',
        '闪穿红纹 · 借溪水回气',
        '消耗 40 气 · 施展绝技',
        '见斩字 · 靠近处决回血',
      ],
      [
        'Move toward a beast',
        'Hold to strike · auto aim',
        'Roll through red · stream restores qi',
        'Spend 40 qi on an art',
        'Execute nearby marked foes to heal',
      ],
    )[i]
  )
}
