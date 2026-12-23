import { goals, reading, meets } from './polders.js'
// Written from the state that lost the wave, also used for no-input forecasts.
export function cause(s, tr) {
  let M = s.marks,
    d = (x) => x.toFixed(2)
  if (s.failure === 'buried')
    return tr('余震重新封坝。震后泄量 |Aftershock resealed dam. Reopen for ') + d(s.late) + ' / 0.65'
  if (s.failure === 'brine')
    return (
      tr('返盐后先排至 0.18，再引深水复浸。|Drain to 0.18 after brine, then refill from deep water. ') +
      d(s.rinse) +
      '/' +
      (12 + 3 * s.phase) +
      tr(' · 上次取水源深 | · Last intake depth ') +
      d(s.sourceDepth)
    )
  if (s.failure === 'thirst')
    return tr(
      '驿队等了 18 秒。到达后用虹吸点驿，可预约。|Caravan missed. Siphon at the camp in the 18 s window, or schedule it.',
    )
  if (s.failure === 'empty')
    return tr(
      '陂塘抽空。在驿站九格内预挖蓄水，晚些再供。|Pond ran dry. Deepen the nine cells at camp, then deliver later.',
    )
  if (s.failure === 'path')
    return tr(
      '36s · 撤离路断了。东堤低处筑回或关闸，撤完再开。|36s · Escape route cut. Rebuild or close east gates until safe.',
    )
  if (s.failure === 'storage') {
    const g = goals(s),
      k = !meets(s.west, g.west) ? 'west' : 'east'
    return (
      g.at +
      's · ' +
      reading(s, g, k, tr) +
      ' · ' +
      (g[k] < 0
        ? tr('撤离路进水。关闸或筑回旧堤。|Escape path flooded. Gate or rebuild the old cut.')
        : tr('分洪不足。往青点深挖或开闸。|Too little diverted. Cut deeper or open the gate.'))
    )
  }
  if (s.failure === 'fire')
    return tr(
      '一处火场烧过 12 秒，损村 27。提前储水，复燃前回溯。|A fire burned past 12 s, costing 27 health. Stock water or rewind.',
    )
  if (s.failure === 'fish')
    return tr(
      '鱼道未通。鱼群抵达后 24 秒内，同时关闭两站累计 6 秒。|Fish stranded. Shut both intakes together for 6 s within the 24 s window.',
    )
  if (s.failure === 'overflow')
    return tr('溢仓。鱼嘴点站停取，留意权重。|Overflow. Use Splitter on tanks to stop intake.')
  if (s.level === 6 && s.gain < s.target)
    return tr(
      '自溃前泄量不足。沿坝连续爆破，跨过两列。|Too little released. Blast through both dam columns.',
    )
  if (s.hp <= 0) {
    if (s.peak > 0.12)
      return (
        tr('村心最高水深 |Peak home depth ') +
        d(s.peak) +
        tr('，超过 0.12。试水查入口，别只堵正面。| exceeds 0.12. Test for flow around the sides.')
      )
    return tr(
      s.level === 3
        ? '破冰太密，间隔至少 8 秒。|Leave 8 s between breaks.'
        : '泄得太急。错峰开口，流量控制在 0.61 内。|Stagger outlets. Keep release below 0.61.',
    )
  }
  switch (s.level) {
    case 0:
      return tr(
        s.gain > s.upper
          ? '灌过量。渠中竖闸，或在橙点筑堤。|Overfilled. Gate the cut or bank the orange dot.'
          : s.phase === 1
            ? '查滑坡带。先护坡，或滑坡后重挖。|Line the channel or re-dig after the slide.'
            : '灌量不足。深挖高处，查渠口是否封死。|Deepen high points. Check the mouth for a blockage.',
      )
    case 1:
      return (
        tr('险口超深 |Faults over 0.55 for ') +
        d(s.time - s.gain) +
        tr(' 秒。再塌会连闸冲走，留工补口。| s. Reserve labor for second slips that remove gates.')
      )
    case 2:
      return (
        tr('两仓实收 |Tanks ') +
        M.map((m) => d(m.val)).join(' · ') +
        tr('。给欠水的一支拓宽砂口。|. Widen the cut on the short side.')
      )
    case 3:
      return (
        tr('未通冰坝 |Uncleared ') +
        M.filter((m) => m.state !== 3).length +
        tr('。复冻后再破，留出过水时间。|. Allow flow time after thawing new ice.')
      )
    case 4:
      return tr(
        s.gain === s.stop
          ? '停在码头。用筑堤或拖船点船选货。|Still docked. Bank or Tow on boat to trade.'
          : '未到港。浅滩加深，或在码头用拖船减载。|Grounded. Deepen shallows or unload at port.',
      )
    case 5:
      return (
        tr(
          s.w[s.pond] > 0.18
            ? '田心水深超 0.18，需再排水。|Still over 0.18. Drain again.'
            : '盐未洗净。找上游深水，延后排水。|Draw deeper upstream water. Drain later.',
        ) +
        tr(' · 上次取水源深 | · Last intake depth ') +
        d(s.sourceDepth)
      )
    case 8:
      if (s.drawn > 0)
        return (
          tr('驿队从塘补了 |Caravans took ') +
          d(s.drawn) +
          tr(
            '。深挖驿下九格，让河水多留些。| from storage. Dig the nine camp tiles to hold more river water.',
          )
        )
      return tr('存水不足。补漏，查管口堵塞和取水深度。|Low reserves. Check leaks, clogs and intake depth.')
    case 9:
      return (
        tr('错潮或无流 |Lost tide or flow ') +
        d(s.time - s.gain) +
        tr(' 秒。退潮还要疏通潮沙。| s. Clear sand on ebb.')
      )
    case 10:
      return tr('泥沙不足。上游拦截，满排后换排。|Low sediment. Catch upstream. Replace full beds.')
    case 11:
      return (
        tr('最弱项 · |Limiting factor · ') +
        tr(
          s.bank <= s.aux && s.bank / s.wave[0] <= s.cargo / (4 + 2 * s.phase)
            ? '西堤超深，补险口。|Brace western faults.'
            : s.aux / s.wave[0] <= s.cargo / (4 + 2 * s.phase)
              ? '潮闸错时，涨关退开。|Close on flood, open on ebb.'
              : '南田灌量不足，拓宽渠口。|Widen southern irrigation.',
        )
      )
    default:
      return tr('未达水令|Quota missed')
  }
}
export const health = (x) =>
  x === 100 || x === 0
    ? String(x)
    : x > 99.9
      ? '99.9+'
      : x < 0.1
        ? '<0.1'
        : (Math.floor(x * 10) / 10).toFixed(1)
// Select a point just ahead of a change. Does not modify the live river.
export function nextStop(frames, index) {
  let a = frames[index]
  for (let k = index + 1; k < frames.length; k++) {
    let s = frames[k],
      t = s.time,
      L = s.level
    const crossed = (x) => x > a.time && x <= t
    if (
      s.hp < a.hp ||
      crossed(goals(a)?.at) ||
      s.failure ||
      s.marks.some(
        (m, j) =>
          crossed(m.at) ||
          crossed(m.after) ||
          crossed(a.marks[j]?.again) ||
          (m.cap && m.val >= s.target && a.marks[j].val < s.target) ||
          (m.full && !a.marks[j].full),
      ) ||
      (L === 4 && (s.stop === s.gain || crossed(s.jam?.at))) ||
      (L === 2 && crossed(s.fishStart)) ||
      (L === 5 && ((s.phase >= 2 && crossed(38)) || (s.phase >= 3 && crossed(s.wave[0] - 12)))) ||
      (L === 6 && (crossed(s.limit) || crossed(s.quake))) ||
      (L === 8 && (crossed(s.limit) || (s.phase >= 2 && crossed(Math.floor(s.limit / 2))))) ||
      ((L === 9 || L === 11) && Math.floor(t / s.limit) !== Math.floor(a.time / s.limit))
    ) {
      return Math.max(index + 1, k - 1)
    }
  }
  return frames.length - 1
}

// The last star rewards a local feat or a completed optional commission.
export function merit(s) {
  const l = s.level
  switch (l) {
    case 0:
      return ['田收距上限 ≤2|Harvest within 2 of cap', s.gain >= s.upper - 2]
    case 1:
      return ['险口超深 ≤3 秒|Faults over depth ≤3 s', s.time - s.gain <= 3]
    case 2:
      return ['两仓差 ≤2|Tank gap ≤2', Math.abs(s.aux - s.bank) <= 2]
    case 3:
      return ['不闯冰凌|No upstream surge', s.iceSurges === 0]
    case 4:
      return ['吃水 ≥0.30|Draft ≥0.30', s.limit >= 0.3]
    case 5:
      return ['净度 ≥90|Purity ≥90', s.aux >= 90]
    case 6:
      return ['震后泄量 ≥1.4|Aftershock flow ≥1.4', s.late >= 1.4]
    case 7:
      return ['余桶 ≥2|Spare buckets ≥2', s.cargo >= 2]
    case 8:
      return ['塘补 ≤12|Pond spent ≤12', s.drawn <= 12]
    case 9:
      return ['安全 ≥110 秒|Safe ≥110 s', s.gain >= 110]
    case 10:
      return ['留沙 ≥31|Silt ≥31', s.gain >= 31]
    case 11:
      return ['合龙 ≥85|Confluence ≥85', s.gain >= 85]
  }
}
export function starsFor(s) {
  if (s.status !== 'win') return 0
  return 1 + Number(s.hp >= 75) + Number(s.deeds > 0 || merit(s)[1])
}
