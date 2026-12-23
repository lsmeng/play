// All battlefields share this polar shore and these outcrops with the physics.
export const maps = [
  {
    name: ['丹枫渡', 'Maple Ford'],
    air: 0xa8dad7,
    rock: 0x286664,
    tip: 0xf16e18,
    leaf: 0xad160f,
    rim: (a) => 9.1 + 1.31 * Math.cos(2 * a + 0.5) + 1.07 * Math.sin(3 * a) + 0.52 * Math.cos(6 * a),
    wall: [
      [-4, -2, 1.15],
      [4, 1, 0.96],
    ],
    local: [0, 1, 2, 3],
    boss: 24,
    guards: [2, 3, 1, 0],
    clue: ['枫渡 · 闪过浅滩，借水回气', 'Roll through the stream for qi'],
    open: [
      '渡船靠了岸，船上只有一把刻着你名字的桨。对岸九尾衔走最后一盏灯。',
      'A boat returns empty. Your name is cut into its oar. Across the ford a fox steals the last light.',
    ],
    turn: [
      '灯里有小妹的声音。她顺着水往上游走，要找烧掉渡船的人。',
      'Your sister speaks from the lamp. She went upstream, hunting the one who burned the ferry.',
    ],
    end: [
      '九尾放下灯。灯油是山川遗失的姓名。去潭底，那儿还沉着一船。',
      'The fox lets go. The lamp burns forgotten names. A boatful still lies beneath the tarn.',
    ],
  },
  {
    name: ['碧落潭', 'Azure Tarn'],
    air: 0x77cad1,
    rock: 0x216279,
    tip: 0xff94aa,
    leaf: 0x277558,
    sun: 0xc5faff,
    rim: (a) => 8.45 + 2.28 * Math.cos(2 * a) - 1.3 * Math.cos(4 * a) + 0.7 * Math.sin(5 * a),
    wall: [
      [-3, 3, 0.83],
      [3, -3, 1.21],
      [3.8, 3, 0.85],
    ],
    local: [4, 5, 6, 7],
    guards: [7, 6, 4, 5],
    boss: 25,
    clue: ['潮来时顺流击水 · 横闪避开暗涌', 'Cross the tide on a roll to dodge the undertow'],
    open: [
      '篙尖触不到底，水下却传来敲门声。你把船灯放在莲叶上。',
      'The pole finds no bottom. There is a knock from below. You set the lamp on a lily pad.',
    ],
    turn: [
      '水下的船舱里挂着一张张写满名字的鱼皮。螣蛇守着它们，不许天光落下。',
      'Names cover the fish skins in the hold. A winged serpent shields them from daylight.',
    ],
    end: [
      '你把鱼皮缝成一面帆。迎光一照，上面显出扶桑的枝条。',
      'Sewn into a sail, the skins reveal a sun tree when held to the light.',
    ],
  },
  {
    name: ['扶桑台', 'Sun Terrace'],
    air: 0xffdb9f,
    rock: 0x623524,
    tip: 0xffce3e,
    leaf: 0xcb5e13,
    sun: 0xffdc9e,
    rim: (a) =>
      Math.min(11.5, 8.6 / Math.max(0.7, Math.abs(Math.sin(a)), Math.abs(Math.cos(a)))) -
      2.1 * Math.cos(2 * a),
    wall: [
      [-5, -3, 0.7],
      [5, -3, 0.7],
      [-5, 3, 0.7],
      [5, 3, 0.7],
    ],
    local: [8, 9, 10, 11],
    guards: [11, 9, 10, 8],
    boss: 26,
    clue: ['日晷 · 避开转动的火线，靠近金柱聚气', 'Dodge the revolving sunbeam · pillars grant qi'],
    open: [
      '扶桑只剩半株。树下有人按你的身量立了一座空坟。',
      'Half a sun tree remains. Someone has dug a grave exactly your size.',
    ],
    turn: [
      '墓碑后压着一张船票。日期是明天，去处是没有春天的白泽川。',
      'A ferry ticket lies behind the stone. Tomorrow, it says. Bound for the river without spring.',
    ],
    end: [
      '金乌吐出船票的另一半，上面有小妹的手印。你把两张票都收好。',
      'The crow gives up a second ticket bearing a small handprint. You keep both.',
    ],
  },
  {
    name: ['白泽川', 'Snow River'],
    air: 0xceebfe,
    rock: 0x779bbb,
    tip: 0xf6fbff,
    leaf: 0x76b5c5,
    sun: 0xbdd9ff,
    rim: (a) => 8.8 + 2.46 * Math.cos(2 * a + 0.63) + 0.89 * Math.cos(5 * a) + 0.61 * Math.sin(8 * a),
    wall: [
      [-3, -4, 1.1],
      [3, 4, 1.2],
    ],
    local: [12, 13, 14, 15],
    guards: [13, 15, 12, 14],
    boss: 27,
    clue: ['冰河滑行 · 收步前反推，雪岸可停', 'Countersteer on ice · snow stops your slide'],
    open: [
      '川上每隔十步，冰里便封着一对脚印。一双大，一双小。',
      'Two sets of tracks lie frozen beneath the river. One large, one small.',
    ],
    turn: [
      '鹿蜀用角挑破冰层。小脚印慢慢浮起，穿过你的身体。大脚印留下了。',
      'A white hart breaks the ice. The small footprints rise and pass through you. The larger ones stay.',
    ],
    end: [
      '你认出那双草鞋。那夜点火的人，原来是你。',
      'You know the weave of those sandals. You lit the fire that night.',
    ],
  },
  {
    name: ['焚星岭', 'Cinder Ridge'],
    air: 0xe17d61,
    rock: 0x4c3138,
    tip: 0xff8e27,
    leaf: 0xc83111,
    sun: 0xffb388,
    rim: (a) => 8.85 + 1.3 * Math.sin(5 * a) + 1.11 * Math.cos(3 * a) + 0.34 * Math.sin(9 * a),
    wall: [
      [-4, 1, 1.16],
      [3.2, -3, 0.96],
      [3, 3, 1.02],
    ],
    local: [16, 17, 18, 19],
    guards: [18, 17, 16, 19],
    boss: 28,
    clue: [
      '火脉会喷发 · 击退敌人入火，自己及时离开',
      'Lure beasts onto hot seams · leave before they erupt',
    ],
    open: [
      '山口那家烧炭铺还在。掌柜记得你来买过满满一船炭。',
      'The charcoal seller remembers the boatload you bought.',
    ],
    turn: [
      '你问他为什么。他说，那夜星星落下来，碰到水便化成了人，和我们一模一样。',
      'Stars fell that night, he says. Where they touched the water they became people exactly like us.',
    ],
    end: [
      '穷奇的灰里露出一只纸船。小妹写道，哥哥，让我替你记得。',
      'A paper boat survives the ash. Your sister wrote: Let me remember for you.',
    ],
  },
  {
    name: ['不周巅', 'Skybreak'],
    air: 0x5a85a3,
    rock: 0x29395a,
    leaf: 0x69629e,
    tip: 0xc0eafa,
    sun: 0xadbbff,
    rim: (a) => 8.66 + 1.91 * Math.cos(4 * a) + 0.89 * Math.cos(8 * a),
    wall: [
      [0, -5.4, 1.35],
      [5, 0, 1.25],
      [-5, 0, 1.25],
    ],
    local: [20, 21, 22, 23],
    guards: [21, 22, 23, 20],
    boss: 29,
    clue: ['天倾 · 脉冲会把你拉向中央，闪避脱身', 'Gravity pulses pull inward · roll to escape'],
    open: [
      '断山顶上，天被缝了起来。针脚和你缝帆的针脚一样。',
      'The sky is stitched shut. You know the stitches from mending the sail.',
    ],
    turn: [
      '烛龙闭眼。你看见一千艘同样的船，一千个自己，都在一遍遍放火。',
      'The dragon shuts its eyes. A thousand boats. A thousand copies of you, each setting the same fire.',
    ],
    end: [
      '原来星星是人间的倒影。你烧掉一条船，就有另一个世界的小妹没能上岸。',
      'The stars were reflections. Each time you burned a boat, a sister somewhere failed to reach shore.',
    ],
  },
  {
    name: ['鸣竹关', 'Whistling Pass'],
    air: 0xa8d7bc,
    rock: 0x205747,
    leaf: 0x467a31,
    tip: 0xefe68f,
    sun: 0xe3ffc6,
    rim: (a) => 7.3 + 3.42 * Math.cos(2 * a) + 1.01 * Math.cos(4 * a) + 0.85 * Math.sin(6 * a),
    wall: [
      [-2.35, -2.7, 0.64],
      [2.33, 2, 0.65],
      [0, 5.54, 0.94],
    ],
    local: [1, 6, 11, 17, 12],
    guards: [6, 1, 17, 11],
    boss: 30,
    clue: ['逆风关 · 竹间横风能偏转飞羽，弓箭可穿风', 'Crosswinds bend enemy shots · arrows fly true'],
    open: [
      '你循着竹哨走进倒影。这里也有一座渡口，只是船都挂在天上。',
      'A bamboo whistle leads into the reflection. Boats hang above an upside-down pier.',
    ],
    turn: [
      '青鸾模仿小妹吹哨，却把最后两个音吹反了。你跟着吹了一遍。',
      'The luan copies your sister but reverses the last two notes. You echo the tune.',
    ],
    end: [
      '逆风带来一句回音。哥哥，这一次别再点火了。',
      'Her reply rides the wind. Brother, leave the torch unlit this time.',
    ],
  },
  {
    name: ['玄礁海', 'Reef of Echoes'],
    air: 0x93cbd7,
    rock: 0x24354a,
    leaf: 0x934865,
    tip: 0xffb395,
    sun: 0xaee8fb,
    rim: (a) => 8.69 + 1.51 * Math.cos(3 * a + 1.07) + 0.83 * Math.sin(7 * a),
    wall: [
      [0, 0, 1.28],
      [-4.6, 1, 0.9],
      [3.9, -2, 1.2],
    ],
    local: [10, 23, 5, 4, 14],
    guards: [10, 4, 23, 5],
    boss: 31,
    clue: ['礁石能挡飞弹 · 潮退时沿着贝壳拾护符', 'Rocks block shots · collect wards as the tide ebbs'],
    open: [
      '黑礁排开像一行牙齿。每当退潮，礁石就长出一点。',
      'The teeth of the reef grow longer at every ebb.',
    ],
    turn: [
      '有一座岛在往外海爬。岛背上的村子，屋屋都亮着灯。',
      'An island is crawling out to sea. Every house on its back is lit.',
    ],
    end: [
      '你替负岳取下背上的铁锚。它驮着一村人赶往擂鼓的海岸。',
      'Freed of its anchor, the island carries a village toward the drums.',
    ],
  },
  {
    name: ['雷鼓原', 'Thunder Steppe'],
    air: 0xf3c18d,
    rock: 0x854a2d,
    leaf: 0xa74316,
    tip: 0xf6c453,
    sun: 0xffddb2,
    rim: (a) => 9 + 2.14 * Math.cos(2 * a + 1.66) + 1.15 * Math.sin(4 * a - 0.2),
    wall: [
      [-3.5, -3.5, 0.86],
      [3.5, 3.5, 0.86],
      [-3.5, 3.5, 0.86],
      [3.5, -3.5, 0.86],
    ],
    local: [5, 18, 15, 2, 9],
    guards: [5, 2, 18, 15],
    boss: 32,
    clue: [
      '雷鼓 · 每五秒一道追雷，诱它劈向敌群',
      'Drumbeat every five seconds · bait lightning into herds',
    ],
    open: [
      '海岸尽头是金色的原野。人们把失去的名字刻在鼓皮上，日夜敲打。',
      'Gold fields stretch beyond the coast. People beat their lost names on drums day and night.',
    ],
    turn: [
      '雷兕背着最后两面鼓。一面写着你，一面写着她。每敲一次，字就淡一点。',
      'Two drums remain. Your name, and hers. Each beat wears them away.',
    ],
    end: [
      '你用刀挑断鼓绳。没有人再说话。寂静里，你听见归墟的水声。',
      'You cut the cords. In the silence at last you hear water running into the abyss.',
    ],
  },
  {
    name: ['归墟眼', 'Mouth of Night'],
    air: 0x726fa1,
    rock: 0x3d2754,
    leaf: 0xd7659c,
    tip: 0xffbc8c,
    sun: 0xe8d4ff,
    rim: (a) => 9.36 + 1.53 * Math.cos(5 * a - 0.42) + 0.78 * Math.sin(10 * a),
    wall: [
      [0, -4.2, 0.88],
      [3.64, 2.1, 0.88],
      [-3.64, 2.1, 0.88],
    ],
    local: [3, 20, 16, 13, 23, 17],
    guards: [3, 22, 20, 16],
    boss: 33,
    clue: ['回梦 · 旧脚印会爆开，切勿原路折返', 'Your footprints erupt after a delay · do not backtrack'],
    open: [
      '水向天上流去。渡船系在一颗星上。船头另一个你，正擦亮火石。',
      'Water flows upward. The ferry is moored to a star. Your other self strikes a flint.',
    ],
    turn: [
      '你认出来了。船上少一个位置，那夜你想烧掉自己的倒影，把空位让给小妹。',
      'One seat short. You tried to burn your reflection so she could take your place.',
    ],
    end: [
      '你把刻着自己名字的桨递给倒影。水上多了一艘空船。小妹在岸上喊你们回家，两个声音同时答了。',
      'You give your reflection the oar with your name. An empty boat appears. Your sister calls you home. Two voices answer.',
    ],
  },
]
export const stream = (x, z) => Math.abs(x - 2.4 * Math.sin(0.5 * z) - 0.5)
export function fieldMap(id, section = 0) {
  const cfg = maps[id],
    k = section % 5,
    angle = [0, 0.52, -0.84, 1.31, -0.39][k] + (section >= 5 ? Math.PI : 0)
  const shore = (a) => {
    const outline = cfg.rim(a + angle) + 0.19 * Math.sin(11 * a + id)
    if (section === 12) return 9.25 + 0.4 * Math.cos(4 * a)
    if (section === 13) return 8 + 0.7 * Math.cos(2 * a)
    if (section === 14)
      return Math.min(11.8, Math.max(6.35, 0.43 * outline + 4.38 + 2.05 * Math.sin(2 * a)))
    if (section === 15)
      return Math.min(12, Math.max(6.48, outline * 0.49 + 4.35 + 1.8 * Math.cos(3 * a + id)))
    if (section === 16) return 8.7 + 1.4 * Math.cos(3 * a + id)
    return outline
  }
  const rocks = cfg.wall.map(([x, z, r]) => ({
    x: x * Math.cos(angle) - z * Math.sin(angle),
    z: z * Math.cos(angle) + x * Math.sin(angle),
    r,
  }))
  if (section === 12)
    rocks.splice(
      0,
      rocks.length,
      ...[-1, 1].flatMap((s) => [
        { x: s * 7.4, z: 1, r: 0.69 },
        { x: s * 5.85, z: 5.65, r: 0.59 },
      ]),
    )
  if (section === 13 || section === 16) rocks.splice(0, rocks.length)
  if (section === 14)
    rocks.splice(0, rocks.length, { x: -3.9, z: 2.8, r: 1.16 }, { x: 3.9, z: -2.8, r: 1.16 })
  if (section === 15)
    rocks.splice(
      0,
      rocks.length,
      ...[-1, 1].flatMap((s) => [
        { x: s * 2.63, z: s * 2.2, r: 0.74 },
        { x: s * 4.31, z: -s * 2.1, r: 0.84 },
      ]),
    )
  function clamp(o, r = 9.3) {
    let d = Math.hypot(o.x, o.z),
      lim = shore(Math.atan2(o.x, o.z)) - (9.78 - r)
    if (d > lim) {
      o.x *= lim / d
      o.z *= lim / d
    }
    for (let b of rocks) {
      let dx = o.x - b.x,
        dz = o.z - b.z,
        a = Math.hypot(dx, dz),
        l = b.r + 0.23
      if (a < l) {
        o.x = b.x + (a ? dx / a : 1) * l
        o.z = b.z + (a ? dz / a : 0) * l
      }
    }
  }
  return { cfg, shore, rocks, clamp, section, id }
}
export function terrainStep(g, dt) {
  const {
    p,
    map: { id, rocks },
  } = g
  if (id === 0 && p.roll && !p.ford && stream(p.x, p.z) < 1.03) {
    p.ford = true
    p.energy = Math.min(100, p.energy + 14)
    g.event('gem', p, { k: 1 })
  }
  if (id === 1) {
    let surge = Math.sin(g.time * 1.05),
      q = Math.floor(g.time / 6)
    if (!p.roll) p.x += dt * surge * 1.6
    if (q > g.accents) {
      g.accents = q
      for (let i = -4; i <= 4; i++)
        g.hazards.push({
          x: 2 * i,
          z: p.z + i * 0.22,
          ttl: 1.32 + i * 0.08,
          total: 1.32 + i * 0.08,
          r: 1.24,
        })
    }
    g.bound(p, 9.3)
  }
  if (id === 2) {
    if (rocks.some((b) => Math.hypot(b.x - p.x, b.z - p.z) < 2.36) && g.time > g.nextQi) {
      p.energy = Math.min(100, p.energy + 6)
      g.nextQi = g.time + 1
    }
    if (!g.nextQi) g.nextQi = 1
    if (g.time > 4.3 + g.accents) {
      g.accents = g.time
      for (let j = -4; j <= 4; j++)
        g.hazards.push({
          x: j * 2 * Math.cos(g.time * 0.38),
          z: j * 2 * Math.sin(g.time * 0.38),
          r: 1.19,
          ttl: 1.63,
          total: 1.63,
        })
    }
  }
  if (id === 3) {
    if (Math.abs(p.x + 0.48 * p.z) < 3.5 && !p.roll) {
      if (p.walk) {
        p.sx = Math.sin(p.moveA) * 2.7
        p.sz = Math.cos(p.moveA) * 2.7
      }
      p.x += (p.sx || 0) * dt
      p.z += (p.sz || 0) * dt
      p.sx = (p.sx || 0) * 0.976
      p.sz = (p.sz || 0) * 0.976
      g.bound(p, 9.3)
    } else p.sx = p.sz = 0
  }
  if (id === 4) {
    if (g.time > 5.7 + g.accents) {
      g.accents = g.time
      for (let j = -4; j <= 4; j++)
        g.hazards.push({
          x: j * 2,
          z: 1.47 * Math.sin(1.7 * j),
          r: 1.3,
          ttl: 1.81 + 0.12 * j,
          total: 1.81 + 0.12 * j,
          fire: true,
        })
    }
  }
  if (id === 5) {
    if (g.time > 6.84 + g.accents) {
      g.accents = g.time
      g.hazards.push({ x: 0, z: 0, r: 2.7, ttl: 2.06, total: 2.06 })
    }
    if (g.accents && g.time - g.accents < 1.91 && !p.roll) {
      p.x *= 0.984
      p.z *= 0.984
      g.bound(p, 9.3)
    }
  }
  if (id === 6) {
    let w = 2.5 * Math.sin(g.time * 1.64)
    for (let b of g.balls) if (!b.ally) b.x += dt * w
    for (let e of g.es) if (e.form === 'bird' && e.wind) e.a += dt * w * 0.14
  }
  if (id === 7 && !g.boss) {
    if (g.time > 8.6 + g.accents) {
      g.accents = g.time
      for (let o of rocks) for (let j = 0; j < 12; j++) g.shoot(o, (j * Math.PI) / 6, 3.88, 9, false, 2.21)
      for (let b of g.balls)
        if (!b.ally && b.ttl === 2.21) {
          b.x += Math.sin(b.a) * 1.32
          b.z += Math.cos(b.a) * 1.32
        }
      g.gems.push({ x: 0, z: g.wave % 2 ? -4 : 4, k: 2, ttl: 5 })
    }
  }
  if (id === 8 && (!g.quest || 'XYZB'.includes(g.quest.kind))) {
    if (g.time > 5 + g.accents) {
      g.accents = g.time
      g.event('ritual', p, { land: 8 })
      g.hazards.push({ x: p.x, z: p.z, r: 2.6, ttl: 1.51, total: 1.51, fire: true, drum: true })
    }
  }
  if (id === 9) {
    if (g.time > 2.84 + g.accents) {
      g.accents = g.time
      let old = g.prints || []
      old.push({ x: p.x, z: p.z })
      if (old.length > 4) old.shift()
      g.prints = old
      old.forEach((o, i) =>
        g.hazards.push({
          ...o,
          echo: true,
          fire: true,
          r: 1.41,
          ttl: 1.34 + 0.13 * i,
          total: 1.34 + 0.13 * i,
        }),
      )
    }
  }
  if (!p.roll) p.ford = false
}
