import { basin } from './basin.js'
import { land } from './rules.js'
export const W = 64,
  H = 36,
  N = W * H,
  Hz = 8
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  idx = (x, y) => x + y * W
export const stages = [
  {
    title: '桃溪口|Peach Brook',
    name: '山洪|Cloudburst',
    intro:
      '师父留下两把锹。山雨要来，给南田留一道水，北岸还有人家。|Two spades and a storm. Feed the southern fields and spare the northern homes.',
    river: (x) => 16 + 3 * Math.sin(x * 0.13),
    town: [43, 7],
    pool: [24, 27],
    budget: 42,
    waves: [
      [72, 1.25, 1],
      [82, 1.65, 6],
      [96, 2.3, 11],
    ],
  },
]
export function terrain(s) {
  const m = stages[s.level],
    {
      river: r,
      town: [tx, ty],
      pool: [px, py],
    } = m
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = idx(x, y),
        d = Math.abs(y - r(x)),
        base = (W - x) * 0.052
      let h =
        base +
        clamp((d - 2) * 0.84, 0, 2.7) +
        0.11 * Math.sin(x * 0.6 + y * 0.93) +
        0.08 * Math.cos(y * 0.68 - x * 0.35)
      h += Math.pow(Math.max(0, d - 11), 1.42) * 0.26
      if (Math.abs(x - tx) < 5 && Math.abs(y - ty) < 5) h = Math.min(h, base + 0.91 + Math.abs(y - ty) * 0.04)
      if (Math.abs(x - tx) < 4 && y >= ty && y <= r(x)) h = Math.min(h, base + 1.05)
      if ([0, 5, 8, 11].includes(s.level)) {
        if (Math.hypot(x - px, y - py) < 5.7) h = base + 4.1
        if (Math.hypot(x - px, y - py) < 4) h = base + 1.15
      }
      h = basin(s, x, y, land(s, x, y, h, base, d), base)
      s.b[i] = h
      s.w[i] = Math.max(0, base + 0.78 + (s.level === 1 ? 0.65 : 0) - h) * (d < 4)
    }
}
export function add(title, name, river, town, pool, budget, skill, help, intro, unit, waves) {
  stages.push({ title, name, river, town, pool, budget, skill, help, intro, unit, waves })
}
add(
  '天河堤|Sky Levee',
  '悬河|Perched river',
  (x) => 18 + 2 * Math.sin(x * 0.18),
  [40, 6],
  [21, 27],
  32,
  '埽捆|Fascine',
  '5 工，在裂口周围 3 格内打入柴埽，增高 2.8 并护坡|5 labor. Brace the nearest fault within 3 cells, raising it 2.8.',
  '大河悬在屋顶。标点会轮番崩塌，守足安全秒数。可用埽捆，或垫厚险口。|Perched above the roofs. Brace the fault marks or raise their beds. Keep them dry long enough.',
  '安全秒|Safe s',
  [
    [85, 0.73, 73],
    [94, 0.91, 82],
    [96, 1.1, 83],
    [111, 1.23, 98],
    [119, 1.3, 108],
  ],
)
add(
  '鱼嘴渡|Fishmouth',
  '分水|Bifurcation',
  (x) => 17 + 1.3 * Math.sin(x * 0.14),
  [52, 6],
  [40, 26],
  37,
  '鱼嘴|Splitter',
  '5 工向右筑三格分水脊。限量站三格内改为免费切换取水|5 labor for a three-cell ridge. Within 3 of a capped station toggle intake free.',
  '江心分成两支，先凿两口砂坎。两站均须达标。标点旁是本汛需水比。|Cut the two bars. Water both branches. Marks show demand weights.',
  '双灌|Pair',
  [
    [80, 0.82, 8],
    [97, 0.74, 12],
    [109, 0.78, 15],
    [114, 0.89, 16],
    [120, 0.91, 20],
  ],
)
add(
  '凌峡|Ice Narrows',
  '流冰|Ice runs',
  (x) => 16 + 4 * Math.sin(x * 0.16),
  [47, 6],
  [18, 28],
  35,
  '破冰|Thaw',
  '5 工，击碎标点三格内冰坝。连破间隔不足 8 秒伤村 24|5 labor to break a marked jam. Breaks less than 8 s apart cost 24 health.',
  '下游有冰时，上游破冰会掀起漫岸水。每道冰坝解封后，水流过坝才计数。新冰按秒抵达。|Thaw downstream first to avoid a lateral surge. Count free passes once water crosses each thawed jam. Watch for fresh ice.',
  '过凌|Clear',
  [
    [92, 0.57, 3],
    [100, 0.72, 4],
    [108, 0.83, 5],
    [117, 0.88, 6],
    [125, 0.96, 7],
  ],
)
add(
  '柳洲|Willow Isle',
  '漕运|Convoy',
  (x) => 18 + Math.cos(x * 0.19) * 1.6,
  [46, 5],
  [17, 29],
  29,
  '拖船|Tow',
  '汛前免费换道，汛中船旁 5 工拖一格|Free lane switch in planning. Tow for 5 labor.',
  '放水前点船换航线。虚线为航道，两次靠岸，点船选货。缺水挖滩或拖。|Tap ship with Tow before launch to switch route. Choose cargo twice at port. Dig or tow on shoals.',
  '里程|Route',
  [
    [92, 0.83, 48],
    [97, 0.69, 48],
    [98, 0.63, 48],
    [104, 0.57, 48],
    [108, 0.5, 48],
  ],
)
add(
  '白卤荡|Salt Marsh',
  '洗盐|Desalination',
  (x) => 17 + 2.1 * Math.cos(x * 0.24),
  [46, 5],
  [23, 26],
  38,
  '水车|Wheel',
  '5 工，标点三格内切换水车排水，远处湿格改作引水源|5 labor. Near the salt mark toggle drainage. Tap distant water to draw instead.',
  '用活水浸盐，末了抽干。选深水，长管限流。末深须 ≤ 0.18。第三汛起返盐后先排再浸。|Draw deep water. Long pipes limit flow. End at depth ≤0.18. From wave 3 drain and soak again after brine.',
  '净度|Pure',
  [
    [85, 0.73, 30],
    [93, 0.84, 43],
    [106, 0.92, 54],
    [111, 1, 68],
    [120, 1.21, 75],
  ],
)
add(
  '坠星湖|Starfall Lake',
  '堰塞|Landslide',
  (x) => 17 + 2 * Math.sin(x * 0.22),
  [45, 8],
  [17, 26],
  31,
  '爆破|Blast',
  '5 工，炸低所点十字五格各 3.25|5 labor. Lower a cross of five cells by 3.25.',
  '山石落入河心。赶在自溃前泄湖，标点示坝与湖。第三汛起余震重封两列坝，留工再炸。|Release before collapse. From wave 3 a slide seals both columns. Save labor to reopen.',
  '泄量|Outflow',
  [
    [85, 0.38, 1.8],
    [94, 0.45, 1.9],
    [99, 0.5, 2],
    [109, 0.58, 2],
    [113, 0.62, 2],
  ],
)
add(
  '走灯滩|Lantern Run',
  '夜火|Night fires',
  (x) => 16 + 4 * Math.cos(x * 0.17),
  [45, 6],
  [21, 27],
  47,
  '水龙|Bucket',
  '5 工从深度 0.4 以上处取两桶，向火点泼水免费|5 labor to draw two buckets at depth 0.4. Douse marked fires for free.',
  '堰湖泄出的木料起火了。取水备桶，起火后 12 秒内泼水或引水，漏一处损村 27 并落败。|Driftwood is burning. Douse within 12 s by bucket or river. One miss costs 27 health and loses.',
  '灭火|Fires',
  [
    [83, 0.67, 4],
    [91, 0.88, 5],
    [100, 0.91, 6],
    [105, 0.94, 7],
    [111, 1.06, 8],
  ],
)
add(
  '望雨陂|Raincatch',
  '伏旱|Dry season',
  (x) => 15 + 2 * Math.sin(x * 0.27),
  [49, 6],
  [25, 25],
  39,
  '虹吸|Siphon',
  '断流前 5 工在湿格铺管，最多三管。到驿 18 秒内点驿供水，或筑堤点驿耗 8 土绕道，每汛一次|Before cutoff: 5 labor per wet tap, max 3. In 18 s supply camp or use Bank to reroute once for 8 soil.',
  '旱季断流并蒸发，尽早安装虹吸管。补好陂塘边的漏口，保住结算水深。|Install pipes before drought. Seal leaks to keep enough depth through evaporation.',
  '存深|Depth',
  [
    [87, 0.65, 1.15],
    [96, 0.7, 1.28],
    [106, 0.82, 1.4],
    [112, 0.9, 1.43],
    [121, 1, 1.5],
  ],
)
add(
  '海门|Sea Gate',
  '倒灌|Tides',
  (x) => 17 + 2 * Math.cos(x * 0.14),
  [44, 7],
  [21, 27],
  36,
  '潮闸|Tidegate',
  '5 工，标点三格内切换整排潮闸|5 labor. Toggle the entire tide gate at its mark.',
  '涨潮关排闸，退潮开。涨时挡住逆流、退时排出淡水才加安全秒。|Close on flood tide. Open on ebb. Secure seconds by stopping backwash then passing fresh water.',
  '安全秒|Safe s',
  [
    [90, 0.63, 66],
    [97, 0.76, 70],
    [106, 0.82, 77],
    [116, 0.94, 85],
    [125, 1.02, 92],
  ],
)
add(
  '赭扇|Ochre Fan',
  '造田|Alluvium',
  (x) => 17 + 4 * Math.sin(x * 0.11),
  [43, 5],
  [17, 27],
  40,
  '沉排|Silt bed',
  '新排 5 工，间隔 ≥3 格。第三汛起限五排，满排原地换网 3 工|New bed 5 labor, spacing ≥3. From wave 3, five beds. Refit full beds for 3.',
  '洪水带来良田。迎着混水设排，泥越多淤得越快，也会让水改道。|Set beds across brown currents. Deposits build land and may deflect flow.',
  '留沙|Silt',
  [
    [87, 0.82, 15],
    [95, 0.87, 17],
    [103, 0.98, 20],
    [111, 1.11, 22],
    [122, 1.18, 25],
  ],
)
add(
  '百川归|Confluence',
  '合龙|Final flood',
  (x) => 17 + 2 * Math.cos(x * 0.14),
  [45, 6],
  [23, 27],
  52,
  '合龙|Command',
  '5 工，在东口切潮闸，西段补标出的险口 3.2|5 labor. Toggle the east tide gate or brace a west fault by 3.2.',
  '师父的末令。涨关退开，守西堤，还要引水到南田。三项取最低进度。|Last orders. Work the tide gate, brace west and feed south. Lowest of three scores counts.',
  '合龙|Unity',
  [
    [96, 0.97, 65],
    [105, 1.02, 67],
    [111, 1.1, 69],
    [121, 1.19, 70],
    [128, 1.25, 72],
    [140, 1.32, 74],
  ],
)
