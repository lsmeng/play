import { vows } from './oaths.js'
import { weapons, boons } from './game.js'
import { arms } from './oaths.js'
import { maps } from './atlas.js'
// Ten miniature woodcuts for the itinerary. Share a wash, keep a different skyline.
const landscapes = [
  'M6 33Q12 27 19 29L30 21 35 32 19 40ZM28 29V14h3v16M15 20Q10 14 20 11Q18 7 29 8Q38 2 44 14L40 18 32 16 27 22ZM38 34Q55 32 73 23L64 31 57 33Z',
  'M8 32Q24 24 33 30L21 31 29 35Q12 36 8 32M40 28Q30 21 32 13Q41 16 45 23Q46 12 56 10Q55 19 51 22L65 17Q60 29 40 28M33 33Q49 28 72 32L45 35Z',
  'M8 31V17L18 15V31ZM23 30V20L35 18V30ZM42 28V10L50 8V28ZM54 27V16L67 15V27ZM4 32L75 26 67 33 20 37Z',
  'M2 34L18 15 26 22 43 5 70 33 48 30 42 24 39 29 31 28 24 35ZM24 30L45 34 37 36 55 38 30 38 37 35Z',
  'M3 34L16 26 26 24 37 10 42 23 39 34ZM43 10L55 22 74 33 48 29 45 22ZM41 7L37 2 41 4 48 2 45 7Z',
  'M12 22L23 11 35 16 48 8 59 17 71 18 63 24 34 23 39 27 29 40 25 26ZM48 28L62 27 53 37Z',
  'M16 37L20 6 22 5 20 37ZM25 33L30 2 33 1 29 33ZM40 36L36 10 39 11 44 36ZM19 16L3 12 9 17ZM27 21L12 26 17 21ZM41 25L60 21 50 26ZM34 11L53 8 49 13Z',
  'M2 30Q19 34 26 21T48 13Q32 14 38 25Q47 31 74 27Q60 36 35 32L24 28Q11 36 2 30M43 24L51 16 56 24Z',
  'M4 33L12 22 21 20 24 33ZM50 30L57 23 68 25 74 31ZM47 2L28 21 38 20 29 40 52 15 42 16 57 2Z',
  'M5 20Q32 1 64 14Q82 22 44 29L33 41 35 28Q9 26 34 20L49 21Q24 25 53 24Q74 17 47 14Q28 11 5 20Z',
]
function vignette(i) {
  return (
    '<svg viewBox="0 0 78 44" aria-hidden="true"><circle cx="' +
    [53, 22, 36, 19, 53, 41, 53, 57, 19, 34][i] +
    '" cy="14" r="9" fill="var(--tint)"/><path d="' +
    landscapes[i] +
    '" fill="currentColor"/><path d="M4 39Q27 36 66 38L33 40ZM34 42L74 40 59 42Z" fill="var(--tint)"/></svg>'
  )
}
let freshEnglish = !!window.startEnglish
const fresh = () => ({
  deaths: 0,
  wins: 0,
  en: +freshEnglish,
  w: 0,
  record: 0,
  folio: 0,
  clears: [],
  medals: [],
  bindings: {},
  volume: 60,
  quality: 0,
  large: 0,
  contrast: 0,
  steady: 0,
  hard: 0,
  charm: 0,
})
export let slot = 0
const read = (n) => {
  try {
    const a = { ...fresh(), ...JSON.parse(localStorage[n ? 'peaks' + n : 'shanhai'] || '{}') }
    if (!a.ferry) {
      a.ferry = 1
      a.clears = [...new Set(a.clears.map((i) => i >> 1))]
      a.medals = [...a.clears, ...a.medals.filter((i) => i >= 20)]
      if (a.resume?.journey) {
        const { journey, w, seed } = a.resume
        a.resume = { restart: true, journey: { ...journey, leg: 0 }, room: 0, w, seed }
      }
    }
    return a
  } catch {
    return fresh()
  }
}
try {
  slot = Number(localStorage.fordSlot) || 0
} catch {}
export const store = read(slot)
export function save() {
  try {
    localStorage.fordSlot = slot
    localStorage[slot ? 'peaks' + slot : 'shanhai'] = JSON.stringify(store)
  } catch {
    document.body.dataset.unsaved = '1'
  }
}
export function selectSlot(i) {
  save()
  freshEnglish = !!store.en
  slot = i
  for (let k in store) delete store[k]
  Object.assign(store, read(i))
  save()
}
export const L = (a, b) => (store.en ? b : a)
export const remap = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Space', 'KeyE']
export const keyName = (k) => (store.bindings[k] || k).replace(/^Key/, '')
export const relic = (i) =>
  L(
    ['灵芝 · 体魄 +22', '雷足 · 闪避震敌', '铜雀 · 绝技返 8 气', '劫火 · 处决爆破'],
    [
      'Reishi · +22 life',
      'Shock · rolls deal damage',
      'Sparrow · arts refund 8 qi',
      'Pyre · explosive executions',
    ],
  )[i]
export const daily = () => {
  const now = new Date(),
    seed = Number(now.toISOString().slice(0, 10).replaceAll('-', ''))
  return { seed, id: (seed * 7 + 3) % 10, w: (seed * 3) % 4 }
}
export const charms = () =>
  L(
    ['素手 · 不带赐福', '风印 · 回岚', '潮印 · 潮生', '雷印 · 天罚', '日印 · 焚日'],
    ['Bare hands', 'Gale · Slipstream', 'Sea · Tide', 'Storm · Skyfall', 'Sun · Wildfire'],
  )
export const pageName = (n) => maps[n].name[store.en]
export const nextPage = () => {
  let i = 0
  while (store.clears.includes(i)) i++
  return i
}
const honors = () => [
  ...maps.map((m, i) => pageName(i)),
  ...maps.map((m, i) => pageName(i) + L(' · 完成委托', ' · Contract')),
  ...L(
    [
      '初试锋芒 · 命中一百次',
      '一线生机 · 十次擦影',
      '手起刀落 · 三十次处决',
      '百兽退散 · 猎杀五十',
      '歃血 · 血契五重',
      '还魂 · 首次折返',
      '六镇 · 连战告捷',
      '逆命 · 险境胜出',
      '同舟 · 两道遗珍',
      '归名 · 全卷完结',
    ],
    [
      'First edge · 100 hits',
      'Narrow escape · 10 perfect rolls',
      'Mercy · 30 executions',
      'Cull · 50 kills',
      'Pact · 5 oath ranks',
      'Rebirth · first defeat',
      'Gauntlet · clear',
      'Defy fate · hard clear',
      'Twin relics',
      'Homecoming · finish all chapters',
    ],
  ),
]
export function stamp(g) {
  let win = g.phase === 'won',
    j = g.journey
  function earn(i) {
    if (!store.medals.includes(i)) store.medals.push(i)
  }
  if (win && j?.daily) {
    store.dailyRecord = {
      date: j.daily,
      seconds: Math.min(g.t, store.dailyRecord?.date === j.daily ? store.dailyRecord.seconds : Infinity),
    }
  } else if (win && j) {
    let n = j.id
    if (j.vow) {
      earn(n + 10)
      store.contracts ??= {}
      const code = n + '-' + j.vow
      store.contracts[code] = Math.min(g.t, store.contracts[code] || Infinity)
    } else {
      store.legacy = {
        to: n + 1,
        boons: g.b
          .map((rank, k) => ({ rank, k }))
          .filter((x) => x.rank)
          .sort((a, b) => b.rank - a.rank)
          .slice(0, 2)
          .map((x) => x.k),
      }
      if (!store.clears.includes(n)) store.clears.push(n)
      earn(n)
    }
  }
  ;[
    g.hits >= 100,
    g.perfect >= 10,
    g.finishes >= 30,
    g.kills >= 50,
    g.blood >= 5,
    g.phase === 'lost',
    g.rush && win,
    j?.hard && win,
    g.relics.length >= 2,
    store.clears.length >= 10,
  ].forEach((b, i) => {
    if (b) earn(20 + i)
  })
}
export function journal(state, g, B, chapter, back) {
  const en = store.en,
    p = (n) => '<p>' + n + '</p>',
    row = (id, k, v, on = false) =>
      B(id, '<span>' + k + '</span><b>' + v + '</b>', 'line' + (on ? ' picked' : ''))
  let title = '',
    body = '',
    label = L('山海猎妖　·　归墟长卷', 'Hunt of the Ten Lands')
  switch (state) {
    case 'map': {
      title = L('山海行卷', 'Expeditions')
      label += L('　卷 ', '　Part ') + Math.min(nextPage() + 1, maps.length) + ' / ' + maps.length
      body =
        '<div class="scrollmap">' +
        maps
          .map(
            (m, i) =>
              '<section style="--tint:#' +
              m.tip.toString(16).padStart(6, '0') +
              '">' +
              vignette(i) +
              '<strong>' +
              String(i + 1).padStart(2, '0') +
              '　' +
              m.name[en] +
              '</strong>' +
              (i <= nextPage()
                ? B(
                    'arc' + i,
                    (store.clears.includes(i) ? '✓ ' : '') + L('启程', 'Enter'),
                    i === nextPage() ? 'picked' : '',
                  )
                : '<small>' + L('未至', 'Locked') + '</small>') +
              (store.clears.includes(i) ? B('jobs' + i, L('委托', 'Contracts')) : '') +
              '</section>',
          )
          .join('') +
        '</div>' +
        B('difficulty', L('难度 · ', 'Mode · ') + L(['行者', '险境'], ['Normal', 'Hard'])[store.hard]) +
        back
      break
    }
    case 'contracts':
      title = maps[chapter].name[en] + L(' · 委托', ' · Contracts')
      label = L('兵器固定 · 选约启程 · 替换本档断点', 'Fixed arms · choose to start and replace checkpoint')
      body =
        vows
          .map((v, i) => {
            const best = store.contracts?.[chapter + '-' + (i + 1)]
            return B(
              'vow' + (i + 1),
              '<b>' +
                v[en] +
                '　' +
                weapons[arms[i]][en] +
                (best ? '　✓ ' + Math.ceil(best) + 's' : '') +
                '</b><br><small>' +
                v[2 + en] +
                '</small>',
              'oath',
            )
          })
          .join('') + back
      break
    case 'prologue': {
      let m = maps[chapter]
      title = pageName(chapter)
      label = L('渡口手记　', 'Ferry tales　') + String(chapter + 1).padStart(2, '0')
      body =
        p(m.open[en]) +
        p(m.clue[en]) +
        (store.legacy?.to === chapter
          ? p(
              L('携前地两道赐福 · ', 'Carry over · ') +
                store.legacy.boons.map((k) => boons[k][2 + en]).join(' / '),
            )
          : '') +
        p(L('十室　·　每室自动存档', '10 rooms · autosave at every entrance')) +
        (nextPage()
          ? row('charm', L('传承 · 点击更换', 'Legacy · cycle'), charms()[store.charm], true)
          : '') +
        (store.resume ? p(L('启程会替换本档续猎进度', 'Begin replaces the current checkpoint')) : '') +
        B('depart', L('启程', 'Embark'), 'primary') +
        back
      break
    }
    case 'slots':
      title = L('存档', 'Save slots')
      body =
        [0, 1, 2]
          .map((i) => {
            let s = read(i)
            return row(
              'slot' + i,
              (i === slot ? '◆ ' : '') + L('卷匣 ', 'Scroll ') + (i + 1),
              s.clears.length +
                '/' +
                maps.length +
                (s.resume ? L('　室 ', '　Room ') + (s.resume.room + 1) : ''),
              i === slot,
            )
          })
          .join('') + back
      break
    case 'medals':
      title = L('功名录', 'Honors')
      label += '　' + store.medals.length + '/' + honors().length
      body =
        back +
        '<div class="honors">' +
        honors()
          .map((a, i) => (store.medals.includes(i) ? '<b>◆ ' + a + '</b>' : '<span>◇ ' + a + '</span>'))
          .join('') +
        '</div>'
      break
    case 'credits':
      title = L('制作名单', 'Credits')
      body =
        p(L('山海猎妖　归墟长卷', 'Hunt of the Ten Lands')) +
        p(
          L(
            '设计、程序、美术、音响　山海猎妖项目组 · Codex',
            'Design, code, art and sound · Ronin project / Codex',
          ),
        ) +
        p('Three.js · Three.js authors<br>Ma Shan Zheng · LXGW WenKai') +
        p(L('献给每一个在黎明前撑船的人。', 'For those who row before dawn.')) +
        back
      break
    case 'settings':
      title = L('行装', 'Settings')
      body =
        row(
          'quality',
          L('画质', 'Graphics'),
          L(['自动', '精细', '轻量'], ['Auto', 'High', 'Light'])[store.quality],
        ) +
        row('volume', L('音量', 'Volume'), store.volume + ' %') +
        ['large', 'contrast', 'steady']
          .map((k, i) =>
            row(
              k,
              L(
                ['大号字幕', '色弱辅助 · 蓝橙', '减少晃动'],
                ['Large captions', 'Blue / orange palette', 'Reduce shake'],
              )[i],
              store[k] ? L('开', 'On') : L('关', 'Off'),
              store[k],
            ),
          )
          .join('') +
        B('keys', L('键位', 'Controls')) +
        B('credits', L('制作名单', 'Credits')) +
        back
      break
    case 'keys':
      title = L('键位', 'Controls')
      body =
        p(
          L(
            '点选后按新键。手柄左摇杆移动，方向键选单，A 确定，B 返回。',
            'Select then press a key. Pad · left stick to move, D-pad menus, A confirm, B back.',
          ),
        ) +
        remap
          .map((k, i) =>
            row(
              'bind' + i,
              L(
                ['上', '左', '下', '右', '连击', '绝技', '闪避', '处决'],
                ['Up', 'Left', 'Down', 'Right', 'Strike', 'Art', 'Roll', 'Execute'],
              )[i],
              keyName(k) + ['', '', '', '', ' / X', ' / Y', ' / A', ' / B'][i],
            ),
          )
          .join('') +
        B('default', L('还原', 'Defaults')) +
        back
      break
    default:
      return ''
  }
  return (
    '<div class="sheet"><article><span class="kicker">' +
    label +
    '</span><h1>' +
    title +
    '</h1>' +
    body +
    '</article></div>'
  )
}
