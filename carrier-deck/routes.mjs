export const names=['白帆湾|White Sails','断桥|Drawbridge','雾笛|Foghorn','双星|Twin Stars','冰脊|Ice Ridge','焚风|Fireline','暗潮|Silent Tide','逆雨|Crosswind','铁羽|Iron Wings','零点|Blackout','白鲸|Beluga','最后灯塔|Last Light']
export const chapter=[
 ['白帆湾外，逐浪号最后一次出港演习。指挥席交给你。|One last drill outside the bay. You have the deck.','空中先接 R，机库先升 E。用 H 腾位置。第二更起每次着舰消耗一根索，W 回满两根，暂停新 R、E 指令 9 秒。第三更可花一次支援用备用泵，只停 R 四秒。|Trap at R. Raise at E. Use H to park. From watch 2, each trap uses a wire. W refills both, holding R and E for 9s. In watch 3, spend one assist to hold R alone for 4s.','初次放飞|First sortie','双索回卷|Rewind','备用油泵|Auxiliary pump'],
 ['落潮时海峡太窄。舰腰的折叠桥只够一辆拖车经过。|A narrow strait forces the waist bridge into one-way operation.','过舰腰要顺箭头。Q 手动换向，冷却时先集结。|Follow the one-way bridge. Q reverses it. Stage planes while it cools.','单线过桥|One way','逆向车队|Back haul','中线截断|Split deck'],
 ['灯塔失去信号。雾里有一支油量不明的联队。|A flight with unknown fuel emerges from fog.','选问号机按 Q 识别后才能降落，扫描需要冷却。|Select a ? and scan with Q before recovery. Radar must recharge.','盲区|Blind spot','回声|Echo','低空编队|Low formation'],
 ['两架巡逻机必须并肩穿过气流。航管员发来两条并行航迹。|Patrol pairs cross the shear together.', '带双箭头的飞机必须各占一轨。两机均就位再放飞，八秒内发完奖 240 分。Q 消耗一次支援单飞。|Marked pairs need both rails loaded. Fire both in 8s for 240. Q spends an assist for solo.', '第一次齐射|Lockstep', '接机穿插|Interleave', '追风|Break formation'],
 ['浮冰堵在进港水道，热蒸汽只够供应一组设备。|Pack ice blocks the inlet. One steam pipe remains.', '点击冻结的 F、A、C 直接接热管。Q 轮换供热，D 无需加热。|Tap a frozen bay to route heat or cycle with Q. D stays clear.', '融冰|Thaw', '寒流|Cold snap', '蒸汽枯竭|Steam debt'],
 ['补给舰起火。飞散的油料落上甲板，演习就此结束。|The tender is burning. Fuel rains across the deck. The drill is over.', '点火点喷水，或 Q 扑最早的火。四处同时燃烧就得弃舰。|Tap a fire or Q for the oldest. Four simultaneous fires sink the ship.', '隔离|Contain', '火线东移|Flashover', '弹库保卫|Save the magazine'],
 ['舰队保持无线电静默。海峡两岸的监听站正在搜索你。|Two listening posts sweep the channel. Move between their scans.', '监听期间噪声翻倍。Q 降噪，满格时损失十二秒并封锁航道。|Scans double noise. Q baffles it. Detection costs 12s and blocks movement.', '无声航道|Dead air', '波峰|Peak', '双站交叠|Overlap'],
 ['午夜暴雨。拦阻员只在甲板回平的一瞬间打灯。|Midnight squall. The crew signals only as the deck rolls level.', '横摇不超过 4° 才能回收，可提早预约。Q 压舵稳定六秒。|Queue a trap within ±4 degrees. Q stabilizes the deck for six seconds.', '压舵|Hold steady', '浪墙|Wave wall', '黑雨|Black rain'],
 ['第一批从断联海域撤出的飞机拖着黑烟。修复引擎，或丢掉物资。|The first evacuees trail smoke. Repair their engines or drop the cargo.', '受损机落地去 M 检修。也可 Q 弃载，最多扣 140 分，改送 E 入库。|Repair at M after landing or press Q to jettison then send to E (up to −140).', '折翼|Broken wings', '双伤员|Triage', '撤出伤机|Evacuate'],
 ['发电机只剩一组绕组。每次切换后要给它冷却的时间。|One generator remains. Each transfer needs time to cool.', 'Q 在 E 升降与 C/D 弹射间切电。已启动的动作会做完。|Q transfers power between E and the rails. Active jobs continue.', '单母线|One bus', '储能|Accumulator', '断路|Short circuit'],
 ['大翼运输队带着岛民到达。让它们穿过甲板，护航机也要准时离开。|Wide-wing transports carry the islanders. Keep their corridor clear as escorts depart.', '宽翼占 E/F 或 C/D 双位。Q 折翼腾位，耗时六秒。|A wide craft spans E/F or C/D. Q folds the wings in six seconds.', '重载|Heavy load', '瓶颈|Pinch point', '船队|Convoy'],
 ['最后的灯塔还在发报。撤离队传来三个字，等我们。|One last beacon still transmits. Two words repeat. Wait up.', '三分之一时封 C，事先 Q 可改封 H。随后压舵接机，最后还要扑火。|Q chooses to seal H instead of C at one third. Then stabilize and fight fires.', '最后航线|Lifeline', '逆风撤退|Retreat', '天亮之前|Before dawn']
]
export function dailyOrder(d=new Date()){
 const seed=d.getFullYear()*10000+100*(d.getMonth()+1)+d.getDate()
 return {seed,level:seed%chapter.length,pick:seed%7%3}
}
export const modes=['航程|Campaign','急救航次|Medevac','零失误|No losses','每日值更|Daily']
export const perks=['标准|Standard','额外支援|Extra assist','精准窗口加宽|Wider timing','快速拖车|Fast tow']
export const feats=['第一次弹射|First launch','拦阻成功|First trap','精准起飞|On target','接应求救|Mayday','调动支援|Reinforce','提前下令|Look ahead','五连|Five straight','十连|Ten straight','全员归队|All accounted','三次精准|Three perfect','单更五千分|5000 points','无援完胜|Unaided','六面旗|Six flags','空中救援|First responder','零容错|Faultless','每日首胜|On duty','跨海|Halfway','终航|Home waters',...names]
export const blank=()=>({wins:{},ach:[],score:0,run:null})
export function report(s,slot){
 const win=s.end==='won',id=[s.l,s.w,s.m,s.seed].join('-'),v=slot.wins[id]
 const rank=win?1+(!s.miss?1:0)+(s.stats.bonus||s.perfect>=3?1:0):0
 if(win){
  slot.wins[id]={rank:Math.max(rank,v?.rank||0),score:Math.max(v?.score||0,s.score)}
  slot.score+=Math.max(0,s.score-(v?.score||0))
 }
 let n=Object.keys(slot.wins).length
 let flags=[s.stats.away,s.stats.caught,s.perfect,s.stats.bonus,s.stats.aid,s.stats.queued,s.peak>=5,s.peak>=10,win&&!s.miss,s.perfect>=3,s.score>=5000,win&&!s.stats.aid&&!s.stats.spent&&!s.stats.waveOff&&!s.miss,n>=6,...[1,2,3].map(m=>win&&s.m===m),win&&s.l>=5&&s.w===2,win&&s.l===11&&s.w===2,...names.map((_,i)=>win&&i===s.l&&s.w===2)]
 let earn=[]
 flags.forEach((b,i)=>{if(b&&!slot.ach.includes(i)){slot.ach.push(i);earn.push(i)}})
 slot.run=null
 return {rank,earn}
}

export function keyName(cfg,index){
 const code=cfg.keys[index]
 return code.startsWith('Key')?code.slice(3):code
}
export function brief(l,cfg){return chapter[l][1].replace(/\bQ\b/g,()=>keyName(cfg,13)).replace(/\bW\b/g,()=>keyName(cfg,16))}
