import { reserve } from './wells.js'
import { gap, goals, lip, reading, meets, bulletin, hollows } from './polders.js'
import { high, route } from './rules.js'
import { idx } from './maps.js'
import { offers } from './orders.js'
const q = (x) => x.toFixed(1)
export function detail(s, tr) {
  let { phase: p, level: L, w, time: t, limit: d } = s
  const left = (n) => Math.max(0, Math.ceil(n - t)) + 's'
  let text = ''
  switch (L) {
    case 1:
      if (p && s.west != null) {
        text = tr('北堤再塌需补，水深 ≤ 0.55|Patch second slips. Depth ≤ 0.55') + '<br>' + bulletin(s, tr)
        break
      }
      if (s.marks.some((m) => m.after)) {
        text = tr(
          '双裂会连塌两次，再塌掀走堤闸。及时再补，水深 ≤ 0.55|Double slips erase bank and gate. Rebuild after the second. Depth ≤ 0.55',
        )
        break
      }
      text = tr('裂口水深 ≤ 0.55 · 倒计时|Faults ≤ 0.55 · Countdown')
      break
    case 2:
      text = tr('砂坎列 |Cut column ') + (p ? 26 + p : '24–25') + tr(' · 各站按权重折算| · weighted intake')
      if (s.marks.some((m) => m.cap))
        text +=
          '<br>' +
          tr('用鱼嘴点站开关。两仓各达标，溢仓即败|Splitter toggles intake. Fill both. Overflow loses.')
      break
    case 3:
      text = tr('破冰安全间隔 |Safe break in ') + left(s.lastBreak + 8)
      break
    case 4:
      text =
        tr('吃水 |Draft ') +
        q2(d) +
        tr(' · 前方 | · Next ') +
        q2(w[route(s, Math.min(s.target, s.gain + 1))])
      if (s.stop >= 0)
        text +=
          '<br>' +
          (s.stop === s.gain
            ? tr(
                '靠岸！点船 · 筑堤接货 +7 工，吃水 +0.065；拖船卸货费 5 工，吃水 −0.095（最低 0.06）|At port! Tap boat. Bank loads +7 labor, +0.065 draft. Tow unloads for 5, −0.095 (min 0.06).',
              )
            : tr('距码头 |Port in ') + (s.stop - s.gain))
      break
    case 5:
      text =
        (s.pump ? tr('排水|Draining') : s.intake >= 0 ? tr('引水|Filling') : tr('停机|Idle')) +
        tr(' · 田深 | · Depth ') +
        q2(w[s.pond]) +
        (p >= 2 && t < 38 ? tr(' · 返盐停机 | · Reset in ') + left(38) : '')
      break
    case 6:
      text = t < d ? tr('自溃倒计时 |Breach in ') + left(d) : tr('泄口已开|Dam open')
      break
    case 7:
      text = tr('水桶 |Buckets ') + s.cargo + ' / 4'
      break
    case 8:
      text = t < d ? tr('停抽断流 |Pumps stop in ') + left(d) : tr('断流 · 停抽蒸发|Dry · Pumps off')
      break
    case 9:
    case 11:
      text =
        (high(s, t) ? tr('涨潮 · 关 |Flood · Close ') : tr('退潮 · 开 |Ebb · Open ')) +
        left((Math.floor(t / d) + 1) * d) +
        (L === 9
          ? tr('　流 |　Flux ') + q2(s.aux)
          : '<br>' +
            tr('堤 |Bank ') +
            q((s.bank * 100) / s.wave[0]) +
            '% ' +
            tr('潮 |Tide ') +
            q((s.aux * 100) / s.wave[0]) +
            '% ' +
            tr('田 |Field ') +
            q(s.cargo) +
            '/' +
            (4 + p * 2))
      break
    case 10:
      text = tr('每排间距至少三格|Leave 3 tiles between beds')
      break
  }
  const at = Math.floor(s.limit / 2)
  let warning = ''
  if (L === 2 && s.fishStart) {
    const a = s.fishStart
    warning =
      s.passage >= 6
        ? tr('鱼群已过|Fish passed')
        : (t < a ? tr('鱼群抵达 |Fish in ') + left(a) : tr('鱼群离开 |Fish leave in ') + left(a + 24)) +
          tr(' · 过鱼期 24 秒内两站同时关闭累计 | · Both shut during 24 s run ') +
          s.passage.toFixed(1) +
          '/6s'
  }
  if (L === 5) {
    if (s.intake >= 0)
      text += '<br>' + tr('源深 |Source ') + q2(w[s.intake]) + tr(' · 实抽 | · Draw ') + q2(s.rate) + '/s'
    if (p >= 2 && s.rinse < 12 + 3 * p)
      text +=
        '<br>' +
        (s.flushed ? tr('再浸 |Soak ') : tr('返盐后排至 ≤0.18，再浸 |Drain to ≤0.18 after reset, soak ')) +
        q(s.rinse) +
        '/' +
        (12 + 3 * p) +
        tr(' · 剩 | · Left ') +
        left(s.wave[0] - 13)
    else text += '<br>' + tr('收田深 ≤0.18|End depth ≤0.18')
  }
  if (L === 3 && p >= 2)
    warning = tr('复冻会撤回过凌。等它冻稳或二次破冰|Refreeze revokes passage. Wait or break again.')
  if (L === 4 && s.jam && !s.jam.done)
    warning = tr('橙标将淤高 3.2。先护坡或拖船|Shoal +3.2 at orange dot. Stone or tow.')
  if (L === 5 && p >= 3) {
    let end = s.wave[0] - 12
    warning =
      t <= end
        ? tr('涌泉将停机 |Spring stops pump in ') + left(end)
        : tr('涌泉已发，检查排水|Spring burst. Check drainage.')
  }
  if (L === 6 && p >= 2 && t <= d)
    warning =
      tr('泄流 |Flux ') +
      q2(s.surge) +
      tr(' · 超 0.61 伤村| · >0.61 hurts') +
      '<br>' +
      (t <= s.quake
        ? tr('余震封坝 |Slide in ') + left(s.quake) + tr(' · 留工再开| · Reopen after')
        : tr('震后再泄 |After slide ') + q2(s.late) + ' / 0.65')
  if (L === 7 && p >= 2) warning = tr('风助双火，可备四桶|Paired fires. Stock four buckets.')
  if (L === 8 && p >= 2 && t < d)
    warning =
      t <= at
        ? tr('泥堵无石护的管，倒计时 |Unlined pipes clog in ') + left(at)
        : tr('堵管不计限额，可另铺|Clogs free pipe slots.')
  if (L === 8 && s.marks.some((m) => m.load)) {
    const stop = s.marks.find((m) => m.load && !m.paid)
    text +=
      '<br>' +
      (stop
        ? tr('虹吸取九格，塘补差额|Siphon 3×3 then pond') +
          '<br>' +
          (t < stop.at
            ? tr('到达 |Arrives ') + left(stop.at)
            : tr('快供水 |Supply now ') + left(stop.due)) +
          tr(' · 需 | · Needs ') +
          stop.load +
          tr(' · 现须补 | · From pond ') +
          q(reserve(s, stop)) +
          (!s.detour
            ? '<br>' + tr('或筑堤点驿 · 8 土绕道免取一次|Or Bank camp · 8 soil to reroute one')
            : '')
        : tr('驿队已过，塘已补给 |Caravans served, pond spent ') + q(s.drawn))
  }
  if (L === 9 && p >= 2 && t <= d * 2)
    warning = tr('潮沙淤高 2.65。预挖橙点 ≥1 · |Sand +2.65. Pre-cut orange dots ≥1 · ') + left(d * 2)
  if (L === 10 && p >= 2)
    warning =
      tr('已布 |Beds ') +
      s.marks.length +
      tr('/5 · 满 3.5 点原排，3 工换网|/5 · At 3.5 refit on site for 3.')
  if (L === 11 && p >= 3)
    warning = tr('西端二次滑塌，补后守水深 ≤ 0.35|Second slide west. Rebuild to hold depth ≤ 0.35.')
  if (warning) text += '<br>' + warning
  if (s.order) {
    let o = s.order
    text +=
      '<br>' +
      tr(offers[o.n][0]) +
      ' · ' +
      (o.state
        ? tr(o.state > 0 ? '已兑付|Paid' : '未完成|Missed')
        : q(o.value) + ' · ' + left(o.due) + '<br>' + tr(offers[o.n][1]))
  }
  return text
}
function q2(n) {
  return n.toFixed(2)
}
export function signals(s, tr, label, dot) {
  let { level: L, time: t, phase: p, marks: M } = s
  const g = goals(s)
  if (g && s.phase === 4 && !s.inspections && gap(s) >= 0) label(gap(s), tr('断路 · 关闸|Gap · Shut'), true)
  if (g)
    for (let [j, side] of ['west', 'east'].entries()) {
      if (!g[side]) continue
      const x = hollows[j]
      for (let u = x - 1; u <= x + 1; u++) {
        const i = idx(u, lip(s, u))
        dot(i, 5, g[side] > 0 ? '#96fff2' : '#ffb34e')
      }
      label(idx(x, 27), reading(s, g, side, tr), !meets(s[side], g[side]))
    }
  if (L === 2)
    for (let j of [-1, 1])
      for (let x of p ? [26 + p] : [24, 25])
        dot(idx(x, Math.round(s.m.river(x)) + j * (p ? 8 : 7)), 5, '#ffb87b')
  if (L === 4)
    for (let j = s.gain + 1; j <= s.target; j++)
      dot(route(s, j), 3, s.w[route(s, j)] >= s.limit ? '#bbffed' : '#ffac6d')
  if (L === 4 && s.jam && !s.jam.done) {
    let i = route(s, s.jam.n)
    label(i, tr('淤 |Silt ') + Math.max(0, Math.ceil(s.jam.at - t)) + 's', s.wall[i] < 4)
    dot(i, 5, s.wall[i] < 4 ? '#ffb87b' : '#9cffee')
  }
  if (L === 9 && p >= 2 && t <= s.limit * 2)
    for (let j = -4; j <= 4; j++) {
      let i = M[0].i + j * 64
      dot(i, 5, s.delta[i] <= -1 ? '#9cffee' : '#ffaf53')
    }
  if (L === 4 && s.stop >= 0 && s.stop !== s.gain) label(route(s, s.stop), tr('埠|Pier'))
  if (L === 5 && s.intake >= 0) label(s.intake, tr('源 |In ') + q2(s.w[s.intake]), s.w[s.intake] < 0.1)
  if (s.order && !s.order.state) label(s.order.i, tr('令|Task'), true)
  M.forEach((m, j) => {
    let txt = '',
      red = false,
      timer = Math.max(0, Math.ceil(m.at - t))
    switch (L) {
      case 0:
        if (m.fallen) return
        for (let n = -3; n <= 3; n++) dot(m.i + n, 4, s.wall[m.i + n] >= 4 ? '#a9ffe6' : '#ffaf52')
        txt = tr('滑坡 |Slide ') + timer + 's'
        red = timer < 9
        break
      case 1:
      case 11:
      case 9:
        if (m.tide || L === 9) {
          txt = tr(s.gate[m.i] === 1 ? '闸闭|Shut' : '闸开|Open')
          red = high(s, t) !== (s.gate[m.i] === 1)
        } else {
          red = s.w[m.i] > (L === 11 ? 0.35 : 0.55) || (s.wall[m.i] < 0.01 && s.gate[m.i] !== 1)
          txt = timer ? timer + 's' : q(s.w[m.i])
          if (m.after && m.fallen < 2) {
            txt = (timer ? txt + ' · ' : '') + tr('再塌 |Slip ') + Math.max(0, Math.ceil(m.after - t)) + 's'
            if (m.after - t < 9) red = true
          }
        }
        break
      case 2:
        txt = '×' + m.weight + ' · ' + q(m.val)
        if (m.cap)
          txt = m.lost
            ? tr('溢仓|Flooded')
            : txt + '/' + m.cap + (m.closed ? tr(' 已关| Closed') : tr(' 取| In'))
        red = !!m.lost || m.val < s.target || (m.cap && !m.closed && m.val >= m.cap - 2)
        break
      case 3:
        if (m.state === 3 && !m.again) return
        txt = [timer + 's', tr('冰|Ice'), tr('候流|Flow')][m.state]
        if (m.again) txt = (txt || '') + ' ' + tr('复冻 |Ice ') + Math.ceil(m.again - t) + 's'
        red = m.state === 1
        break
      case 4:
        txt = s.stop === s.gain ? tr('靠岸 · 选货|Port · Cargo') : tr('船|Boat') + ' ' + s.gain
        red = s.stop === s.gain
        break
      case 5:
        txt = tr('深 |Depth ') + q2(s.w[m.i])
        red = s.w[m.i] > 0.18
        break
      case 6:
        txt = j ? tr('坝|Dam') : tr('湖|Lake')
        red = !!j
        break
      case 7:
        if (m.state >= 2) return
        red = m.state === 1
        txt = red ? tr('火 |Fire ') + Math.ceil(12 + m.at - t) + 's' : timer + 's'
        break
      case 8:
        if (m.load) {
          if (m.paid) return
          red = t >= m.at
          txt = red ? tr('供水 |Supply ') + Math.ceil(m.due - t) + 's' : tr('驿 |Camp ') + timer + 's'
          for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++) dot(m.i + 64 * a + b, 3, red ? '#ffb16c' : '#fff2b4')
        } else if (m.pipe) {
          txt = tr(
            t >= s.limit ? '停|Off' : m.blocked ? '堵|Clog' : s.wall[m.i] >= 4 ? '护|Lined' : '管|Pipe',
          )
          red = t < s.limit && !!m.blocked
        } else {
          dot(m.i, 5, s.delta[m.i] >= 1 || s.gate[m.i] === 1 ? '#bffff2' : '#ff7339')
          return
        }
        break
      case 10:
        txt = m.full ? tr('满|Full') : q(m.val)
        red = !!m.full
        break
    }
    label(m.i, txt, red)
  })
}
