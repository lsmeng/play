import {enemies,strength} from './opening.mjs'
import {available,sites,works} from './works.mjs'
import {piece,pick,rand,types,cells,near,y} from './rules.mjs'
export const names=['张飞|Zhang Fei','黄忠|Huang Zhong','赵云|Zhao Yun','张辽|Zhang Liao','夏侯渊|Xiahou Yuan','荀彧|Xun Yu','黄盖|Huang Gai','孙尚香|Lady Sun','太史慈|Taishi Ci','张绣|Zhang Xiu','公孙瓒|Gongsun','华佗|Hua Tuo','粮车|Wagon']
export const roles=['盾卫|Guard','连弩|Bow','铁骑|Rider','长戟|Pike','神射|Sniper','军医|Medic','辎重|Cart']
export const faction=['蜀|Shu','魏|Wei','吴|Wu','群|Free']
export const bonds=['邻友直伤减18/30%，三蜀首次濒危回春全队+20|Adjacent: −18/30% direct. 3: first critical heals all 20','同拍追击+28/48%，三魏斩杀发矢伤最近敌20|Follow-ups +28/48%. 3: kills hit nearest for 20','邻敌溅射20/35%，三吴火矢扩大至九格|Splash 20/35%. 3: volley covers square','直击吸血22/36%，三群每阵亡一友军全队攻击+6|Drain 22/36%. 3: +6 attack per fallen ally']
export const skill=['挡远射 35%|Block 35% of shots','第三击伤害翻倍，循环|Double damage every third hit','走满两格下击 ×1.8|Move 2 then hit ×1.8','隔格攻击 +30%|+30% at range 2','四格狙击|Range 4','出手后救最弱 12|Heal weakest 12 on attack','每两拍北行|North every two beats']
export const talent=[
 '喝阵　邻敌至少两名时，直伤少 8|Roar • Near 2 foes reduce direct hits by 8',
 '定弦　未移动过时攻击 +5|Steady • +5 damage until moving',
 '龙胆　首次冲锋回 26 血|Courage • Heal 26 on first charge',
 '破围　每次击杀回 32 血|Breakout • Heal 32 per kill',
 '先发　对满血目标伤害 +12|First • +12 against full HP',
 '王佐　军医多回 7 血|Counsel • Restore 7 extra HP',
 '苦肉　半血以下攻击 +14|Scar • Below half HP gain 14 damage',
 '双弦　另射邻近目标的敌兵 10|Twin • Hit a foe beside the target for 10',
 '突袭　首次冲锋令目标停一拍|Shock • First charge stuns for 1',
 '伏枪　隔格首击额外伤 24|Trap • First hit +24 if at range 2',
 '白马　身边无友军攻击 +7|Lone • +7 damage with no adjacent ally',
 '青囊　每三拍全军回 6 血|Herbs • Heal all 6 every third beat'
]
export const eliteText=['','重甲　直伤少 9|Plate • direct hits −9','毒刃　每击伤害 +9|Venom • +9 per hit','号角　每三拍友军回 9|Horn • allies heal 9 every third beat']
export const orders=['火矢|Volley','缚足|Snare','回春|Mend','移阵|Relay']
export const effects=['十字敌军各伤 52|Cross • 52 damage','十字敌军停两拍，首领一拍|Cross • stun 2, bosses 1','十字友军各回 61|Cross • heal 61','移我将至三格内空地，禁旗门峰|Move ally up to 3, no flags, gates or peaks']
export const perk=[
 '铁壁　盾卫与长戟体力+36%，弓手与军医体力−10%|Bulwark • guard & pike HP +36%, ranged HP −10%',
 '猎阵　射程至少三格的将领攻击+23%，骑兵不得冲锋|Hunt • ranged attack +23%, riders lose charge',
 '先声　首拍可落令，射程达3前两拍再+1|Beacon • order from beat 1, reach 3+ gains 1 for 2 beats',
 '粮道　每胜多得3钱|Caravan • +3 per win',
 '余烬　火矢多伤30，火矢命中者停一拍|Ember • volley +30 and stuns 1',
 '救主　首名濒死友军留50血|Rescue • first fatality stays at 50',
 '轻骑　全军近战首次攻击+17|Lancers • first melee hit +17',
 '同泽　回春治疗翻倍，范围内友军解缚|Balm • Mend heals twice and clears stun'
]
// Each chapter's device is a capturable doctrine. A unit retains its
// ordinary weapon, faction and attack cadence when assigned the device.
export const gear=[
 ['门盾|Pavise','相邻友军受直击少 12。|Adjacent allies take 12 less direct damage.'],
 ['绊马索|Bolas','首击定身两拍。|First hit stuns for 2 beats.'],
 ['火罐|Pitch','每次直击另灼烧目标四邻各 15。|Direct hits burn foes adjacent to the target for 15.'],
 ['穿云弩|Piercer','每击再射目标同列最远的另一敌兵 31。|Also hit the farthest other foe in the target file for 31.'],
 ['铁钩|Hook','每击另伤目标同排其他敌兵各 19。|Hits also deal 19 to every other foe on the same row.'],
 ['药鼓|Drum','每两拍行动前，自己和四邻友军回 21。|Before acting on even beats heal self and adjacent allies 21.'],
 ['夜鸢|Kite','每三拍行动前袭击最远敌兵 39。|Before acting every 3 beats strike the farthest foe for 39.'],
 ['避水印|Ward','免疫非直接伤害。|Immune to indirect damage.'],
 ['鹰眼|Hawk','未移动过时射程加二。|+2 reach until moving.'],
 ['霹雳筒|Thunder','阵亡时炸伤周围八格敌人各 58。|On death blast foes in the eight surrounding tiles for 58.'],
 ['冲车|Ram','对相邻目标直击额外伤 21。|Direct hits against adjacent foes deal 21 more.'],
 ['七星灯|Lantern','每三拍行动前，给最弱友军（可含自己）回 60。|Before acting every 3 beats heal the weakest ally, including self, 60.']
]
export const chapters=[
 ['虎牢关|Tiger Gate','双阙夹道，骑兵走满两格后重击。|Twin gates. Riders charge after two tiles.','华雄|Hua Xiong','每四拍横扫相邻敌军 32|Sweeps adjacent for 32 every 4 beats','汉印碎在两军之间。你拾起第一片，召来昔日的敌手。|The seal has shattered. Its first shard calls old enemies to your side.',[15,19]],
 ['汜水渡|Sishui','我军进浅滩停一拍。抢北旗或歼敌。|Entering shallows stuns allies for 1. Take the flag or wipe foes.','徐荣|Xu Rong','每四拍击退最近我将一行|Pushes nearest ally south every 4','河对岸不见援军，只见一面白旗。抢在撤渡前占住它。|A lone flag marks the far bank. Reach it before the ferries leave.',[14,20]],
 ['博望坡|Bowang','火线每三拍顺风移一列，线上双方受伤 38。|Every 3 beats fire moves one file and hits both sides for 38.','曹仁|Cao Ren','免疫坡火|Immune to wildfire','借来的东风转了向。把敌人留在火里。|The borrowed wind has turned. Hold the enemy in the flames.',[16,19]],
 ['长坂道|Changban','护车北行。车毁即败，抵岸或歼敌即胜。|Escort the cart north or clear foes. Lose it and lose the battle.','文聘|Wen Pin','每三拍射车 19|Hits cart for 19 every 3','你打开装着玉玺的木箱，里面是逃难孩子的名册。先送他们回家。|The seal chest holds a list of refugees. Get them home first.',[15,19]],
 ['赤壁舟|Red Cliffs','只可沿跳板纵渡。直击向同排邻军传伤 35%。|Cross on planks only. Direct hits spread 35% along ranks.','蔡瑁|Cai Mao','每三拍射我军最密一列 23|Fires 23 at most crowded allied file every 3','战船被锁在一起。别让一支箭穿过整支队伍。|The ships are chained. One arrow may pierce two crews.',[14,17,20]],
 ['街亭泉|Jieting','每三拍双方失 20 血。占泉者全队改回 18。|Every 3 beats lose 20. Hold a spring to heal 18 instead, army wide.','马谡|Ma Su','每四拍全军回 22|Heals his army 22 every 4','军中只剩半瓢水。要守山路，先夺井。|Half a gourd of water remains. Take the wells.',[16,18]],
 ['子午谷|Midnight','只需斩首。前四拍射程至多两格。|Kill the commander. Range capped at 2 for four beats.','钟会|Zhong Hui','每四拍与最远部下换位|Swaps with farthest soldier every 4','夜色遮住了谷口。旧日同袍替你开门，只须斩下红缨。|An old comrade leaves a gate open. Strike the red plume.',[15,17,19]],
 ['樊城堤|Fancheng','每四拍涨水一排，低地双方每拍失 12。|Flood rises north every 4 beats. Low tiles cost 12 each beat.','于禁|Yu Jin','每三拍全体我将南推一排|Pushes all your generals south every 3','今夜的江面比城墙更高。别让弓手留在最后。|The river overtops the wall. Pull bowmen forward.',[14,16,20]],
 ['定军山|Twin Peaks','沿南北坡上峰，绝壁挡短兵。每峰每拍一筹，先得 6 筹或歼敌胜。|Climb from N/S. Cliffs block melee. Score 6 (1 per peak per beat) or wipe foes.','夏侯霸|Xiahou Ba','每三拍夺走我方一筹（若有）|Removes 1 of your points every 3 if possible','号令隔山不闻。用两处峰火替你传信。|Drums cannot cross the ridge. Signal from both summits.',[16,17,18]],
 ['夷陵营|Yiling','阵亡引爆周围八格，双方受伤 34，可连爆。|Deaths blast eight neighbors for 34. Chains allowed.','陆逊|Lu Xun','每四拍点燃最低血我将 41|Scorches weakest ally for 41 every 4','连营七里，只有一条退路。看准第一座倒下的营帐。|A single breach can set off the whole encampment.',[15,18]],
 ['剑阁门|Sword Pass','守到第 12 拍或歼敌。敌至南门即败。|Hold for 12 beats or wipe foes. Lose if breached.','邓艾|Deng Ai','每三拍另向南门迈一步|Extra step toward gate every 3','守兵已走，木门后是百姓。守住这一炷香。|The garrison has fled. Hold the gate for the families behind it.',[14,15,19,20]],
 ['五丈原|Falling Stars','星阵每三拍轮转，火、泉、雷循环。|Every 3 beats rotate flame, spring and thunder.','司马懿|Sima Yi','每三拍交换我方最高与最低血者|Swaps your strongest and weakest every 3','最后一片玉在敌人手里。他问，天下若能重合，谁来执棋？|The last shard is his. If the seal is whole, who has the right to wield it?',[14,17,20]]
]
export const mask=(c,w)=>(c===0?[[15,19],[16,19],[15,18]][w%3]:chapters[c][5].map(p=>w%2?34-p:p))
export const cap=g=>g.mode==="oath"&&g.c===0?3:g.round>=6?6:4+Math.floor(g.w/2)
export function refresh(g){
 if(g.c===3&&g.cartWave!==g.w){
  const p=[37,39,36,40,35,41][g.w]
  g.cart=[p,38,37,39,40,35,36,41].find(n=>!g.army.some(a=>a.p===n))
  g.cartWave=g.w
 }
 const r=rand(g.seed+g.w*497+g.roll*7349)
 const own=g.army.filter(a=>a.s<3)
 const pool=Array.from({length:12},(_,i)=>i)
 const first=own.length?pick(r,own).k:pick(r,pool)
 g.shop=[first,...pool.filter(i=>i!==first).map(i=>[r(),i]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(a=>a[1])]
 if(!g.c&&!g.w&&!g.roll&&g.mode==='story')g.shop=[2,0,7,5,4]
}
export function start(c=0,mode='story',seed=1,seal=-1,heir=-1){
 const g={c,w:0,mode,seed,seal,army:[],next:1,gold:7+(seal===0?2:0),roll:0,perks:[],order:0,risk:false,loss:0,round:0,prestige:0}
 const trio=c===0?[0,1,3]:[c%2?6:0,[1,7,4,10][c%4],[2,3,8,9][Math.floor(c/2)%4]]
 if(mode==='story'&&heir>=0&&heir<12&&!trio.includes(heir))trio[2]=heir
 trio.forEach((k,i)=>g.army.push(piece(k,[23,38,25][i],g.next++)))
 refresh(g)
 return g
}
export const active=g=>g.army.filter(a=>a.p>=0)
export const value=a=>types[a.k][3]*2**(a.s-1)
export const price=a=>Math.max(1,value(a)-1)
function merge(g){
 for(let a of g.army)for(let b of g.army)if(a!==b&&a.s<3&&a.s===b.s&&a.k===b.k){
  a.s++
  // Keep a designated unit's station as well as its instructions.
  if(a.p<0||b.p>=0&&(g.command?.id===b.id||g.command?.id!==a.id&&g.bearer===b.id))a.p=b.p
  if(g.command?.id===b.id)g.command.id=a.id
  if(g.bearer===b.id)g.bearer=a.id
  g.army.splice(g.army.indexOf(b),1)
  return merge(g)
 }
}
export function action(g,cmd,n,p){
 let a=g.army.find(u=>u.id===n)
 if(g.mode==='signal')return false
 if(g.mode==='opening'&&(cmd!=='move'||g.moved||p<21||p===a?.p))return false
 if(g.mode==='puzzle'&&(cmd!=='move'||g.moved||p<21||p===a?.p))return false
 if(g.done||g.draft&&cmd!=='draft')return false
 switch(cmd){
 case 'buy':{
  let k=g.shop[n]
  if(k==null||g.gold<types[k][3]||g.army.length>=10&&!g.army.some(a=>a.s===1&&a.k===k))return false
  g.gold-=types[k][3];g.shop[n]=null
  const open=[24,22,26,31,32,30,36,39,21,27,35,41,28,34,37,40,29,33,38,23,25].find(p=>(g.c!==3||p!==g.cart)&&!g.army.some(a=>a.p===p))
  g.army.push(piece(k,active(g).length<cap(g)?open:-1,g.next++));merge(g);break
 }
 case 'site':{
  if(!available(g))return false
  if(n===-1){
   if(g.site==null)return false
   g.gold+=2;delete g.site;break
  }
  if(g.site!=null||g.gold<2||!sites(config(g)).includes(n))return false
  g.gold-=2;g.site=n;break
 }
 case 'equip':
  if(!a||a.p<0||!g.perks.some(v=>v>=8))return false
  g.bearer=n;break
 case 'command':
  if(!a||a.p<0||![0,1,2,3].includes(p))return false
  g.command=p?{id:n,k:p,p:-1}:null;break
 case 'point':
  if(!g.command||g.command.k!==3||!cells.includes(n)||config(g).walls.includes(n)||config(g).foes.some(a=>a.p===n)||active(g).some(a=>a.p===n))return false
  g.command.p=n;break
 case 'sell':if(!a||g.army.length<=1)return false
  g.gold+=price(a);g.army.splice(g.army.indexOf(a),1);break
 case 'roll':if(g.gold<1)return false
  g.gold--;g.roll++;refresh(g);break
 case 'move':{
  if(!a||g.c===3&&p===g.cart||!(p===-1||Number.isInteger(p)&&p>=21&&p<=41))return false
  const b=p>=0&&g.army.find(u=>u.p===p)
  if(!b&&p>=0&&a.p<0&&active(g).length>=cap(g))return false
  if(b)b.p=a.p
  a.p=p;if(g.mode==="puzzle"||g.mode==="opening")g.moved=true;break
 }
 case 'risk':g.risk=!g.risk;break
 case 'order':if(!orders[n])return false
  g.order=n;break
 case 'draft':if(!g.draft?.includes(n))return false
  g.perks.push(n);g.draft=null;break
 default:return false
 }
 return true
}
export function bond(team){
 const count=[0,0,0,0]
 for(const k of new Set(team.map(a=>a.k)))if(k<12)count[Math.floor(k/3)]++
 return count
}
const layouts=[[9,4,12,1,7,6,3,10],[8,11,2,6,13,3,0,10],[10,0,6,8,12,3,5,1],[7,4,9,13,1,11,3,5],[11,8,13,0,6,3,9,2],[10,2,4,7,13,3,1,5]]
const troops=[[0,4,2],[2,3,1,1],[0,4,4,0],[2,5,3,2,1],[3,2,0,1,5,4],[2,5,1,3,0,4]]
export function config(g){
 if(g.mode==='opening'){
  const base=config({...g,mode:'puzzle'})
  return {...base,foes:enemies(),scale:strength,boss:true,order:-1}
 }
 let {w,c,mode}=g,r=rand(g.seed+c*313+w*114)
 const boss=w===5
 const lineup=troops[w].slice(),pos=layouts[w].slice()
 if(c||mode!=='story'){
  const patterns=[[0,2,1,3],[2,3,4,0],[5,1,0,3],[2,2,4,1],[1,4,5,0],[0,3,5,2],[4,2,3,1],[3,0,2,1],[2,3,0,5],[0,2,4,1],[2,2,3,0],[5,4,2,1]][c]
  lineup[0]=patterns[w%4]
  lineup[1]=patterns[(w+1)%4]
  if(w>=2)lineup[2]=Math.floor(r()*6)
  if(mode==='hard'||mode==='daily'||mode==='endless')pos.reverse()
  if(w%2)for(let i=0;i<pos.length;i++)pos[i]=pos[i]-pos[i]%7*2+6
 }
 if(c!==0||w>0){
  // Infantry columns, deep center, diagonal and pincer deployment.
  const shifts=[0,1,-1,2,-2,3,4,-3,5,-4,6,-5]
  let arrangement=pos.map(p=>{
   const file=(p%7+shifts[c]+(p>=7?c%3:w%3)+14)%7
   return file+((c+w)%3===0?Number(p<7):Number(p>=7))*7
  })
  pos.splice(0,pos.length,...arrangement)
 }
 const lesson=c===0&&w===0&&mode==='story'
 const dice=rand(Math.imul(g.seed,2654435761)+c*7499+w*443)
 if(!lesson){
  // Shuffle files, then swap one pair of ranks. Keep open lanes around
  // the known commander instead of dropping enemies on occupied cells.
  const files=[0,1,2,3,4,5,6]
  for(let i=6;i>0;i--){let j=Math.floor(dice()*(i+1));[files[i],files[j]]=[files[j],files[i]]}
  const flip=dice()<.5
  for(let i=0;i<pos.length;i++)pos[i]=files[pos[i]%7]+(flip?pos[i]<7:pos[i]>=7)*7
  const pool=[[0,1,3],[0,3,4],[0,2,5],[1,3,4],[0,4,5],[0,2,3],[2,3,5],[1,3,4],[0,2,3],[2,3,4],[0,1,2],[1,4,5]][c]
  lineup[1]=pick(dice,pool)
  if(w!==5)lineup[lineup.length-1]=pick(dice,[0,1,2,3,4,5])
 }
 const foes=lineup.map((k,i)=>({...piece(6+k,pos[i],-1-i),boss:boss&&i===0}))
 const oath=mode==='oath'
 if(oath&&c===0)foes.splice(4)
 if(c===6){
  let commander=foes.slice().sort((a,b)=>a.p-b.p)[0]
  if(w===5)commander=foes[0]
  commander.leader=true
 }
 if(c===2&&w>=2)foes[1].s=2
 const tour=Math.floor(g.round/6)
 const pressure=w>0&&(mode==='story'||mode==='oath')?([7,10].includes(c)?1.125:[0,1,2,3,5,8,9].includes(c)?1.04:1.075):1
 const scale=pressure*[1.09,1.18,1.41,1.43,1.52,1.61][w]*(1+.006*c)*([0,1,2,3,6,10].includes(c)&&w<5?1+(c===0?0:.053):1)*(tour?1.39+tour*.115:1)*(g.risk?1.16:1)*(mode==='hard'?1.15:1)*(mode==='puzzle'?1:1.035)
 const team=active(g).map(a=>({...a}))
 if(w===2||w===4){
  const elite=foes[(c+w)%foes.length]
  elite.elite=1+(c+w)%3
 }
 const walls=mask(c,w),paint={},marks={}
 const goal=c===1?1+Math.floor(dice()*5):[2,4,1,5,3,0][w]
 const special=[15,19].map(p=>w%2?p+(p===15?-1:1):p)
 if(c===3){
  let p=g.cart??37
  team.push(piece(12,team.some(a=>a.p===p)?cells.slice(35).find(p=>!team.some(a=>a.p===p)):p,99))
 }
 let flag=c===10?goal+35:goal
 if(c===1&&!foes.some(a=>a.p===goal))foes[0].p=goal
 if(!lesson){
  let carrier=c===1?foes.find(a=>a.p===goal):pick(dice,foes.filter(a=>!a.boss))
  carrier.kit=w===3?(c+1+Math.floor(dice()*11))%12:c
 }
 const kit=g.perks.find(i=>i>=8)
 if(kit!=null){
  const bearer=team.find(a=>a.id===g.bearer)||team.find(a=>a.k!==12)
  if(bearer)bearer.kit=kit-8
 }
 if(c===8&&oath)special.splice(w%2,1)
 for(const p of cells){
  if(c===1&&p>=14&&p<21&&!walls.includes(p)){paint[p]=0x6acbee;marks[p]='浅|Ford'}
  if((c===1||c===10)&&p===flag){paint[p]=0xff9154;marks[p]=c===1?'旗|Flag':'门|Gate'}
  if((c===5||c===8)&&special.includes(p)){paint[p]=0x52ffd0;marks[p]=c===5?'泉|Well':'峰|Peak'}
  if(c===4&&p%2===0)paint[p]=0xe9b89e
  if(c===6)paint[p]=0x9ca1d3
  if(c===9&&(p%3===1))paint[p]=0xffbd81
 }
 let command=g.command&&team.some(a=>a.id===g.command.id)?{...g.command}:null
 if(command?.k===3&&team.some(a=>a.p===command.p))command=null
 const site=g.site
 if(site!=null){
  if(c===0)walls.push(site)
  if(c===5)special.push(site)
  paint[site]=0xffcd63
  marks[site]=works[c][0]
 }
 return {c,w,oath,site,artillery:tour?1.39+tour*.115:1,command,team,foes,walls,special,flag,paint,marks,scale,perks:[...g.perks],bond:bond(team),seal:g.seal,boss,reward:6+(g.risk?3:0)+(g.perks.includes(3)?3:0),order:g.mode==='puzzle'?-1:g.order}
}
export function settle(g,b){
 if(!b.end||b.paid||g.done)return false
 b.paid=true
 if(b.end!=='win'){g.loss++;g.prestige=Math.max(0,g.prestige-1);return false}
 g.prestige+=1+Number(g.risk);g.gold+=b.cfg.reward
 g.command=null;delete g.site;g.round++;if(g.mode==="puzzle"){g.done=true;return true}g.w++;g.roll=0;g.risk=false
 if(g.w===6){
  if(g.mode!=='endless'){g.done=true;return true}
  g.w=0;g.c=(g.c+1)%chapters.length;g.seed+=31
 }
 if(g.w===2||g.w===4){
  const r=rand(g.seed*7+g.w*321+g.c*29)
  g.draft=perk.map((_,i)=>i).filter(i=>!g.perks.includes(i)).map(i=>[r(),i]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(a=>a[1])
  if(!g.perks.some(i=>i>=8))g.draft.push(8+g.c)
  if(!g.draft.length)g.draft=null
 }
 refresh(g);return true
}

export function legal(g){
 if(!active(g).length||g.draft||g.mode==='puzzle'&&!g.moved)return false
 if(g.mode==='oath'&&g.c===4)return active(g).every(a=>active(g).some(z=>y(a.p)===y(z.p)&&Math.abs(a.p-z.p)===1))
 return true
}
