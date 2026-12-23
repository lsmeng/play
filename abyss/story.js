// Each text pair is [中文, English]. Dive order follows the six rows of sectors in sim.mjs.
// The station boxes hold fragments of the duty circuit. Hydrophones record the water separately.
export const intro = [
  '三年前静海岛大震，母亲林岚困在被海啸卷走的验潮站。你在山顶按着对讲机，为她唱了九十秒《纸船》。按住发话键，就听不见她的回答。如今你带队修复海底观测网。那夜的通话，分存在各站的黑匣子里。',
  'Three years ago a quake hit Jinghai Island. The tsunami took the tide station with your mother, Lin Lan, inside. From the hill you sang “Paper Boat” to her over the radio for ninety seconds. Holding the button down, you couldn’t hear her reply. Now you lead repairs on the seabed network. Each black box holds part of that night’s calls.'
]

export const dives = [
  // 01–06 · 静海岛近岸 · 36 / 50 / 62 / 78 / 92 / 110 m
  {
    name: ['褪色的红', 'Faded Red'],
    brief: ['从东堤外的试验线下潜。收两种有色碎屑，取回水听器记录和黑匣子，给第一座站送电。', 'Dive the test line off East Pier. Collect two colored fragments, retrieve the hydrophone data and black box, and power up the first station.'],
    samples: [['红藻碎片', 'Red algal fragment'], ['白贝壳屑', 'White shell chip']],
    log: ['林岚「小舟，醒醒。值班桌上的杯子都跳起来了！鞋穿上。别找另一只了，穿我的。」', 'Lan / Zhou, wake up. The cups are jumping off my desk! Shoes on. Forget the other one, take mine.'],
    fact: ['海水吸收红光比蓝光快。在清澈外海，水下几十米的红藻可能看起来近乎黑色，贴近打白光又能看出红色。', 'Seawater absorbs red light faster than blue. Red algae can look almost black a few dozen meters down in clear water. A nearby white lamp brings back the red.'],
    question: ['想看清红藻原有的颜色，该怎么照？', 'How would you see the algae’s original red color?'],
    answers: [['远处打蓝光', 'Use distant blue light'], ['近处打白光', 'Use white light up close'], ['只靠水面天光', 'Rely on daylight above']],
    correct: 1,
    report: ['站钟停在04:12。复电后，海床震动的第一笔和杯沿磕桌面的声音只差两秒。那是你醒来的时刻。', 'The clock froze at 04:12. The first tremor on the restored trace comes two seconds before a cup rattles on her desk. That’s when you woke.']
  },
  {
    name: ['一只雨靴', 'One Rubber Boot'],
    brief: ['转到旧渡口南侧，取砂层和孔隙水。用站内压力计校验深度，查清母亲当时站在什么地方。', 'Work south of the old ferry slip. Sample sand and pore water. Check depth against the station gauge and place Lan at the time of the quake.'],
    samples: [['渡口粗砂', 'Ferry slip sand'], ['砂层孔隙水', 'Sand pore water']],
    log: ['林岚「我在东堤，正交班。听我说，往山上跑。到了老水塔再叫我。小舟，千万别来接我。」', 'Lan / I’m on East Pier, changing shifts. Listen. Run uphill. Call me from the old water tower. Zhou, don’t come for me.'],
    fact: ['海面已有约一个大气压。海水每加深约10米，水压再增加约一个大气压。估算舱外总压时要算上海面气压。', 'Air at sea level exerts about one atmosphere. Each 10 meters of seawater adds about one more. Include the air when estimating total outside pressure.'],
    question: ['水深50米，舱外总压约为多少？', 'Roughly what is the absolute pressure outside at 50 m?'],
    answers: [['6个大气压', '6 atmospheres'], ['5个大气压', '5 atmospheres'], ['50个大气压', '50 atmospheres']],
    correct: 0,
    report: ['交班签到表亮了。母亲那夜替人多值了半班。你想起跑到水塔时，左脚那只雨靴里塞着她的毛袜子。', 'The duty roster loads. She’d covered half an extra shift. You remember reaching the tower with her wool sock stuffed into your left boot.']
  },
  {
    name: ['青水巷', 'Greenwater Cut'],
    brief: ['沿港外绿水带取藻样和滤液。这里横流急，靠稳再读匣子。找东堤值班员撤离时的点名。', 'Collect algae and filtrate in the green streak offshore. Steady against the crosscurrent before reading the box. Find the pier roll call.'],
    samples: [['硅藻浓缩样', 'Diatom concentrate'], ['藻带滤液', 'Bloom filtrate']],
    log: ['老邱「东堤三个，坡上到俩。小林刚才还在后头。小林？……东堤回话，楼梯还通不通？」', 'Qiu / Three on the pier, two up here. Lan was right behind us. Lan? … East Pier, come in. Are the stairs still clear?'],
    fact: ['许多浮游植物含有叶绿素，能用光能把二氧化碳转成有机物。硅藻就属于海洋里常见的浮游植物。', 'Many phytoplankton use chlorophyll to capture light and turn carbon dioxide into organic matter. Diatoms are a common marine example.'],
    question: ['样品中的硅藻靠什么色素捕获光能？', 'Which pigment do these diatoms use to capture light?'],
    answers: [['血红素', 'Heme'], ['黑色素', 'Melanin'], ['叶绿素', 'Chlorophyll']],
    correct: 2,
    report: ['补回的门禁记录里，三人都刷过出门卡。母亲那行多了四个字，门未开启。', 'All three tapped their exit cards. One entry has a second line. Beside your mother’s name it reads DOOR FAILED TO OPEN.']
  },
  {
    name: ['鲸过北碇', 'North Mooring'],
    brief: ['在北锚地采两份悬浮物。给过境的鲸留出水道，分开回收水听器原声和值班通话。', 'Take two particle samples at the north anchorage. Give passing whales room. Recover underwater sound and the duty calls as separate tracks.'],
    samples: [['浮游甲壳屑', 'Crustacean molts'], ['锚地悬沙', 'Anchorage silt']],
    log: ['林岚「门框歪了。我退回仪器间。老邱，走你们的，山上有根红电话线，给工务队打过去。」', 'Lan / The frame’s twisted. I’m back in the instrument room. Keep going, Qiu. Use the red phone on the hill. Get the works crew.'],
    fact: ['水听器像水下麦克风，能接收鲸声、螺旋桨声和海底震动传入水中的声波。被动监听时，仪器本身不用发出探测声。', 'A hydrophone is an underwater microphone. It can pick up whales, propellers and seabed vibrations that enter the water as sound. Passive listening needs no outgoing ping.'],
    question: ['怎样在不发探测声的情况下记录鲸声？', 'How can you record a whale without sending a ping?'],
    answers: [['用水听器被动监听', 'Listen with a hydrophone'], ['连续发射声脉冲', 'Send repeated pulses'], ['读取压力表均值', 'Read mean pressure']],
    correct: 0,
    report: ['双轨分离。水下是锚链擦过石头，岸上是门撞门框。第四下之后，值班台接入了一路工务电话。', 'Tracks separated. Underwater, chain scrapes stone. On shore, a door slams against its frame. After the fourth blow a works line joins the duty circuit.']
  },
  {
    name: ['半扇门', 'Half a Door'],
    brief: ['复测防波堤外的抛石坡。收集两种岩屑，核对震前声呐图，找工务电话接到哪里。', 'Resurvey the rubble slope outside the breakwater. Take two rock chips, compare the prequake sonar map and trace the works call.'],
    samples: [['堤脚花岗岩', 'Granite riprap'], ['礁面凝灰岩', 'Reef tuff']],
    log: ['工务台「听得到。东堤有两扇门，卡的是哪扇？」林岚「临海那扇。另半边楼梯已经在水里了。」', 'Works / We hear you. Which of the two doors is jammed?  Lan / The seaward one. Half the other stairway’s in the water.'],
    fact: ['主动声呐发出声脉冲，听它从目标反射回来。计时包含去程和回程，用声速乘时间后还要除以二才是目标距离。', 'Active sonar sends a pulse and listens for its reflection. The measured time covers both legs, so halve the product of sound speed and time to get range.'],
    question: ['声脉冲来回走了120米，目标离声呐多远？', 'A ping travels 120 m out and back in total. How far away is the target?'],
    answers: [['240米', '240 m'], ['120米', '120 m'], ['60米', '60 m']],
    correct: 2,
    report: ['电话通到了山上的工务台。求援单有地址，签收栏却是空的。匣子里夹着一个迟到的语音包。', 'The call reached the hilltop works desk. The rescue ticket has an address but no receipt. A late voice packet is tucked into the archive.']
  },
  {
    name: ['迟到的声音', 'A Late Voice'],
    brief: ['去白沙嘴外缘测声程。取两份水样，查那个语音包的时标。东堤的画面在04:23就断了。', 'Measure sound travel off White Sand Point. Take two water samples and check the packet time. The pier camera went dark at 04:23.'],
    samples: [['沙嘴底层水', 'Spit bottom water'], ['外缘浑水', 'Outer shoal water']],
    log: ['林岚「小舟，我听见……」〔短促的哨音〕「……这回，你可得让我……」', 'Lan / Zhou, I can hear … [a short whistle] … this time, you have to let me …'],
    fact: ['海中声速常用每秒1500米来粗估，实际数值会随水温、盐度和压力变化。两台仪器间单向传声只算一趟。', 'Sound travels through seawater at roughly 1,500 m/s, varying with temperature, salinity and pressure. A one-way signal between instruments makes just one trip.'],
    question: ['相隔3千米，直达声单程约需多久？', 'How long does direct sound take to travel 3 km one way?'],
    answers: [['约半秒', 'About 0.5 s'], ['约2秒', 'About 2 s'], ['约4秒', 'About 4 s']],
    correct: 1,
    report: ['包头写着04:24。东堤整间仪器房被冲走一分钟后，母亲还在说话？包上盖着西侧中继站的戳。', 'The header reads 04:24. Was she speaking a minute after the whole room washed away? The stamp belongs to the western relay.']
  },

  // 07–12 · 西峡与岛间水道 · 320 / 390 / 460 / 530 / 640 / 780 m
  {
    name: ['西峡薄暮', 'West Narrows'],
    brief: ['母船已转到岛西。沿西峡上口采集微光下的沉降物，给中继站校时，先排查站钟走快的可能。', 'The ship has moved west of the island. Collect sinking particles at the canyon head and check whether the relay clock ran fast.'],
    samples: [['沉降藻团', 'Sinking algal clump'], ['悬浮细砂', 'Suspended fine sand']],
    log: ['值班员「对时音到了。西峡慢了点，老毛病。小林说下回带块好表来，我说你倒是给它上弦啊。」', 'Operator / Time signal in. West runs a little slow, as usual. Lan promised a better clock. I told her to try winding this one.'],
    fact: ['大洋约200到1000米常称暮光带。白天仍可能有微弱日光，却通常不足以维持浮游植物靠光合作用生长。', 'The ocean twilight zone spans roughly 200 to 1,000 m. Faint daylight can reach it, but usually too little for phytoplankton to grow by photosynthesis.'],
    question: ['这里采到的藻团最可能从哪里来？', 'Where did these algal clumps most likely grow?'],
    answers: [['更浅的透光水层', 'Sunlit water above'], ['峡底的阴影里', 'In shade on the canyon floor'], ['站壳的背光面', 'On the dark side of the station']],
    correct: 0,
    report: ['震前最后一次对时，西峡只慢了零点四秒。差出的一分钟还在。旁边的回声图倒像是海床升高了。', 'At its last check the relay was just 0.4 seconds slow. The missing minute stands. An echo plot beside it seems to show the seabed rising.']
  },
  {
    name: ['会游的底', 'A Floor That Swims'],
    brief: ['横切银鳞水道，采回声带里的两类浮游动物。比对昼夜记录，判断主震有没有把中继站抬起来。', 'Cross Silverscale Passage. Sample two kinds of plankton in the echo band. Compare day and night records for evidence of uplift.'],
    samples: [['桡足类样', 'Copepod sample'], ['磷虾蜕壳', 'Krill molt']],
    log: ['老邱「又来了，每天晚饭点准往上走。你看，缆头还在底下，连那颗歪螺丝也没动。」', 'Qiu / There it goes, up at suppertime every day. Look below it. The cable head’s still there, crooked bolt and all.'],
    fact: ['许多中层鱼虾夜晚上浮觅食，天亮前后下沉避敌。密集的动物反射声波，声呐上就多出一层每天升降的假海底。', 'Many midwater animals rise to feed at night and descend around dawn to avoid predators. Dense swarms scatter sound, tracing a moving false bottom on sonar.'],
    question: ['每天傍晚上升、清晨下沉的回声带最可能是什么？', 'What most likely makes an echo band rise at dusk and sink at dawn?'],
    answers: [['断层反复错动', 'Repeated fault slips'], ['潮水升降海床', 'Tides lifting the seabed'], ['动物昼夜垂直迁移', 'Daily vertical migration']],
    correct: 2,
    report: ['假海底下的固定回波始终没动。真正跳变的是04:18的线路状态，西峡从待机转成了主用。', 'The fixed echo below the false bottom holds steady. The switch came at 04:18, when West went from standby to carrying live traffic.']
  },
  {
    name: ['玻璃眼', 'Eyes of Glass'],
    brief: ['沿南汊取微粒和胶质残片。大鱿鱼过境时别追灯影，先稳住艇，调出西峡接管线路的清单。', 'Sample particles and gelatinous debris in South Fork. Let passing squid go. Hold steady and recover the relay’s list of new circuits.'],
    samples: [['南汊微粒', 'South Fork particles'], ['胶质残片', 'Gelatinous debris']],
    log: ['调度「东线掉了。先保压力计，再保工务。谁把验潮站的室内拾音也勾上了？算了，留着。」', 'Control / East is down. Keep pressure data first, then works calls. Who ticked the tide room mic too? Never mind. Leave it.'],
    fact: ['有些玻璃鱿鱼身体透明，眼睛却会投下暗影。眼下的发光器能配合上方微光调节亮度，让下方的猎手难以辨出轮廓。', 'Glass squid are largely transparent, but their eyes cast shadows. Light organs beneath the eyes can match the glow from above and mask the silhouette from hunters below.'],
    question: ['从下往上看，配合天光的发光器起什么作用？', 'Seen from below, what does matching the light above achieve?'],
    answers: [['放大身体投影', 'Enlarge the shadow'], ['淡化眼部暗影', 'Conceal the eye shadows'], ['照亮海底猎物', 'Light prey on the bottom']],
    correct: 1,
    report: ['多出一路室内麦克风。它能录下母亲在屋里说的话，哪怕她根本没有按对讲机。第一段只有一串嗒嗒声。', 'An extra room mic could have caught her voice even with the radio button up. Its first fragment is a run of clicks.']
  },
  {
    name: ['齿鲸回廊', 'The Click Trail'],
    brief: ['取鲸道两侧的环境样，勿贴近过境动物。比对同期水听器，查嗒嗒声会不会来自捕食的鲸。', 'Sample both sides of the whale passage from a distance. Compare the hydrophone track for clicks from hunting whales.'],
    samples: [['鲸道水样', 'Passage water'], ['北岸泥絮', 'North bank floc']],
    log: ['声学员「耳机左边那头抹香鲸在往深处去。右边也响了，慢点儿……右边一共七下。」', 'Acoustician / That sperm whale in my left ear is diving. Something in my right ear too. Slower … seven clicks on the right.'],
    fact: ['抹香鲸深潜觅食时会发出一连串短促的咔嗒声。声音遇物体产生回波，鲸能用它探查黑暗中的目标。', 'Foraging sperm whales produce trains of short clicks on deep dives. Echoes from objects help the whales locate targets in the dark.'],
    question: ['抹香鲸用咔嗒声定位时听的是什么？', 'What does a sperm whale listen for to locate a target with clicks?'],
    answers: [['同伴的呼吸', 'A companion breathing'], ['海流的底噪', 'Current noise'], ['目标反射的回声', 'Echoes off the target']],
    correct: 2,
    report: ['水下的鲸声一路远去。七下脆响只在室内轨上，最后一下拖出半声哨音。你把这段标成了疑似求救。', 'The whale fades into the distance. Seven sharp taps occur only on the room track. The last trails into a whistle. You tag it as a possible distress call.']
  },
  {
    name: ['漏下的星', 'Falling Stars'],
    brief: ['赴星屑洼取发光浮游样和暗水对照。回收未压缩的室内片段，听敲击声前面漏掉了什么。', 'Collect luminous plankton and a dark-water control at Starfall Hollow. Find the raw room audio just before the taps.'],
    samples: [['发光浮游样', 'Luminous plankton'], ['暗水对照样', 'Dark-water control']],
    log: ['〔玻璃滚动〕林岚「掉哪儿了……看见了，在柜底下。哎，差这么一点。」〔金属碰地〕', '[Glass rolls] Lan / Where did it go … There. Under the cabinet. Oh, just out of reach. [Metal hits the floor]'],
    fact: ['生物发光由体内或共生生物的化学反应产生。深处没有日光照射，也能看见动物自行发出的光。', 'Bioluminescence comes from chemical reactions in a living organism or its symbionts. Animals can produce visible light even where daylight never reaches.'],
    question: ['完全没有外来光时，生物发光的能量来自哪里？', 'In complete darkness, what powers bioluminescence?'],
    answers: [['化学反应', 'Chemical reactions'], ['镜面反射', 'Mirror reflection'], ['折射的日光', 'Refracted sunlight']],
    correct: 0,
    report: ['室内轨上还录到家用对讲机的低电提示音。柜底那件东西可能就是它。她拿回来了吗？', 'The room mic also caught the low-battery chirp of your family radio. That might be what slid under the cabinet. Did she get it back?']
  },
  {
    name: ['雪里的伞', 'Umbrella in Snow'],
    brief: ['去低氧水舌边缘，取海雪和含氧量对照水样。修好西峡末站，读出04:24那一栏的完整表头。', 'Sample marine snow and reference water at the edge of the low-oxygen layer. Restore the last western node to read the full heading over 04:24.'],
    samples: [['海雪絮团', 'Marine snow floc'], ['含氧对照水', 'Oxygen reference']],
    log: ['调度「带宽不够。室内录音切成小包，排在水位后头走。别把采录时间挤掉，上回就吃了亏。」', 'Control / We’re short on bandwidth. Split the room tape into packets. Send water levels first. Keep the recording times this time.'],
    fact: ['幽灵蛸能在低氧中层活动，会伸出细长的丝，收拢下沉的浮游生物残体、黏液和粪粒等海雪。', 'Vampire squid thrive in oxygen-poor midwaters. They extend fine filaments to gather marine snow, including dead plankton, mucus and fecal pellets.'],
    question: ['幽灵蛸伸出长丝主要收集什么？', 'What does a vampire squid gather with its long filaments?'],
    answers: [['活跃的鱼群', 'Fast-swimming fish'], ['下沉的有机碎屑', 'Sinking organic debris'], ['喷口矿砂', 'Vent minerals']],
    correct: 1,
    report: ['04:24是转发时间。母亲的原声可能早了好几分钟。采录时刻保存在东线，最后响应位置在海底峡谷。', '04:24 was the forwarding time. Her voice could be minutes older. The recording index stayed on the eastern line, last heard from in the submarine canyon.']
  },

  // 13–18 · 弧前陆坡与东峡 · 1150 / 1260 / 1390 / 1520 / 1680 / 1850 m
  {
    name: ['东峡巨眼', 'The Great Eye'],
    brief: ['母船绕回岛弧临沟一侧。取东峡坡肩的生物碎屑，留意过境巨影，查东线最后一次例行巡检。', 'Back on the trench side of the arc, sample animal remains on East Canyon’s shoulder. Watch for large animals and recover the last cable inspection.'],
    samples: [['头足类喙', 'Cephalopod beak'], ['鱼鳞碎屑', 'Fish scale flakes']],
    log: ['巡线员「东线分两股。蓝套管下峡底，黄的上坡脊。别照着旧图剪，改道那天我还没来得及画。」', 'Inspector / East splits here. Blue sleeve down the canyon, yellow up the ridge. Don’t cut by the old chart. I haven’t drawn in the detour yet.'],
    fact: ['大王鱿的巨眼能收集微弱的光。科学家推测，它可能借此看见大型捕食者经过时扰动发光生物留下的亮痕。', 'The giant squid’s huge eyes gather faint light. One hypothesis is that they detect the glow of bioluminescent organisms disturbed by a large approaching predator.'],
    question: ['在深海里，大王鱿的大眼有什么光学优势？', 'What optical advantage do giant squid eyes offer in deep water?'],
    answers: [['发出更强的光', 'Produce brighter light'], ['听清更远的回声', 'Hear more distant echoes'], ['收集更多微光', 'Gather more faint light']],
    correct: 2,
    report: ['放大接线图，蓝线下面还藏着一根细黄线。它绕开峡底，接着一台独立记录器。那台机器可能留有原始时标。', 'Zooming in reveals a fine yellow route under the blue. It bypasses the canyon floor and feeds a separate recorder that may hold the original times.']
  },
  {
    name: ['黑水折角', 'Blackwater Bend'],
    brief: ['转到东峡折角，取近底水和暗色泥。比对震前灯检记录，分清哪一股缆先失去供电。', 'Take bottom water and dark mud at the canyon bend. Check the prequake lamp tests to see which branch lost power first.'],
    samples: [['折角近底水', 'Bend bottom water'], ['坡脚黑泥', 'Slope-foot mud']],
    log: ['巡线员「蓝灯灭了。黄灯……等一等，刚才是条大鱼把灯挡住了。黄的还在闪。」', 'Inspector / Blue light out. Yellow … wait, a big fish just went across it. Yellow’s still flashing.'],
    fact: ['大洋里日光能到达的极限约为1000米，受水体清澈程度影响。再往深处，关掉艇灯仍见到的亮点可能来自生物。', 'Even in clear ocean water the last traces of sunlight fade by about 1,000 m. Deeper still, lights seen with the lamps off can come from living things.'],
    question: ['1260米处，白天关灯后还可能看到什么自然光？', 'At 1,260 m with lamps off at noon, what natural light might remain?'],
    answers: [['直射阳光', 'Direct sunlight'], ['生物发光', 'Bioluminescence'], ['水面反射的月光', 'Moonlight off the surface']],
    correct: 1,
    report: ['供电表证实蓝线先断。黄线在震后又工作了十二分钟，够录完那首歌。蓝线故障前浊度突然升高。', 'Blue failed first. Yellow ran for twelve minutes after the quake, long enough for the whole song. Turbidity spiked just before Blue went down.']
  },
  {
    name: ['泥墙', 'Wall of Silt'],
    brief: ['在东峡主槽横流里取粗细两样沉积物。从浊度计的历史曲线里找那股泥水的来向。', 'Sample coarse and fine deposits in the crosscurrent over the main channel. Use archived turbidity readings to trace the muddy flow.'],
    samples: [['主槽砂砾', 'Channel grit'], ['槽缘粉砂', 'Margin silt']],
    log: ['值班员「上游的镜头先白了。现在轮到我这儿。什么也看不见，电流表倒还好好的。」', 'Operator / The upstream camera whited out first. Now mine’s going. Can’t see a thing. The ammeter looks fine, though.'],
    fact: ['地震能使海底斜坡上的松散泥砂失稳。大量颗粒悬进水中，混合物比周围海水密，便可能沿坡向下奔流，形成浊流。', 'Quakes can destabilize loose sediment on submarine slopes. Suspended grains make a mixture denser than surrounding seawater, driving a turbidity current downhill.'],
    question: ['什么使这股浑水能沿海底斜坡下冲？', 'What drives the muddy flow down the slope?'],
    answers: [['悬沙增大混合物密度', 'Sediment raises its density'], ['泥砂使海水变轻', 'Mud makes it lighter'], ['潮位在各处同时升高', 'Sea level rises uniformly']],
    correct: 0,
    report: ['浊度峰从坡上一路传到峡底，比第一阵震动晚了几分钟。海缆断裂时，海床最猛烈的晃动早已结束。', 'The turbidity peak moved downslope minutes behind the first tremor. By the time the cable parted, the strongest shaking was long over.']
  },
  {
    name: ['倒读泥芯', 'Read from the Base'],
    brief: ['去弯道内侧分取同一层的顶泥和底砂，查找浊流沉积。修复埋在薄泥下的站，重读断缆顺序。', 'Sample the top and base of one bed inside the bend. Look for a flow deposit and bring the silted station’s fault log back online.'],
    samples: [['层顶细泥', 'Bed-top mud'], ['层底中砂', 'Basal sand']],
    log: ['老邱「第一处断点在东一，第二处在东二。你等等，还有一处报了红，怎么跑到高坡上去了？」', 'Qiu / First break at East One. Second at East Two. Hold on, another red flag. How did it get all the way up the ridge?'],
    fact: ['浊流减弱时，较粗颗粒往往先沉，细颗粒后落，形成下粗上细的正粒序。一层这样的沉积物还不足以单独证明发生过地震。', 'As a turbidity current wanes, coarser grains often settle first. The bed fines upward. Such a deposit alone cannot tell us whether an earthquake triggered the flow.'],
    question: ['哪种排列符合正粒序？', 'Which arrangement shows normal grading?'],
    answers: [['底细顶粗', 'Fine base, coarse top'], ['底粗顶细', 'Coarse base, fine top'], ['上下等粗', 'Uniform grain size']],
    correct: 1,
    report: ['泥芯下粗上细，和浊度记录吻合。高坡站却没有浑水经过。它报红的那一分钟，工务台刚好换了接线员。', 'The graded bed fits the turbidity record, but the ridge gauge saw no muddy flow. Its red flag coincided with a change of operator at the works desk.']
  },
  {
    name: ['错开的断点', 'Staggered Breaks'],
    brief: ['复测东二站外的两处缆沟。取沟内填砂与沟外旧泥，用断点间距和时差检验浊流解释。', 'Resurvey the cable cuts off East Two. Sample fill and older mud. Test the flow explanation against the spacing and timing of the breaks.'],
    samples: [['缆沟新砂', 'Cable trench fill'], ['沟外老泥', 'Older bank mud']],
    log: ['新接线员「高坡我断的，手动。黄线切去弧后备份，原来的签收簿一起带走了。你翻新簿子没用。」', 'Relief operator / I took the ridge offline myself. Switched Yellow to the back-arc backup, receipts and all. You won’t find them in the new book.'],
    fact: ['若已知同一股浊流前缘先后冲断两条缆，可用沿流路的间距除以断裂时差，估算前缘在这段路上的平均速度。', 'If one flow front breaks two cables in sequence, divide the distance along its path by the time between breaks to estimate its average speed along that reach.'],
    question: ['前缘用100秒走过1千米，平均速度是多少？', 'A front covers 1 km in 100 seconds. What is its mean speed?'],
    answers: [['每秒10米', '10 m/s'], ['每秒100米', '100 m/s'], ['每秒1米', '1 m/s']],
    correct: 0,
    report: ['峡底两处断点顺流排列。坡上第三处是人工切换，工务签收记录被送往岛弧另一侧。黄线还留下一个声学标记。', 'Two breaks follow the canyon. The third was a manual switch that sent rescue receipts across the arc. Yellow also kept an acoustic marker.']
  },
  {
    name: ['第三种波', 'The Third Arrival'],
    brief: ['抵达坡脊终端，取脊顶岩屑和缝泥。对齐地震计与水听器，给两侧海域的档案找同一个时间基准。', 'At the ridge terminal take rock and fissure mud. Match seismometer and hydrophone records to tie both sides of the arc to one clock.'],
    samples: [['脊顶岩屑', 'Ridge chips'], ['裂缝软泥', 'Fissure ooze']],
    log: ['声学员「地震针先跳，耳机里后来才滚过那阵雷。母带别剪，弧后那边也要拿它认这次震。」', 'Acoustician / The needle jumped first. The thunder came through my headset later. Keep the master intact so the back-arc crew can match this quake.'],
    fact: ['海底地震的部分能量能转成水中传播的声波，称为T波。它比岩石中的地震纵波和横波慢，远处仪器可能较晚才听见。', 'Some energy from an undersea quake can enter the water as sound called a T wave. It travels more slowly than seismic P and S waves in rock and can arrive later at distant sensors.'],
    question: ['地震记录里的T波主要沿什么介质传播？', 'In this earthquake record, what carries the T wave?'],
    answers: [['海面上的空气', 'Air above the sea'], ['海床下的固体岩石', 'Solid rock below the bed'], ['海水', 'Seawater']],
    correct: 2,
    report: ['扣除传播时间，东西两份记录指向同一次主震。坡脊索引给出了七下敲击的起点，04:21:06。你开唱后六秒。', 'Corrected for travel time, both records point to one mainshock. The ridge index dates the first of seven taps to 04:21:06. Six seconds into your song.']
  },

  // 19–24 · 岛弧背后的灯芯盆地 · 2300 / 2450 / 2630 / 2810 / 2960 / 3150 m
  {
    name: ['灯芯盆地', 'Wick Basin'],
    brief: ['母船已穿过岛链。取弧后裂谷两侧的岩样，避开热流，找黄线转存的第一张工务单。', 'The ship has crossed the island chain. Sample both sides of the back-arc rift. Keep clear of hot flows and find the first works ticket on Yellow.'],
    samples: [['玻璃质岩皮', 'Glassy rock rind'], ['多孔玄武岩', 'Vesicular basalt']],
    log: ['工务台「东堤仪器间，一人。林岚，能听到就敲一下话筒。」〔咚〕「收到了，单子我签。」', 'Works / East Pier instrument room, one trapped. Lan, tap the phone once if you hear me. [Thump] Got it. I’ll sign.'],
    fact: ['俯冲带的海沟和火山岛弧之间有一段距离。岛弧背离海沟的一侧，有些盆地的地壳正被拉开，能形成海底扩张中心。', 'A volcanic island arc stands back from its subduction trench. Behind some arcs, extension pulls the crust apart and can form a seafloor spreading center.'],
    question: ['从海沟越过火山岛弧，可能进入什么盆地？', 'Crossing a volcanic island arc away from the trench, what basin might you reach?'],
    answers: [['弧前盆地', 'Forearc basin'], ['弧后盆地', 'Back-arc basin'], ['海沟本身', 'The trench itself']],
    correct: 1,
    report: ['旧簿签收时间04:15。早在你拿起对讲机之前，工务队就知道她困在哪儿。单子背面压着一张东堤剖面图。', 'Receipt signed at 04:15. The crew knew where she was long before you picked up the radio. A cross section of the pier unfolds behind the ticket.']
  },
  {
    name: ['黑烟落雪', 'Black Snow'],
    brief: ['在黑烟囱外围收集落尘和脱落的烟囱碎块。修好背流面的站，调出剖面图上的救援路线。', 'Collect fallout and a loose chimney chip outside the black smokers. Restore the sheltered node and read the crew’s route on the pier plan.'],
    samples: [['硫化物沉粒', 'Sulfide grains'], ['黑烟囱碎块', 'Black chimney chip']],
    log: ['工务队「北廊从山里通到她背后。带两把锯。小林，听得见我敲墙吗？」林岚「听见，偏左一点。」', 'Crew / North Gallery runs through the hill to her back wall. Two saws. Lan, can you hear me knocking?  Lan / Yes. A little to your left.'],
    fact: ['黑烟囱喷出的富矿热液遇冷海水，细小的金属硫化物颗粒析出，远看像黑烟。部分矿物在喷口周围堆成烟囱。', 'Hot, mineral-rich fluid meets cold seawater. Tiny metal sulfide particles precipitate and look like smoke. Some minerals build a chimney around the opening.'],
    question: ['黑烟囱的黑色烟羽主要由什么着色？', 'What gives a black smoker plume its dark color?'],
    answers: [['燃烧的煤灰', 'Soot from burning coal'], ['沸腾的气泡', 'Bubbles of steam'], ['金属硫化物微粒', 'Metal sulfide particles']],
    correct: 2,
    report: ['北廊尽头离仪器间只隔一堵墙。04:17，墙两面的人敲出一问一答。后来那七下，会是她在给锯子指路吗？', 'Just one wall separated them. At 04:17 knocks travel both ways. Were the seven later taps her way of guiding the saw?']
  },
  {
    name: ['烫手的海', 'Scalding Sea'],
    brief: ['绕开高温喷口，取已冷却的混合水和外围海水。修复温度站，提取北廊工具上的通话录音。', 'Skirt the hot orifice. Collect cooled mixed fluid and ambient water. Recover the gallery crew’s headset recording from the temperature node.'],
    samples: [['冷却混合液', 'Cooled vent mix'], ['外围冷海水', 'Ambient cold water']],
    log: ['工务队「锯进去了。墙里是钢板，图纸上怎么是砖？」林岚「前年加固的。往上，窗底下有个穿线孔。」', 'Crew / Saw’s in. We’ve hit steel. Why does the plan say brick?  Lan / Reinforced two years ago. Go higher. Cable hole under the window.'],
    fact: ['海面附近，水加热到约100°C就会沸腾。几千米深处的高压能抑制沸腾，喷口流体即使达到300°C也可能保持液态。', 'Near sea level water boils at about 100°C. High pressure several kilometers down suppresses boiling, so vent fluid at 300°C can remain liquid.'],
    question: ['为什么这里300°C的喷口流体仍可能是液体？', 'Why can vent fluid here remain liquid at 300°C?'],
    answers: [['深水压力高', 'High water pressure'], ['周围没有光', 'Absence of light'], ['海水流动快', 'Fast currents']],
    correct: 0,
    report: ['穿线孔两端传来同一声咳嗽。工务队靠得很近，近到能递过去一样东西。清单上写着一根钢丝。', 'The same cough reaches both ends of the cable hole. Close enough to pass something through. The equipment sheet lists a length of wire.']
  },
  {
    name: ['一根钢丝', 'A Length of Wire'],
    brief: ['赴白烟支谷，收浅色沉淀和烟囱外壳。对齐室内麦克风与工务耳机，听清钢丝交到了谁手里。', 'Take pale deposits and outer crust in White Smoke Gully. Align the room mic with the crew headset to hear who took the wire.'],
    samples: [['浅色硅质沉淀', 'Pale silica deposit'], ['白烟囱外皮', 'White chimney crust']],
    log: ['林岚「再往里送点。够了，给我弯个钩。对讲机掉柜子底下了，我家孩子到山顶会叫我。」', 'Lan / Push it a bit farther. There. Bend me a hook. My radio’s under the cabinet. My kid will call from the hill.'],
    fact: ['白烟囱的浅色烟羽也含矿物颗粒，可能有二氧化硅等浅色物质。不同流体的成分和混合过程会影响沉淀的颜色。', 'White smokers also release particles. Pale minerals such as silica can give their plumes a light color. Fluid composition and mixing affect which minerals precipitate.'],
    question: ['哪种物质可能让热液烟羽显出浅色？', 'Which substance can give a vent plume a pale color?'],
    answers: [['黑色煤烟', 'Black soot'], ['浅色二氧化硅颗粒', 'Pale silica particles'], ['深色铁硫化物', 'Dark iron sulfides']],
    correct: 1,
    report: ['04:19，低电提示音从柜底移到了话筒边。她把对讲机钩回来了。工务队还剩不到四分钟。', 'At 04:19 the battery chirp moves from under the cabinet to the mic. She’s hooked the radio back. The crew has less than four minutes left.']
  },
  {
    name: ['不见天的田', 'A Sunless Garden'],
    brief: ['在低温渗流边缘取菌膜和水样，远离喷流核心。找工务队离开穿线孔之前的最后一条消息。', 'Sample microbial film and water at the diffuse flow margin, away from hot jets. Find the crew’s last message from the cable hole.'],
    samples: [['硫氧化菌膜', 'Sulfur bacterial mat'], ['低温渗流水', 'Diffuse flow water']],
    log: ['工务队「钢板锯不穿。北廊顶裂了，撤！」林岚「把刚才那小伙子也带上。别落下他，他耳机坏了。」', 'Crew / Can’t get through the steel. Roof’s splitting. Out!  Lan / Take the young one with you. Don’t leave him. His headset’s gone.'],
    fact: ['喷口附近有细菌能从氧化硫化氢等物质的反应中获取能量，用二氧化碳制造有机物。这样的化能合成支撑了当地食物网。', 'Some vent bacteria gain energy by oxidizing compounds such as hydrogen sulfide. They use it to turn carbon dioxide into organic matter. This chemosynthesis supports local food webs.'],
    question: ['这些细菌固定碳所需的能量主要来自哪里？', 'What supplies energy for carbon fixation in these bacteria?'],
    answers: [['喷口的红光', 'Red vent light'], ['水压的起伏', 'Pressure fluctuations'], ['硫化氢等物质的氧化', 'Oxidation of sulfide']],
    correct: 2,
    report: ['北廊在04:20坍塌，队员全数撤出。七下敲击发生时，墙那头已经没人。还有一轨声音被送往远海。', 'The gallery collapsed at 04:20. All crew made it out. By the time of the seven taps the far side of the wall was empty. One audio track went offshore.']
  },
  {
    name: ['烟羽尽头', 'Plume’s End'],
    brief: ['离开喷口群，在烟羽外沿和背景水中各取一份样。把弧后机房接回网里，追踪远海收件站。', 'Leave the vents. Sample the plume edge and background water. Reconnect the back-arc hub to trace the offshore recipient.'],
    samples: [['烟羽边缘水', 'Plume edge water'], ['盆地背景水', 'Basin background']],
    log: ['调度「还有空间吗？把仪器间那路送出去。」远海站「往平原那组发，压力记录的空档能装下。」', 'Control / Any room left? Get the instrument room track out.  Offshore / Send it to the plain array. It’ll fit between pressure records.'],
    fact: ['热液与海水形成的混合物起初密度较小，会向上升。不断卷入周围海水后，烟羽密度接近环境水，便会向侧方扩散。', 'The initial vent mixture is buoyant. As it rises it draws in seawater. When its density matches the surroundings, the plume spreads sideways.'],
    question: ['上升的烟羽达到中性浮力后通常怎样扩散？', 'How does a rising plume typically spread at neutral buoyancy?'],
    answers: [['沿相近密度层横向铺开', 'Sideways along a density layer'], ['加速直冲海面', 'Faster toward the surface'], ['整股沉回原喷口', 'Straight back into the vent']],
    correct: 0,
    report: ['远海站收到两段敲击，各七下。第二组比第一组慢，偏巧你唱第二遍也慢了下来。缺的背景声在平原阵列里。', 'The offshore receipt lists two sets of seven taps. The second slows down, just as you did on the second verse. The missing background track is out on the plain.']
  },

  // 25–30 · 海沟外侧的长夜平原 · 4200 / 4370 / 4590 / 4830 / 5090 / 5300 m
  {
    name: ['长夜平原', 'Longnight Plain'],
    brief: ['母船已远航至海沟外侧。采平原表泥与下伏黏土，校验站号，找出装过室内录音的压力站。', 'The ship has crossed the trench to the open ocean. Sample surface mud and underlying clay. Identify the pressure station that took the room audio.'],
    samples: [['平原表泥', 'Plain surface mud'], ['下伏红黏土', 'Underlying red clay']],
    log: ['远海站「长夜一号收齐水位。二号接到一段人说话，有个孩子一直在喊，妈，我上来了。」', 'Offshore / Longnight One has the water levels. Two has a voice. Someone keeps saying, Mum, I made it up.'],
    fact: ['深渊平原是深海底相对平坦、常覆盖沉积物的广阔地带。平坦是相对海山、海岭而言，局部仍可以有起伏。', 'Abyssal plains are broad, comparatively flat stretches of deep seafloor, often blanketed by sediment. They can still have local relief on a smaller scale than ridges or seamounts.'],
    question: ['哪种地貌最像深渊平原？', 'Which terrain best fits an abyssal plain?'],
    answers: [['狭长陡峭的深槽', 'A narrow steep trough'], ['孤立的海底高峰', 'An isolated high peak'], ['覆泥的宽缓海底', 'A broad gently sloping mud floor']],
    correct: 2,
    report: ['二号的声音是你。背景里还夹着验潮站那台挂钟特有的双响。对讲机的确把你的声音送到了她身边。', 'That’s your voice on Two. Behind it, the familiar double tick of the tide room clock. Your voice made it out of the radio beside her.']
  },
  {
    name: ['石头的年轮', 'A Stone’s Rings'],
    brief: ['在结核区只取松脱小片和旁侧沉积物。接通二号的副存储，找母亲听见呼叫后的反应。', 'Take only a loose nodule flake and neighboring sediment. Connect the secondary store on Two and listen for Lan’s response.'],
    samples: [['锰结核碎片', 'Manganese nodule flake'], ['结核旁细泥', 'Nodule margin mud']],
    log: ['林岚「上去就好。喂？小舟？」〔塑料轻响〕「怎么一点灯都不亮。哎呀，你倒是亮一下啊。」', 'Lan / Good, you’re up. Hello? Zhou? [Plastic clicks] Why won’t the light come on? Come on, just once.'],
    fact: ['有些深海锰结核每百万年只长几毫米。掌心大小的一块可能积累了数千万年，损坏后在人类一生中很难恢复原样。', 'Some deep-sea manganese nodules grow just a few millimeters per million years. A palm-sized one may take tens of millions of years to form.'],
    question: ['这类锰结核增厚几毫米可能要多久？', 'How long might these nodules take to add a few millimeters?'],
    answers: [['约百万年', 'About a million years'], ['一整个冬季', 'One winter'], ['十个潮汐周期', 'Ten tidal cycles']],
    correct: 0,
    report: ['这句话录在04:20:48。你那时已经松开了发话键，等了整整十二秒。山顶还是没收到她的回答。', 'Time stamp, 04:20:48. You had let go of the button. You waited twelve full seconds. No reply reached the hill.']
  },
  {
    name: ['泥上脚印', 'Tracks in the Mud'],
    brief: ['沿海参爬痕两侧取样，别扰动动物。核对山顶接收日志，查那十二秒里有没有微弱的发射信号。', 'Sample beside the sea cucumber tracks without disturbing the animals. Check the hill receiver for a faint transmission in those twelve seconds.'],
    samples: [['足迹边表泥', 'Track-edge mud'], ['未扰动软泥', 'Undisturbed ooze']],
    log: ['〔咔哒，咔哒〕林岚「发话键摔掉了。听得见你。你听不见我了，是吧？」', '[Click, click] Lan / The talk button broke off. I can hear you. You can’t hear me, can you?'],
    fact: ['海猪是生活在深海底的海参。细长的管足像高跷，把身体撑在松软的泥面上，帮助它在海底移动。', 'Sea pigs are deep-sea cucumbers. Their long tube feet act like stilts, supporting the body above soft mud as they walk across the bottom.'],
    question: ['海猪靠什么把身体撑在软泥上方？', 'What holds a sea pig above soft mud?'],
    answers: [['成对的胸鳍', 'Paired pectoral fins'], ['细长的管足', 'Long tube feet'], ['充气的浮囊', 'An inflated float']],
    correct: 1,
    report: ['山顶接收机在那十二秒里连载波都没收到。母亲试过回话，早在你按下去唱歌之前。你第一次把这一段听完了。', 'No carrier reached the hill in those twelve seconds. She tried to answer before you ever pressed the button to sing. For once, you let the clip play to the end.']
  },
  {
    name: ['沉下来的屋', 'The Sinking House'],
    brief: ['回收沉降阱里的黏液网和附着颗粒。修好长夜四号，提取04:21开始的第一段歌声。', 'Recover a mucus net and trapped particles from the sediment collector. Restore Longnight Four for the opening verse at 04:21.'],
    samples: [['尾海鞘弃网', 'Discarded larvacean net'], ['网附有机粒', 'Trapped organic grains']],
    log: ['小舟「妈，你要是还听得见……一折尖，二折弯，纸船睡在洗脸盆。三折……」〔轻敲七下〕', 'Zhou / Mum, if you can still hear me … One fold sharp, two folds round, paper boat sleeps in my bowl. Three folds … [Seven soft taps]'],
    fact: ['尾海鞘用黏液造出滤食用的房子。滤网堵塞后，弃屋会裹着大量颗粒沉向深处，把表层来的有机碳带给深海生物。', 'Larvaceans build mucus houses to filter food. When the filters clog, discarded houses sink with trapped particles, delivering organic carbon to deeper animals.'],
    question: ['尾海鞘弃屋怎样把碳运到深海？', 'How do discarded larvacean houses move carbon deeper?'],
    answers: [['裹着有机颗粒下沉', 'Sink with organic particles'], ['释放上浮的气泡', 'Release rising bubbles'], ['主动游向海沟', 'Swim into trenches']],
    correct: 0,
    report: ['纸船睡在洗脸盆。正好七个字。小时候母亲总用指甲在搪瓷盆沿上替你打拍子。可录音里还有一声尖哨。', '“Paper boat sleeps in my bowl.” Seven syllables. When you were little she kept time with a fingernail on the enamel rim. But there’s still that sharp whistle.']
  },
  {
    name: ['隔海报潮', 'A Tide by Sound'],
    brief: ['去浮标下方取水和沉降样，修复海底压力记录器，查清哨音和水位突变是否同时发生。', 'Take water and settling particles below the buoy. Restore the bottom pressure recorder. Did the whistle coincide with the jump in water level?'],
    samples: [['浮标下层水', 'Sub-buoy water'], ['深层沉降粒', 'Deep settling grains']],
    log: ['远海站「底压包到了，浮标也回了。耳机里那一下不是我们发的，调出原声，听听它前面。」', 'Offshore / Pressure data in. Buoy confirms. We didn’t send that high note. Get the raw sound. Listen just before it.'],
    fact: ['深海海啸观测系统可用海底压力计感知上方水柱重量的变化。典型的DART系统通过水声通信把海底读数传给海面浮标。', 'Deep-ocean tsunami instruments sense changes in the weight of the water column. A typical DART system sends bottom pressure readings to a surface buoy by an acoustic link.'],
    question: ['典型DART系统怎样把海底数据送到浮标？', 'How does a typical DART unit send data from the bottom to its buoy?'],
    answers: [['靠上浮的样品瓶', 'In rising sample bottles'], ['靠水下卫星天线', 'By submerged satellite dish'], ['靠水声通信', 'By underwater sound']],
    correct: 2,
    report: ['压力异常和哨音相隔很远。室内轨上，哨音前有一口很深的吸气。你跟着试了一次，怎么也吹不上那个音。', 'The pressure anomaly and whistle are far apart in time. On the room track a deep breath precedes the note. You try to whistle it. Still too high.']
  },
  {
    name: ['未完的潮', 'More Waves'],
    brief: ['沿长夜平原东缘取两份沉积物，拼回完整波列。找出被后续水位包挤到别处的最后一段录音。', 'Sample the eastern edge of Longnight Plain and rebuild the wave train. Track down the final audio displaced by later water-level packets.'],
    samples: [['东缘灰泥', 'East margin gray mud'], ['远洋细尘', 'Pelagic dust']],
    log: ['调度「第二个峰比第一个高。山上的人都留在原地。长夜存满了？尾段往沟里送，再远都给我留一份。」', 'Control / Second peak’s higher. Keep everyone on high ground. Longnight’s full? Send the tail to the trench. Keep one copy, however far it goes.'],
    fact: ['海啸通常由一系列长波组成，第一波未必最大，后续波峰可能更高。海面在两波间暂时退下，危险仍可能持续。', 'A tsunami is usually a series of long waves. The first need not be the largest. Water can recede between waves while dangerous currents and further surges remain possible.'],
    question: ['第一波海啸过后，能从短暂退水判断什么？', 'What does a brief retreat of water after the first tsunami wave tell us?'],
    answers: [['最大波已经过去', 'The largest wave has passed'], ['后面仍可能有大波', 'Larger waves may follow'], ['波列已经结束', 'The wave train has ended']],
    correct: 1,
    report: ['最后三十秒存进了海沟阵列。目录里，那个标着04:24的语音包还有下半句。下一次转场，回到震源上方的海域。', 'The trench array holds the last thirty seconds, including the end of the line stamped 04:24. The ship turns back toward the waters above the rupture.']
  },

  // 31–36 · 静海海沟的两壁与沟轴 · 6500 / 6800 / 7300 / 7750 / 8100 / 8500 m
  {
    name: ['越过六千', 'Past Six Thousand'],
    brief: ['转入静海海沟外壁。取壁面剥片与凹处积泥，查最后三十秒被分存在哪几座站。', 'Enter the outer wall of Jinghai Trench. Sample wall flakes and pocket mud. Locate the stations holding the last thirty seconds.'],
    samples: [['外壁剥片', 'Outer wall flake'], ['岩窝积泥', 'Pocket mud']],
    log: ['远海站「拆成六段。一头放外壁，一头存沟轴。中间别留缝，孩子在唱歌，少一拍听得出来。」', 'Offshore / Six pieces. Start on the outer wall, finish on the trench axis. No gaps. That kid’s singing. A missing beat will show.'],
    fact: ['海洋深度分带中，约6000米以下通常称为超深渊带，主要分布在深海沟中。这里终年没有阳光，水压达数百个大气压。', 'The hadal zone begins around 6,000 m and occurs chiefly in deep trenches. Sunlight never reaches it and pressures run to hundreds of atmospheres.'],
    question: ['6500米深的沟壁通常属于哪个深度带？', 'What zone usually includes a trench wall at 6,500 m?'],
    answers: [['超深渊带', 'Hadal zone'], ['暮光带', 'Twilight zone'], ['透光带', 'Sunlit zone']],
    correct: 0,
    report: ['六站都有回执。第一段里你已经唱到第三遍，换气时有人极轻地数了个“一”。耳机另一侧，地震计还在走。', 'All six acknowledged. You’re on the third verse. In the space where you breathe, someone very softly counts one. The seismometer is still recording.']
  },
  {
    name: ['俯身的板块', 'The Bending Plate'],
    brief: ['在海洋板块弯曲处取岩样与覆泥。接回外壁位移记录，查震动来自盆地扩张还是海沟一侧。', 'Sample rock and cover sediment where the oceanic plate bends. Reconnect the displacement record. Did the rupture start at the basin or near the trench?'],
    samples: [['弯曲带玄武岩', 'Flexure basalt'], ['板面覆泥', 'Plate cover mud']],
    log: ['林岚「二，三……唱慢点呀。你小时候就这样，唱到这儿，一口气总不够用。」', 'Lan / Two, three … Slow down, love. Ever since you were little you’ve run out of breath right here.'],
    fact: ['在俯冲带，一块板块弯曲并沉到另一块板块下方，海底在交界附近形成深沟。岛弧火山往往分布在上覆板块一侧。', 'At a subduction zone one plate bends and descends beneath another, forming a trench near their meeting point. An island arc often rises on the overriding plate.'],
    question: ['静海海沟的形成对应哪种板块运动？', 'Which plate motion formed Jinghai Trench?'],
    answers: [['两板块水平错过', 'Sliding horizontally past'], ['两板块向两侧张开', 'Pulling apart'], ['一块向另一块下方俯冲', 'One descending beneath another']],
    correct: 2,
    report: ['外壁站和岛上测点的位移方向，与板块交界面滑动相符。室内轨里，七拍数到第三拍时，你刚好换气。', 'Motion at the outer wall and island fits slip on the plate boundary. On the room mic, her third count lands precisely on your breath.']
  },
  {
    name: ['两次到达', 'Two Arrivals'],
    brief: ['前往海沟内壁，取断崖碎石和崖脚粉泥。恢复地震计，与外壁和岛上记录合算震源位置。', 'Take scarp fragments and silt at the inner wall. Combine its seismic record with the outer wall and island stations to locate the source.'],
    samples: [['内壁角砾', 'Inner wall breccia'], ['崖脚粉泥', 'Scarp silt']],
    log: ['地震员「先到的纵波记录很清楚，横波也找着了。这站要是丢了，源头往哪边偏，咱们还真说不准。」', 'Seismologist / First P arrival’s clean. Found the S too. Without this station it was hard to tell which side the source lay on.'],
    fact: ['地震纵波在岩石里通常比横波快。根据两者到达同一站的时间差和传播模型，可估算震源距离，再联合多个站约束震源位置。', 'P waves generally outrun S waves in rock. The gap between arrivals and a wave-speed model give a distance estimate. Several stations together constrain the source location.'],
    question: ['同一次地震中，哪一组数据能帮助估算震源距离？', 'Which measurement helps estimate distance to a quake?'],
    answers: [['两次潮峰的高度差', 'Height difference of two tides'], ['同站纵横波到时差', 'Gap between P and S arrivals'], ['两瓶水样的温差', 'Water sample temperature gap']],
    correct: 1,
    report: ['多个站把主震起点锁定在岛弧与海沟之间的板块交界深处。震源远离灯芯盆地的喷口。第三段里，歌声突然断了。', 'The records place the start of rupture on the buried plate interface between island and trench, ruling out Wick Basin’s vents. In clip three the singing stops.']
  },
  {
    name: ['海床抬起时', 'When the Bed Rose'],
    brief: ['取隆起坡段的泥芯与岩片，恢复海床形变图。核对海啸从哪儿起，也查清那一下断音。', 'Core the raised slope and collect a rock flake. Restore the deformation map to trace the tsunami’s origin and check the break in the song.'],
    samples: [['隆起带泥芯', 'Uplift core'], ['坡脊页岩片', 'Ridge shale flake']],
    log: ['小舟「妈，我唱不动了。」〔吸气，衣袖擦过话筒〕林岚「那就歇一拍。还有四下，妈给你数着。」', 'Zhou / Mum, I can’t sing any more. [A breath, cloth brushes the mic] Lan / Rest a beat, then. Four left. I’ll count for you.'],
    fact: ['俯冲带板块交界可能暂时锁住并积累应力。大范围突然滑动若使海床迅速升降，就会扰动上方水体，可能引发海啸。', 'Stress builds where a subduction interface locks. Sudden slip over a broad area can lift or drop the seafloor rapidly, displacing the water above and generating a tsunami.'],
    question: ['哪种变化最直接推动了这次海啸的水体？', 'What directly displaced the water in this tsunami?'],
    answers: [['大范围海床迅速升降', 'Rapid broad seafloor uplift and drop'], ['烟囱缓慢长高', 'Slow chimney growth'], ['鲸群同时下潜', 'A pod of whales diving']],
    correct: 0,
    report: ['形变图与远海压力波列吻合。大震抬动海床，浊流截断东缆。歌声停下的地方没有丢包，是你在哭。', 'The deformation map fits the offshore pressure waves. The quake moved the seabed. The muddy flow cut East. No data went missing in the pause. You were crying.']
  },
  {
    name: ['第七拍', 'The Seventh Beat'],
    brief: ['在沟轴北段取新泥和埋藏旧层。用沿途水深复核海啸抵堤时间，补齐第四到第七拍。', 'Sample fresh mud and a buried layer on the north axis. Use the depth profile to check the wave’s arrival at the pier. Recover beats four to seven.'],
    samples: [['北轴新泥', 'North axis fresh mud'], ['埋藏旧层', 'Buried older bed']],
    log: ['林岚「四，五，六，七。小舟，我听见你了。」〔口哨吹出上行的三个音〕「这回，你可得让我……」', 'Lan / Four, five, six, seven. Zhou, I can hear you. [Three rising notes, whistled] This time, you have to let me …'],
    fact: ['海啸波很长，在深海传播得很快。进入近岸浅水时通常减速，波长缩短，波高可能增大。各处水深会影响抵达时间。', 'Tsunami waves are very long and travel fast in deep water. As they enter shallows they usually slow, shorten and can grow taller. Local depth shapes arrival times.'],
    question: ['海啸从外海进入近岸浅水时，波速通常怎样变？', 'How does a tsunami’s speed usually change as it reaches shallow water?'],
    answers: [['逐渐加快', 'It increases'], ['逐渐降低', 'It decreases'], ['与水深无关', 'Depth has no effect']],
    correct: 1,
    report: ['原声时标04:22:20，比转发早了一百秒。海水尚未越堤。那三个音，是《纸船》里你从小就吹不上去的地方。', 'Recorded at 04:22:20, a hundred seconds before forwarding. Water hadn’t crossed the pier yet. Those three notes are the ones you could never whistle in “Paper Boat.”']
  },
  {
    name: ['留一口气', 'Save a Breath'],
    brief: ['到沟轴南端，带回沟底泥和上覆水。修复最后一站，分开三年前的尾声和今天仍在发生的震动。', 'Take trench-floor mud and overlying water at the south end. Restore the last station. Separate the end of the old tape from the tremors still arriving today.'],
    samples: [['沟底软泥', 'Trench floor ooze'], ['沟轴上覆水', 'Trench axis water']],
    log: ['林岚「……让我唱最后一句了吧。你每次都抢。」〔她笑了一声，轻轻唱〕「盆里一尺水，够你过大海。」', 'Lan / … let me sing the last line. You always steal it. [She laughs, then sings softly] A foot of water can carry you across the sea.'],
    fact: ['大震后附近可能持续出现较小的余震，持续数天乃至数年，发生频率总体趋降。统计趋势不能给出下一次地震的确切时间。', 'Smaller aftershocks near a major rupture can continue for days to years. Their rate generally declines. A statistical trend cannot tell us the exact time of the next quake.'],
    question: ['长期记录中，典型的余震频率有什么趋势？', 'Over time, what usually happens to the rate of aftershocks?'],
    answers: [['每小时固定一次', 'Exactly one every hour'], ['随时间持续增加', 'It keeps increasing'], ['总体逐渐降低', 'It generally declines']],
    correct: 2,
    report: ['全网恢复。04:22:30，你松开了发话键。把两轨放在一起，最后一句有两个声音。你还是抢了，母亲也没让。', 'Network restored. At 04:22:30 you released the button. Play both tracks together and there are two voices on the last line. You stole it again. She sang it anyway.']
  }
]

export const ending = [
  '返航那天，你把震源图和修订过的救援记录交给岛上的档案馆。馆员问，最后九十秒，留哪一路？你把两只耳机递给她。左边是山顶的女儿，右边是东堤的母亲。唱到最后，两个人都笑出了声。',
  'Back on the island, you give the archivist the rupture map and the corrected rescue record. Which track should she keep for the last ninety seconds? You hand her the headphones. A daughter on the hill in the left ear. Her mother on the pier in the right. By the end they’re both laughing.'
]

export const bonus = [
  '三十六份匣录拼齐，最前面多出一段建站试音。六岁的你说，妈，盆里才一尺水，我怎么开到那么远？她把搪瓷盆往自己那边轻轻一拉。水响了。她说，你开半程就行。剩下半程，妈把岸挪过来。',
  'Joining all thirty-six recordings reveals a sound check at the head of the tape. You’re six. “Mum, how can I sail that far in a foot of water?” She slides the enamel basin gently toward her. Water sloshes. “You sail halfway. I’ll bring the shore the rest of the way.”'
]

// sources[i] is the principal reference for dives[i]. Plain citations only, never fetched by the game.
export const sources = [
  // 01–06
  'https://oceanservice.noaa.gov/facts/oceanblue.html',
  'https://oceanservice.noaa.gov/facts/pressure.html',
  'https://oceanservice.noaa.gov/facts/phyto.html',
  'https://oceanexplorer.noaa.gov/technology/acoustics/',
  'https://oceanservice.noaa.gov/facts/sonar.html',
  'https://oceanservice.noaa.gov/facts/sound.html',
  // 07–12
  'https://oceanservice.noaa.gov/facts/light_travel.html',
  'https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/ocean-zones/twilight-zone/',
  'https://www.mbari.org/animal/glass-squid/',
  'https://www.fisheries.noaa.gov/new-england-mid-atlantic/science-data/marine-mammal-acoustics',
  'https://oceanexplorer.noaa.gov/ocean-fact/bioluminescence/',
  'https://www.mbari.org/animal/vampire-squid/',
  // 13–18
  'https://ocean.si.edu/ocean-life/invertebrates/giant-squid',
  'https://oceanservice.noaa.gov/facts/light_travel.html',
  'https://oceanservice.noaa.gov/facts/turbidity.html',
  'https://pubs.usgs.gov/pp/pp1661f/pp1661f.pdf#page=46',
  'https://pubs.usgs.gov/of/2005/1131/UJNR_Wed/Johnson/UJNR_Johnson.pdf#page=5',
  'https://www.pmel.noaa.gov/acoustics/sosus_apps.html',
  // 19–24
  'https://pmel.noaa.gov/eoi/laubasin/lau-background08.html',
  'https://oceanservice.noaa.gov/facts/vents.html',
  'https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/seafloor-below/hydrothermal-vents/',
  'https://divediscover.whoi.edu/archives/expedition6/daily/email_020529.html',
  'https://oceanexplorer.noaa.gov/ocean-fact/seeps-vents/',
  'https://www.whoi.edu/oceanus/feature/how-to-build-a-black-smoker-chimney/',
  // 25–30
  'https://oceanexplorer.noaa.gov/ocean-fact/what-are-abyssal-plains/',
  'https://oceanexplorer.noaa.gov/multimedia/daily-image-media-20211024/',
  'https://www.mbari.org/animal/sea-pig/',
  'https://www.mbari.org/news/sinkers-provide-missing-piece-in-deep-sea-puzzle-2/',
  'https://www.ndbc.noaa.gov/dart/system.shtml',
  'https://www.tsunami.gov/php/tsunami_science.php',
  // 31–36
  'https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/ocean-zones/hadal-zone/',
  'https://www.whoi.edu/ocean-learning-hub/ocean-topics/how-the-ocean-works/seafloor-below/ocean-trenches/',
  'https://www.usgs.gov/programs/earthquake-hazards/earthquake-travel-times',
  'https://www.usgs.gov/special-topics/subduction-zone-science/science/introduction-subduction-zones-amazing-events',
  'https://www.tsunami.gov/php/tsunami_science.php',
  'https://earthquake.usgs.gov/data/oaf/overview.php'
]

import {lines} from './lines.mjs'
export const missions=lines.map((line,i)=>{
 const a=dives[i*2],b=dives[i*2+1]
 const joined=k=>[0,1].map(j=>a[k][j]+'　'+b[k][j])
 return {...([0,6,7,8,13,15,17].includes(i)?a:b),...line,log:joined('log'),report:joined('report')}
})
