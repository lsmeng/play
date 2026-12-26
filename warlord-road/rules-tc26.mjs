import {edges,tell,fits,readBlade} from './lines-tc26.mjs'
export * from './lines-tc26.mjs'
import {field,fieldMove} from './missions.mjs'
export * from './missions.mjs'
import {books,length,keeper,final} from './books.mjs'
export * from './books.mjs'
export const heroes=[
['关羽','Guan Yu','青龙坠','Dragonfall','首张赤牌伤害 +3 · 绝技造成 22 伤害','First red each turn +3 damage · Art deals 22'],
['赵云','Zhao Yun','回雪枪','Snowdrift','每次换色得 1 甲 · 绝技伤 12，得 5 甲','Switch for 1 guard · Art deals 12 and guards 5'],
['孙尚香','Sun Shangxiang','绯月舞','Red Moon','每轮首次叠痕多 3 层 · 绝技伤 12，再叠 7 痕','First scar each turn +3 · Art deals 12 and adds 7 scars'],
['张辽','Zhang Liao','断桥骑','Bridge Rush','每战起手有 3 势 · 绝技伤 12，回 1 步抽 1 张','Start with 3 tide · Art deals 12, +1 step, draw 1']]
export const foes=[['渡口哨骑','River Scout'],['山中游侠','Ranger'],['青巾客','Jade Bandit'],['断路都尉','Captain'],['徐晃','Xu Huang'],['雁门骁卫','Outrider'],['玄甲兵','Black Guard'],['追风校尉','Pursuer'],['陷阵先锋','Vanguard'],['典韦','Dian Wei'],['北境斥候','Tracker'],['霜刃客','Frost Blade'],['飞熊骑','Iron Rider'],['护烽中郎','Fire Keeper'],['吕布','Lu Bu']]
foes.push(...books.slice(1).map(b=>b[2]))
foes.push(['巡江弩手','Bowman'],['海寇','Reaver'],['火船校尉','Fire captain'],['破浪卫','Wave guard'],['铁索水鬼','Diver'],['锦帆贼','Corsair'],['锁江力士','Chain giant'],['焚舟使','Torch bearer'],['伏波刀客','Wave cutter'])
export const wakes=[['穿闸','Sluice'],['避火','Flames'],['夺舵','Helm']]
export const routes=[['fight'],['forge','event'],['elite','fight'],['shop','camp'],['fight','pass'],['boss']]
export const names={pass:['抄道','Bypass'],fight:['交锋','Duel'],elite:['强敌','Elite'],forge:['铁匠','Smith'],camp:['休养','Rest'],shop:['驿市','Market'],event:['奇遇','Encounter'],boss:['守关','Warlord']}
export const schools=[['赤','Ember'],['玄','Steel'],['碧','Jade']]
const forms=[
['裂锋','Cleave',0,1,8],['坠日','Sundown',0,2,17],['掠影','Rush',0,0,3],['开山','Rend',0,2,12,5],
['横江','Brace',1,1,0,8],['铁壁','Wall',1,2,0,17],['折柳','Parry',1,1,4,5],['拂袖','Veil',1,0,0,3],
['引潮','Ebb',2,1,2,0,3],['藏针','Needle',2,1,0,4,2],['听风','Listen',2,1,0,3,0,2],['缠枝','Thorns',2,2,4,0,6]]
const styles=[
['朔风','North','', ''],['丹霞','Dawn','伤 +2','Hit +2'],['石门','Stone','甲 +3','Guard +3'],['云崖','Cliff','换色伤 +5','Switch: hit +5'],['鹤羽','Crane','换色甲 +5','Switch: guard +5'],['乌林','Grove','痕 +2','Scars +2'],['金台','Sun','势 +1','Tide +1'],['飞沙','Dune','抽 1','Draw 1'],['孤星','Star','首招伤 +5','First: hit +5'],['晚钟','Bell','耗尽余步（非免费）伤 +7','Spend last step: hit +7'],['沉舟','Hull','有甲时伤 +4','Guarded: hit +4'],['狼烟','Pyre','敌有痕时伤 +5','On scar: hit +5']]
export function card(id){
 const i=id%12,j=Math.floor(id%144/12),[cn,en,k,cost,a=0,b=0,w=0,d=0]=forms[i],s=styles[j],p=id>=144?1:0
 return {id,i,j,from:edges[i][0],to:edges[i][1],n:[s[0]+cn+(p?'⁺':''),s[1]+' '+en+(p?'+':'')],k,cost,a:a+(a?p*3:0),b:b+(a?0:p*3),w,d,sub:s.slice(2)}
}
export function newRun(h=0,seed=Date.now()>>>0,mode=0,book=0,trial=0){
 let max=[82,69,81,73][h]
 return {edition:3,book,trial,origin:seed,turns:0,arts:0,h,seed,mode,max,hp:max,gold:30,deck:[0,0,1,4,4,6,8,9,10,[26,55,98,79][h]],chapter:0,row:0,page:'map',wins:0,plays:0,items:[]}
}
// A campaign crosses books intact. Retiring forms is optional, with six kept.
export function legacy(s,retire=[]){
 const cards=s.deck.filter((_,i)=>!retire.includes(i))
 if(cards.length<6&&cards.length<s.deck.length)return
 return {full:true,cards,coins:s.gold}
}
export function inherit(s,gift){
 if(!gift||s.trial)return
 s.gift=gift
 if(gift.full){s.gold=gift.coins;s.deck=gift.cards.slice();delete s.seal}
 else {s.gold+=gift.coins;s.deck.push(...gift.cards)}
}
export const docks=[['风帆','Sail','首合多一步','+1 opening step'],['铁舷','Hull','每合起手四甲','4 guard each turn'],['火箭','Arrows','敌起手六痕','Start foe with 6 scars']]
function rand(s,n){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return Math.floor(s.seed*n/4294967296)}
function offers(s,strong=false){let ids=[];while(ids.length<3){let x=12+rand(s,132);if(!ids.includes(x))ids.push(x)}if(!ids.some(id=>card(id).from<0))ids[1]=12*(1+ids[1]%11)+[2,4,10][Math.floor(ids[1]/12)%3]
 return ids.map((x,i)=>x+(strong&&i===0?144:0))}
function advance(s){
 if(++s.row===6){s.row=0;if(++s.chapter===length(s)){s.page='win';return} s.hp=Math.min(s.max,s.hp+20);delete s.rested;delete s.rig;delete s.trail;delete s.banner;delete s.raid;delete s.detour;delete s.branch;delete s.alarm}
 s.page='map'
}
export function available(s,type){
 if(s.book===1&&s.edition===3&&type==='event'&&s.gold<20)return false
 if(s.row===3&&s.branch==='elite'&&type==='shop')return false
 if(s.row===4&&type==='pass'&&s.gold<30&&s.hp<=9)return false
 return routes[s.row]?.includes(type)
}
// Plan from the run origin. Shopping, shuffling or taking another path never rerolls a patrol.
export function patrol(s,row){
 const c=s.chapter,b=s.book||0
 if(row===5)return keeper(s)
 if(b===1)return row===2?32+c:26+2*c+ +(row===4)
 const base=(b+c)%3*5
 if(row===2)return base+3
 const n=(s.origin??0)>>>0
 const first=!b&&!c?0:(n+2*c+b)%3
 return base+(row===4?(first+1+((n>>>3)+c+b)%2)%3:first)
}
export function encounter(s,row){
 // Private copy. Only first-turn information is visible, never a draw or seed.
 const t={...s,track:{},row,page:'map'}
 enter(t,row===5?'boss':row===2?'elite':'fight')
 const {foe,need,line}=t.f
 return {foe,need,line,count:0}
}
export function enter(s,type){
 if(s.page!=='map'||!available(s,type))return
 const back=type==='boss'&&!s.mode&&!s.trial?Object.fromEntries(['seed','hp','plays','turns','arts','breaks'].map(k=>[k,s[k]??0])):null
 ;(s.track??={})[s.chapter*6+s.row]=type
 s.node=type;s.page=type;let c=Math.min(s.chapter,2)
 if(s.row===2){s.trail=type;s.raid=type==='elite'}
 if(s.row===2||s.row===3)s.branch=type
 if(type==='pass'){return}
 if(s.row===2&&type==='fight'){field(s);return}
 if(type==='shop'){s.offer=offers(s,true);s.bought=false}
 if(!['elite','boss','fight'].includes(type))return
 const r=type==='boss'?2:type==='elite'?1:0,
 max=(r===2&&s.edition===3?(s.detour?6:0)+Math.floor(s.book/3)*4:0)+(s.book===9?24:0)-(r===2&&s.raid?16:0)+Math.round(([s.book===1?59:s.book?55:51,65,97][r]+[17,24,35][r]*c+rand(s,5))*(1+s.mode*.09+(s.chapter===3?.09:0)))
 s.page='fight'
 s.f={foe:r===2?keeper(s):!s.book&&!s.chapter&&!s.row?0:((s.book||0)+s.chapter)%3*5+(r?3:rand(s,3)),r,max,hp:max,turn:0,tide:s.h===3?3:0,last:-1,hand:[],pile:[],bin:s.deck.slice(),scar:0,armor:s.book===4?9:0}
 if(s.edition===3){
 s.f.foe=patrol(s,s.row)
 if(r===2&&s.banner!=null)s.f.banner=s.banner
 }
 if(s.book===1&&s.edition===3){
 const f=s.f
 f.water=c+1
 if(s.row===4){
 // Steer through two or three gates in order. The position survives turn changes.
 const gates=[[2,0],[1,2,0],[0,1,2]][c].slice()
 if(s.seed%2)gates.reverse()
 f.gates=gates;f.post=0
 }
 }else if(s.row===4&&s.edition===3){
 s.f.hunt={kind:c,marks:[],blocks:0,count:0}
 }
 if(s.rig===2)s.f.scar=6
 if(s.learned!=null){
 if(back)back.learned=s.learned
 const idx=s.learned
 if(s.f.bin[idx]!=null)s.f.hand.push(...s.f.bin.splice(idx,1))
 delete s.learned
 }
 if(back)s.f.back=back
 if(!s.book&&s.edition===3&&r===2){
 if(!c)s.f.cords=2
 if(c===1)s.f.ram=18
 }
 round(s)
 if(!s.book&&!s.chapter&&!s.row&&!(s.seal>=0)){
 // Deal a legal chain out of the actual shuffled starter, for the unmodified starter.
 let stack=[...s.f.hand,...s.f.pile,...s.f.bin]
 s.f.hand=[]
 for(let id of [0,6,1,4,8]){
 let j=stack.indexOf(id);if(j>=0)s.f.hand.push(...stack.splice(j,1))
 }
 s.f.pile=stack;s.f.bin=[];draw(s,5-s.f.hand.length)
 }
}
function draw(s,n){
 let f=s.f
 while(n--&&f.hand.length<7){
 if(!f.pile.length){f.pile=f.bin;f.bin=[]}
 if(!f.pile.length)return
 f.hand.push(f.pile.splice(rand(s,f.pile.length),1)[0])
 }
}
function round(s){
 let f=s.f,c=Math.min(s.chapter,2)
 f.turn++;f.free=false;f.step=3;f.guard=0;f.red=f.jade=f.green=false;f.count=0
 let seq=f.r===2?[[0,1,2,1],[1,2,0,0],[2,1,0,2]][c]:[[0,1,2],[1,0,2],[2,1,0]][f.foe%3]
 if(s.book&&f.foe<15&&f.r===2)seq=[[0,1,2,1],[1,2,0,0],[2,1,0,2]][Math.floor(f.foe/5)]
 if(s.book&&f.foe>14&&f.foe<26)seq=[[1,2,1,0],[1,1,2,0],[0,1,2,2],[1,2,0,1],[0,0,2,1],[0,1,1,2],[2,0,2,1],[1,2,2,0],[1,0,2,2],[2,1,1,2],[2,1,0,2,0]][f.foe-15]
 f.intent=seq[(f.turn-1)%seq.length]
 f.hit=[12,8,19][f.intent]+c*4+f.r*2+s.mode+Math.floor(f.turn/4)*3
 f.shell=f.intent===1?5+c*2:0
 const b=s.book,even=f.turn%2===0
 if(f.water){
 f.buoy=((f.turn-1)*[1,2,1][c]+f.foe+1)%3
 // The rail is separate from enemy intent. In chapter two it marks a burning lane.
 if(!f.gates)f.hit+=f.water===3?5:3
 }
 if(b===1&&even){f.step++;f.hit+=4}
 if(b===2)f.armor+=4
 if(b===3&&f.turn%3===0)f.hit+=8
 if(b===5)f.hit++
 if(b===6&&even)f.armor+=6
 if(b===7&&f.turn>=3)f.hit+=3
 if(b===8)f.step=f.turn===1?2:4
 if(b===10&&f.intent===2)f.hit+=5
 if(b===11)f.hit+=3
 if(s.trial===2){
 f.hit+=3
 if(f.turn%2)f.armor+=3
 }
 tell(s)
 if(f.r===2&&s.alarm&&f.turn===1)f.armor+=10
 if(f.r===2&&s.book)f.hit+=3
 if(f.r===2&&s.edition===3){
 // Waiting leaves time for reinforcements. A bypass leaves the sentries alive.
 f.hit+=(s.rested?3:0)+(s.detour?1:0)+Math.floor(s.book/4)
 }
 if(f.hunt){
 let q=f.hunt
 if(q.kind===0){f.need='any';f.line=[1,0,2][(f.turn-1)%3]}
 if(q.kind===1){f.hit+=4;f.armor+=5}
 if(q.kind===2){f.need='any';f.line=[2,0,1].find(k=>!q.marks.includes(k))??1;f.hit+=3*(3-q.marks.length)}
 }
 if(f.r===2&&s.detour==='blood'&&f.turn===1)f.tide=Math.min(6,f.tide+2)
 if(f.r===2&&s.detour==='gold'&&f.turn===1)f.step++
 if(f.ram>0&&f.turn%3===0)f.hit+=f.ram
 if(s.rig===0&&f.turn===1)f.step++
 if(s.rig===1)f.guard+=4
 f.cap=f.step
 draw(s,(f.turn===1&&f.hand.length?6:5)-f.hand.length)
}
// Build a forecast without consuming draws, advancing the RNG or leaking hidden cards.
export function danger(f){
 return f.cords&&!f.broken&&f.hit>f.guard&&f.scar<f.hp
}
export function current(f,stance=f.stance){
 if(!f.water||f.gates)return 0
 if(f.water===2)return stance===f.buoy||stance<0?-9:0
 return f.buoy===stance?(f.water===1?9:14):0
}
export function incoming(s){
 const f=s.f
 return f.scar>=f.hp?0:danger(f)&&f.cords===1&&f.tide<3?s.hp:Math.max(0,f.hit-f.guard-current(f))
}
function defense(f){
 if(f.ram>0&&f.turn%3)f.ram=Math.max(0,f.ram-Math.min(f.guard,f.hit))
}
export function forecast(s){
 let f={...s.f,hand:[],pile:[],bin:[],armor:s.f.shell}
 defense(f)
 round({...s,hp:Math.max(0,s.hp-incoming(s)),f})
 return f
}
export function study(s,i){
 let f=s.f
 if(s.page!=='fight'||f?.hand[i]==null||f.tide<1||f.held!=null)return
 f.held=f.hand.splice(i,1)[0];f.tide--
 return true
}
export const hunts=[['截骑','Pursuit'],['拒阵','Hold'],['斩旗','Banners']]
export function objective(f,en=0){
 let q=f.hunt
 let cn=['破势 '+q.count+'/2','累计挡伤 '+q.blocks+'/18','收齐三路 · '+['上','中','下'].filter((_,j)=>!q.marks.includes(j)).join('')][q.kind]
 let eng=['Break '+q.count+'/2','Block '+q.blocks+'/18','Finish '+['H','M','L'].filter((_,j)=>!q.marks.includes(j)).join('/')][q.kind]
 return hunts[q.kind][en]+'　'+(en?eng:cn)+(en?' or kill in ':' 或击倒 · 余')+(4-f.turn)+(en?' turns':'合')
}
// Rising water reverses the landing, never the entry. Keep the deck data immutable.
export function inHand(s,i){
 const c=card(s.f.hand[i])
 if(s.edition===3&&!c.cost&&s.f.free&&s.book!==10){c.cost=1;c.spent=true}
 if(s.book===1&&s.f.turn%2===0)c.to=2-c.to
 return c
}
export function preview(s,i){
 const f=s.f
 if(i===-1)return {from:f.stance,to:-1,line:f.line,a:[22,12,12,12][s.h],b:s.h===1?5:0,w:s.h===2?7:0,d:+(s.h===3),t:-6,step:+(s.h===3),special:true}
 let c=inHand(s,i),{a,b,w,d,cost,k,j}=c,swap=f.last>=0&&k!==f.last,t=+swap
 if(j===1)a+=2
 if(j===2)b+=3
 if(j===3&&swap)a+=5
 if(j===4&&swap)b+=5
 if(j===5)w+=2
 if(j===6)t++
 if(j===7)d++
 if(j===8&&!f.count)a+=5
 if(j===9&&cost===f.step&&cost)a+=7
 if(j===10&&f.guard)a+=4
 if(j===11&&f.scar)a+=5
 if(s.h===0&&!k&&!f.red)a+=3
 if(s.h===1&&swap)b+=1
 if(s.h===2&&w&&!f.jade)w+=3
 if(s.book===2&&!k)a+=2
 if(s.book===3&&!f.count)t+=2
 if(s.book===4&&k===1)w++
 if(s.book===5&&f.last===k)a+=4
 if(s.book===6&&k===2&&!f.green)d++
 if(s.book===7&&s.hp<s.max/2)a+=4
 if(s.book===9&&f.hand[i]>=144)b+=3
 if(s.book===10&&!cost)t+=2
 if(s.book===11){if(!k&&f.turn%2)a+=4;if(k===1&&!(f.turn%2))b+=5}
 const path=readBlade(s,c,swap)
 if(path.link){if(a)a+=2;else b+=2}
 if(path.cut){a+=f.r===2?8:4;t++}
 const ambush=path.link&&f.banner===c.to
 if(ambush){a+=10;b+=6}
 return {a,b,w,d,t,step:-cost,k,swap,ambush,...path}
}
export function canReset(s){
 const f=s?.f
 return s?.page==='fight'&&f.stance>=0&&f.hand.some((_,i)=>inHand(s,i).cost<=f.step-(f.tide>=2?0:1))
}
export function playable(s,i){return s.page==='fight'&&(i===-1?s.f.tide>=6:i>=0&&i<s.f.hand.length&&fits(s.f,card(s.f.hand[i]))&&inHand(s,i).cost<=s.f.step)}
export function play(s,i){
 if(!playable(s,i))return
 const f=s.f,x=preview(s,i)
 if(i!==-1){
 let id=f.hand.splice(i,1)[0];if(!x.step)f.free=true;x.id=id;f.last=x.k;f.count++
 if(!x.k)f.red=true
 if(x.w)f.jade=true
 if(x.k===2)f.green=true
 draw(s,x.d);f.bin.push(id)
 }else {s.arts=(s.arts||0)+1;draw(s,x.d)}
 f.stance=x.to;f.chain=x.link?f.chain+1:0
 if(x.cut){f.broken=true;f.shell=0;f.hit-=x.parry;s.breaks=(s.breaks||0)+1}
 if(x.cut&&f.r===1&&s.edition===3&&s.banner==null){s.banner=x.to;x.capture=true}
 if(x.ambush)delete f.banner
 if(x.risk)f.hit+=x.risk
 f.tide=Math.min(6,f.tide+x.t);f.step+=x.step;f.guard+=x.b;f.scar+=x.w
 x.damage=Math.max(0,x.a-f.armor);f.armor=Math.max(0,f.armor-x.a);f.hp=Math.max(0,f.hp-x.damage);s.plays++
 if(f.foe===14&&f.hp&&f.hp<=f.max/2&&!f.rage){
 f.rage=x.rage=true;f.line=(f.line+1)%3;f.need='switch';f.hit+=6;f.broken=false
 }
 if(f.gates&&x.to===f.gates[f.post]){
 f.post++;x.gate=true
 if(f.post===f.gates.length){x.claim=true;f.hp=0}
 }
 if(f.hunt){
 const q=f.hunt
 if(x.cut)q.count++
 if(x.to>=0&&!q.marks.includes(x.to))q.marks.push(x.to)
 if(q.kind===0&&q.count>=2||q.kind===2&&q.marks.length===3){x.claim=true;f.hp=0}
 }
 if(!f.hp)victory(s)
 return x
}
function victory(s){
 s.wins++;if(s.f.r===2)s.items.push(s.f.foe);s.gold+=[16,32,50][s.f.r];s.hp=Math.min(s.max,s.hp+4)
 if(final(s)&&s.row===5)advance(s)
 else {s.offer=offers(s,s.f.r>0);s.page='reward'}
}
export function end(s){
 if(s.page!=='fight')return
 s.turns=(s.turns||0)+1
 const f=s.f,x={enemy:true,from:f.line,to:f.line,line:f.line,player:f.stance,broken:f.broken,scar:f.scar,damage:0,hit:f.hit}
 f.hp=Math.max(0,f.hp-f.scar);f.scar=Math.max(0,f.scar-1)
 if(!f.hp){victory(s);return x}
 x.current=current(f)
 x.damage=Math.max(0,f.hit-f.guard-x.current)
 if(f.cords===1&&!f.broken&&x.damage){
 if(f.tide>=3){f.tide-=3;x.saveCord=true}
 else x.damage=s.hp
 }
 if(f.cords&&!f.broken&&x.damage&&!x.saveCord){f.cords--;x.snap=true}
 defense(f)
 if(f.ram===0){x.stopped=true;delete f.ram;f.scar+=12}
 s.hp=Math.max(0,s.hp-x.damage)
 if(!s.hp){s.page='lose';return x}
 if(f.gates&&f.turn===3){s.alarm=true;s.page='alarm';return x}
 if(f.hunt){
 let q=f.hunt;q.blocks+=Math.min(f.hit,f.guard)
 if(q.kind===1&&q.blocks>=18){x.claim=true;f.hp=0;victory(s);return x}
 if(f.turn===3){s.alarm=true;s.page='alarm';return x}
 }
 f.armor=f.shell;f.bin.push(...f.hand);f.hand=f.held!=null?[f.held]:[];delete f.held;round(s)
 return x
}
export const lost=[2,3,5,7,11]
export function choose(s,i){
 let p=s.page,c=Math.min(s.chapter,2),deck=s.deck
 if(p==='alarm'){if(i===0)advance(s);return}
 if(p==='pass'){
 if(i===-1){s.page='map';return}
 if(i===0&&s.gold>=30){s.gold-=30;s.detour='gold'}
 else if(i===1&&s.hp>9){s.hp-=9;s.detour='blood'}
 else return
 advance(s);return
 }
 if(p==='field'){if(fieldMove(s,i))advance(s);return}
 if(p==='reward'){
 if(i===3&&s.gold>=48&&!s.steel&&s.offer.some(id=>id<144)){
 s.steel=s.offer;s.offer=s.offer.map(id=>id<144?id+144:id);return
 }
 if(i===4&&s.steel){s.offer=s.steel;delete s.steel;return}
 if(i===-1)s.gold+=12
 else if(s.offer[i]!=null){
 if(s.steel&&s.offer[i]!==s.steel[i])s.gold-=48
 s.learned=deck.length;deck.push(s.offer[i]);s.hp=Math.min(s.max,s.hp+4)
 }else return
 delete s.steel
 }
 else if(p==='shop'){
 if(i>=0&&i<=2&&s.offer[i]!=null&&s.gold>=35){deck.push(s.offer[i]);s.offer[i]=null;s.gold-=35;return}
 if(i===3&&s.gold>=25&&!s.bought){s.hp=Math.min(s.max,s.hp+20);s.gold-=25;s.bought=true;return}
 if(i===4&&s.gold>=24&&deck.length>5){s.page='remove';return}
 if(i!==-1)return
 }else if(p==='forge'){if(i>=0&&deck[i]<144)deck[i]+=144;else if(i!==-1)return}
 else if(p==='remove'){if(i>=0&&deck[i]!=null){deck.splice(i,1);if(s.learned===i)delete s.learned;else if(s.learned>i)s.learned--;s.gold-=24}s.page='shop';return}
 else if(p==='camp'){if(i===1){s.page='forge';return} s.rested=true;s.hp=Math.min(s.max,s.hp+28)}
 else if(p==='copy'){if(i===-1){s.page='event';return}if(!lost.includes(i))return;deck.push(i+144)}
 else if(p==='event'&&s.book===1&&s.edition===3){
 if(!docks[i]||s.gold<20)return
 s.rig=i;s.gold-=20
 }else if(p==='event'){
 if(i===2){s.page='copy';return}
 if(!i){s.max+=8;s.hp+=8}else{if(s.hp<=6)return;s.hp-=6;deck.push([78,131,30][c]+144);s.gold+=25}
 }else return
 advance(s)
}

// Calculate the visible consequences on private piles, never reveal a draw.
export function impact(s,i){
 if(!playable(s,i))return
 const f=s.f
 const t={...s,items:s.items.slice(),f:{...f,hand:f.hand.slice(),pile:f.pile.slice(),bin:f.bin.slice(),hunt:f.hunt&&{...f.hunt,marks:f.hunt.marks.slice()}}}
 const x=play(t,i),endHP=t.f.hp
 return {...x,t:t.f.tide-f.tide,d:t.f.hand.length-f.hand.length+ +(i!==-1),
  loss:f.hp-endHP,incoming:incoming(t),
  armor:f.armor-t.f.armor,blow:t.f.hit-f.hit}
}

export function rematch(s){
 if(s.page!=='lose'||!s.f?.back||s.mode||s.trial)return
 Object.assign(s,s.f.back)
 s.page='map'
 enter(s,'boss')
 return true
}
