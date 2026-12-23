import { plan, onRaid } from './sorties.js'
import { trials } from './formations.js'
import { seals, collection } from './rewards.js'
import { volumes, disciplines, specials } from './chronicle.js'
import { stages, heroes } from './game.js'
const terms = [
  ['击败一人', 'First kill'],
  ['百人斩', 'One hundred'],
  ['千军破', 'Break a thousand'],
  ['万人敌', 'Ten thousand'],
  ['军阶二十', 'Level 20'],
  ['百连击', 'Chain 100'],
  ['三百连击', 'Chain 300'],
  ['识破', 'Read steel'],
  ['十次识破', 'Evade 10'],
  ['破坏工事', 'Wreck timber'],
  ['摧毁五十处', 'Wreck 50'],
  ['初施绝技', 'First burst'],
  ['绝技三十次', '30 bursts'],
  ['铁骑', 'Saddle up'],
  ['首胜', 'First win'],
  ['死战', 'Veteran'],
  ['连斗', 'Gauntlet'],
  ['六将皆胜', 'Win with six'],
  ['开炉', 'First forge'],
  ['锻造满级', 'Forge +5'],
  ['三十军简', '30 seals'],
  ['集齐军简', 'All seals'],
]
const targets = [1, 100, 1000, 10000, 20, 100, 300, 1, 10, 1, 50, 1, 30, 1, 1, 1, 1, 6, 1, 5, 30, 60]
export const defaultStats = () => ({
  kills: 0,
  best: 0,
  perfect: 0,
  break: 0,
  ult: 0,
  horse: 0,
  win: 0,
  hard: 0,
  rush: 0,
  heroes: [],
  medals: [],
})
export const kits = [
  ['齐射', 'Salvo', '发令附带箭雨', 'Orders add arrows'],
  ['医队', 'Medics', '列盾恢复 40 体力', 'Screen heals 40'],
  ['擂鼓', 'Drums', '回势 36 并强攻', '+36 energy and power'],
]
export const bindings = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyJ', 'KeyK', 'KeyL', 'Space', 'KeyH', 'KeyQ']
export const legends = [
  '前 Forward',
  '后 Back',
  '左 Left',
  '右 Right',
  '轻 Light',
  '重 Heavy',
  '绝 Burst',
  '闪 Dodge',
  '马 Ride',
  '令 Signal',
]
export const shorten = (k) => k.replace(/^Key|^Digit/, '')
export function counts(b) {
  const s = b.stats
  return [
    s.kills,
    s.kills,
    s.kills,
    s.kills,
    1 + Math.min(19, Math.floor(b.xp / 520)),
    s.best,
    s.best,
    s.perfect,
    s.perfect,
    s.break,
    s.break,
    s.ult,
    s.ult,
    s.horse,
    s.win,
    s.hard,
    s.rush,
    s.heroes.length,
    Math.max(...b.skills),
    Math.max(...b.skills),
    b.seals.length,
    b.seals.length,
  ]
}
export function medals(b) {
  const v = counts(b)
  return terms
    .map((title, i) => ({ title, n: v[i], limit: targets[i] }))
    .concat(
      stages.map((s, i) => ({
        title: [s[0] + '平定', s[1] + ' secured'],
        n: b.seals.filter((k) => Math.floor(k / 6) === i).length,
        limit: 6,
      })),
    )
}
export const chapterAt = (b) => volumes[b.map]
export function journal(b, view, btn, L, name, slot, read, rebind) {
  const vol = chapterAt(b),
    leg = b.page || 0,
    k = b.map * 6 + leg,
    progress = b.trail[k] || 0
  let head = '',
    content = ''
  if (view === 'story') {
    const path = onRaid(b) ? plan(b.map, leg) : []
    const count = vol.beats.length + (path.length ? 1 : 0)
    head = name(stages[b.map]) + '　' + name(vol.title)
    const select = volumes
      .map((v, i) => btn('field' + i, name(stages[i]), '', b.map === i ? 'sel' : ''))
      .join('')
    const legs = vol.legs
      .map((l, i) =>
        btn(
          'leg' + i,
          (b.seals.includes(b.map * 6 + i) ? '◆ ' : '') +
            name(l.title) +
            (b.trail[b.map * 6 + i] ? '  ↻' : ''),
          '',
          leg === i ? 'sel' : '',
        ),
      )
      .join('')
    const record = b.roll[b.hero + '-' + k]
    const art = disciplines[b.art],
      reward = seals[leg]
    const honors = b.honors[k] || 0
    const ribbon = (bit, label) =>
      '<span class="' +
      (honors & bit ? 'earned' : '') +
      '">' +
      (honors & bit ? '◆ ' : '◇ ') +
      label +
      '</span>'
    const challenges = b.seals.includes(k)
      ? '<div class="honors">' +
        L('整场挑战　', 'Full run　') +
        ribbon(1, L('余血六成', '60% HP')) +
        ribbon(2, L('借势破将', 'Reversal')) +
        ribbon(4, L('封印绝技', 'No burst')) +
        '</div>'
      : ''
    content =
      '<div class="itinerary">' +
      select +
      '</div><p>' +
      (path.length ? [...path, ...vol.beats.slice(1)].map((q) => name(q)).join(' → ') : name(vol.letter)) +
      '</p><div class="ruleline">' +
      (b.hard
        ? L('死战　敌将重甲三层，', 'Veteran · Break three plates · ') +
          name(trials[b.hero]) +
          L('可碎甲', '')
        : L('战规　初战选「战役」，其余为独立挑战', 'Start with Story. Other rules are optional.')) +
      '</div><div class="legs">' +
      legs +
      '</div><p class="pearl">' +
      (leg ? vol.legs[leg].title[b.lang + 2] : name(vol.rule)) +
      '</p>' +
      '<div class="reward">' +
      (b.seals.includes(k) ? L('◆ 已收录　', '◆ Collected　') : L('首捷收录　', 'First clear　')) +
      name(reward) +
      '　' +
      (b.legacy?.includes(k) ? L('已承袭', 'Inherited') : reward[b.lang + 2]) +
      L('　持有 ', '　Owned ') +
      collection(b)[leg] +
      ' / 10' +
      '</div>' +
      challenges +
      '<div class="decision">' +
      btn('art', '‹　' + name(art) + '　›') +
      art[b.lang + 2] +
      '</div>' +
      '<div class="decision">' +
      btn('kit', '‹　' + name(kits[b.kit]) + '　›') +
      kits[b.kit][b.lang + 2] +
      (leg === 1 ? L('　孤胆禁用', '　Disabled') : L('　需 20 耗 8', '　Need 20, cost 8')) +
      '</div>' +
      '<div class="dispatch">' +
      name(heroes[b.hero]) +
      (b.hard
        ? record?.veteranTime
          ? ' ' + record.veteranTime + 's'
          : record?.hard
            ? ' ◆'
            : ''
        : record?.normalTime
          ? ' ' + record.normalTime + 's'
          : record?.normal
            ? ' ◆'
            : '') +
      '　' +
      btn('level', b.hard ? L('死战', 'Veteran') : L('常战', 'Normal')) +
      btn(
        'march',
        (progress ? L('续战', 'Resume') : L('出征', 'March')) +
          '　' +
          (progress === count ? L('单挑', 'Duel') : progress + 1 + ' / ' + count),
        '',
        'seal',
      ) +
      '</div>'
  } else if (view === 'settings') {
    head = L('军中设置', 'Options')
    const pair = (id, t) => btn(id, t, '', 'option')
    content =
      '<div class="options">' +
      pair(
        'quality',
        L('画质 ', 'Quality ') +
          name(
            [
              ['自动', 'Auto'],
              ['高', 'High'],
              ['中', 'Medium'],
              ['低', 'Low'],
            ][b.quality],
          ),
      ) +
      pair('volume', L('音量 ', 'Volume ') + Math.round(b.volume * 100) + '%') +
      pair('sub', L('字幕 ', 'Text ') + [100, 120, 140][b.sub] + '%') +
      pair('color', L('色弱辅助 ', 'Color assist ') + (b.color ? '✓' : '–')) +
      pair('shake', L('减少晃动 ', 'Reduce shake ') + (b.steady ? '✓' : '–')) +
      pair('lang', L('切换至 English', 'Switch to Chinese')) +
      '</div>' +
      '<p>' +
      (rebind >= 0
        ? L('请按下新键，Esc 取消', 'Press a new key or Esc')
        : L('点选改键　手柄左杆移动，右杆视角', 'Rebind a key. Left stick moves, right aims.')) +
      '</p><div class="keys">' +
      bindings
        .map((k, i) =>
          btn('bind' + i, legends[i].split(' ')[b.lang] + '　' + (rebind === i ? '…' : shorten(b.keys[i]))),
        )
        .join('') +
      '</div><p>X ' +
      L(
        '轻击　Y 重击　B 绝技　A 闪避　RB 骑乘　LB 军令　Start 暂停',
        'Light　Y Heavy　B Burst　A Evade　RB Ride　LB Signal　Start Pause',
      ) +
      '</p>' +
      btn('resetKeys', L('还原按键', 'Default keys')) +
      L('　画质改动在重启后生效', '　Restart to apply quality')
  } else if (view === 'slots') {
    head = L('军籍', 'Save slots')
    content =
      '<p>' +
      L('军令达成自动保存。每份军籍独立。', 'Each slot saves after every order.') +
      '</p>' +
      [0, 1, 2]
        .map((i) => {
          const s = i === slot ? b : read(i)
          return btn(
            'slot' + i,
            '0' +
              (i + 1) +
              '　　 ' +
              (s
                ? name(heroes[s.hero]) +
                  '　' +
                  name(stages[s.map]) +
                  '　' +
                  (s.seals || []).length +
                  ' / 60'
                : L('新军籍', 'Empty')),
            '',
            'slot ' + (i === slot ? 'sel' : ''),
          )
        })
        .join('')
  } else if (view.startsWith('record')) {
    const officer = Number(view.at(-1))
    const records = Object.entries(b.roll).filter(([k]) => k.startsWith(officer + '-'))
    head = L('将谱', 'Record') + '　' + name(heroes[officer]) + '　' + records.length + '/60'
    content =
      '<div class="legends">' +
      heroes.map((h, i) => btn('record' + i, name(h), '', i === officer ? 'sel' : '')).join('') +
      '</div>' +
      '<p>' +
      L('按战规查看整场最快秒数。点一格即可选战。', 'Best full-run time in seconds. Pick a cell to play.') +
      '<br>' +
      L('◆ 已胜　× 未胜　金字为死战胜绩', '◆ Cleared　× Unbeaten　Gold for Veteran') +
      '</p>' +
      '<div class="results"><b>' +
      L('战场', 'Battle') +
      '</b>' +
      vol.legs.map((l) => '<b>' + name(l.title) + '</b>').join('') +
      stages
        .map(
          (stage, m) =>
            '<b>' +
            name(stage) +
            '</b>' +
            vol.legs
              .map((l, i) => {
                const k = m * 6 + i
                const entry = b.roll[officer + '-' + k]
                const caption = entry?.best ? Math.round(entry.best * 10) / 10 + 's' : entry ? '◆' : '×'
                const tip =
                  name(stage) +
                  ' · ' +
                  name(l.title) +
                  (entry?.veteranTime ? ' · ' + L('死战 ', 'Veteran ') + entry.veteranTime + 's' : '')
                return btn(
                  'deploy' + officer + '-' + k,
                  caption,
                  tip,
                  entry?.hard ? 'attained' : entry ? 'won' : 'untested',
                )
              })
              .join(''),
        )
        .join('') +
      '</div>'
  } else if (view === 'medals') {
    const badges = medals(b)
    head = L('勋册', 'Honors') + '　' + badges.filter((a) => a.n >= a.limit).length + ' / ' + badges.length
    content =
      '<p>' +
      L(
        '将谱　点将查看各战场胜绩。同一武将获胜的战场与战规组合不重复计数。三项起势，六项快令，十项增疗。',
        'Pick an officer for records. Win 3, 6, 10 distinct field and rule combinations for energy, faster orders, healing.',
      ) +
      '</p>' +
      '<div class="roll">' +
      heroes
        .map((h, i) => {
          const records = Object.entries(b.roll).filter(([k]) => k.startsWith(i + '-'))
          return btn(
            'record' + i,
            name(h) +
              ' ' +
              records.length +
              '/60　' +
              L('死战 ', 'Vet ') +
              records.filter(([, v]) => v.hard).length +
              ' ›',
            '',
            'openroll',
          )
        })
        .join('') +
      '</div><div class="roll">' +
      badges
        .map(
          (a, i) =>
            '<div class="' +
            (a.n >= a.limit ? 'earned' : '') +
            '">' +
            (a.n >= a.limit ? '◆ ' : '◇ ') +
            name(a.title) +
            ' <small>' +
            Math.min(a.n, a.limit) +
            '/' +
            a.limit +
            '</small></div>',
        )
        .join('') +
      '</div>'
  } else {
    head = L('制作名单', 'Credits')
    content =
      '<p>' +
      L(
        '裂阵　十战篇<br>玩法、战役、程序与测试　Codex<br>武将、军阵、山河与作曲　Claude Opus<br>渲染　Three.js 与共用场景工具组',
        'Riven Ranks<br>Design, campaign, programming and QA　Codex<br>Characters, army, world and music　Claude Opus<br>Rendering　Three.js and shared toolkit',
      ) +
      '</p><p>' +
      L(
        '字体　马善政、霞鹜文楷、League Gothic<br>美术素材完整署名见随附 SOURCES.md<br>架空演武，取材汉末史事。',
        'Type　Ma Shan Zheng, LXGW WenKai, League Gothic<br>See SOURCES.md for art credits.<br>A fictional chronicle inspired by the end of Han.',
      ) +
      '</p>'
  }
  return (
    '<div class="ledger"><div class="folio"><header>' +
    head +
    btn(view.startsWith('record') ? 'medals' : 'back', L('返回', 'Back') + ' ×') +
    '</header>' +
    content +
    '</div></div>'
  )
}
export function lesson(g, b, touch, pad) {
  const c = g.campaign,
    f = g.posts[0]
  const l = (a, e) => (b.lang ? e : a)
  if (!c) return ''
  if (!f) return l('刃口一亮就闪避，再重击反制', 'Evade the flash, then counter with a heavy')
  if (f.sortie !== undefined) return l(...(f.hint || f.title))
  const hint = (i) =>
    pad
      ? ['LS', '', '', '', 'X', 'Y', 'B', 'A', 'RB'][i]
      : touch
        ? [
            '◉',
            '',
            '',
            '',
            l('斩', 'Cut'),
            l('破', 'Smash'),
            l('绝', 'Burst'),
            l('闪', 'Dash'),
            l('马', 'Ride'),
          ][i]
        : shorten(b.keys[i])
  if (!g.map && c.index === 0) {
    if (g.time < 3 && !g.ko)
      return hint(0) + ' + ' + hint(4) + l('　迎敌，按住轻击', '  Advance and hold light')
    if (g.p.z > 90 && g.time < 10)
      return hint(5) + l('　重击破盾，或绕过左翼', '  Smash shields or flank left')
    if (g.p.energy >= 100 && !g.used) return hint(6) + l('　满势，发动绝技', '  Burst ready')
    if (!f.drop) return hint(5) + l('　击断左侧石栓', '  Smash the pin on the left')
  }
  if (!g.map && c.leg !== 1 && f.beat === 1 && f.elapsed < 3.6)
    return (
      (pad ? 'LB' : touch ? l('调兵', 'Order') : shorten(b.keys[9])) +
      l('　原地列盾，移动突阵', '  Stand to screen · move to charge')
    )
  if (!f.hint && c.leg === 1) {
    if (g.map === 8) return l('车会自己走，破障护车', 'The cart moves alone. Clear the barricade')
    if (!g.map) return l(...f.title)
  }
  return f.hint ? l(...f.hint) : l(...volumes[g.map].rule)
}
